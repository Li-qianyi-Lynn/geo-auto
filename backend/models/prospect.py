from pydantic import BaseModel
from typing import Optional
from datetime import datetime

STAGES = ["lead", "qualified", "proposal_sent", "won", "lost"]


class ProspectCreate(BaseModel):
    company_name: str
    contact_name: Optional[str] = None
    contact_email: Optional[str] = None
    website_url: Optional[str] = None
    stage: str = "lead"
    deal_value: Optional[float] = None
    notes: Optional[str] = None
    tags: list[str] = []


class ProspectUpdate(BaseModel):
    company_name: Optional[str] = None
    contact_name: Optional[str] = None
    contact_email: Optional[str] = None
    website_url: Optional[str] = None
    stage: Optional[str] = None
    deal_value: Optional[float] = None
    notes: Optional[str] = None
    tags: Optional[list[str]] = None


class ProspectOut(BaseModel):
    id: str
    user_id: str
    company_name: str
    contact_name: Optional[str] = None
    contact_email: Optional[str] = None
    website_url: Optional[str] = None
    stage: str
    deal_value: Optional[float] = None
    notes: Optional[str] = None
    tags: list[str] = []
    created_at: datetime
    updated_at: datetime
