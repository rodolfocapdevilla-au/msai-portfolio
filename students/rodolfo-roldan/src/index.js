// My Worker. It serves my page files and sends the contact form to my inbox with Resend.
// Secrets (set in the Cloudflare dashboard, read here as env.NAME):
//   RESEND_API_KEY  the Resend key
//   CONTACT_TO      the one address that receives every message

const LIMITS = { name: 100, email: 200, message: 5000 };
const MAX_BODY_CHARS = 20000; // anything bigger than this is not a normal message
const FROM = "onboarding@resend.dev";
const SUBJECT = "New message from my website";
const GENERIC_ERROR = "Something went wrong. Please try again.";

function reply(status, body, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders },
  });
}

const reject = (error, status = 400) => reply(status, { ok: false, error });

// Counts what a person sees as characters (an emoji counts as one).
const length = (text) => Array.from(text).length;

// One plain address: no spaces, commas, brackets or line breaks.
const EMAIL_SHAPE = /^[^\s@,;<>()"]+@[^\s@,;<>()"]+\.[^\s@,;<>()"]+$/;

async function sendWithResend(env, { name, email, message }) {
  if (!env.RESEND_API_KEY || !env.CONTACT_TO) throw new Error("missing secrets");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [env.CONTACT_TO], // always my own address, never one typed in the form
      reply_to: email, // so I can answer the visitor directly
      subject: SUBJECT,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}\n`, // plain text only
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`resend answered ${response.status}`);
}

async function handleContact(request, env) {
  if (request.method !== "POST") {
    return reply(405, { ok: false, error: "Use POST." }, { Allow: "POST" });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_CHARS) return reject("The message is too large.", 413);

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return reject("The request could not be read.");
  }
  if (data === null || typeof data !== "object" || Array.isArray(data)) {
    return reject("The request could not be read.");
  }

  // The trap box: people never see it, so only robots fill it.
  if (data.website !== undefined && data.website !== "") {
    return reject("Message rejected.");
  }

  const fields = {};
  for (const key of ["name", "email", "message"]) {
    const value = data[key];
    if (typeof value !== "string" || value.trim() === "") {
      return reject(`Please fill in the ${key} box.`);
    }
    fields[key] = value.trim();
  }

  for (const key of ["name", "email", "message"]) {
    if (length(fields[key]) > LIMITS[key]) {
      return reject(`The ${key} is too long (${LIMITS[key]} characters at most).`);
    }
  }

  if (!EMAIL_SHAPE.test(fields.email)) {
    return reject("Please enter a valid email address.");
  }

  try {
    await sendWithResend(env, fields);
  } catch (err) {
    console.error("contact form: sending failed:", err && err.message); // never log secrets or the message
    return reply(500, { ok: false, error: GENERIC_ERROR });
  }
  return reply(200, { ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/contact") return handleContact(request, env);
    return env.ASSETS.fetch(request);
  },
};
