from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    token: str
    email: str


class JobConfig(BaseModel):
    user_prompt: str = Field(..., min_length=1)
    style: str = "cinematic, professional"
    negative_prompt: Optional[str] = None

    transitions: bool = False
    transition_mode: str = "random"  # random|fixed|sequential
    transition_duration: float = 1.0

    subtitle_style: str = "outline_white"

    business_card_url: Optional[str] = None
    business_card_duration: int = 3
    business_card_style: str = "simple"

    logo_opening: bool = True
    logo_duration: int = 3

    auto_trim: bool = False
    auto_trim_duration: float = 6.0

    video_generation_duration: int = 8
    max_total_duration: int = 50

    enable_vision_analysis: bool = True
    logo_detection: bool = True

    image_urls: Optional[List[str]] = None
    video_urls: Optional[List[str]] = None


class JobCreateResponse(BaseModel):
    job_id: str
    status: str


class JobMediaCounts(BaseModel):
    images: int
    videos: int


class JobStatusResponse(BaseModel):
    job_id: str
    status: str
    progress: int
    summary: Optional[str] = None
    media_counts: Optional[JobMediaCounts] = None
    created_at: Optional[datetime] = None
    stage: Optional[str] = None
    result: Optional[dict] = None
    error: Optional[str] = None


class JobListItem(BaseModel):
    job_id: str
    status: str
    progress: int
    summary: Optional[str] = None
    media_counts: Optional[JobMediaCounts] = None
    created_at: Optional[datetime] = None
    stage: Optional[str] = None


class JobListResponse(BaseModel):
    jobs: List[JobListItem]
