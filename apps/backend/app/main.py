from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .auth import ensure_admin_user
from .config import settings
from .db import init_db, engine
from .api.auth_routes import router as auth_router
from .api.job_routes import router as job_router
from sqlmodel import Session


app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(auth_router, prefix=settings.api_prefix)
app.include_router(job_router, prefix=settings.api_prefix)


@app.on_event("startup")
def on_startup() -> None:
    init_db()
    with Session(engine) as session:
        ensure_admin_user(session)


@app.get("/")
def health() -> dict:
    return {"status": "ok"}
