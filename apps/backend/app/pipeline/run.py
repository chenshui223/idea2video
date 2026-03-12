from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

import requests

from ..config import settings
from ..storage import Storage
from .ffmpeg_utils import run_cmd, get_duration
from .vision import analyze_mixed_media, analyze_multi_image
from .script import build_script
from .storyboard import build_storyboard
from .logo import pick_logo_image


TRANSITIONS = [
    "fade",
    "wipeleft",
    "wiperight",
    "wipeup",
    "wipedown",
    "slideleft",
    "slideright",
    "slideup",
    "slidedown",
    "circleopen",
    "circleclose",
]


def _download_url(url: str, dest: Path) -> str:
    resp = requests.get(url, timeout=60)
    resp.raise_for_status()
    dest.write_bytes(resp.content)
    return str(dest)


def _ensure_local(path: str, output_dir: Path, prefix: str) -> str:
    if path.startswith("http://") or path.startswith("https://"):
        name = Path(path).name or f"{prefix}.bin"
        return _download_url(path, output_dir / name)
    return path


def _make_image_clip(image_path: str, duration: int, output: Path) -> str:
    fade_out_start = max(duration - 0.6, 0.1)
    vf = (
        "scale=1080:1920:force_original_aspect_ratio=decrease,"
        "pad=1080:1920:(ow-iw)/2:(oh-ih)/2,"
        "format=yuv420p,"
        f"fade=t=in:st=0:d=0.4,fade=t=out:st={fade_out_start}:d=0.4"
    )
    cmd = [
        "ffmpeg",
        "-y",
        "-loop",
        "1",
        "-i",
        image_path,
        "-t",
        str(duration),
        "-vf",
        vf,
        "-r",
        "30",
        "-pix_fmt",
        "yuv420p",
        str(output),
    ]
    run_cmd(cmd, timeout=300)
    return str(output)


def _make_video_clip(video_path: str, start: Optional[float], duration: Optional[float], output: Path) -> str:
    vf = "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,format=yuv420p"
    cmd = ["ffmpeg", "-y"]
    if start is not None:
        cmd += ["-ss", str(start)]
    cmd += ["-i", video_path]
    if duration:
        cmd += ["-t", str(duration)]
    cmd += ["-vf", vf, "-r", "30", "-pix_fmt", "yuv420p", str(output)]
    run_cmd(cmd, timeout=600)
    return str(output)


def _concat_simple(clips: List[str], output: Path) -> str:
    list_file = output.parent / "concat.txt"
    lines = "".join([f"file '{Path(c).resolve().as_posix()}'\n" for c in clips])
    list_file.write_text(lines, encoding="utf-8")
    cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "concat",
        "-safe",
        "0",
        "-i",
        str(list_file),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        str(output),
    ]
    run_cmd(cmd, timeout=900)
    return str(output)


def _concat_with_transitions(clips: List[str], output: Path, transition: str, duration: float) -> str:
    durations = [get_duration(c) for c in clips]
    if any(d <= duration + 0.2 for d in durations):
        return _concat_simple(clips, output)

    inputs = []
    filters = []
    for idx, clip in enumerate(clips):
        inputs += ["-i", clip]
        filters.append(f"[{idx}:v]setpts=PTS-STARTPTS[v{idx}]")

    current = durations[0]
    last_label = "v0"
    for i in range(1, len(clips)):
        offset = current - duration
        next_label = f"v{i}x"
        filters.append(
            f"[{last_label}][v{i}]xfade=transition={transition}:duration={duration}:offset={offset}[{next_label}]"
        )
        current = current + durations[i] - duration
        last_label = next_label

    filter_complex = ";".join(filters)
    cmd = [
        "ffmpeg",
        "-y",
        *inputs,
        "-filter_complex",
        filter_complex,
        "-map",
        f"[{last_label}]",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        str(output),
    ]
    run_cmd(cmd, timeout=1200)
    return str(output)


