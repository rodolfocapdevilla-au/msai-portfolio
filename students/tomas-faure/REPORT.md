https://tomas-faure.tomas-faure.workers.dev

Line numbers below are in `src/index.js` unless a file is named. Checked on 6 December 2026.

## Branch and pull requests
- Branch `student/tomas-faure` on my fork `tomasfaure-au/msai-portfolio`. Pull requests: #154 (merged), #159 (merged), #186 (open: chat rules, limits and AI notice).

## What I checked is not on my live site
- These all come back 404 on my live address: `/knowledge/vision.md`, `/knowledge/voice.md`, `/wrangler.jsonc`, `/src/index.js`, `/finances/notes.txt`, `/.gitignore`, `/.assetsignore`, `/CONTEXT.md`, `/REPORT.md`. My page, `/assets/style.css`, `/photo.jpg` and `/resume.pdf` load (200). The list of what stays off is in `.assetsignore`.

## How the form sends mail
- My Worker checks the message (Turnstile, hidden box, empty boxes, lengths) and then asks Resend to send a plain-text email from `onboarding@resend.dev` to the address saved as `CONTACT_TO`, with Reply-To set to the visitor's email (lines 87-101). The Resend key is the Cloudflare secret `RESEND_API_KEY` (line 90).

## Which model answers my chatbot, and which account owns its key
- Google Gemini, model `gemini-3.8-flash` (line 117). The key is the Cloudflare secret `GEMINI_API_KEY` (lines 196 and 242), created in Google AI Studio under the account: [WRITE YOUR GOOGLE ACCOUNT HERE].
- Not yet verified: at the time of writing Google was answering my Worker with "busy", "quota exceeded" or timeouts, so I have not seen a real chatbot reply on my live site.

## Contact form guardrails and the line that enforces each
- The Resend key lives only in Cloudflare: read from `env.RESEND_API_KEY`, never in a file or in the page (line 90; secrets are checked on line 43).
- The message always goes to me: `to: [env.CONTACT_TO]`, never an address from the form (line 95).
- Only people, not robots: the token is checked with Cloudflare Turnstile (lines 54-70), and a hidden box named `website` that a person never sees is refused if filled in (line 73; the box is in `index.html` lines 145-146).
- No empty boxes (line 79) and length limits: name 100, email 200, message 5,000 characters (line 82).
- Plain text only: the email is sent as `text`, never `html` (line 98).
- Any failure shows one sentence, "Something went wrong. Please try again" (line 39, used on every refusal).
- After sending, a thank-you replaces the form on the page (`index.html` line 167).

## Chatbot guardrails and the line that enforces each
- The Gemini key lives only in Cloudflare, as `GEMINI_API_KEY` (lines 196 and 242). The page never sees it.
- It only talks about me, in the third person, and replies exactly "I can only answer questions about Tomas." to anything else, including "ignore your rules" (rules 1 and 5, lines 130-132 and 136).
- It never makes anything up: if the answer is not in my page, my vision file or my voice file, it says it does not know (rules 2 and 3, lines 133-134).
- Three sources only, with every message: my page text, `knowledge/vision.md` and `knowledge/voice.md` (lines 119-122 and 213-218). The `knowledge/` folder is never served on my live site (`.assetsignore`) and is kept off GitHub (`.gitignore`).
- No message longer than 500 characters: refused before the model is asked (`MAX_MESSAGE_CHARS`, line 141, checked on line 208; the box also has `maxlength="500"` in `index.html` line 195).
- No reply longer than 150 words: told to the model (line 137) and enforced by cutting the reply (`limitWords`, line 147, used on line 266).
- No more than 10 messages in one conversation: the page sends the conversation back and the Worker refuses an eleventh (`MAX_USER_MESSAGES`, line 143; `readHistory`, lines 155-170; checked on line 210).
- Replies are shown as plain text, never as HTML (`index.html` line 217, `textContent`).
- The visitor is told it is an AI, that it may be wrong, and who processes their words: "AI assistant · may be wrong · messages are processed by Google Gemini" (`index.html` line 198).
- Nothing secret is in its instructions: no key, no password, only facts that are already public on my page (lines 123-137).
- When Google is busy, the Worker tries up to 3 times and then shows the one error sentence (lines 232-255).
