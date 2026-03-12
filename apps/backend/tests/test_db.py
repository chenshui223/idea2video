from sqlmodel import Session, create_engine, select

from app import db
from app.models import User


def _swap_engine(monkeypatch, path):
    url = f"sqlite:///{path}"
    engine = create_engine(url, connect_args={"check_same_thread": False})
    monkeypatch.setattr(db.settings, "database_url", url)
    monkeypatch.setattr(db, "engine", engine)
    return engine


def test_get_session_initializes_missing_sqlite_path(tmp_path, monkeypatch):
    db_path = tmp_path / "nested" / "storage" / "app.db"
    engine = _swap_engine(monkeypatch, db_path)

    with next(db.get_session()) as session:
        session.exec(select(User)).all()

    assert db_path.parent.exists()

    with Session(engine) as session:
        assert session.exec(select(User)).all() == []


def test_init_db_creates_schema_after_engine_changes(tmp_path, monkeypatch):
    first_path = tmp_path / "first" / "app.db"
    second_path = tmp_path / "second" / "app.db"

    first_engine = _swap_engine(monkeypatch, first_path)
    db.init_db()
    with Session(first_engine) as session:
        session.exec(select(User)).all()

    second_engine = _swap_engine(monkeypatch, second_path)
    db.init_db()

    with Session(second_engine) as session:
        session.exec(select(User)).all()
