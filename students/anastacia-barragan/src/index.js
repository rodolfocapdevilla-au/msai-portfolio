// Worker for Anastacia Barragan's page.
//
// The page itself and its own files (photo, CV, pictures) are served straight
// from this folder by Cloudflare's assets feature, so this code never sees them.
//
// This Worker does three things:
//
// 1. The page loads two shared files from the class site:
//      ../../assets/style.css and ../../assets/feedback.js
//    On this site those requests arrive as /assets/style.css and /assets/feedback.js.
//    When they are asked for, fetch them from the class site.
//
// 2. POST /contact receives the contact form. It refuses the message if a box is empty,
//    if the name is over 100 characters, the email over 200 or the message over 5,000,
//    if the email does not look like an email address, or if the hidden "website" box is
//    filled in (only robots do that). A message that passes is emailed with Resend:
//      - from onboarding@resend.dev
//      - to the address saved in Cloudflare as CONTACT_TO, and only that address
//        (nothing typed in the form can change who receives it)
//      - Reply-To is the visitor's email
//      - plain text only
//    The Resend key is saved in Cloudflare as RESEND_API_KEY. If anything goes wrong,
//    the visitor sees "Something went wrong. Please try again."
//
// 3. POST /chat receives a message from the chat box in the corner of the page. It refuses
//    an empty message, one over 500 characters, and an 11th message in one conversation (it
//    counts the earlier messages the page sends along). A message that passes is sent to Google
//    Gemini (model gemini-3.5-flash-lite) together with the earlier messages of the conversation,
//    and Gemini's answer, cut to at most 150 words, is sent back to the page. The Gemini key is saved in Cloudflare as
//    GEMINI_API_KEY and is only ever used here, in this Worker: the page never sees it, and it
//    is never put in an answer or in the log. Nothing is saved. If Google is busy (or the
//    network blips) the Worker waits a moment and tries once more; if gemini-3.5-flash-lite is
//    still busy it tries gemini-3.8-flash once. The log records Google's error word (for example
//    UNAVAILABLE). If anything goes wrong, the visitor sees "Something went wrong. Please try again."
//
// 4. Videos (*.mp4) in this folder. Cloudflare's assets feature only sends whole files, but
//    Safari and iPhones ask for a video in pieces ("Range" requests) and may refuse to play it
//    otherwise. wrangler.jsonc sends *.mp4 requests here first; this code reads the file from the
//    folder and sends the whole file, or just the piece asked for (206 Partial Content).
//
// Everything else is 404.

import { SYSTEM_PROMPT, OFF_TOPIC } from "./assistant.js";

const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const SHARED_FILES = new Set(["style.css", "feedback.js"]);

const FIELDS = [
  { key: "name", label: "Name", max: 100 },
  { key: "email", label: "Email", max: 200 },
  { key: "message", label: "Message", max: 5000 },
];
const HONEYPOT = "website"; // the hidden box people never see
const MAX_BODY_BYTES = 128 * 1024; // far more than a legal message can need

const RESEND_URL = "https://api.resend.com/emails";
const EMAIL_FROM = "onboarding@resend.dev";
const SOMETHING_WRONG = "Something went wrong. Please try again.";

// The three chat limits, all checked here in the Worker:
const CHAT_MAX = 500; // longest visitor message, in characters
const REPLY_MAX_WORDS = 150; // longest answer, in words
const CHAT_MAX_MESSAGES = 10; // most visitor messages in one conversation
const CONVERSATION_FULL =
  "This conversation has reached its limit of 10 messages. Reload the page to start a new one.";

const HISTORY_TEXT_MAX = 2000; // longest earlier assistant answer accepted back, in characters
const REPLY_MAX = 2000; // longest answer passed back to the page, in characters (a second safety net)

