"""Burn captions into a video: a few words at a time, bold white text with a dark outline.

Usage:
  python captions.py VIDEO WORDS.json [--words 3] [--font Arial] [--size N] [--margin N]

WORDS.json is the <name>.words.json written by transcribe.py FOR THIS SAME VIDEO
(the timestamps must match the video being captioned).

Writes to output/ next to the video:
  <name>_captions.ass   the styled subtitle file
  <name>_captions.mp4   the video with the captions burned into the image

Note: burned captions cannot be turned off or translated. For the Advanced
deliverable use subtitles.py (separate VTT files) instead.
"""
from __future__ import annotations

import argparse

from common import (AUDIO_CODEC, VIDEO_CODEC, WEB_FLAGS, fail, input_video,
                    output_path, probe, read_json, run_ffmpeg, sha256, write_text)


def ass_time(t: float) -> str:
    cs = int(round(max(t, 0) * 100))
    h, cs = divmod(cs, 360000)
    m, cs = divmod(cs, 6000)
    s, cs = divmod(cs, 100)
    return f"{h}:{m:02d}:{s:02d}.{cs:02d}"


def ass_escape(text: str) -> str:
    return text.replace("\\", "/").replace("{", "(").replace("}", ")").replace("\n", " ")


def chunks(words: list[dict], size: int, duration: float) -> list[tuple[float, float, str]]:
    events = []
    for i in range(0, len(words), size):
        group = words[i:i + size]
        start, end = group[0]["start"], group[-1]["end"]
        nxt = words[i + size]["start"] if i + size < len(words) else duration
        end = min(max(end, start + 0.4), nxt)  # at least 0.4 s, never over the next chunk
        events.append((start, end, " ".join(w["word"] for w in group)))
    return events


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("words_json")
    ap.add_argument("--words", type=int, default=3, help="words per caption (default 3)")
    ap.add_argument("--font", default="Arial")
    ap.add_argument("--size", type=int, help="font size in pixels (default: 7%% of the video height)")
    ap.add_argument("--margin", type=int, help="distance from the bottom in pixels (default: 8%% of height)")
    args = ap.parse_args()
    if args.words < 1:
        fail("--words must be at least 1")

    video = input_video(args.video)
    info = probe(video)
    data = read_json(input_video(args.words_json))
    words = [w for w in data.get("words", []) if w.get("word")]
    if not words:
        fail("the words file contains no words")
    if words[-1]["end"] > info["duration"] + 0.5:
        fail("the word timestamps go beyond this video: use the words.json of this same video")

    w, h = info["width"] or 1280, info["height"] or 720
    size = args.size or round(h * 0.07)
    margin = args.margin if args.margin is not None else round(h * 0.08)
    outline = max(2, round(size / 12))

    # Colours are &HAABBGGRR. White text, black outline, translucent shadow.
    header = (
        "[Script Info]\nScriptType: v4.00+\n"
        f"PlayResX: {w}\nPlayResY: {h}\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n"
        "[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
        "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, "
        "Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n"
        f"Style: Caption,{args.font},{size},&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,"
        f"-1,0,0,0,100,100,0,0,1,{outline},1,2,40,40,{margin},1\n\n"
        "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n"
    )
    events = "".join(f"Dialogue: 0,{ass_time(a)},{ass_time(b)},Caption,,0,0,0,,{ass_escape(t)}\n"
                     for a, b, t in chunks(words, args.words, info["duration"]))

    ass = output_path(video, f"{video.stem}_captions.ass")
    write_text(ass, header + events)
    out = output_path(video, f"{video.stem}_captions.mp4")
    before = sha256(video)
    # Run inside output/ and pass the .ass by its bare name: Windows paths
    # (C:\...) break the subtitles filter's own option parser.
    audio = AUDIO_CODEC if info["has_audio"] else ["-an"]
    run_ffmpeg(["-y", "-i", video, "-vf", f"subtitles={ass.name}", *VIDEO_CODEC, *audio, *WEB_FLAGS, out.name],
               cwd=out.parent)

    if sha256(video) != before:
        fail("the input video changed")
    print(f"Wrote {ass}\nWrote {out}")


if __name__ == "__main__":
    main()
