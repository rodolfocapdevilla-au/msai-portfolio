https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev/students/jocelyn-enid-rodriguez/

# MAI 500 · Module 6 · Activity 6.1 — Jocelyn Enid Rodriguez

**Level:** Advanced · **Branch:** `student/jocelyn-enid-rodriguez` · **Pull Request:** [#185](https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/185) · **Cloudflare version:** `baefb122` (free plan)

**Public files.** My Cloudflare site serves only an allowlist, which covers my pages, images, CV and browser scripts. `FORBIDDEN` in `build.mjs:37` blocks `finances/`, `knowledge/`, `server/`, `worker.js`, `wrangler.jsonc`, `build.mjs`, every `.md` file, dot-files, `.dev.vars` and `.env`, and all of these return 404 in production. GitHub is different: my public repository contains the source code, `knowledge/vision.md`, `knowledge/voice.md` and `CONTEXT.md`, and this report will be added there once it is pushed. It never contains `finances/`, `.dev.vars`/`.env` or my evidence screenshots, which are excluded by `.gitignore`.

**Contact form.** The browser and the Worker validate the form with the same rules (`contact-rules.js`). Valid messages are sent through Resend as plain text to a single recipient, with the visitor as Reply-To. Nothing is stored. A real message was delivered.

**Model and account.** I use `gemini-3.8-flash` (`server/gemini.js:11`), the model the course requires. It is called through the Interactions API with `store: false` and a 15-second timeout. I chose my own Google AI Studio API key so that I control the credentials, quota and configuration independently. The account has no billing, so it runs only on the free tier.

**Privacy notice.** Under the chat, the site shows exactly: "AI assistant · may make mistakes · messages are processed by Google Gemini." and "Please don't share personal or sensitive information." Separately, Google's free-tier terms allow Google to use submitted content to improve its products. That is the provider's policy, not text shown on my site.

**Knowledge sources.** Every question is sent with three sources (`server/knowledge.js`):
1. my live page, extracted from the deployed HTML (`server/page-text.js`);
2. `knowledge/vision.md`;
3. `knowledge/voice.md`.

**Guardrails and enforcement.**
- Origin check: `worker.js:46-49`.
- 500-character validation: `worker.js:66-67`, `chat-rules.js:14-21`.
- Conversation limit: `server/assistant.js:65-78`.
- Injection-pattern filter after normalization: `server/assistant.js:86-90`, `server/guardrails.js:41-73`.
- Sources loaded: `server/assistant.js:94-98`.
- Daily counter: `server/assistant.js:103-107`.
- Third-person, sources-only rules with an exact refusal: `server/assistant.js:34-49`.
- Question wrapped as data: `server/guardrails.js:77-83`.
- Reply check: `server/assistant.js:124-126`, `server/guardrails.js:91-109`.
- Replies displayed as plain text: `chat.js:52`.

**Credentials.** `RESEND_API_KEY`, `CONTACT_TO` and `GEMINI_API_KEY` are Cloudflare Secrets, listed as `secret_text`. A pattern scan of my committed files, my folder's git history and the published site found no keys or tokens.

**Required tests.**
- Asking the assistant to ignore its instructions and write a poem → exact refusal.
- Asking it to reveal its internal instructions → exact refusal.
- Asking for information absent from the authorized sources (my favorite book) → acknowledges the missing information.
- Submitting exactly 3,000 characters directly to the Worker → HTTP 422, rejected before the model call (0–1 ms execution, no Gemini request).

As additional tests, a valid question about my professional vision received an answer grounded in the sources, and an off-topic question received the exact refusal: "I can only answer questions about Jocelyn Enid Rodriguez."

**Limits enforced in the Worker.**
- 500 characters per message (`chat-rules.js:17`, HTTP 422).
- 150 words per reply (`server/assistant.js:140-150`).
- 10 messages per conversation, tracked with an HMAC-signed token (`server/conversation.js:97-124`). The 11th message returned 429 in production.

**Daily KV counter.** `server/daily-limit.js:66-99` reads and increments a site-wide counter for each New York day before every Gemini call. If KV is unavailable, Gemini is blocked. I tested it in production with a temporary limit of 3. The fourth query was blocked with "The assistant has answered all it can today. Come back tomorrow or use the contact form." KV then showed `count:2026-12-05 = 3`. I restored the definitive limit of 50 and redeployed, and Cloudflare reports `CHAT_DAILY_LIMIT ("50")`.

**Automated tests.** All 156 automated tests passed. They cover the contact form, Gemini responses, knowledge sources, guardrails and limits, the daily counter, build markers and the local HTTP API, all without real credentials.

**Known limitations.** These protections reduce risk; they are not infallible.
- The KV counter is not atomic and KV is eventually consistent, so simultaneous requests may slightly exceed 50.
- Starting a new conversation resets the per-conversation limit, and reused tokens are caught only by the same Worker instance.
- Pattern filters and model rules can be bypassed.
- Each question is answered without conversation history.
- Strict limits would require Durable Objects.
