from __future__ import annotations

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Idea2Video Web"
    api_prefix: str = "/api"

    jwt_secret: str = "change-me"
    jwt_expires_minutes: int = 60 * 24

    admin_email: str = "admin@example.com"
    admin_password: str = "admin123"

    storage_dir: str = "./storage"
    database_url: str = "sqlite:///./storage/app.db"
    redis_url: str = "redis://localhost:6379/0"

    apiyi_api_key: str | None = None
    vision_model: str = "gemini-3-pro-preview"
    video_model: str = "veo-3.1"

    enable_vision_analysis_default: bool = True
    max_job_seconds: int = 3600


settings = Settings()
