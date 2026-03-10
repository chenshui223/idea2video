from __future__ import annotations

import json
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse
from redis import Redis
from rq import Queue
from sqlmodel import Session

from ..auth import get_current_user
from ..config import settings
from ..db import get_session
from ..jobs import create_job, get_job, list_jobs, update_job
from ..models import User
from ..schemas import JobConfig, JobCreateResponse, JobListResponse, JobListItem, JobStatusResponse
from ..storage import Storage

router = APIRouter(prefix="/jobs", tags=["jobs"])


def _queue() -> Queue:
    redis_conn = Redis.from_url(settings.redis_url)
    return Queue("video", connection=redis_conn)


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
    return JobListResponse(
        jobs=[JobListItem(job_id=job.id, status=job.status, progress=job.progress) for job in jobs]
    )


@router.get("/{job_id}", response_model=JobStatusResponse)
def get_job_endpoint(
    job_id: str,
    session: Session = Depends(get_session),
    user: User = Depends(get_current_user),
) -> JobStatusResponse:
    job = get_job(session, job_id)
    if not job or job.user_id != user.id:
        raise HTTPException(status_code=404, detail="Job not found")
    result = json.loads(job.output_json) if job.output_json else None
    return JobStatusResponse(
        job_id=job.id,
        status=job.status,
        progress=job.progress,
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
