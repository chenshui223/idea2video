from __future__ import annotations

import os
from pathlib import Path
from typing import Iterable, List

from fastapi import UploadFile

from .config import settings


class Storage:
    def __init__(self, base_dir: str | None = None) -> None:
        self.base_dir = Path(base_dir or settings.storage_dir)
        self.base_dir.mkdir(parents=True, exist_ok=True)

    def job_dir(self, job_id: str) -> Path:
        path = self.base_dir / job_id
        path.mkdir(parents=True, exist_ok=True)
        return path

    def upload_dir(self, job_id: str) -> Path:
        path = self.job_dir(job_id) / "uploads"
        path.mkdir(parents=True, exist_ok=True)
        return path

    def output_dir(self, job_id: str) -> Path:
        path = self.job_dir(job_id) / "outputs"
        path.mkdir(parents=True, exist_ok=True)
        return path

    def log_path(self, job_id: str) -> Path:
        return self.job_dir(job_id) / "job.log"

    async def save_uploads(self, job_id: str, files: Iterable[UploadFile]) -> List[str]:
        saved: List[str] = []
        upload_dir = self.upload_dir(job_id)
        for file in files:
            filename = Path(file.filename or "file").name
            dest = upload_dir / filename
            content = await file.read()
            dest.write_bytes(content)
            saved.append(str(dest))
        return saved

    def save_text(self, job_id: str, name: str, content: str) -> str:
        path = self.output_dir(job_id) / name
        path.write_text(content, encoding="utf-8")
        return str(path)

    def save_bytes(self, job_id: str, name: str, content: bytes) -> str:
        path = self.output_dir(job_id) / name
        path.write_bytes(content)
        return str(path)

    def public_path(self, path: str) -> str:
        return path

    def ensure_dir(self, path: str) -> None:
        Path(path).mkdir(parents=True, exist_ok=True)
