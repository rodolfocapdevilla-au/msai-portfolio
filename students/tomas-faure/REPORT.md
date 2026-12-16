https://tomas-faure.tomas-faure.workers.dev

Line numbers are in `src/index.js` unless a file is named. Checked 6 December 2026.

## Branch and pull request
- Branch `student/tomas-faure` on my fork `tomasfaure-au/msai-portfolio`. Open pull request: [#186](https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/186). Earlier ones (#122, #130, #142, #154, #159) are merged.

## Not on my live site (all return 404)
- `/knowledge/vision.md`, `/knowledge/voice.md`, `/wrangler.jsonc`, `/src/index.js`, `/finances/notes.txt`, `/.gitignore`, `/.assetsignore`, `/CONTEXT.md`, `/REPORT.md`. The page, `/assets/style.css`, `/photo.jpg` and `/resume.pdf` load (200). The list is in `.assetsignore`; `knowledge/` and `finances/` are also in `.gitignore`.

## How the form sends mail
- The Worker checks the message, then asks Resend to send a plain-text email from `onboarding@resend.dev` to `CONTACT_TO`, with Reply-To set to the visitor (lines 87-101).

## Chatbot model, key owner, and why
- Model: Cloudflare Workers AI, `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (line 116), called through the `AI` binding (line 231).
- Key owner: there is no key. The model runs inside my own Cloudflare account, `tomas.faure@atlantisuniversity.edu`, which also owns the Worker. Nothing can leak because nothing exists to leak.
- Why: I first used Google Gemini, but its free quota (20 requests a day) ran out and my university Google account has no free tier. Workers AI is free up to 10,000 neurons a day.

## Guardrails and the line that enforces each
Form:
- Resend key only in Cloudflare, read from `env.RESEND_API_KEY` (line 90); all three secrets checked first (line 43).
- Mail always goes to me: `to: [env.CONTACT_TO]`, never from the form (line 95).
- Robots refused: Turnstile token checked (lines 54-70); hidden box `website` must be empty (line 73; `index.html` 145-146).
- No empty boxes (line 79); limits name 100, email 200, message 5,000 (line 82).
- Plain text only, never HTML (line 98).
- One failure sentence, "Something went wrong. Please try again" (line 39).

Chatbot:
- Only about Tomas, third person; anything else, including "ignore your rules", gets exactly "I can only answer questions about Tomas." (rules 1 and 5, lines 129-131, 135).
- Never invents: says it does not know if not in the sources (rules 2-3, lines 132-133).
- Only three sources: page text, vision.md, voice.md (lines 118-121, 212-217).
- Message over 500 characters refused before the model runs (lines 140, 207; `index.html` line 195).
- Reply cut to 150 words (lines 136, 141, 146, 250).
- Eleventh message in a conversation refused, 429 (lines 142, 154-170, 209).
- Replies shown as text, never HTML (`index.html` line 217).
- AI notice under the box (`index.html` line 198).
- No secrets in its instructions (lines 122-136).

## Search of my repository for keys
- Searched the current files and every commit of my folder (`git grep` on all commits) for Resend (`re_...`), Google (`AQ.`, `AIza`) and other `sk-` style keys, and for the words key/secret/token/password.
- Result: no API keys found. The only key-like text is the Turnstile **site key** in `index.html` line 148, which is public by design (the secret half is only in Cloudflare). `src/index.js` mentions only the secret *names* (`RESEND_API_KEY`, `TURNSTILE_SECRET`, `CONTACT_TO`), never values. `.dev.vars` is in `.gitignore`.
- Not covered: keys I pasted into a chat with Claude are outside the repository; I am replacing them.

## When the daily limit runs out
- If Workers AI's free daily amount is used up, the model call fails; the Worker tries twice, then answers with the error sentence (lines 229-238). The visitor sees in the chat: "Something went wrong. Please try again". The contact form is not affected. It works again after the daily reset.
- Not tested live: I cannot use up the daily amount on purpose, so this comes from reading the code.
- Separate from that, after 10 messages the visitor sees "This conversation has reached its limit. Reload the page to start a new one." (`index.html` line 249).
