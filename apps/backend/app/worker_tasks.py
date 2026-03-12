from __future__ import annotations

import json
from typing import Callable

from sqlmodel import Session

from .db import engine
from .jobs import get_job, update_job
from .models import Job
from .storage import Storage
from .pipeline.run import run_pipeline


def _get_logger(storage: Storage, job_id: str) -> Callable[[str], None]:
    log_path = storage.log_path(job_id)

    def _log(message: str) -> None:
        log_path.parent.mkdir(parents=True, exist_ok=True)
        with log_path.open("a", encoding="utf-8") as handle:
            handle.write(message + "\n")

    return _log


def process_job(job_id: str) -> None:
    storage = Storage()
    logger = _get_logger(storage, job_id)

    with Session(engine) as session:
        job = get_job(session, job_id)
        if not job:
            return
        update_job(session, job, status="running", progress=5, error=None)

        input_data = json.loads(job.input_json)

        def report_stage(stage: str, progress: int) -> None:
            update_job(session, job, status=stage, progress=progress, error=None)

        try:
            result = run_pipeline(job_id, input_data, storage, logger, report_stage=report_stage)
            update_job(session, job, status="done", progress=100, output_json=json.dumps(result), error=None)
        except Exception as exc:
            logger(f"Job failed: {exc}")
            update_job(session, job, status="failed", progress=100, error=str(exc))
