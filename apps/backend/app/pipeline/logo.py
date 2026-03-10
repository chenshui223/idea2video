from __future__ import annotations

from typing import Any, Dict, Optional, List


def pick_logo_image(analysis: Dict[str, Any] | None, images: List[str]) -> Optional[str]:
    if not analysis:
        return None
    detection = analysis.get("logo_detection") if isinstance(analysis, dict) else None
    if not detection:
        return None
    idx = detection.get("primary_logo_index")
    if idx is None:
        return None
    try:
        idx = int(idx)
    except (TypeError, ValueError):
        return None
    if 0 <= idx < len(images):
        return images[idx]
    return None
