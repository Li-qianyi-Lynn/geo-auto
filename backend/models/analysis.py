from pydantic import BaseModel, HttpUrl
from typing import Any, Optional
from datetime import datetime

SKILL_NAMES = [
    "geo-audit",
    "geo-citability",
    "geo-technical",
    "geo-content",
    "geo-schema",
    "geo-platform-optimizer",
    "geo-crawlers",
    "geo-brand-mentions",
    "geo-llmstxt",
    "geo-report",
    "geo-proposal",
    "geo-compare",
]


class AnalysisRequest(BaseModel):
    url: str
    skill: str
    options: dict[str, Any] = {}


class AnalysisOut(BaseModel):
    id: str
    user_id: str
    url: str
    skill: str
    status: str
    progress: int
    result: Optional[dict[str, Any]] = None
    error_msg: Optional[str] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime


class AnalysisListOut(BaseModel):
    items: list[AnalysisOut]
    total: int
    page: int
    limit: int


class StartAnalysisResponse(BaseModel):
    job_id: str
    status: str
    stream_url: str
