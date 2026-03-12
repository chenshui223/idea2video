from __future__ import annotations

from pathlib import Path
from threading import Lock

from sqlmodel import SQLModel, create_engine, Session
from .config import settings


engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False} if settings.database_url.startswith("sqlite") else {},
)
_db_init_lock = Lock()


def _ensure_sqlite_parent_dir() -> None:
    if not settings.database_url.startswith("sqlite:///"):
        return
    db_path = settings.database_url.removeprefix("sqlite:///")
    if db_path == ":memory:":
        return
    Path(db_path).parent.mkdir(parents=True, exist_ok=True)


def init_db() -> None:
    _ensure_sqlite_parent_dir()
    with _db_init_lock:
        SQLModel.metadata.create_all(engine)


def get_session():
    init_db()
    with Session(engine) as session:
        yield session
