from __future__ import annotations

from typing import Any, Dict


def build_script(analysis: Dict[str, Any] | None, user_prompt: str) -> Dict[str, Any]:
    if analysis and "script" in analysis:
        return analysis["script"]
    return {
        "title": "Generated Script",
        "lines": [user_prompt.strip() or ""],
    }
