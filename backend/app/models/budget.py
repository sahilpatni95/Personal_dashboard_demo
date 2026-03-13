from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime
from typing import Optional


class Budget(Document):
    user_id: Indexed(str)
    category: str
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2020)
    limit_amount: float = Field(gt=0)
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "budgets"
