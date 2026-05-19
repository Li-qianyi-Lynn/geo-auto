from pydantic import BaseModel
from typing import Optional
from datetime import datetime

SKILL_OPTIONS = [
    "geo-audit", "geo-citability", "geo-technical", "geo-content",
    "geo-schema", "geo-platform-optimizer", "geo-crawlers", "geo-brand-mentions",
]

INTERVAL_OPTIONS = [7, 14, 30]


class MonitorCreate(BaseModel):
    url: str
    skill: str = "geo-audit"
    email: str
    interval_days: int = 14
    enabled: bool = True


class MonitorUpdate(BaseModel):
    skill: Optional[str] = None
    email: Optional[str] = None
    interval_days: Optional[int] = None
    enabled: Optional[bool] = None


class MonitorOut(BaseModel):
    id: str
    user_id: str
    url: str
    skill: str
    email: str
    interval_days: int
    enabled: bool
    next_run_at: Optional[datetime] = None
    last_run_at: Optional[datetime] = None
    last_analysis_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime
