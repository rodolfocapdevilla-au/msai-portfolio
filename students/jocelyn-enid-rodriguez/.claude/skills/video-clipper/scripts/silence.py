"""Remove silences from a video with FFmpeg (silencedetect + trim/concat).

Usage:
  python silence.py VIDEO [--threshold 35] [--min-silence 0.6] [--padding 0.1] [--dry-run]

--threshold    silence level in dB below full scale (35 means -35 dB)
--min-silence  shortest pause, in seconds, that counts as silence
--padding      seconds of each pause that are kept on both sides, so speech is not clipped
--dry-run      only detect and report; do not write a video

Writes to output/ next to the video:
  <name>_nosilence.mp4        the video without the detected pauses (if there is
                              nothing to remove, a stream copy: no second encode)
  <name>.silences.json        detected pauses, kept segments and the time map
"""
from __future__ import annotations

import argparse
import re

from common import (AUDIO_CODEC, VIDEO_CODEC, WEB_FLAGS, fail, input_video,
                    output_path, probe, run_ffmpeg, sha256, write_json)


def detect(video, threshold: float, min_silence: float, duration: float) -> list[dict]:
    log = run_ffmpeg(["-i", video, "-vn", "-af", f"silencedetect=noise=-{threshold}dB:d={min_silence}",
                      "-f", "null", "-"]).stderr
    silences, start = [], None
    for line in log.splitlines():
        if m := re.search(r"silence_start:\s*(-?[\d.]+)", line):
            start = max(0.0, float(m.group(1)))
        elif (m := re.search(r"silence_end:\s*([\d.]+)", line)) and start is not None:
            silences.append({"start": round(start, 3), "end": round(float(m.group(1)), 3)})
            start = None
    if start is not None:  # silence until the end of the file
        silences.append({"start": round(start, 3), "end": round(duration, 3)})
    return silences


def keep_segments(silences: list[dict], duration: float, padding: float) -> tuple[list[dict], list[dict]]:
    """Return (removed, kept). Each pause keeps `padding` seconds on each side,
    except at the very start and end of the video."""
    removed = []
    for s in silences:
        a = s["start"] if s["start"] <= 0.001 else s["start"] + padding
        b = s["end"] if s["end"] >= duration - 0.001 else s["end"] - padding
        if b - a >= 0.05:
            removed.append({"start": round(a, 3), "end": round(b, 3)})
    kept, cursor = [], 0.0
    for r in removed:
        if r["start"] - cursor >= 0.05:
            kept.append({"start": round(cursor, 3), "end": r["start"]})
        cursor = r["end"]
    if duration - cursor >= 0.05:
        kept.append({"start": round(cursor, 3), "end": round(duration, 3)})
    return removed, kept


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--threshold", type=float, default=35.0, help="dB below full scale (default 35 = -35 dB)")
    ap.add_argument("--min-silence", type=float, default=0.6, help="seconds (default 0.6)")
    ap.add_argument("--padding", type=float, default=0.1, help="seconds kept at each edge of a pause (default 0.1)")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--out", help="output file name (inside output/)")
    args = ap.parse_args()
    if args.threshold <= 0 or args.min_silence <= 0 or args.padding < 0:
        fail("--threshold and --min-silence must be positive and --padding cannot be negative")

    video = input_video(args.video)
    info = probe(video)
    if not info["has_audio"]:
        fail(f"{video.name} has no audio track")
    duration = info["duration"]
    before = sha256(video)

    silences = detect(video, args.threshold, args.min_silence, duration)
    removed, kept = keep_segments(silences, duration, args.padding)
    if not kept:
        fail("the whole video is silent at this threshold")

    # Time map: where each kept segment starts in the new video.
    offset, time_map = 0.0, []
    for k in kept:
        time_map.append({"source_start": k["start"], "source_end": k["end"], "result_start": round(offset, 3)})
        offset += k["end"] - k["start"]
    removed_total = sum(r["end"] - r["start"] for r in removed)

    print(f"Detected {len(silences)} pause(s) at -{args.threshold:g} dB >= {args.min_silence:g} s:")
    for s in silences:
        print(f"  {s['start']:8.3f} -> {s['end']:8.3f}  ({s['end'] - s['start']:.3f} s)")
    print(f"Removing {removed_total:.3f} s (padding {args.padding:g} s). Expected duration: {offset:.3f} s")

    report = {"source": video.name, "threshold_db": -args.threshold, "min_silence": args.min_silence,
              "padding": args.padding, "source_duration": round(duration, 3), "silences": silences,
              "removed": removed, "kept": kept, "time_map": time_map,
              "removed_seconds": round(removed_total, 3), "expected_duration": round(offset, 3)}
    json_path = output_path(video, f"{video.stem}.silences.json")
    write_json(json_path, report)
    print(f"Wrote {json_path}")
    if args.dry_run:
        return

    out = output_path(video, args.out or f"{video.stem}_nosilence.mp4")
    if not removed:
        # Nothing to remove: copy the streams instead of encoding a second time
        # (no quality loss, identical timing). +faststart is kept for the web.
        print("No pause to remove: copying the streams without re-encoding.")
        run_ffmpeg(["-y", "-i", video, "-map", "0", "-c", "copy", *WEB_FLAGS, out])
        if sha256(video) != before:
            fail("the input video changed")
        print(f"Wrote {out} ({probe(out)['duration']:.3f} s, stream copy)")
        return

    parts = []
    for i, k in enumerate(kept):
        parts.append(f"[0:v]trim=start={k['start']}:end={k['end']},setpts=PTS-STARTPTS[v{i}];"
                     f"[0:a]atrim=start={k['start']}:end={k['end']},asetpts=PTS-STARTPTS[a{i}];")
    inputs = "".join(f"[v{i}][a{i}]" for i in range(len(kept)))
    graph = "".join(parts) + f"{inputs}concat=n={len(kept)}:v=1:a=1[v][a]"
    run_ffmpeg(["-y", "-i", video, "-filter_complex", graph, "-map", "[v]", "-map", "[a]",
                *VIDEO_CODEC, *AUDIO_CODEC, *WEB_FLAGS, out])

    if sha256(video) != before:
        fail("the input video changed")
    print(f"Wrote {out} ({probe(out)['duration']:.3f} s)")


if __name__ == "__main__":
    main()