// How Google Gemini is asked (from Google's documentation for models.generateContent):
// POST to the model's :generateContent address, the key in the x-goog-api-key header (never in
// the address), the whole conversation in "contents", the rules in "system_instruction".
// The main model. Google lists it as stable, with no shutdown date; it is free on the free tier
// and cheaper than 3.8 Flash on paid plans.
const GEMINI_MODEL = "gemini-3.5-flash-lite";
// Tried once, only if GEMINI_MODEL is still busy (or too slow) after its own retry.
const GEMINI_FALLBACK_MODEL = "gemini-3.8-flash";
const GEMINI_MAX_OUTPUT_TOKENS = 1024; // keeps answers short and the cost small
// Both models accept "low". (gemini-3.8-flash does not accept "minimal": it returns an error.)
const GEMINI_THINKING_LEVEL = "low";
const GEMINI_TIMEOUT_MS = 10000; // how long to wait for one try (a normal answer takes a few seconds)
// Google answers these when it is busy or briefly unavailable, so one more try can work.
// Anything else (a bad key, a bad request) would fail the same way again, so it is not retried.
const GEMINI_RETRY_STATUSES = new Set([408, 429, 500, 502, 503, 504]);
const GEMINI_RETRY_PAUSE_MS = 1500; // short pause before the one retry (a little random time is added)
const GEMINI_BLOCKED = new Set(["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII", "RECITATION", "OTHER"]);
// When Google's safety checks block a question, the visitor gets the same off-topic sentence.
const CANT_ANSWER = OFF_TOPIC;

// The off-topic sentence without capitals, punctuation or extra spaces, to spot it in a reply.
function plainWords(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
const OFF_TOPIC_WORDS = plainWords(OFF_TOPIC);

function text(status, body, extraHeaders) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", ...extraHeaders },
  });
}

