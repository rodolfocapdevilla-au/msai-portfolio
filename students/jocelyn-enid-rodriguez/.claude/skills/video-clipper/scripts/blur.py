"""Blur a rectangular area of a video, for the whole clip or only part of it.

Usage:
  python blur.py VIDEO --x X --y Y --w WIDTH --h HEIGHT [--start S] [--end E] [--strength 20]

--x --y      top-left corner of the area, in pixels
--w --h      width and height of the area, in pixels
--start/--end  only blur between these times (12.5, 00:12.5 ...). Default: whole video.
--strength   blur radius (default 20; limited by the size of the area)

Writes output/<name>_blur.mp4 next to the video. The audio is copied unchanged.
"""
from __future__ import annotations

import argparse

from common import (VIDEO_CODEC, WEB_FLAGS, fail, input_video, output_path,
                    parse_time, probe, run_ffmpeg, sha256)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--x", type=int, required=True)
    ap.add_argument("--y", type=int, required=True)
    ap.add_argument("--w", type=int, required=True)
    ap.add_argument("--h", type=int, required=True)
    ap.add_argument("--start", default=None)
    ap.add_argument("--end", default=None)
    ap.add_argument("--strength", type=int, default=20)
    ap.add_argument("--out", help="output file name (inside output/)")
    args = ap.parse_args()

    video = input_video(args.video)
    info = probe(video)
    W, H = info["width"], info["height"]
    if W is None or H is None:
        fail("could not read the video size")
    # Even values keep the yuv420p chroma planes aligned.
    x, y, w, h = (v - v % 2 for v in (args.x, args.y, args.w, args.h))
    if x < 0 or y < 0 or w < 8 or h < 8:
        fail("the area must start at x,y >= 0 and be at least 8x8 pixels")
    if x + w > W or y + h > H:
        fail(f"the area {x},{y} {w}x{h} goes outside the {W}x{H} frame")

    start = parse_time(args.start) if args.start is not None else 0.0
    end = parse_time(args.end) if args.end is not None else info["duration"]
    if end <= start:
        fail("--end must be greater than --start")
    if start >= info["duration"]:
        fail("--start is beyond the end of the video")

    # boxblur: the luma radius must fit in half the area, the chroma radius in a quarter.
    luma = max(1, min(args.strength, w // 2 - 1, h // 2 - 1))
    chroma = max(1, min(luma, w // 4 - 1, h // 4 - 1))
    graph = (f"[0:v]split[base][tmp];"
             f"[tmp]crop={w}:{h}:{x}:{y},boxblur={luma}:2:{chroma}:2[blur];"
             f"[base][blur]overlay={x}:{y}:enable='between(t,{start:.3f},{end:.3f})'[v]")

    out = output_path(video, args.out or f"{video.stem}_blur.mp4")
    before = sha256(video)
    audio = ["-map", "0:a?", "-c:a", "copy"]
    run_ffmpeg(["-y", "-i", video, "-filter_complex", graph, "-map", "[v]", *audio,
                *VIDEO_CODEC, *WEB_FLAGS, out])

    if sha256(video) != before:
        fail("the input video changed")
    print(f"Blurred {w}x{h} at ({x},{y}) from {start:.3f} to {end:.3f} s -> {out}")


if __name__ == "__main__":
    main()
