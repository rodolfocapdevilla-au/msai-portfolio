---
name: video-clipper
description: Turn a talking video into a short web clip with FFmpeg and faster-whisper. Transcribes with word timestamps (.txt, .srt, .words.json), cuts a fragment (optionally vertical 9:16), removes silences, blurs an area, burns 3-word captions, and builds separate WebVTT subtitle files with a translation that keeps identical timings. Use when the user wants to clip, transcribe, subtitle, caption, translate subtitles, remove pauses or blur part of a video.
---

# video-clipper

Seven Python scripts in `scripts/`, all run with the Python of the skill's
virtual environment. Every result goes to an `output/` folder **next to the
video**; the original video is never modified.

## 1. Virtual environment (once per computer)

The environment lives with the global copy of the skill:
`~/.claude/skills/video-clipper/.venv`. It uses faster-whisper on **CPU with int8**.

**Windows (PowerShell)**

```powershell
py -3.11 -m venv "$HOME\.claude\skills\video-clipper\.venv"
& "$HOME\.claude\skills\video-clipper\.venv\Scripts\python.exe" -m pip install faster-whisper "av<16" imageio-ffmpeg
```

Run scripts with:

```powershell
$PY = "$HOME\.claude\skills\video-clipper\.venv\Scripts\python.exe"
$VC = "$HOME\.claude\skills\video-clipper\scripts"
& $PY "$VC\transcribe.py" "C:\path\video.mp4"
```

**macOS / Linux (zsh or bash)**

```bash
python3 -m venv ~/.claude/skills/video-clipper/.venv
~/.claude/skills/video-clipper/.venv/bin/python -m pip install faster-whisper "av<16" imageio-ffmpeg
PY=~/.claude/skills/video-clipper/.venv/bin/python
VC=~/.claude/skills/video-clipper/scripts
"$PY" "$VC/transcribe.py" ~/Movies/video.mp4
```

- The first transcription downloads the model (`base`, about 145 MB) from
  Hugging Face into the user's cache. Later runs work offline.
- FFmpeg: `find_ffmpeg()` uses `FFMPEG_BINARY`, then `ffmpeg` on PATH, then the
  binary bundled with `imageio-ffmpeg`. Nothing else has to be installed.
- `av<16` is pinned because faster-whisper decodes the audio with PyAV.

### Local copy and global copy

The editable source of the skill is versioned with the project (for this
portfolio: `students/<slug>/.claude/skills/video-clipper/`, so nothing is added
to the shared repository root). The global copy in `~/.claude/skills/video-clipper/`
holds the same files plus `.venv` (never committed). After editing the source,
refresh the global copy:

```powershell
robocopy ".claude\skills\video-clipper" "$HOME\.claude\skills\video-clipper" /E /XD .venv __pycache__ output
```

```bash
rsync -a --exclude .venv --exclude __pycache__ --exclude output .claude/skills/video-clipper/ ~/.claude/skills/video-clipper/
```

## 2. Commands

| Script | Command | Writes to `output/` |
|---|---|---|
| `transcribe.py` | `transcribe.py VIDEO [--model base] [--language auto\|en\|es] [--prompt "Names. Terms."]` | `<name>.txt`, `<name>.srt`, `<name>.words.json` (word timestamps) |
| `cut.py` | `cut.py VIDEO START END [--vertical] [--fade-out SECONDS]` | `<name>_cut.mp4` or `<name>_cut_vertical.mp4` |
| `silence.py` | `silence.py VIDEO --threshold 35 --min-silence 0.6 [--padding 0.1] [--dry-run]` | `<name>_nosilence.mp4`, `<name>.silences.json` |
| `blur.py` | `blur.py VIDEO --x X --y Y --w W --h H [--start S] [--end E] [--strength 20]` | `<name>_blur.mp4` |
| `captions.py` | `captions.py VIDEO WORDS.json [--words 3]` | `<name>_captions.ass`, `<name>_captions.mp4` (burned in) |
| `subtitles.py` | `subtitles.py VIDEO [--lang auto] [--to auto] [--translation FILE.txt]` | all of the steps below in one command: transcription if missing, `<name>.<spoken language>.vtt` (`.en.vtt` for English speech, `.es.vtt` for Spanish), the second language once its translation exists, and the check |
| | `subtitles.py build WORDS.json --lang en --name my_clip [--linger 0.5] [--min-gap 0.08]` | `my_clip.en.vtt`, `my_clip.en.txt` (translation template) |
| | `subtitles.py translate my_clip.en.vtt my_clip.es.txt --lang es` | `my_clip.es.vtt` (same timings) |
| | `subtitles.py check my_clip.en.vtt my_clip.es.vtt --video my_clip.mp4 [--max-cps 17]` | validation and CPS per cue |

`--linger N` (default 0) keeps each cue on screen up to N extra seconds after its
last word, so viewers have more time to read (fewer characters per second). It
never comes closer than `--min-gap` (default 0.08 s, two frames at 25 fps) to the
next cue, never goes past the end of the video and never shortens a cue. Apply it
in `build`: `translate` copies the resulting timings to the other language.
`check` prints the CPS of every cue and warns above `--max-cps` (17 by default, a
common limit for Spanish; about 20 is usual for English).

