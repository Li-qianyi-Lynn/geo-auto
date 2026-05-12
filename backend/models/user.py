from pydantic import BaseModel
from typing import Optional
from datetime import datetime

PROVIDERS = ["anthropic", "openai", "google", "perplexity"]


class ApiKeyUpsert(BaseModel):
    api_key: str


class ApiKeyOut(BaseModel):
    provider: str
    hint: str  # last 4 chars only
    updated_at: datetime


class UserProfile(BaseModel):
    id: str
    email: Optional[str] = None
    display_name: Optional[str] = None
    company: Optional[str] = None