function notFound() {
  return text(404, "Not found");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

// Answer the contact form: JSON for the page's own script (or other programs),
// a small web page for a plain form post.
function contactReply(request, status, heading, lines, extraHeaders) {
  const headers = { "cache-control": "no-store", ...extraHeaders };
  const wantsJson =
    (request.headers.get("accept") || "").includes("application/json") ||
    (request.headers.get("content-type") || "").includes("application/json");
  if (wantsJson) {
    return new Response(JSON.stringify({ ok: status === 200, message: heading, details: lines }), {
      status,
      headers: { ...headers, "content-type": "application/json; charset=utf-8" },
    });
  }
  const items = lines.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(heading)}</title>
<style>body{font-family:system-ui,sans-serif;max-width:36rem;margin:3rem auto;padding:0 1rem;line-height:1.5}</style>
</head><body>
<h1>${escapeHtml(heading)}</h1>
${items ? `<ul>${items}</ul>` : ""}
<p><a href="/">&larr; Back to the page</a></p>
</body></html>`;
  return new Response(html, {
    status,
    headers: { ...headers, "content-type": "text/html; charset=utf-8" },
  });
}

// Read the body, but give up if it grows past MAX_BODY_BYTES.
async function readBody(request) {
  const declared = Number(request.headers.get("content-length"));
  if (declared > MAX_BODY_BYTES) return { tooBig: true };
  if (!request.body) return { text: "" };

  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return { tooBig: true };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { text: new TextDecoder().decode(bytes) };
}

// Turn the request body into { name, email, message, website }, or null if unreadable.
// Only these four boxes are ever read, so nothing else in the request can matter.
function parseFields(contentType, body) {
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const params = new URLSearchParams(body);
    const fields = {};
    for (const key of [...FIELDS.map((f) => f.key), HONEYPOT]) {
      if (params.has(key)) fields[key] = params.get(key);
    }
    return fields;
  }
  if (contentType.includes("application/json")) {
    try {
      const data = JSON.parse(body);
      return data && typeof data === "object" && !Array.isArray(data) ? data : null;
    } catch (error) {
      return null;
    }
  }
  return undefined; // unsupported kind of request
}

// Count characters the way a person does (an emoji is one character).
function characterCount(value) {
  return Array.from(value).length;
}

// One address only: no spaces, commas, semicolons or angle brackets, so nothing extra
// can be tucked into the Reply-To line.
const EMAIL_SHAPE = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

// Returns { robot } or { problems } or { clean: { name, email, message } }.
function checkFields(fields) {
  // A filled-in hidden box means a robot.
  const trap = fields[HONEYPOT];
  if (trap !== undefined && trap !== null && trap !== "") {
    return { robot: true };
  }

  const problems = [];
  const clean = {};
  for (const { key, label, max } of FIELDS) {
    const value = fields[key];
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (trimmed === "") {
      problems.push(`${label} is empty.`);
    } else if (characterCount(trimmed) > max) {
      problems.push(`${label} is too long: the limit is ${max.toLocaleString("en-US")} characters.`);
    } else {
      clean[key] = trimmed;
    }
  }
  if (clean.email && !EMAIL_SHAPE.test(clean.email)) {
    problems.push("Email does not look like an email address.");
  }
  return problems.length > 0 ? { problems } : { clean };
}

// A single line for the subject: no line breaks, not too long.
function oneLine(value, max) {
  return Array.from(value.replace(/\s+/g, " ").trim()).slice(0, max).join("");
}

// An error whose message was written by this file, so it is safe to put in the log.
class SendError extends Error {}

// Send the message with Resend. Throws if anything goes wrong.
async function sendEmail(env, { name, email, message }) {
  const apiKey = env && env.RESEND_API_KEY;
  const owner = env && typeof env.CONTACT_TO === "string" ? env.CONTACT_TO.trim() : "";
  if (!apiKey || !owner) {
    throw new SendError("RESEND_API_KEY or CONTACT_TO is not set");
  }

  const payload = {
    from: EMAIL_FROM,
    to: [owner], // only ever the saved address, never anything from the form
    reply_to: email,
    subject: `New message from ${oneLine(name, 60)}`,
    text: `New message from your website contact form\n\nName: ${name}\nEmail: ${email}\n\n${message}\n`,
  };

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) {
    throw new SendError(`Resend answered with status ${response.status}`);
  }
}

async function handleContact(request, env) {
  if (request.method !== "POST") {
    return contactReply(request, 405, "This address only accepts the contact form.", [], { allow: "POST" });
  }

  const body = await readBody(request);
  if (body.tooBig) {
    return contactReply(request, 413, "Message refused.", ["The request is too large."]);
  }

  const contentType = (request.headers.get("content-type") || "").toLowerCase();
  const fields = parseFields(contentType, body.text);
  if (fields === undefined) {
    return contactReply(request, 415, "Message refused.", ["The form was sent in a format this page does not accept."]);
  }
  if (fields === null) {
    return contactReply(request, 400, "Message refused.", ["The form could not be read."]);
  }

  const result = checkFields(fields);
  if (result.robot) {
    // Say nothing about why, so robots learn nothing.
    return contactReply(request, 400, "Message refused.", []);
  }
  if (result.problems) {
    return contactReply(request, 400, "Message refused.", result.problems);
  }

  try {
    await sendEmail(env, result.clean);
  } catch (error) {
    // Log only what is safe: our own wording, or just the kind of error (never the key,
    // the address or the message). The visitor is told nothing more.
    console.error(
      "Contact email failed:",
      error instanceof SendError ? error.message : (error && error.name) || "unknown error"
    );
    return contactReply(request, 502, SOMETHING_WRONG, []);
  }

  return contactReply(request, 200, "Thank you!", ["Your message has been sent."]);
}

// Turn an answer into plain text: remove the formatting marks Gemini sometimes adds
// (Markdown such as **bold**, # headings, `code`, [links](url), and any HTML tags), so the
// chat box shows clean words instead of stray symbols. Line breaks are kept.
function toPlainText(text) {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/```[a-zA-Z0-9_-]*\n?/g, "") // code fence markers
    .replace(/<\/?[a-zA-Z][^>]*>/g, "") // HTML tags
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1") // images -> their description
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1 ($2)") // links -> "text (address)"
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, "") // headings
    .replace(/^[ \t]{0,3}>[ \t]?/gm, "") // quotes
    .replace(/^[ \t]{0,3}([-*_])([ \t]*\1){2,}[ \t]*$/gm, "") // horizontal lines
    .replace(/^([ \t]*)[*+][ \t]+/gm, "$1- ") // "* item" -> "- item"
    .replace(/\*\*([^*\n]+)\*\*/g, "$1") // **bold**
    .replace(/__([^_\n]+)__/g, "$1") // __bold__
    .replace(/(^|[^*\w])\*([^*\s][^*\n]*?)\*(?=[^*\w]|$)/gm, "$1$2") // *italic*
    .replace(/(^|[^_\w])_([^_\s][^_\n]*?)_(?=[^_\w]|$)/gm, "$1$2") // _italic_
    .replace(/`([^`\n]+)`/g, "$1") // `code`
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Keep an answer to at most `max` words. A longer one is cut at the end of its last full
// sentence within the limit (if that keeps at least half of it), otherwise after `max` words
// with "…" added. An answer within the limit is returned unchanged.
function limitWords(text, max) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= max) return text;
  const cut = words.slice(0, max).join(" ");
  let sentenceEnd = -1;
  const ends = /[.!?]["')\]]*(?=\s|$)/g;
  let match;
  while ((match = ends.exec(cut)) !== null) sentenceEnd = match.index + match[0].length;
  if (sentenceEnd >= cut.length / 2) return cut.slice(0, sentenceEnd);
  return cut + "…";
}

// The chat box always gets JSON back.
function chatReply(status, message, extra) {
  return new Response(JSON.stringify({ ok: status === 200, message, ...extra }), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...(status === 405 ? { allow: "POST" } : {}),
    },
  });
}

// The earlier messages of the conversation, as sent by the page: [{ role, text }, ...].
// Returns { turns } in the shape Gemini wants, { full } if the visitor has already sent
// CHAT_MAX_MESSAGES messages, or { error }. Gemini needs the conversation to alternate between
// the visitor ("user") and the assistant ("model"), so anything else is refused.
function parseHistory(value) {
  if (value === undefined || value === null) return { turns: [] };
  if (!Array.isArray(value)) return { error: "The earlier messages are not valid." };

  // Every earlier visitor message is followed by an answer, so half the list is the number of
  // messages already sent. The new message would be one more.
  if (Math.ceil(value.length / 2) >= CHAT_MAX_MESSAGES) return { full: true };

  const turns = [];
  for (let i = 0; i < value.length; i++) {
    const item = value[i];
    const role = i % 2 === 0 ? "user" : "model";
    const text = item && typeof item.text === "string" ? item.text.trim() : "";
    const limit = role === "user" ? CHAT_MAX : HISTORY_TEXT_MAX;
    if (!item || item.role !== role || text === "" || characterCount(text) > limit) {
      return { error: "The earlier messages are not valid." };
    }
    turns.push({ role, parts: [{ text }] });
  }
  if (turns.length % 2 !== 0) return { error: "The earlier messages are not valid." };
  return { turns };
}

// Wait a little (plus up to half a second of random time, so many visitors do not retry together).
function pause(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms + Math.floor(Math.random() * 500)));
}

// Google's error answers carry a short status word such as UNAVAILABLE or RESOURCE_EXHAUSTED.
// Return it as " (WORD)" for the log, but only if it is a plain capital-letters word: nothing
// else from Google's answer is ever logged.
async function googleErrorWord(response) {
  try {
    const data = await response.json();
    const word = data && data.error && data.error.status;
    return typeof word === "string" && /^[A-Z_]{3,40}$/.test(word) ? ` (${word})` : "";
  } catch (error) {
    return "";
  }
}

// A short, safe name for the kind of error (never its message, which could contain anything).
function errorKind(error) {
  const name = error && error.name;
  return typeof name === "string" && /^[A-Za-z]{3,40}$/.test(name) ? name : "unknown";
}

// Ask one model. If allowed, and Google is busy or the network blips, wait a moment and ask that
// model once more. Returns { response } on success, or { failed: true, busy, summary } where
// "busy" (busy, slow or unreachable) means another model might still manage, and "summary"
// is safe to put in the log.
async function callGeminiModel(model, apiKey, body, allowRetry) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  let retried = false;
  for (;;) {
    let response;
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "x-goog-api-key": apiKey, // the key travels only in this header, never in the address
          "content-type": "application/json",
        },
        body,
        signal: AbortSignal.timeout(GEMINI_TIMEOUT_MS),
      });
    } catch (error) {
      // Brief network trouble is worth one more try on the same model. A timeout is not (it
      // already took the full wait), but a model that is too slow counts as busy, so the
      // fallback model gets its turn.
      const timedOut = error && (error.name === "TimeoutError" || error.name === "AbortError");
      if (allowRetry && !retried && !timedOut) {
        retried = true;
        console.warn(`${model} could not be reached; trying once more`);
        await pause(GEMINI_RETRY_PAUSE_MS);
        continue;
      }
      return { failed: true, busy: true, summary: `error ${errorKind(error)}${retried ? " after one retry" : ""}` };
    }
    if (response.ok) return { response };

    const word = await googleErrorWord(response);
    const busy = GEMINI_RETRY_STATUSES.has(response.status);
    if (allowRetry && !retried && busy) {
      retried = true;
      console.warn(`${model} is busy (status ${response.status}${word}); trying once more`);
      await pause(GEMINI_RETRY_PAUSE_MS);
      continue;
    }
    return { failed: true, busy, summary: `status ${response.status}${word}${retried ? " after one retry" : ""}` };
  }
}

// Ask Gemini and return the answer text. Throws SendError if anything goes wrong.
// Returns CANT_ANSWER if Gemini declined to answer (blocked by its safety checks).
async function askGemini(env, history, message) {
  const apiKey = env && env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new SendError("GEMINI_API_KEY is not set");
  }

  const body = JSON.stringify({
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [...history, { role: "user", parts: [{ text: message }] }],
    generationConfig: {
      maxOutputTokens: GEMINI_MAX_OUTPUT_TOKENS,
      thinkingConfig: { thinkingLevel: GEMINI_THINKING_LEVEL },
    },
  });

  // The main model first (with its one retry). If it is still busy, the fallback model gets one
  // try. Errors that would fail the same way again (a bad key, a bad request) are not passed on.
  let result = await callGeminiModel(GEMINI_MODEL, apiKey, body, true);
  if (result.failed && result.busy) {
    console.warn(`${GEMINI_MODEL} is still busy; trying ${GEMINI_FALLBACK_MODEL}`);
    const fallback = await callGeminiModel(GEMINI_FALLBACK_MODEL, apiKey, body, false);
    if (fallback.failed) {
      throw new SendError(`${GEMINI_MODEL}: ${result.summary}; ${GEMINI_FALLBACK_MODEL}: ${fallback.summary}`);
    }
    console.warn(`Answered by the fallback model ${GEMINI_FALLBACK_MODEL}`);
    result = fallback;
  } else if (result.failed) {
    throw new SendError(`${GEMINI_MODEL}: ${result.summary}`);
  }
  const response = result.response;

  let data;
  try {
    data = await response.json();
  } catch (error) {
    throw new SendError("Gemini's answer could not be read");
  }

  const candidate = data && Array.isArray(data.candidates) ? data.candidates[0] : undefined;
  const parts = candidate && candidate.content && Array.isArray(candidate.content.parts) ? candidate.content.parts : [];
  const answer = parts
    .filter((part) => part && typeof part.text === "string" && part.thought !== true)
    .map((part) => part.text)
    .join("")
    .trim();

  if (answer === "") {
    const blockReason = data && data.promptFeedback && data.promptFeedback.blockReason;
    const finishReason = candidate && candidate.finishReason;
    if (blockReason || GEMINI_BLOCKED.has(finishReason)) {
      return CANT_ANSWER;
    }
    throw new SendError("Gemini returned no text");
  }
  // If the model gave the off-topic sentence but added anything around it (or changed its
  // capitals or punctuation), send exactly the sentence and nothing else.
  if (plainWords(answer).includes(OFF_TOPIC_WORDS)) {
    return OFF_TOPIC;
  }
  const plain = toPlainText(answer);
  if (plain === "") {
    throw new SendError("Gemini's answer had no words once formatting was removed");
  }
  return Array.from(limitWords(plain, REPLY_MAX_WORDS)).slice(0, REPLY_MAX).join("");
}

async function handleChat(request, env) {
  if (request.method !== "POST") {
    return chatReply(405, "This address only accepts chat messages.");
  }

  const body = await readBody(request);
  if (body.tooBig) {
    return chatReply(413, "Message refused.", { details: ["The message is too large."] });
  }

  const contentType = (request.headers.get("content-type") || "").toLowerCase();
  const fields = parseFields(contentType, body.text);
  if (fields === undefined) {
    return chatReply(415, "Message refused.", { details: ["The message was sent in a format this page does not accept."] });
  }
  if (fields === null) {
    return chatReply(400, "Message refused.", { details: ["The message could not be read."] });
  }

  const value = fields.message;
  const message = typeof value === "string" ? value.trim() : "";
  if (message === "") {
    return chatReply(400, "Message refused.", { details: ["Message is empty."] });
  }
  if (characterCount(message) > CHAT_MAX) {
    return chatReply(400, "Message refused.", {
      details: [`Message is too long: the limit is ${CHAT_MAX.toLocaleString("en-US")} characters.`],
    });
  }

  const history = parseHistory(fields.history);
  if (history.full) {
    return chatReply(400, "Message refused.", { details: [CONVERSATION_FULL] });
  }
  if (history.error) {
    return chatReply(400, "Message refused.", { details: [history.error] });
  }

  let reply;
  try {
    reply = await askGemini(env, history.turns, message);
  } catch (error) {
    // Log only what is safe: our own wording, or just the kind of error (never the key or
    // anyone's message). The visitor is told nothing more.
    console.error(
      "Chat answer failed:",
      error instanceof SendError ? error.message : (error && error.name) || "unknown error"
    );
    return chatReply(502, SOMETHING_WRONG);
  }

  return chatReply(200, "Message received.", { reply });
}

// Send a video from this folder, whole or one piece of it (see point 4 at the top).
async function serveVideo(request, env) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return notFound();
  }
  // Ask the folder for the whole file (without the visitor's Range header).
  const file = await env.ASSETS.fetch(new Request(request.url, { method: "GET" }));
  if (!file.ok) {
    return notFound();
  }
  const bytes = await file.arrayBuffer();
  const total = bytes.byteLength;

  const headers = new Headers();
  headers.set("content-type", file.headers.get("content-type") || "video/mp4");
  headers.set("accept-ranges", "bytes");
  headers.set("cache-control", "public, max-age=3600");
  const etag = file.headers.get("etag");
  if (etag) headers.set("etag", etag);

  // Only a single piece is supported ("bytes=start-end", "bytes=start-" or "bytes=-last");
  // anything else gets the whole file, which is always allowed.
  const range = request.headers.get("range");
  const m = range && range.match(/^bytes=(\d*)-(\d*)$/);
  if (!m || (m[1] === "" && m[2] === "")) {
    headers.set("content-length", String(total));
    return new Response(request.method === "HEAD" ? null : bytes, { status: 200, headers });
  }

  let start;
  let end;
  if (m[1] === "") {
    // "bytes=-500": the last 500 bytes
    start = Math.max(0, total - Number(m[2]));
    end = total - 1;
  } else {
    start = Number(m[1]);
    end = m[2] === "" ? total - 1 : Math.min(Number(m[2]), total - 1);
  }
  if (start >= total || start > end) {
    headers.set("content-range", `bytes */${total}`);
    return new Response(null, { status: 416, headers });
  }

  headers.set("content-range", `bytes ${start}-${end}/${total}`);
  headers.set("content-length", String(end - start + 1));
  return new Response(request.method === "HEAD" ? null : bytes.slice(start, end + 1), {
    status: 206,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    if (pathname.endsWith(".mp4") && env.ASSETS) {
      return serveVideo(request, env);
    }

    if (pathname === "/contact") {
      return handleContact(request, env);
    }

    if (pathname === "/chat") {
      return handleChat(request, env);
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      return notFound();
    }

    const match = pathname.match(/^\/assets\/([^/]+)$/);
    if (!match || !SHARED_FILES.has(match[1])) {
      return notFound();
    }

    let upstream;
    try {
      upstream = await fetch(CLASS_ASSETS + match[1], { method: request.method });
    } catch (error) {
      return text(502, "Could not reach the class site");
    }

    if (!upstream.ok) {
      return notFound();
    }

    const headers = new Headers();
    headers.set(
      "content-type",
      upstream.headers.get("content-type") || "application/octet-stream"
    );
    headers.set("cache-control", "public, max-age=300");
    return new Response(request.method === "HEAD" ? null : upstream.body, {
      status: 200,
      headers,
    });
  },
};
