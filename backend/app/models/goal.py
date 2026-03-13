from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime, date
from typing import Optional
from enum import Enum


class GoalCategory(str, Enum):
    HEALTH = "health"
    FINANCE = "finance"
    CAREER = "career"
    PERSONAL = "personal"


class GoalStatus(str, Enum):
    NOT_STARTED = "not_started"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    ABANDONED = "abandoned"


class Goal(Document):
    user_id: Indexed(str)
    title: str = Field(max_length=200)
    description: Optional[str] = None
    category: GoalCategory
    status: GoalStatus = GoalStatus.NOT_STARTED
    target_value: Optional[float] = None
    current_value: float = 0
    unit: Optional[str] = None
    target_date: Optional[date] = None
    completed_date: Optional[date] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "goals"
