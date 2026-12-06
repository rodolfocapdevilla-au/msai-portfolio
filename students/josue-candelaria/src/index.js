// Cloudflare first serves the files in this folder (index.html, the pictures,
// photo.jpg and the public résumé PDF). This code runs only when a request
// does not match one of those files.

// The class site's shared files, which my page links as ../../assets/...
const CLASS_ASSETS = "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/";
const SHARED_FILES = ["style.css", "feedback.js"];

// Contact form limits, counted in characters.
const LIMITS = { name: 100, email: 200, message: 5000 };
// A form this size is far bigger than any real message; refuse it unread.
const MAX_BODY_BYTES = 100000;

// Resend, the service that sends the email. Mail always goes out from this address.
const RESEND_URL = "https://api.resend.com/emails";
const MAIL_FROM = "onboarding@resend.dev";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // The contact form posts here.
    if (url.pathname === "/contact") {
      return handleContact(request, env);
    }

    // On Cloudflare my page is at the top of the site, so ../../assets/style.css
    // reaches this code as /assets/style.css.
    const match = url.pathname.match(/^\/assets\/([^/]+)$/);
    if (match && SHARED_FILES.includes(match[1])) {
      const upstream = await fetch(CLASS_ASSETS + match[1]);
      return new Response(upstream.body, {
        status: upstream.status,
        headers: {
          "Content-Type": upstream.headers.get("Content-Type") || "text/plain",
          "Cache-Control": "public, max-age=300",
        },
      });
    }

    // Everything else: not found.
    return new Response("Not found", { status: 404 });
  },
};

// ---------------------------------------------------------------------------
// Contact form. A message is refused when
//   - a box is empty (a box with only spaces counts as empty),
//   - the name is over 100 characters, the email over 200, the message over 5,000,
//   - the email is not shaped like an address (it becomes the Reply-To),
//   - or the hidden "website" box is filled in. People never see that box,
//     so only robots fill it.
// A good message is emailed with Resend, as plain text, FROM onboarding@resend.dev,
// ALWAYS TO the address saved in Cloudflare as CONTACT_TO (never to anything that comes
// from the form), with the visitor's email as Reply-To. The API key is saved in Cloudflare
// as RESEND_API_KEY. Neither is written in this file. Nothing is saved, and nothing the
// visitor typed is written to the logs.
// ---------------------------------------------------------------------------
async function handleContact(request, env) {
  if (request.method !== "POST") {
    return answer(request, 405, "Not allowed", "Please use the contact form on my page.", [], { Allow: "POST" });
  }

  // Read the body, but stop as soon as it is too big.
  const body = await readLimited(request, MAX_BODY_BYTES);
  if (body === null) {
    return answer(request, 413, "Message refused", "That message is too big.");
  }

  let form;
  try {
    form = await new Response(body, {
      headers: { "Content-Type": request.headers.get("Content-Type") || "" },
    }).formData();
  } catch {
    return answer(request, 400, "Message refused", "That was not a contact form.");
  }

  // Robot check first. Anything in the hidden box, even a file, is refused,
  // and the answer says nothing about why.
  const trap = form.get("website");
  if (trap !== null && trap !== "") {
    return answer(request, 400, "Message refused", "Your message could not be sent.");
  }

  const problems = [];
  check(problems, "Name", form.get("name"), LIMITS.name);
  check(problems, "Email", form.get("email"), LIMITS.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  check(problems, "Message", form.get("message"), LIMITS.message);
  if (problems.length > 0) {
    return answer(request, 400, "Message refused", "Please fix this and try again.", problems);
  }

  const name = form.get("name").trim();
  const email = form.get("email").trim();
  const message = form.get("message").trim();

  if (!(await sendEmail(env, name, email, message))) {
    return answer(request, 502, "Something went wrong", "Something went wrong. Please try again.");
  }
  return answer(request, 200, "Thank you", "Your message has been sent.");
}

// Sends the email. Returns true only when Resend accepts it.
async function sendEmail(env, name, email, message) {
  if (!env || !env.RESEND_API_KEY || !env.CONTACT_TO) {
    console.error("contact form: RESEND_API_KEY or CONTACT_TO is not set in Cloudflare");
    return false;
  }

  const text = [
    "New message from the contact form on your page.",
    "",
    `Name: ${oneLine(name)}`,
    `Email: ${oneLine(email)}`,
    "",
    "Message:",
    message,
  ].join("\n");

  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
        "User-Agent": "josue-candelaria-contact-form",
      },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: `New message from ${oneLine(name)}`,
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      // Only the status and Resend's error name are logged: never the visitor's words.
      let kind = "";
      try {
        kind = String((await response.json()).name || "");
      } catch {
        // no readable error body
      }
      console.error(`contact form: Resend answered ${response.status} ${kind}`.trim());
      return false;
    }
    return true;
  } catch {
    console.error("contact form: could not reach Resend");
    return false;
  }
}

// Turns anything into a single line: no line breaks or control characters.
function oneLine(value) {
  return value.replace(/[\x00-\x1F\x7F]+/g, " ").replace(/\s+/g, " ").trim();
}

// Adds a problem to the list when a box is empty or too long (or the wrong shape).
function check(problems, label, value, max, shape) {
  const text = typeof value === "string" ? value.trim() : "";
  if (text === "") {
    problems.push(`${label} is empty.`);
  } else if ([...text].length > max) {
    problems.push(`${label} is longer than ${max.toLocaleString("en-US")} characters.`);
  } else if (shape && !shape.test(text)) {
    problems.push(`${label} is not a valid address.`);
  }
}

// Reads the request body, giving up (null) when it goes over the limit.
async function readLimited(request, max) {
  if (!request.body) return new Blob([]);
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  return new Blob(chunks);
}

// The answer. The contact script on my page asks for JSON; without JavaScript the browser
// gets a small page instead. It never repeats what the person typed.
function answer(request, status, title, message, details = [], extraHeaders = {}) {
  const headers = { "Cache-Control": "no-store", ...extraHeaders };

  if ((request.headers.get("Accept") || "").includes("application/json")) {
    return new Response(JSON.stringify({ ok: status === 200, message, details }), {
      status,
      headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
    });
  }

  const items = [message, ...details].map((line) => `<p>${line}</p>`).join("");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title></head>
<body style="font-family:Inter,system-ui,sans-serif;max-width:560px;margin:15vh auto;padding:0 24px;line-height:1.6;color:#111">
<h1 style="font-size:28px">${title}</h1>
${items}
<p><a href="/#contact" style="color:#1E6FE0">&larr; Back to my page</a></p>
</body></html>`;
  return new Response(html, {
    status,
    headers: { ...headers, "Content-Type": "text/html; charset=utf-8" },
  });
}
