from __future__ import annotations

import subprocess
from pathlib import Path
from typing import List


def run_cmd(cmd: List[str], timeout: int | None = None) -> str:
    proc = subprocess.run(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        timeout=timeout,
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stdout}")
    return proc.stdout


def get_duration(path: str) -> float:
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        path,
    ]
    out = run_cmd(cmd)
    try:
        return float(out.strip())
    except ValueError:
        return 0.0


def ensure_dir(path: str) -> None:
    Path(path).mkdir(parents=True, exist_ok=True)
