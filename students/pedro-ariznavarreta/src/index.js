import { handleChat } from "./chat.js";
export { ChatSession } from "./chat.js";

const classAssets = new Map([
  ["/assets/style.css", "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/style.css"],
  ["/assets/feedback.js", "https://rodolfocapdevilla-au.github.io/msai-portfolio/assets/feedback.js"],
]);

const portfolioHostname = "pedro-ariznavarreta.pedro-ariznavarreta.workers.dev";

function contactResponse(message, status, headers) {
  return new Response(message, { status, headers });
}

async function handleContact(request, env) {
  if (request.method !== "POST") {
    return contactResponse("Method not allowed.", 405, { Allow: "POST" });
  }

  const contentType = request.headers.get("Content-Type")?.split(";")[0].trim();
  if (contentType !== "application/x-www-form-urlencoded") {
    return contactResponse("Unsupported form format.", 415);
  }

  const reader = request.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) return contactResponse("Complete all three fields.", 400);

  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      body += value;
      if (body.length > 65536) {
        await reader.cancel();
        return contactResponse("Form is too large.", 413);
      }
    }
  } catch {
    return contactResponse("Invalid form.", 400);
  }

  const form = new URLSearchParams(body);
  const name = (form.get("name") ?? "").trim();
  const email = (form.get("email") ?? "").trim();
  const message = form.get("message") ?? "";
  const token = form.get("cf-turnstile-response") ?? "";

  if (form.getAll("website").some((value) => value.length > 0)) {
    return contactResponse("Invalid submission.", 400);
  }
  if (!name || !email || !message.trim()) {
    return contactResponse("Complete all three fields.", 400);
  }
  if (message.length > 5000) {
    return contactResponse("Message must be 5,000 characters or fewer.", 413);
  }
  if (name.length > 200 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return contactResponse("Check your name and email address.", 400);
  }
  if (!token || token.length > 2048) {
    return contactResponse("Complete the Turnstile check.", 400);
  }
  if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !env.CONTACT_TO) {
    return contactResponse("Contact is temporarily unavailable.", 503);
  }

  try {
    const verification = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token }),
    });
    if (!verification.ok) return contactResponse("Contact is temporarily unavailable.", 503);

    const result = await verification.json();
    if (!result.success || result.hostname !== portfolioHostname || result.action !== "contact") {
      return contactResponse("Turnstile verification failed. Please try again.", 403);
    }

    const delivery = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Portfolio <onboarding@resend.dev>",
        to: [env.CONTACT_TO],
        reply_to: email,
        subject: "New portfolio contact message",
        text: "Name: " + name + "\nEmail: " + email + "\n\n" + message,
      }),
    });
    if (!delivery.ok) return contactResponse("Unable to send the message. Please try again.", 502);
    return contactResponse("Thanks. Your message was sent.", 200);
  } catch {
    return contactResponse("Contact is temporarily unavailable.", 503);
  }
}

export default {
  fetch(request, env) {
    const pathname = new URL(request.url).pathname;
    if (pathname === "/api/chat") return handleChat(request, env);
    if (pathname === "/api/contact") return handleContact(request, env);

    const upstream = classAssets.get(pathname);
    if (upstream && (request.method === "GET" || request.method === "HEAD")) {
      return fetch(upstream, { method: request.method });
    }

    return new Response("Not Found", { status: 404 });
  },
};
