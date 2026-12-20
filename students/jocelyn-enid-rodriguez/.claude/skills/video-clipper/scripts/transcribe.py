"""Transcribe a video with faster-whisper (CPU, int8) and word timestamps.

Usage:
  python transcribe.py VIDEO [--model base] [--language en|auto] [--beam-size 5] [--prompt TEXT]

--prompt gives the model names and terms it would otherwise misspell
(for example "Jocelyn Enid Rodriguez. EduAI Impact."). It guides, it does not
guarantee: review the transcript before using it.

Writes to output/ next to the video:
  <name>.txt         plain transcript, one segment per line with [start --> end]
  <name>.srt         segment subtitles
  <name>.words.json  every segment and every word with start, end and probability
"""
from __future__ import annotations

import argparse
import time
from datetime import datetime, timezone

from common import (fail, fmt_srt, input_video, output_path, probe, sha256,
                    write_json, write_text)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--model", default="base", help="faster-whisper model (default: base)")
    ap.add_argument("--language", default="auto", help="language code such as en or es, or auto (default)")
    ap.add_argument("--beam-size", type=int, default=5)
    ap.add_argument("--prompt", default=None,
                    help="initial prompt with names and terms to recognize, e.g. "
                         "\"Jocelyn Enid Rodriguez. EduAI Impact.\" It only guides spelling; "
                         "always review the result")
    args = ap.parse_args()

    video = input_video(args.video)
    before = sha256(video)
    info_video = probe(video)
    if not info_video["has_audio"]:
        fail(f"{video.name} has no audio track to transcribe")

    try:
        from faster_whisper import WhisperModel  # type: ignore
    except ImportError:
        fail("faster-whisper is not installed. Run this script with the skill's .venv Python (see SKILL.md).")

    print(f"Loading model '{args.model}' on CPU with int8 ...", flush=True)
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    language = None if args.language.lower() == "auto" else args.language
    started = time.perf_counter()
    segments_iter, info = model.transcribe(
        str(video), language=language, beam_size=args.beam_size, word_timestamps=True,
        initial_prompt=args.prompt or None)

    segments, words = [], []
    for seg in segments_iter:
        seg_words = [{"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3),
                      "probability": round(w.probability, 3)} for w in (seg.words or [])]
        segments.append({"id": len(segments) + 1, "start": round(seg.start, 3), "end": round(seg.end, 3),
                         "text": seg.text.strip(), "words": seg_words})
        words.extend(seg_words)
        print(f"  [{fmt_srt(seg.start)} --> {fmt_srt(seg.end)}] {seg.text.strip()}", flush=True)
    elapsed = time.perf_counter() - started

    if not segments:
        fail("no speech was detected")

    stem = video.stem
    txt = "\n".join(f"[{fmt_srt(s['start'])} --> {fmt_srt(s['end'])}] {s['text']}" for s in segments) + "\n"
    srt = "\n".join(f"{s['id']}\n{fmt_srt(s['start'])} --> {fmt_srt(s['end'])}\n{s['text']}\n" for s in segments)

    paths = {ext: output_path(video, f"{stem}{ext}") for ext in (".txt", ".srt", ".words.json")}
    write_text(paths[".txt"], txt)
    write_text(paths[".srt"], srt)
    write_json(paths[".words.json"], {
        "source": video.name,
        "duration": round(info_video["duration"], 3),
        "model": args.model,
        "device": "cpu",
        "compute_type": "int8",
        "prompt": args.prompt,
        "language": info.language,
        "language_probability": round(info.language_probability, 3),
        "created": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "segments": segments,
        "words": words,
    })

    if sha256(video) != before:
        fail("the input video changed during transcription")

    print(f"\nLanguage: {info.language} (p={info.language_probability:.2f}) | "
          f"{len(segments)} segments, {len(words)} words | {elapsed:.1f} s")
    for p in paths.values():
        print(f"Wrote {p}")


if __name__ == "__main__":
    main()
