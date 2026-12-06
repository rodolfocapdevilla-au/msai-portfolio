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

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // The contact form sends its message here.
    if (url.pathname === "/contact") {
      return handleContact(request);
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

// Checks the message and answers with a small page.
// It does NOT send an email and it does NOT save the message anywhere.
async function handleContact(request) {
  if (request.method !== "POST") {
    return resultPage(405, "Method not allowed", ["Please use the contact form on my page."], { Allow: "POST" });
  }

  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) {
    return resultPage(413, "Message rejected", ["The message is too big."]);
  }

  let form;
  try {
    form = await request.formData();
  } catch {
    return resultPage(400, "Message rejected", ["The form could not be read."]);
  }

  // Hidden box: if it has anything in it, a robot filled it. Reject without saying why.
  const trap = form.get(HONEYPOT_FIELD);
  if (trap !== null && trap !== "") {
    return resultPage(400, "Message rejected", ["The message could not be accepted."]);
  }

  const problems = [];
  const labels = { name: "Name", email: "Email", message: "Message" };
  for (const field of Object.keys(LIMITS)) {
    const raw = form.get(field);
    if (typeof raw !== "string" || raw.trim() === "") {
      problems.push(`${labels[field]} is empty.`);
    } else if ([...raw.trim()].length > LIMITS[field]) {
      problems.push(`${labels[field]} is too long (the limit is ${LIMITS[field]} characters).`);
    }
  }

  if (problems.length > 0) {
    return resultPage(400, "Message rejected", problems);
  }

  // The message passed every check. Nothing is sent or saved yet.
  return resultPage(200, "Message checked", [
    "Your message passed the checks.",
    "This form is not connected to email yet, so it was not delivered.",
  ]);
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
