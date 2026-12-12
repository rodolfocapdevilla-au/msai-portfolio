"""Create separate WebVTT subtitle files (not burned into the video).

One-step form (the usual one):

  python subtitles.py VIDEO [--lang auto] [--to auto] [--translation FILE.txt]
                            [--linger 0.5] [--min-gap 0.08] [--max-cps 17]
                            [--model base] [--prompt TEXT] [--retranscribe]
      1. Uses output/<name>.words.json next to the video; if it does not exist
         (or with --retranscribe) it runs transcribe.py first. An existing
         words.json is reused on purpose: Whisper can change punctuation and
         cue breaks on a new run, which would misalign a reviewed translation.
      2. Language of the speech: detected by Whisper (--lang auto, the
         default; the language is stored in words.json), or forced with
         --lang en|es|... Builds output/<name>.<lang>.vtt in THAT language
         (an English video gives .en.vtt, a Spanish one .es.vtt) and the
         translation template output/<name>.<lang>.txt. --linger is 0.5 here.
      3. Second language (--to auto): Spanish for an English video, English for
         a Spanish one; any other pair needs --to. If the translation
         output/<name>.<to>.txt (or --translation) exists, writes
         output/<name>.<to>.vtt with exactly the same timings. Otherwise it
         prints what to translate and stops there.
      4. Runs the check below against the video.
      The script never machine-translates. Claude writes <to>.txt from the
      template (one line per cue, same order) and a person reviews it.

The same steps one by one:

  python subtitles.py build WORDS.json [--lang en] [--name my_clip] [--linger 0.5] [--min-gap 0.08]
      Groups the words of transcribe.py into readable cues (max 2 lines of 42
      characters, 1 to 6 seconds each, broken at sentence ends and pauses).
      --linger keeps each cue on screen up to N extra seconds after the last
      word (default 0), never closer than --min-gap to the next cue and never
      past the end of the video. Gives readers more time (lower CPS).
      Writes output/<name>.<lang>.vtt and output/<name>.<lang>.txt
      (one cue per line: the template for the translation).

  python subtitles.py translate SOURCE.vtt TRANSLATION.txt --lang es
      Copies the EXACT timings of SOURCE.vtt and takes the text from
      TRANSLATION.txt, one line per cue (use " | " to force a line break).
      Writes <name>.<lang>.vtt next to SOURCE.vtt.

  python subtitles.py check A.vtt [B.vtt] [--video VIDEO] [--max-cps 17]
      Validates the files: timings in order and without overlaps, at most two
      lines per cue; with B, the same number of cues and identical timings;
      with --video, no cue beyond the end of the video. Prints the characters
      per second (CPS) of every cue and warns above --max-cps (default 17).
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path

from common import (fail, fmt_vtt, input_video, output_path, parse_vtt_time,
                    probe, read_json, write_text)

MAX_CHARS = 42      # characters per line
MAX_LINES = 2
MAX_DURATION = 6.0  # seconds per cue
MIN_DURATION = 1.0
PAUSE = 0.7         # a pause this long starts a new cue
COMMANDS = ("build", "translate", "check")
SECOND_LANGUAGE = {"en": "es", "es": "en"}  # default --to for bilingual subtitles


# ---------------------------------------------------------------------------- helpers

def wrap(text: str) -> list[str]:
    """One line if it fits, otherwise two lines split at the most balanced space."""
    text = " ".join(text.split())
    if len(text) <= MAX_CHARS:
        return [text]
    words = text.split(" ")
    best = None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        score = (max(len(a), len(b)) > MAX_CHARS, abs(len(a) - len(b)))
        if best is None or score < best[0]:
            best = (score, [a, b])
    return best[1]


def render(cues: list[dict]) -> str:
    blocks = ["WEBVTT\n"]
    for i, c in enumerate(cues, 1):
        blocks.append(f"{i}\n{fmt_vtt(c['start'])} --> {fmt_vtt(c['end'])}\n" + "\n".join(c["lines"]) + "\n")
    return "\n".join(blocks)


def parse_vtt(path: Path) -> list[dict]:
    try:
        text = path.read_text(encoding="utf-8-sig").replace("\r\n", "\n")
    except UnicodeDecodeError:
        fail(f"{path.name} is not a UTF-8 text file (is it a video instead of a .vtt?)")
    if not text.startswith("WEBVTT"):
        fail(f"{path.name} does not start with WEBVTT")
    cues = []
    for block in re.split(r"\n{2,}", text.strip())[1:]:
        lines = block.split("\n")
        idx = next((i for i, l in enumerate(lines) if "-->" in l), None)
        if idx is None:
            continue  # NOTE / STYLE blocks
        a, b = [p.strip().split(" ")[0] for p in lines[idx].split("-->")]
        cues.append({"start": parse_vtt_time(a), "end": parse_vtt_time(b), "lines": lines[idx + 1:]})
    if not cues:
        fail(f"{path.name} has no cues")
    return cues


# ----------------------------------------------------------------------------- build

def fits(words: list[dict]) -> bool:
    """True if the words fit in MAX_LINES lines of MAX_CHARS once wrapped."""
    lines = wrap(" ".join(w["word"] for w in words))
    return len(lines) <= MAX_LINES and all(len(l) <= MAX_CHARS for l in lines)


def group_words(words: list[dict]) -> list[list[dict]]:
    groups, current = [], []
    for w in words:
        if current:
            too_long = not fits(current + [w])
            too_slow = w["end"] - current[0]["start"] > MAX_DURATION
            pause = w["start"] - current[-1]["end"] > PAUSE
            sentence = current[-1]["word"][-1:] in ".?!" and current[-1]["end"] - current[0]["start"] >= MIN_DURATION
            if sentence or pause:
                groups.append(current)
                current = []
            elif too_long or too_slow:
                # Prefer to break after the last comma in the second half of the
                # cue, so a clause is not split across two cues.
                cut = next((i for i in range(len(current) - 1, len(current) // 2 - 1, -1)
                            if current[i]["word"][-1:] in ",;:"), len(current) - 1)
                groups.append(current[:cut + 1])
                current = current[cut + 1:]
        current.append(w)
    if current:
        groups.append(current)
    return groups


def cmd_build(args) -> None:
    src = input_video(args.words_json)
    data = read_json(src)
    words = [w for w in data.get("words", []) if w.get("word")]
    if not words:
        fail("the words file contains no words")
    duration = data.get("duration") or words[-1]["end"]
    name = args.name or src.name.removesuffix(".words.json")

    groups = group_words(words)
    cues = []
    for i, g in enumerate(groups):
        start, end = g[0]["start"], g[-1]["end"]
        nxt = groups[i + 1][0]["start"] if i + 1 < len(groups) else duration
        end = min(max(end, start + MIN_DURATION), nxt, duration)  # readable, never overlapping
        if args.linger > 0:
            # Stay longer, but keep min_gap before the next cue and stay inside
            # the video. Never shorter than without linger.
            limit = nxt - args.min_gap if i + 1 < len(groups) else duration
            end = max(end, min(end + args.linger, limit, duration))
        cues.append({"start": start, "end": round(end, 3), "lines": wrap(" ".join(w["word"] for w in g))})

    vtt = output_path(src, f"{name}.{args.lang}.vtt")
    txt = output_path(src, f"{name}.{args.lang}.txt")
    write_text(vtt, render(cues))
    write_text(txt, "\n".join(" ".join(c["lines"]) for c in cues) + "\n")
    print(f"{len(cues)} cues")
    print(f"Wrote {vtt}\nWrote {txt}")


# ------------------------------------------------------------------------- translate

def cmd_translate(args) -> None:
    source = input_video(args.source_vtt)
    cues = parse_vtt(source)
    lines = [l.strip() for l in input_video(args.translation_txt).read_text(encoding="utf-8-sig").splitlines()]
    while lines and not lines[-1]:
        lines.pop()
    if len(lines) != len(cues):
        fail(f"the translation has {len(lines)} lines but {source.name} has {len(cues)} cues")
    if any(not l for l in lines):
        fail("the translation has an empty line")

    out_cues = []
    for cue, line in zip(cues, lines):
        parts = [p.strip() for p in line.split("|")] if "|" in line else wrap(line)
        out_cues.append({"start": cue["start"], "end": cue["end"], "lines": parts})

    stem = re.sub(r"\.[a-z]{2}(?:-[A-Za-z]{2})?$", "", source.stem)
    out = source.with_name(f"{stem}.{args.lang}.vtt")
    if out.resolve() == source.resolve():
        fail("the translation would overwrite the source file")
    write_text(out, render(out_cues))
    print(f"Wrote {out} ({len(out_cues)} cues, timings copied from {source.name})")


# ----------------------------------------------------------------------------- check

def validate(path: Path, cues: list[dict], duration: float | None) -> list[str]:
    errors, prev_end = [], 0.0
    for i, c in enumerate(cues, 1):
        if c["end"] <= c["start"]:
            errors.append(f"{path.name} cue {i}: ends before it starts")
        if c["start"] < prev_end - 1e-6:
            errors.append(f"{path.name} cue {i}: overlaps the previous cue")
        if not c["lines"] or len(c["lines"]) > MAX_LINES:
            errors.append(f"{path.name} cue {i}: {len(c['lines'])} lines (1 to {MAX_LINES} allowed)")
        for line in c["lines"]:
            if len(line) > MAX_CHARS:
                print(f"  warning: {path.name} cue {i}: line of {len(line)} characters: {line!r}")
        if duration is not None and c["end"] > duration + 0.05:
            errors.append(f"{path.name} cue {i}: ends at {c['end']:.3f} s, after the video ({duration:.3f} s)")
        prev_end = c["end"]
    return errors


def cmd_check(args) -> None:
    duration = probe(input_video(args.video))["duration"] if args.video else None
    files = [input_video(args.vtt_a)] + ([input_video(args.vtt_b)] if args.vtt_b else [])
    parsed = [parse_vtt(f) for f in files]
    errors = []
    for f, cues in zip(files, parsed):
        errors += validate(f, cues, duration)
        print(f"{f.name}: {len(cues)} cues, {cues[0]['start']:.3f} -> {cues[-1]['end']:.3f} s")
        for i, c in enumerate(cues, 1):
            chars = len(" ".join(c["lines"]))
            cps = chars / (c["end"] - c["start"]) if c["end"] > c["start"] else float("inf")
            flag = f"  <-- above {args.max_cps:g} CPS" if cps > args.max_cps else ""
            print(f"  cue {i}: {c['end'] - c['start']:5.2f} s, {chars:3d} chars, {cps:5.1f} CPS{flag}")
    if len(parsed) == 2:
        a, b = parsed
        if len(a) != len(b):
            errors.append(f"different number of cues: {len(a)} vs {len(b)}")
        else:
            for i, (x, y) in enumerate(zip(a, b), 1):
                if abs(x["start"] - y["start"]) > 0.0005 or abs(x["end"] - y["end"]) > 0.0005:
                    errors.append(f"cue {i}: different timings")
    if errors:
        for e in errors:
            print("  ERROR: " + e)
        fail(f"{len(errors)} problem(s) found")
    print("OK: subtitles are valid" + (" and synchronized" if len(parsed) == 2 else ""))


# ----------------------------------------------------------------------------- video

def cmd_video(argv: list[str]) -> None:
    ap = argparse.ArgumentParser(prog="subtitles.py VIDEO", description=__doc__,
                                 formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--lang", default="auto",
                    help="language of the speech: auto (detected by Whisper, default) or a code such as en, es")
    ap.add_argument("--to", default="auto",
                    help="second language: auto (es for English speech, en for Spanish speech) or a code")
    ap.add_argument("--translation", help="reviewed translation, one line per cue "
                                          "(default: output/<name>.<to>.txt if it exists)")
    ap.add_argument("--linger", type=float, default=0.5)
    ap.add_argument("--min-gap", type=float, default=0.08)
    ap.add_argument("--max-cps", type=float, default=17.0)
    ap.add_argument("--model", default="base")
    ap.add_argument("--prompt", default=None)
    ap.add_argument("--retranscribe", action="store_true",
                    help="transcribe again even if output/<name>.words.json exists")
    args = ap.parse_args(argv)
    if args.linger < 0 or args.min_gap < 0:
        fail("--linger and --min-gap cannot be negative")

    video = input_video(args.video)
    if not probe(video)["has_audio"]:
        fail(f"{video.name} has no audio track")
    name = video.stem
    words = output_path(video, f"{name}.words.json")

    # 1. Transcription (reused when it already exists).
    if args.retranscribe or not words.exists():
        cmd = [sys.executable, str(Path(__file__).with_name("transcribe.py")), str(video),
               "--model", args.model, "--language", args.lang]  # auto = Whisper detects it
        if args.prompt:
            cmd += ["--prompt", args.prompt]
        print(f"[1/4] Transcribing {video.name} ...", flush=True)
        if subprocess.run(cmd).returncode != 0:
            fail("transcription failed")
    else:
        print(f"[1/4] Using the existing transcription {words.name} (--retranscribe to redo it)")

    # 2. Subtitles in the language of the speech (never assumed to be English).
    detected = str(read_json(words).get("language") or "").lower()
    if args.lang == "auto":
        if not detected:
            fail(f"{words.name} does not say which language was spoken; pass --lang")
        lang = detected
        print(f"      Language of the speech: {lang} (Whisper's detection, stored in {words.name})")
    else:
        lang = args.lang.lower()
        if detected and detected != lang:
            print(f"      warning: --lang {lang}, but the transcription says {detected}")
    to = args.to.lower() if args.to != "auto" else SECOND_LANGUAGE.get(lang)
    if not to:
        fail(f"no default second language for '{lang}'; pass --to")
    if to == lang:
        fail("the second language must be different from the language of the speech")

    print(f"[2/4] Building {name}.{lang}.vtt")
    cmd_build(argparse.Namespace(words_json=str(words), lang=lang, name=name,
                                 linger=args.linger, min_gap=args.min_gap))
    source_vtt = output_path(video, f"{name}.{lang}.vtt")

    # 3. Reviewed translation (never automatic).
    translation = Path(args.translation) if args.translation else output_path(video, f"{name}.{to}.txt")
    target_vtt = output_path(video, f"{name}.{to}.vtt")
    if translation.exists():
        print(f"[3/4] Applying the translation {translation.name} ({lang} -> {to})")
        cmd_translate(argparse.Namespace(source_vtt=str(source_vtt), translation_txt=str(translation),
                                         lang=to))
    else:
        print(f"[3/4] No {to} translation yet. Translate {name}.{lang}.txt line by line into\n"
              f"      {translation} (same number of lines, same order), have a person\n"
              f"      review it, and run this command again.")
        target_vtt = None

    # 4. Validation against the video.
    print("[4/4] Checking")
    cmd_check(argparse.Namespace(vtt_a=str(source_vtt), vtt_b=str(target_vtt) if target_vtt else None,
                                 video=str(video), max_cps=args.max_cps))


def main() -> None:
    if len(sys.argv) > 1 and sys.argv[1] not in COMMANDS and not sys.argv[1].startswith("-"):
        cmd_video(sys.argv[1:])
        return
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="command", required=True)
    b = sub.add_parser("build", help="words.json -> <name>.<lang>.vtt")
    b.add_argument("words_json")
    b.add_argument("--lang", default="en")
    b.add_argument("--name", help="base name (default: the words.json name)")
    b.add_argument("--linger", type=float, default=0.0,
                   help="extra seconds each cue may stay on screen (default 0)")
    b.add_argument("--min-gap", type=float, default=0.08,
                   help="minimum seconds between a lingering cue and the next one (default 0.08)")
    t = sub.add_parser("translate", help="copy timings, take text from a translation file")
    t.add_argument("source_vtt")
    t.add_argument("translation_txt")
    t.add_argument("--lang", required=True)
    c = sub.add_parser("check", help="validate one VTT, or compare two")
    c.add_argument("vtt_a")
    c.add_argument("vtt_b", nargs="?")
    c.add_argument("--video")
    c.add_argument("--max-cps", type=float, default=17.0,
                   help="warn above this many characters per second (default 17)")
    args = ap.parse_args()
    if args.command == "build" and (args.linger < 0 or args.min_gap < 0):
        fail("--linger and --min-gap cannot be negative")
    {"build": cmd_build, "translate": cmd_translate, "check": cmd_check}[args.command](args)


if __name__ == "__main__":
    main()
