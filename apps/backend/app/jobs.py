from __future__ import annotations

import json
from datetime import datetime
from typing import Optional

from sqlmodel import Session, select

from .models import Job


def create_job(session: Session, user_id: Optional[int], input_data: dict) -> Job:
    job = Job(user_id=user_id, input_json=json.dumps(input_data))
    session.add(job)
    session.commit()
    session.refresh(job)
    return job


def update_job(session: Session, job: Job, **updates) -> Job:
    for key, value in updates.items():
        setattr(job, key, value)
    job.updated_at = datetime.utcnow()
    session.add(job)
    session.commit()
    session.refresh(job)
    return job


def get_job(session: Session, job_id: str) -> Optional[Job]:
    return session.get(Job, job_id)


def list_jobs(session: Session, user_id: Optional[int]) -> list[Job]:
    stmt = select(Job).order_by(Job.created_at.desc())
    if user_id is not None:
        stmt = stmt.where(Job.user_id == user_id)
    return list(session.exec(stmt))
