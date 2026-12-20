# Activity 6.2 Report — Jocelyn Enid Rodriguez

**Live address:** https://jocelyn-enid-rodriguez.jocelyn-enid-rodriguez.workers.dev/students/jocelyn-enid-rodriguez/
**Pull request:** https://github.com/rodolfocapdevilla-au/msai-portfolio/pull/185
**Level:** Advanced

## The moment the skill chose

Using the skill, Claude transcribed my whole 59-second video and proposed three fragments, recommending **13.50–45.10 s**: my passion, my view of AI, the vision of EduAI Impact and my mission, in complete sentences that start and end at natural pauses. I kept it. I only moved the end to 45.34 s so the image could fade out after my last word. The final clip lasts 31.84 s. `silence.py` (−35 dB, 0.6 s) found no pause to remove, because none of the pauses in my speech reached 0.6 s.

## Something that went wrong and the sentence that fixed it

The last frame of the clip froze an unflattering facial expression. I told Claude:

> "Agrega un fade-out visual de aproximadamente 0.5 segundos después de la última palabra, extendiendo ligeramente el video si fuera necesario."
> *(Add a visual fade-out of about 0.5 seconds after the last word, extending the video slightly if necessary.)*

`cut.py --fade-out 0.40` now fades only the image to black after the last word; the speech and the subtitle timings did not change.

## How I reviewed the translation (Advanced)

Claude proposed one Spanish line for each of the 7 English cues, and I reviewed them one by one. I changed three: "empoderar" → **"potenciar a las personas"** (more natural), "la experiencia humana" → **"el conocimiento humano"** (expertise means knowledge), and "un cambio significativo" → **"cambios significativos"** (style). `my_clip.es.vtt` keeps exactly the same timings as `my_clip.en.vtt`. English is the default track. `phone.png`, in this folder, shows the Spanish subtitles on my phone.

## Does the skill work as a global skill?

Yes. The skill is installed in `~/.claude/skills/video-clipper/` with its own `.venv` (faster-whisper `base` on CPU/int8, `av<16`, imageio-ffmpeg). Claude Code lists it as `video-clipper` from my user settings, and I ran it as `/video-clipper`. The editable copy is versioned in my student folder (`students/jocelyn-enid-rodriguez/.claude/skills/video-clipper/`) instead of the repository root, so my pull request does not touch shared files. Both copies are identical.
