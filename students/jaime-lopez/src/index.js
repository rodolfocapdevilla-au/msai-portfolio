// Cloudflare first serves the files in this folder (index.html, photo.jpg, resume.pdf, images).
// This code runs only when a request does not match one of those files.

// The class site's shared files, which my page links as ../../assets/...
const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const SHARED_FILES = ["style.css", "feedback.js"];

// ---- Contact form rules ----
// Longest text allowed in each box (counted in characters, after removing spaces at the ends).
const LIMITS = { name: 100, email: 200, message: 5000 };
// Hidden box that people never see. Only robots fill it in.
const HONEYPOT_FIELD = "website";
// Biggest request accepted at all (in bytes).
const MAX_BODY_BYTES = 64 * 1024;
// The class site (GitHub Pages) is allowed to read the answer when it sends the form here.
const ALLOWED_ORIGINS = ["https://rodolfocapdevilla-au.github.io"];

// ---- Email (Resend) ----
// The sender is fixed. The receiver is ALWAYS the CONTACT_TO setting saved in Cloudflare,
// never an address typed in the form. The Resend key is the RESEND_API_KEY secret.
const EMAIL_FROM = "onboarding@resend.dev";
const RESEND_URL = "https://api.resend.com/emails";

const FAILED_MESSAGE = "Something went wrong. Please try again.";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // The contact form sends its message here.
    if (url.pathname === "/contact") {
      return handleContact(request, env);
    }

    // On Cloudflare my page is at the top of the site, so ../../assets/style.css
    // reaches this code as /assets/style.css. Only these two files are passed along.
    const match = url.pathname.match(/^\/assets\/([^/]+)$/);
    if (match && SHARED_FILES.includes(match[1]) && (request.method === "GET" || request.method === "HEAD")) {
      const upstream = await fetch(CLASS_ASSETS + match[1]);
      return new Response(upstream.body, {
        status: upstream.status,
        headers: upstream.headers,
      });
    }

    // Everything else: not found.
    return new Response("Not found", { status: 404 });
  },
};

// Checks the message, sends it by email, and answers.
// The answer is a small JSON note when my page asks for it (so the page can show a thank-you
// where the form was), and a small web page when the form is sent without JavaScript.
async function handleContact(request, env) {
  const wantsJson = (request.headers.get("accept") || "").includes("application/json");
  const reply = (status, title, lines, extraHeaders = {}) => {
    const headers = { ...corsHeaders(request), ...extraHeaders };
    return wantsJson ? jsonAnswer(status, lines, headers) : resultPage(status, title, lines, headers);
  };

  if (request.method !== "POST") {
    return reply(405, "Method not allowed", ["Please use the contact form on my page."], { Allow: "POST" });
  }

  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) {
    return reply(413, "Message rejected", ["The message is too big."]);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(400, "Message rejected", ["The form could not be read."]);
  }

  // Hidden box: if it has anything in it, a robot filled it. Reject without saying why.
  const trap = form.get(HONEYPOT_FIELD);
  if (trap !== null && trap !== "") {
    return reply(400, "Message rejected", ["The message could not be accepted."]);
  }

  const problems = [];
  const labels = { name: "Name", email: "Email", message: "Message" };
  const clean = {};
  for (const field of Object.keys(LIMITS)) {
    const raw = form.get(field);
    if (typeof raw !== "string" || raw.trim() === "") {
      problems.push(`${labels[field]} is empty.`);
      continue;
    }
    clean[field] = raw.trim();
    if ([...clean[field]].length > LIMITS[field]) {
      problems.push(`${labels[field]} is too long (the limit is ${LIMITS[field]} characters).`);
    }
  }
  // The visitor's email becomes the Reply-To, so it must look like one address.
  if (clean.email && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(clean.email)) {
    problems.push("Email does not look like an email address.");
  }

  if (problems.length > 0) {
    return reply(400, "Message rejected", problems);
  }

  // Every check passed: send the email. Any failure shows the same simple answer.
  try {
    await sendEmail(env, clean);
  } catch (error) {
    // Log only what went wrong, never the message, the address or the key.
    console.error("Contact email failed:", error.message);
    return reply(500, "Something went wrong", [FAILED_MESSAGE]);
  }

  return reply(200, "Thank you", ["Thank you. Your message was sent."]);
}

// Sends the message to me with Resend. Plain text only.
async function sendEmail(env, { name, email, message }) {
  const key = (env.RESEND_API_KEY || "").trim();
  const to = (env.CONTACT_TO || "").trim();
  if (!key || !to) {
    throw new Error("RESEND_API_KEY or CONTACT_TO is not set");
  }

  const response = await fetch(RESEND_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      "User-Agent": "modulo-5-contact-form",
    },
    body: JSON.stringify({
      from: EMAIL_FROM,
      to: [to],
      reply_to: email,
      subject: `Contact form: ${name.replace(/\s+/g, " ").slice(0, 100)}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    }),
  });

  if (!response.ok) {
    throw new Error(`Resend answered with status ${response.status}`);
  }
}

// Lets the class site read the answer. Only the origins listed above.
function corsHeaders(request) {
  const origin = request.headers.get("origin");
  if (origin && ALLOWED_ORIGINS.includes(origin)) {
    return { "Access-Control-Allow-Origin": origin, Vary: "Origin" };
  }
  return {};
}

// The answer for my page's script: { ok, message, problems }.
function jsonAnswer(status, lines, headers) {
  const ok = status >= 200 && status < 300;
  const body = ok ? { ok, message: lines[0] } : { ok, message: lines[0], problems: lines };
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}

// A small page for the visitor. It only shows fixed text, never what the visitor typed.
function resultPage(status, title, lines, extraHeaders = {}) {
  const items = lines.map((line) => `<li>${line}</li>`).join("");
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
  body{font-family:Inter,-apple-system,"Segoe UI",Arial,sans-serif;max-width:560px;margin:48px auto;padding:0 24px;color:#111;line-height:1.6}
  h1{font-size:28px;margin:0 0 16px}
  a{color:#1E6FE0}
</style>
</head>
<body>
<h1>${title}</h1>
<ul>${items}</ul>
<p><a href="javascript:history.back()">Go back</a></p>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}
