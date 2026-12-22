# My page: status
- My computer: TO DO
- My name: Prih Bukhari
- My GitHub username: prihbukhari-crypto
- My branch name: student/prih-bukhari
- My folder name: students/prih-bukhari
- My one line: I run a coffee house in Pembroke Pines and I'm learning to build the AI systems that will run the next one. I like work where the numbers have to match what actually happened on the floor.
- My four links:
  - LinkedIn: https://www.linkedin.com/in/prih-bukhari-ms-mba-865360275/
  - GitHub: https://github.com/prihbukhari-crypto
  - CV: resume.pdf (in this folder)
  - Haraz Coffee House on Instagram: https://www.instagram.com/harazsouthflorida
- Finished so far: page built (index.html, photo.jpg, resume.pdf, four project cards with images, Education and Experience). Fork, push and pull request pending GitHub sign-in.
- Next step: fork rodolfocapdevilla-au/msai-portfolio, push branch student/prih-bukhari, open the pull request.

## Class 6.1

### My live address
- https://prih-bukhari.prihbukhari.workers.dev/

### Finished so far
- PR #149 open (https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/149), branch student/prih-bukhari, one commit cdd0875 "Add Prih Bukhari page".
- 5.1 submitted on Moodle Dec 1, 6:49 PM (text box = PR URL only).
- 6.1 code done (no deploy yet): wrangler.jsonc, .assetsignore, .gitignore, src/index.js (contact form + chatbot), knowledge/vision.md and knowledge/voice.md (my own versions, not the professor's), contact form + Turnstile widget + honeypot and bottom-right chat box added to index.html, "Write to me, or ask my assistant ›" link shown only on github.io. Chatbot model: gemini-3.8-flash. Four Cloudflare secrets to set at deploy: RESEND_API_KEY, TURNSTILE_SECRET, CONTACT_TO, GEMINI_API_KEY. Turnstile site key and live address are set.

### Next step
- Set the four Cloudflare secrets, deploy with npx wrangler deploy (Turnstile site key and workers.dev address are now set), run the four chatbot attacks and the form attack tests, take contact.png, secrets.png, chat.png and refusal.png, write REPORT.md, submit 6.1 on Moodle.

Dec 2, 2026: Cloudflare build settings fixed (production branch student/prih-bukhari, root students/prih-bukhari) — this commit triggers the rebuild.
