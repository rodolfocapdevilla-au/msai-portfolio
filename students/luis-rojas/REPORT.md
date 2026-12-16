https://luis-rojas.luisfernando05101994.workers.dev/ (my page: /students/luis-rojas/)

# Report: Luis Rojas (written 14 Dec 2026, from CONTEXT.md, git history and the code)

**Branch and pull request.** Branch `student/luis-rojas` on my fork `luisfrojasferrer/msai-portfolio`. Pull request [177](https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/177), open, 8 commits (last: `981f472`). Only `index.html` is committed for the form and chat. `worker.mjs`, `wrangler.jsonc`, `build.ps1`, `.gitignore`, `knowledge/` and `generated/` stay on my laptop.

**Checked NOT on my live site (all answer 404, re-checked today):** `worker.mjs`, `wrangler.jsonc`, `build.ps1`, `.gitignore`, `knowledge/vision.md`, `knowledge/voice.md`, `generated/page.txt`, `finances/note.txt`, `CONTEXT.md`, `REPORT.md`, `.wrangler/`, `dist/`. The page HTML contains no key. Only a list of allowed files is copied online (`build.ps1`).

**How the form sends mail.** The page posts name, email and message to `/contact`. The Worker checks them, then calls Resend (`worker.mjs:68`) from `onboarding@resend.dev` (line 9) to the address saved in Cloudflare as `CONTACT_TO`, never one typed in the form (lines 61-64). Reply-To is the visitor's email (74). Plain text only (76). Any failure shows "Something went wrong. Please try again." (10, 20).

**Chatbot model and key.** Google Gemini, model `gemini-3.8-flash` (`worker.mjs:96`). The key is the Cloudflare secret `GEMINI_API_KEY`, stored in my Cloudflare account and sent to Google only in a request header from the Worker (200); the page never sees it. Which Google account owns the key, and why that one: I cannot see that from the code or from Cloudflare, so it is NOT confirmed here. It is the key I saved myself; the owner is whichever Google AI Studio account created it. It is on the free plan.

**Guardrails (each next to the line that enforces it, `worker.mjs`)**
- Only POST accepted: 30, 223. Oversized request refused: 33-34, 225-226.
- Form: hidden box must be empty: 49. Name 100 / email 200 / message 5,000 characters: 7, 56-58. One plain email address only: 26, 59.
- Chat message at most 500 characters: 93, 237 (and `maxlength` in `index.html:202`).
- Reply at most 150 words: 94, 101-110, 282.
- At most 10 visitor messages per conversation, counted by Cloudflare, fails closed: 95, 131-143, 244-258.
- Attack phrases ("ignore your instructions", ...) never reach the model: 162, 260.
- Answers only about me, only from my page, vision and voice; says "I do not know" otherwise; never invents: 164-176.
- Anything off-topic gets exactly "I can only answer questions about Luis Rojas.": 158-159, 277.
- Replies are plain text, shown as text, never HTML: 114-127, 282 (`index.html` uses `textContent`).
- Retries only for 500/502/503/504 or timeout, at most 3 tries, none after 30 s: 191-193, 215. Not for 429, so a used-up quota is not burned further: 190.
- Contact form and chat hidden on the class site: `index.html:46` (class `live-only`).
- Notice under the box: "AI assistant · may be wrong · messages are processed by Google": `index.html:205`.

**Search for keys.** Patterns for Google, Resend, OpenAI-style, GitHub and private-key text, searched in every tracked file, in all 510 commits reachable from my branch, and in my local files: 0 hits. Cloudflare holds three secrets by name only: `CONTACT_TO`, `GEMINI_API_KEY`, `RESEND_API_KEY` (values never read).

**What a visitor sees when the daily limit runs out.** Google's free plan allows 20 calls per day for this model. When it is used up, Google answers 429 (seen in the log today); the Worker gives up at line 211 and returns the generic error (267). The visitor sees only "Something went wrong. Please try again." in the chat; the page cannot tell them why. The chat works again after Google's daily reset (about 3:00 AM my time), or at once if billing is turned on. Separately, after 10 messages in one conversation the box is disabled and shows "Start a new conversation" (`index.html:271`).
