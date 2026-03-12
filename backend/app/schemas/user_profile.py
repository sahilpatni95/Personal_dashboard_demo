from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class UserProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    avatar_url: Optional[str] = None
    currency: Optional[str] = None
    timezone: Optional[str] = None
    date_format: Optional[str] = None
    theme: Optional[str] = None


class UserProfileResponse(BaseModel):
    id: str
    name: str
    email: Optional[str] = None
    avatar_url: Optional[str] = None
    currency: str
    timezone: str
    date_format: str
    theme: str
    created_at: datetime
    updated_at: datetime
