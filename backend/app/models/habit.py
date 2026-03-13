from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime, date
from typing import Optional
from enum import Enum


class HabitFrequency(str, Enum):
    DAILY = "daily"
    WEEKLY = "weekly"


class Habit(Document):
    user_id: Indexed(str)
    name: str = Field(max_length=100)
    category: str
    frequency: HabitFrequency = HabitFrequency.DAILY
    target_per_period: int = Field(default=1, ge=1)
    is_active: bool = True
    color: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "habits"


class HabitLog(Document):
    user_id: Indexed(str)
    habit_id: Indexed(str)
    date: Indexed(date)
    completed: bool = True
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "habit_logs"
