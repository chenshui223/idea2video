from __future__ import annotations

import base64
import json
from pathlib import Path
from typing import Any, Dict, List

import requests

from ..config import settings

CHAT_COMPLETIONS_URL = "https://api.apiyi.com/v1/chat/completions"


def _find_prompts_dir() -> Path:
    current = Path(__file__).resolve()
    for parent in current.parents:
        candidate = parent / "src/main/resources/prompts"
        if candidate.exists():
            return candidate
    return current.parents[0] / "src/main/resources/prompts"


PROMPTS_DIR = _find_prompts_dir()


def load_prompt(name: str) -> str:
    path = PROMPTS_DIR / f"{name}.txt"
    return path.read_text(encoding="utf-8")


def auth_header() -> str:
    if settings.apiyi_api_key and settings.apiyi_api_key.startswith("sk-"):
        return settings.apiyi_api_key
    return f"sk-{settings.apiyi_api_key}" if settings.apiyi_api_key else ""


def process_image_url(image_url: str) -> str:
    if image_url.startswith("http://") or image_url.startswith("https://") or image_url.startswith("data:"):
        return image_url
    path = Path(image_url)
    if not path.exists():
        return image_url
    data = path.read_bytes()
    ext = path.suffix.lower().lstrip(".")
    if ext in ("jpg", "jpeg"):
        fmt = "jpeg"
    elif ext in ("png", "gif", "webp"):
        fmt = ext
    else:
        fmt = "jpeg"
    b64 = base64.b64encode(data).decode("utf-8")
    return f"data:image/{fmt};base64,{b64}"


def _extract_json(text: str) -> Dict[str, Any]:
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end <= start:
        raise ValueError("No JSON object found in vision response")
    snippet = text[start : end + 1]
    return json.loads(snippet)


def _post_chat(messages: List[Dict[str, Any]], model: str, max_tokens: int = 30000) -> Dict[str, Any]:
    headers = {
        "Content-Type": "application/json",
        "Authorization": auth_header(),
    }
    payload = {
        "messages": messages,
        "model": model,
        "max_tokens": max_tokens,
    }
    resp = requests.post(CHAT_COMPLETIONS_URL, headers=headers, json=payload, timeout=300)
    if resp.status_code != 200:
        raise RuntimeError(f"Vision request failed ({resp.status_code}): {resp.text}")
    return resp.json()


def _apply_common_placeholders(prompt: str, image_count: int, video_count: int, user_prompt: str) -> str:
    prompt = prompt.replace("{{IMAGE_COUNT}}", str(image_count))
    prompt = prompt.replace("{{IMAGE_COUNT_MINUS_1}}", str(max(image_count - 1, 0)))
    prompt = prompt.replace("{{VIDEO_COUNT}}", str(video_count))
    prompt = prompt.replace("{{VIDEO_COUNT_MINUS_1}}", str(max(video_count - 1, 0)))
    if user_prompt:
        prompt = prompt.replace("{{USER_PROMPT_SECTION}}", f"用户意图：{user_prompt}")
    else:
        prompt = prompt.replace("{{USER_PROMPT_SECTION}}", "")
    return prompt


def analyze_multi_image(image_urls: List[str], user_prompt: str) -> Dict[str, Any]:
    prompt = load_prompt("vision_multi_image")
    prompt = _apply_common_placeholders(prompt, len(image_urls), 0, user_prompt)
    content: List[Dict[str, Any]] = [{"type": "text", "text": prompt}]
    for url in image_urls:
        content.append({"type": "image_url", "image_url": {"url": process_image_url(url)}})
    messages = [{"role": "user", "content": content}]
    response = _post_chat(messages, settings.vision_model)
    result_text = response["choices"][0]["message"]["content"]
    return _extract_json(result_text)


def analyze_mixed_media(image_urls: List[str], video_infos: List[dict], user_prompt: str, max_total_duration: int) -> Dict[str, Any]:
    prompt = load_prompt("vision_mixed_media")
    prompt = _apply_common_placeholders(prompt, len(image_urls), len(video_infos), user_prompt)
    prompt = prompt.replace("{{MAX_DURATION}}", str(max_total_duration))

    duration_info = "".join([f"- 视频{i}: {info.get('duration', 0):.2f}秒\n" for i, info in enumerate(video_infos)])
    prompt = prompt.replace("{{VIDEO_DURATION_INFO}}", duration_info)

    content: List[Dict[str, Any]] = [{"type": "text", "text": prompt}]
    for url in image_urls:
        content.append({"type": "image_url", "image_url": {"url": process_image_url(url)}})
    messages = [{"role": "user", "content": content}]
    response = _post_chat(messages, settings.vision_model)
    result_text = response["choices"][0]["message"]["content"]
    return _extract_json(result_text)
