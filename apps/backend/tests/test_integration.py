from fastapi.testclient import TestClient

from app.config import settings
from app.main import app


class DummyQueue:
    def __init__(self):
        self.enqueued = []

    def enqueue(self, *args, **kwargs):
        self.enqueued.append((args, kwargs))


def test_job_flow(monkeypatch):
    dummy = DummyQueue()
    monkeypatch.setattr("app.api.job_routes._queue", lambda: dummy)

    client = TestClient(app)

    login = client.post(
        "/api/auth/login",
        json={"email": settings.admin_email, "password": settings.admin_password},
    )
    assert login.status_code == 200
    token = login.json()["token"]

    config = {
        "user_prompt": "hello",
        "style": "cinematic",
        "transitions": False,
    }
    resp = client.post(
        "/api/jobs",
        data={"config": json_dump(config)},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    job_id = resp.json()["job_id"]

    status = client.get(
        f"/api/jobs/{job_id}",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert status.status_code == 200
    assert status.json()["job_id"] == job_id
    assert status.json()["created_at"]
    assert status.json()["stage"] == "queued"

    listing = client.get("/api/jobs", headers={"Authorization": f"Bearer {token}"})
    assert listing.status_code == 200
    listed = next(item for item in listing.json()["jobs"] if item["job_id"] == job_id)
    assert listed["summary"] == "hello"
    assert listed["media_counts"] == {"images": 0, "videos": 0}


def json_dump(payload):
    import json
    return json.dumps(payload)
