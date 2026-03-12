from __future__ import annotations

import json
from typing import Any, List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from redis import Redis
from rq import Queue
from sqlmodel import Session

from ..auth import get_current_user
from ..config import settings
from ..db import get_session
from ..jobs import create_job, get_job, list_jobs, update_job
from ..models import Job
from ..models import User
from ..schemas import (
    JobConfig,
    JobCreateResponse,
    JobListItem,
    JobListResponse,
    JobMediaCounts,
    JobStatusResponse,
)
from ..storage import Storage

router = APIRouter(prefix="/jobs", tags=["jobs"])
known_stages = {"queued", "analyzing", "composing", "rendering", "completed", "failed"}


def _queue() -> Queue:
    redis_conn = Redis.from_url(settings.redis_url)
    return Queue("video", connection=redis_conn)


def _parse_job_input(job: Job) -> dict[str, Any]:
    if not job.input_json:
        return {}

    try:
        payload = json.loads(job.input_json)
    except json.JSONDecodeError:
        return {}

    return payload if isinstance(payload, dict) else {}


def _build_media_counts(payload: dict[str, Any]) -> JobMediaCounts:
    images = payload.get("images")
    videos = payload.get("videos")
    return JobMediaCounts(
        images=len(images) if isinstance(images, list) else 0,
        videos=len(videos) if isinstance(videos, list) else 0,
    )


def _derive_stage(job: Job) -> str:
    if job.status in known_stages:
        return "completed" if job.status == "done" else job.status

    if job.status == "queued":
        return "queued"

    if job.status == "failed":
        return "failed"

    if job.status == "done":
        return "completed"

    if job.progress >= 80:
        return "rendering"

    if job.progress >= 35:
        return "composing"

    return "analyzing"


def _job_summary(payload: dict[str, Any]) -> Optional[str]:
    config = payload.get("config")
    if not isinstance(config, dict):
        return None

    prompt = config.get("user_prompt")
    if not isinstance(prompt, str):
        return None

    return prompt.strip() or None


def _job_list_item(job: Job) -> JobListItem:
    payload = _parse_job_input(job)
    return JobListItem(
        job_id=job.id,
        status=job.status,
        progress=job.progress,
        summary=_job_summary(payload),
        media_counts=_build_media_counts(payload),
        created_at=job.created_at,
        stage=_derive_stage(job),
    )


@router.post("", response_model=JobCreateResponse)
async def create_job_endpoint(
    config: str = Form(...),
    images: Optional[List[UploadFile]] = File(default=None),
    videos: Optional[List[UploadFile]] = File(default=None),
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> JobCreateResponse:
    storage = Storage()

    try:
        config_data = JobConfig.model_validate_json(config).model_dump()
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Invalid config JSON: {exc}") from exc

    job = create_job(session, user.id, {"config": config_data, "images": [], "videos": []})

    image_paths: List[str] = []
    video_paths: List[str] = []

    if images:
        image_paths = await storage.save_uploads(job.id, images)
    if videos:
        video_paths = await storage.save_uploads(job.id, videos)

    input_data = {"config": config_data, "images": image_paths, "videos": video_paths}
    update_job(session, job, input_json=json.dumps(input_data))

    q = _queue()
    q.enqueue("app.worker_tasks.process_job", job.id)

    return JobCreateResponse(job_id=job.id, status=job.status)


@router.get("", response_model=JobListResponse)
def list_jobs_endpoint(
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> JobListResponse:
    jobs = list_jobs(session, user.id)
    return JobListResponse(jobs=[_job_list_item(job) for job in jobs])


@router.get("/{job_id}", response_model=JobStatusResponse)
def get_job_endpoint(
    job_id: str,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> JobStatusResponse:
    job = get_job(session, job_id)
    if not job or job.user_id != user.id:
        raise HTTPException(status_code=404, detail="Job not found")

    payload = _parse_job_input(job)
    result = json.loads(job.output_json) if job.output_json else None
    return JobStatusResponse(
        job_id=job.id,
        status=job.status,
        progress=job.progress,
        summary=_job_summary(payload),
        media_counts=_build_media_counts(payload),
        created_at=job.created_at,
        stage=_derive_stage(job),
        result=result,
        error=job.error,
    )


@router.get("/{job_id}/files/{filename}")
def get_job_file(
    job_id: str,
    filename: str,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
):
    job = get_job(session, job_id)
    if not job or job.user_id != user.id:
        raise HTTPException(status_code=404, detail="Job not found")
    storage = Storage()
    path = storage.output_dir(job_id) / filename
    if not path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(str(path))
