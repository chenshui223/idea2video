import json

from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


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