Times accept `12.5`, `00:12.5` or `00:00:12.500`. `--threshold 35` means −35 dB.
`common.py` holds the shared helpers (`find_ffmpeg()`, `run_ffmpeg(args)`,
original protection, UTF-8 output, time formats).

## 3. Order of execution (clip with separate subtitles)

1. `transcribe.py original.mp4` — read the whole transcript and choose a fragment.
2. `cut.py original.mp4 START END [--fade-out 0.5]` → `output/original_cut.mp4`.
   To end on a fade instead of a frozen last frame, put END inside the pause
   after the last word (before the next breath) and use `--fade-out` so the
   image fades to black after the last word. Only the image fades; the speech
   and its timing do not change. Keep the same START so existing subtitles
   stay in sync. A pause of `--min-silence` or more at the end would be removed
   by `silence.py`, so keep that tail shorter (or skip step 3 if nothing is removed).
3. `silence.py output/original_cut.mp4 --threshold 35 --min-silence 0.6 --out my_clip.mp4`
   → `output/my_clip.mp4` (without `--out`: `<name>_nosilence.mp4`). Use `--dry-run`
   first to see what would go. If no pause reaches the threshold, the report says
   so and the streams are copied without re-encoding (same length, no quality loss).
4. `transcribe.py output/my_clip.mp4 --prompt "Names. Terms."` — **transcribe the
   finished clip again**: removing silences shifts every timestamp, so the
   subtitles must come from the final video.
5. `subtitles.py build output/my_clip.words.json --lang en --linger 0.5` → `my_clip.en.vtt`.
   Review it and correct misrecognized names by hand (spelling only, never what
   was said).
   Cue breaks follow the transcript's punctuation: once a translation has been
   approved, rebuild from the **same** `words.json`. A new transcription of the
   same audio can change commas and move cue breaks, which would misalign the
   approved translation.
6. Translate `my_clip.en.txt` line by line into `my_clip.es.txt` (same number of
   lines), **have a person review it**, then `subtitles.py translate`.
7. `subtitles.py check my_clip.en.vtt my_clip.es.vtt --video <final clip>` and
   review the CPS it prints for each language.
8. Optional: `blur.py` (hide an area) and `cut.py --vertical` (9:16 version).
   `captions.py` burns captions into the image; it is **not** used when the
   deliverable needs separate, switchable subtitle files.

Steps 4 to 7 in one command: `subtitles.py output/my_clip.mp4`. It reuses
`output/my_clip.words.json` if it exists (`--retranscribe` to redo it), takes the
language of the speech from Whisper's detection (`--lang auto`; force it with
`--lang en|es`), builds the subtitles in that language (`--linger 0.5` by default),
writes the second language only when its translation file is there (the script
never machine-translates), and runs the check against the video.

### Bilingual subtitles: what Claude does

The video is **not** assumed to be in English. When the user asks for bilingual
subtitles:

1. Run `subtitles.py VIDEO`. It reports the language of the speech and writes
   `output/<name>.<lang>.vtt` plus the template `output/<name>.<lang>.txt`
   (one cue per line). The second language is Spanish for English speech and
   English for Spanish speech; for any other pair, pass `--to`.
2. **Claude translates the template into the second language** and saves it as
   `output/<name>.<to>.txt`: exactly one line per cue, in the same order, never
   merging or splitting cues, so every cue keeps its timing. Keep names and
   terms as spoken (for example "EduAI Impact"); use ` | ` to force a line break.
3. Show the translation to the user line by line next to the original and
   **apply the user's corrections**. The translation is final only after a
   person has reviewed it.
4. Run `subtitles.py VIDEO` again. It writes `output/<name>.<to>.vtt` with
   **the same timings** as the original-language file and checks both (same
   number of cues, identical timings, CPS per cue).
5. In the page, mark the language of the speech (or the one the user chooses)
   as `default`.

In the page, use the clip with `<track kind="subtitles">` elements; mark the
default language with `default`.

## 4. Protection of the originals

- Results are written only inside `output/` next to the input; `output_path()`
  refuses any path equal to the input or outside `output/`.
- Inputs are opened read-only. Every script that writes video compares the
  SHA-256 of its input before and after, and stops if it changed.
- Re-running a step overwrites only its own result in `output/`.
- Chaining works: a video that is already inside `output/` writes its results
  to that same folder.

## 5. Notes

- Windows consoles use cp1252; the scripts force UTF-8 output so accented
  characters and symbols never crash them.
- `captions.py` runs FFmpeg inside `output/` and passes the `.ass` file by name,
  because Windows paths (`C:\...`) break the `subtitles` filter.
- Output video: H.264 (yuv420p, CRF 20) + AAC 160 kb/s with `+faststart`, which
  plays on phones and starts quickly on the web.
