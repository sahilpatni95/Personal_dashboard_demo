from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime, date
from typing import Optional
from enum import Enum


class ExerciseType(str, Enum):
    CARDIO = "cardio"
    STRENGTH = "strength"
    FLEXIBILITY = "flexibility"
    SPORTS = "sports"
    OTHER = "other"


class Workout(Document):
    user_id: Indexed(str)
    date: Indexed(date)
    exercise_type: ExerciseType
    name: str = Field(max_length=100)
    duration_minutes: int = Field(gt=0)
    calories_burned: Optional[int] = Field(None, ge=0)
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "workouts"