def run_pipeline(
    job_id: str,
    input_data: Dict[str, Any],
    storage: Storage,
    logger,
    report_stage: Callable[[str, int], None] = lambda stage, progress: None,
) -> Dict[str, Any]:
    output_dir = storage.output_dir(job_id)
    uploads_dir = storage.upload_dir(job_id)

    config = input_data.get("config", {})
    images = input_data.get("images", [])
    videos = input_data.get("videos", [])

    # Include URL-based assets if provided
    for url in config.get("image_urls") or []:
        local = _ensure_local(url, uploads_dir, "image")
        images.append(local)
    for url in config.get("video_urls") or []:
        local = _ensure_local(url, uploads_dir, "video")
        videos.append(local)

    enable_vision = bool(config.get("enable_vision_analysis", True)) and settings.apiyi_api_key

    report_stage("analyzing", 20)

    analysis: Optional[Dict[str, Any]] = None
    if enable_vision and images:
        try:
            if videos:
                video_infos = [{"path": v, "duration": get_duration(v)} for v in videos]
                analysis = analyze_mixed_media(images, video_infos, config.get("user_prompt", ""), config.get("max_total_duration", 50))
            else:
                analysis = analyze_multi_image(images, config.get("user_prompt", ""))
        except Exception as exc:
            logger(f"Vision analysis failed: {exc}")

    report_stage("composing", 55)
    script = build_script(analysis, config.get("user_prompt", ""))
    storyboard = build_storyboard(analysis, images, videos, config.get("video_generation_duration", 8))

    script_path = storage.save_text(job_id, "script.json", json.dumps(script, ensure_ascii=False, indent=2))
    storyboard_path = storage.save_text(job_id, "storyboard.json", json.dumps(storyboard, ensure_ascii=False, indent=2))

    clips: List[str] = []

    logo_path = pick_logo_image(analysis, images) if config.get("logo_detection", True) else None
    if config.get("logo_opening", True) and logo_path:
        logo_clip = _make_image_clip(logo_path, int(config.get("logo_duration", 3)), output_dir / "logo_opening.mp4")
        clips.append(logo_clip)

    # Create clips from storyboard order
    for idx, item in enumerate(storyboard):
        item_type = item.get("type") or item.get("source_type")
        source = item.get("source")
        if not source and item_type == "image":
            image_index = item.get("image_index")
            if isinstance(image_index, int) and 0 <= image_index < len(images):
                source = images[image_index]
        if not source and item_type == "video":
            video_index = item.get("video_index")
            if isinstance(video_index, int) and 0 <= video_index < len(videos):
                source = videos[video_index]
        if not source:
            continue
        if item_type == "image":
            clip = _make_image_clip(source, int(item.get("duration") or config.get("video_generation_duration", 8)), output_dir / f"clip_image_{idx}.mp4")
            clips.append(clip)
        elif item_type == "video":
            trim_duration = None
            trim_start = None
            if "trim_duration" in item:
                trim_duration = float(item.get("trim_duration"))
                trim_start = float(item.get("trim_start", 0.0))
            elif config.get("auto_trim", False):
                trim_duration = float(config.get("auto_trim_duration", 6.0))
            clip = _make_video_clip(source, trim_start, trim_duration, output_dir / f"clip_video_{idx}.mp4")
            clips.append(clip)

    business_card = config.get("business_card_url")
    if business_card:
        business_card_local = _ensure_local(business_card, uploads_dir, "business_card")
        card_clip = _make_image_clip(business_card_local, int(config.get("business_card_duration", 3)), output_dir / "business_card.mp4")
        clips.append(card_clip)

    if not clips:
        raise RuntimeError("No clips generated")

    transition_enabled = bool(config.get("transitions", False))
    transition_duration = float(config.get("transition_duration", 1.0))
    transition_mode = str(config.get("transition_mode", "random"))

    report_stage("rendering", 90)
    if transition_enabled and len(clips) >= 2:
        if transition_mode == "fixed":
            transition = "fade"
        elif transition_mode == "sequential":
            transition = TRANSITIONS[0]
        else:
            transition = random.choice(TRANSITIONS)
        final_video = _concat_with_transitions(clips, output_dir / "final_video.mp4", transition, transition_duration)
    else:
        final_video = _concat_simple(clips, output_dir / "final_video.mp4")

    return {
        "script_path": script_path,
        "storyboard_path": storyboard_path,
        "final_video": final_video,
    }
