from __future__ import annotations

import sys
from pathlib import Path

from redis import Redis
from rq import Worker, Connection

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
sys.path.append(str(BACKEND_DIR))

from app.config import settings  # noqa: E402


if __name__ == "__main__":
    redis_conn = Redis.from_url(settings.redis_url)
    with Connection(redis_conn):
        worker = Worker(["video"])
        worker.work()
