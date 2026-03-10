from __future__ import annotations

from typing import Any, Dict, List


def build_storyboard(
    analysis: Dict[str, Any] | None,
    images: List[str],
    videos: List[str],
    default_duration: int,
) -> List[Dict[str, Any]]:
    if analysis and "storyboard" in analysis:
        storyboard = analysis["storyboard"]
        if isinstance(storyboard, dict) and "shots" in storyboard:
            return storyboard["shots"]
        if isinstance(storyboard, list):
            return storyboard
        return []

    board: List[Dict[str, Any]] = []
    for idx, path in enumerate(images):
        board.append({
            "type": "image",
            "index": idx,
            "source": path,
            "duration": default_duration,
        })
    for idx, path in enumerate(videos):
        board.append({
            "type": "video",
            "index": idx,
            "source": path,
            "duration": default_duration,
        })
    return board
