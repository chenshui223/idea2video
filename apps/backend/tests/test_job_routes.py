import json

from fastapi.testclient import TestClient
from sqlmodel import Session

from app.config import settings
from app.db import engine
from app.jobs import create_job, get_job
from app.main import app
from app.worker_tasks import process_job


class DummyQueue:
    def enqueue(self, *args, **kwargs):
        return None


def login_headers(client: TestClient) -> dict[str, str]:
    response = client.post(
        "/api/auth/login",
        json={"email": settings.admin_email, "password": settings.admin_password},
    )
    token = response.json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_list_jobs_includes_summary_and_media_counts(monkeypatch):
    monkeypatch.setattr("app.api.job_routes._queue", lambda: DummyQueue())
    client = TestClient(app)
    headers = login_headers(client)

    create = client.post(
        "/api/jobs",
        data={"config": json.dumps({"user_prompt": "Launch product teaser"})},
        headers=headers,
    )
    job_id = create.json()["job_id"]

    response = client.get("/api/jobs", headers=headers)

    assert response.status_code == 200
    job = next(item for item in response.json()["jobs"] if item["job_id"] == job_id)
    assert job["summary"] == "Launch product teaser"
    assert job["media_counts"] == {"images": 0, "videos": 0}


def test_get_job_includes_stage_and_created_at(monkeypatch):
    monkeypatch.setattr("app.api.job_routes._queue", lambda: DummyQueue())
    client = TestClient(app)
    headers = login_headers(client)

    create = client.post(
        "/api/jobs",
        data={"config": json.dumps({"user_prompt": "Launch product teaser"})},
        headers=headers,
    )
    job_id = create.json()["job_id"]

    response = client.get(f"/api/jobs/{job_id}", headers=headers)

    assert response.status_code == 200
    payload = response.json()
    assert payload["stage"] in {"queued", "analyzing", "composing", "rendering", "completed", "failed"}
    assert payload["created_at"]


def test_process_job_updates_stage_progress(monkeypatch):
    observed_statuses = []

    from app import worker_tasks

    real_update_job = worker_tasks.update_job

    def fake_run_pipeline(job_id, input_data, storage, logger, report_stage):
        report_stage("analyzing", 20)
        report_stage("composing", 55)
        report_stage("rendering", 90)
        return {"final_video": "out.mp4"}

    def tracking_update_job(session, job, **updates):
        status = updates.get("status")
        if status:
            observed_statuses.append(status)
        return real_update_job(session, job, **updates)

    monkeypatch.setattr("app.worker_tasks.run_pipeline", fake_run_pipeline)
    monkeypatch.setattr("app.worker_tasks.update_job", tracking_update_job)

    with Session(engine) as session:
        job = create_job(session, user_id=None, input_data={"config": {"user_prompt": "x"}})
        job_id = job.id

    process_job(job_id)

    with Session(engine) as session:
        refreshed = get_job(session, job_id)

    assert observed_statuses[:4] == ["running", "analyzing", "composing", "rendering"]
    assert refreshed.status == "done"
    assert refreshed.progress == 100
