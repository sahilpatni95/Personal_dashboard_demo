from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime
from typing import Optional
from pymongo import ASCENDING, IndexModel


class UserProfile(Document):
    user_id: Indexed(str)
    name: str = Field(default="User", max_length=100)
    email: Optional[str] = None
    avatar_url: Optional[str] = None
    currency: str = Field(default="INR")
    timezone: str = Field(default="Asia/Kolkata")
    date_format: str = Field(default="DD/MM/YYYY")
    theme: str = Field(default="dark")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "user_profile"
        indexes = [IndexModel([("user_id", ASCENDING)], unique=True)]
