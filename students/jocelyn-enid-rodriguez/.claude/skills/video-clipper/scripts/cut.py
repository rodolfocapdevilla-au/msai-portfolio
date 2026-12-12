"""Cut a fragment of a video (frame-accurate re-encode). Optionally make it vertical.

Usage:
  python cut.py VIDEO START END [--vertical] [--fade-out SECONDS] [--out NAME.mp4]

START and END accept 12.5, 00:12.5 or 00:00:12.500.
--vertical crops the centre of the frame to 9:16 and scales it to 1080x1920.
--fade-out fades the IMAGE to black over the last SECONDS of the clip. The
           audio is not touched. Choose END in the pause after the last word
           (real frames, no frozen frame) so the fade never covers speech.

Writes output/<name>_cut.mp4 (or <name>_cut_vertical.mp4) next to the video.
"""
from __future__ import annotations

import argparse

from common import (AUDIO_CODEC, VIDEO_CODEC, WEB_FLAGS, fail, input_video,
                    output_path, parse_time, probe, run_ffmpeg, sha256)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("start")
    ap.add_argument("end")
    ap.add_argument("--vertical", action="store_true", help="crop the centre to 9:16 (1080x1920)")
    ap.add_argument("--fade-out", type=float, default=0.0,
                    help="fade the image to black over the last N seconds (default 0: no fade)")
    ap.add_argument("--out", help="output file name (inside output/)")
    args = ap.parse_args()

    video = input_video(args.video)
    info = probe(video)
    start, end = parse_time(args.start), parse_time(args.end)
    if end <= start:
        fail("END must be greater than START")
    if start >= info["duration"]:
        fail(f"START is beyond the end of the video ({info['duration']:.2f} s)")
    if end > info["duration"] + 0.05:
        fail(f"END {end:.2f} s is beyond the end of the video ({info['duration']:.2f} s)")
    end = min(end, info["duration"])

    suffix = "_cut_vertical" if args.vertical else "_cut"
    out = output_path(video, args.out or f"{video.stem}{suffix}.mp4")
    before = sha256(video)

    length = end - start
    if args.fade_out < 0 or args.fade_out >= length:
        fail(f"--fade-out must be between 0 and the clip length ({length:.2f} s)")

    chain = []
    if args.vertical:
        chain.append("crop='trunc(ih*9/16/2)*2':ih,scale=1080:1920,setsar=1")
    fade_start = fade_end = None
    if args.fade_out > 0:
        # The frame that stays on screen when playback stops must be fully black.
        # The encoder may drop the final partial frame (31.84 s at 25 fps gave
        # 795 frames, not 796), so the fade ends two frames before the end.
        frame = 1 / info["fps"] if info["fps"] else 0.04
        fade_end = length - 2 * frame
        fade_start = fade_end - args.fade_out
        if fade_start <= 0:
            fail("--fade-out is longer than the clip")
        chain.append(f"fade=t=out:st={fade_start:.3f}:d={args.fade_out:.3f}:color=black")
    filters = ["-vf", ",".join(chain)] if chain else []
    audio = AUDIO_CODEC if info["has_audio"] else ["-an"]
    # -ss before -i with re-encoding is frame-accurate and fast.
    run_ffmpeg(["-y", "-ss", f"{start:.3f}", "-i", video, "-t", f"{end - start:.3f}",
                *filters, *VIDEO_CODEC, *audio, *WEB_FLAGS, out])

    if sha256(video) != before:
        fail("the input video changed")
    print(f"Cut {start:.3f}-{end:.3f} s ({end - start:.3f} s) -> {out}")
    if args.fade_out > 0:
        print(f"Image fades to black from {fade_start:.3f} s; the last frame ({fade_end:.3f} s) is black "
              "(audio untouched)")
    print(f"Result duration: {probe(out)['duration']:.3f} s")


if __name__ == "__main__":
    main()
