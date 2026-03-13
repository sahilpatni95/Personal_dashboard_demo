from beanie import Document
from pydantic import Field
from datetime import datetime
from pymongo import ASCENDING, IndexModel


class User(Document):
    email: str
    hashed_password: str
    name: str
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "users"
        indexes = [IndexModel([("email", ASCENDING)], unique=True)]
