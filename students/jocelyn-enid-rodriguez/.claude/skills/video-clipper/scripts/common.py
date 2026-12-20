"""Shared helpers for the video-clipper skill.

Every script imports this module. It provides:
  - find_ffmpeg() / run_ffmpeg(args): locate and run FFmpeg.
  - Original protection: results always go to an output/ folder next to the
    video, and no script may write over its own input.
  - UTF-8 console output (Windows consoles default to cp1252).
  - Time parsing and SRT/VTT timestamp formatting.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
from pathlib import Path
from typing import NoReturn


def force_utf8() -> None:
    """Windows consoles use cp1252, which cannot print many characters
    (Whisper's own --help crashed with UnicodeEncodeError). Force UTF-8."""
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding="utf-8", errors="replace")
        except (AttributeError, ValueError):
            pass


force_utf8()


def fail(message: str) -> NoReturn:
    print(f"ERROR: {message}", file=sys.stderr)
    raise SystemExit(1)


# --------------------------------------------------------------------------- FFmpeg

def find_ffmpeg() -> str:
    """Return the FFmpeg executable to use.

    Order: FFMPEG_BINARY environment variable -> ffmpeg on PATH ->
    the binary bundled with imageio-ffmpeg (installed in the skill's .venv).
    """
    env = os.environ.get("FFMPEG_BINARY")
    if env:
        if Path(env).is_file():
            return env
        fail(f"FFMPEG_BINARY points to a missing file: {env}")
    on_path = shutil.which("ffmpeg")
    if on_path:
        return on_path
    try:
        import imageio_ffmpeg  # type: ignore

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # noqa: BLE001
        fail("FFmpeg not found. Install FFmpeg or run `pip install imageio-ffmpeg` in the skill's .venv.")


def _show(cmd: list[str]) -> str:
    return " ".join(shlex.quote(c) for c in cmd)


def run_ffmpeg(args: list, *, cwd: Path | None = None, quiet: bool = False) -> subprocess.CompletedProcess:
    """Run FFmpeg with the given arguments (without the executable).

    Prints the command, captures the log (silencedetect writes to stderr) and
    stops with the last lines of the log if FFmpeg fails.
    """
    cmd = [find_ffmpeg(), "-hide_banner", "-nostdin", "-nostats", *[str(a) for a in args]]
    if not quiet:
        print("$ " + _show(cmd), flush=True)
    result = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if result.returncode != 0:
        tail = "\n".join(result.stderr.strip().splitlines()[-15:])
        fail(f"FFmpeg failed (exit code {result.returncode}):\n{tail}")
    return result


def probe(video: Path) -> dict:
    """Duration, size and audio presence, read from `ffmpeg -i` (ffprobe may not exist)."""
    cmd = [find_ffmpeg(), "-hide_banner", "-nostdin", "-i", str(video)]
    log = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", log)
    if not m:
        fail(f"could not read the duration of {video}")
    duration = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    size = re.search(r"Stream #.*Video:.*?(\d{2,5})x(\d{2,5})", log)
    fps = re.search(r"Stream #.*Video:.*?(\d+(?:\.\d+)?) fps", log)
    return {
        "duration": duration,
        "fps": float(fps.group(1)) if fps else None,
        "width": int(size.group(1)) if size else None,
        "height": int(size.group(2)) if size else None,
        "has_audio": bool(re.search(r"Stream #.*Audio:", log)),
    }


# Encoding settings shared by every script that writes video: H.264 + AAC,
# yuv420p and faststart so the file plays on phones and in browsers.
VIDEO_CODEC = ["-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p"]
AUDIO_CODEC = ["-c:a", "aac", "-b:a", "160k"]
WEB_FLAGS = ["-movflags", "+faststart"]


# --------------------------------------------------------------- original protection

def input_video(path: str) -> Path:
    p = Path(path).expanduser().resolve()
    if not p.is_file():
        fail(f"input file not found: {p}")
    return p


def output_dir(video: Path) -> Path:
    """The output/ folder next to the video (or the folder itself if the video
    is already inside an output/ folder, so steps can be chained)."""
    parent = video.resolve().parent
    out = parent if parent.name.lower() == "output" else parent / "output"
    out.mkdir(exist_ok=True)
    return out


def output_path(video: Path, name: str) -> Path:
    """Path for a result. Refuses anything outside output/ or equal to the input."""
    out_dir = output_dir(video)
    target = (out_dir / name).resolve()
    if target == video.resolve():
        fail(f"refusing to overwrite the input file: {video}")
    if target.parent != out_dir.resolve():
        fail(f"results must be written inside {out_dir}")
    return target


def base_stem(video: Path) -> str:
    return video.stem


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


# ------------------------------------------------------------------------ time utils

def parse_time(value: str) -> float:
    """Accept 12.5, 00:12.5, 1:02 or 01:02:03.250."""
    try:
        parts = [float(p) for p in str(value).strip().split(":")]
    except ValueError:
        fail(f"invalid time: {value!r}")
    if not 1 <= len(parts) <= 3 or any(p < 0 for p in parts):
        fail(f"invalid time: {value!r}")
    seconds = 0.0
    for p in parts:
        seconds = seconds * 60 + p
    return seconds


def _split(t: float) -> tuple[int, int, int, int]:
    ms = int(round(max(t, 0.0) * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return h, m, s, ms


def fmt_srt(t: float) -> str:
    h, m, s, ms = _split(t)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def fmt_vtt(t: float) -> str:
    h, m, s, ms = _split(t)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"


def parse_vtt_time(value: str) -> float:
    m = re.fullmatch(r"(?:(\d+):)?(\d{2}):(\d{2})\.(\d{3})", value.strip())
    if not m:
        fail(f"invalid VTT timestamp: {value!r}")
    h = int(m.group(1) or 0)
    return h * 3600 + int(m.group(2)) * 60 + int(m.group(3)) + int(m.group(4)) / 1000


# ----------------------------------------------------------------------------- files

def write_text(path: Path, text: str) -> None:
    """UTF-8 without BOM, LF line endings."""
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def write_json(path: Path, data) -> None:
    write_text(path, json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def read_json(path: Path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)
