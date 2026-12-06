// Limits for the chat box, all checked on the server.
//
// Conversation limit: the Worker keeps no memory between messages, so after each answer
// it gives the page a small signed "ticket" saying how many messages this conversation
// has used. The page sends it back with the next message. The signature uses a key only
// the server can compute, so the number cannot be changed. Reloading the page starts a
// new conversation (no ticket = a new one).

export const MAX_CONVERSATION_MESSAGES = 10;
const CONVERSATION_HOURS = 6;
const enc = new TextEncoder();

// A signing key made from a server secret (never sent anywhere, never logged).
async function signingKey(secret) {
  const base = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const derived = await crypto.subtle.sign("HMAC", base, enc.encode("chat-conversation-v1"));
  return crypto.subtle.importKey(
    "raw", derived, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]
  );
}

function toBase64Url(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text) {
  const s = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(s, (c) => c.charCodeAt(0));
}

// Makes a ticket for { id, n, exp }: n = messages used so far, exp = when it runs out.
export async function makeConversationTicket(secret, data) {
  const payload = toBase64Url(enc.encode(JSON.stringify(data)));
  const sig = await crypto.subtle.sign("HMAC", await signingKey(secret), enc.encode(payload));
  return payload + "." + toBase64Url(sig);
}

// Reads a ticket. No ticket, or an old one that ran out = a new conversation.
// A ticket that was changed or is broken = { ok: false }.
export async function readConversationTicket(secret, ticket, now = Date.now()) {
  const fresh = { ok: true, data: { id: crypto.randomUUID(), n: 0, exp: now + CONVERSATION_HOURS * 3600 * 1000 } };
  if (!ticket) return fresh;

  try {
    const [payload, sig] = ticket.split(".");
    if (!payload || !sig) return { ok: false };
    const valid = await crypto.subtle.verify(
      "HMAC", await signingKey(secret), fromBase64Url(sig), enc.encode(payload)
    );
    if (!valid) return { ok: false };

    const data = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (typeof data.id !== "string" || !Number.isInteger(data.n) || data.n < 0 || typeof data.exp !== "number") {
      return { ok: false };
    }
    if (data.exp <= now) return fresh;
    return { ok: true, data };
  } catch {
    return { ok: false };
  }
}

// Makes a reply plain text: removes code blocks' backticks and formatting marks
// (Markdown like **bold**, `code`, # headings) so it never shows as code.
export function toPlainText(text) {
  return text
    .replace(/```[a-zA-Z0-9_-]*\n?/g, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/`/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/^\s*[*+]\s+/gm, "- ")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, "$1 ($2)")
    .replace(/<[^>]+>/g, "")
    .trim();
}

// Cuts a reply to at most `max` words, adding "…" if it had to cut.
export function limitWords(text, max) {
  const words = text.trim().split(/\s+/);
  if (words.length <= max) return text.trim();
  return words.slice(0, max).join(" ").replace(/[,;:.!?]+$/, "") + "…";
}
