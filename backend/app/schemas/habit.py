from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class HabitCreate(BaseModel):
    name: str = Field(max_length=100)
    category: str
    frequency: str = "daily"
    target_per_period: int = Field(default=1, ge=1)
    color: Optional[str] = None


class HabitUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    frequency: Optional[str] = None
    target_per_period: Optional[int] = None
    is_active: Optional[bool] = None
    color: Optional[str] = None


class HabitResponse(BaseModel):
    id: str
    name: str
    category: str
    frequency: str
    target_per_period: int
    is_active: bool
    color: Optional[str]
    created_at: datetime
    updated_at: datetime


class HabitWithStatus(BaseModel):
    id: str
    name: str
    category: str
    frequency: str
    target_per_period: int
    color: Optional[str]
    completed_today: bool
    current_streak: int


class HabitLogCreate(BaseModel):
    date: Optional[date] = None


class HabitLogResponse(BaseModel):
    id: str
    habit_id: str
    date: date
    completed: bool
    created_at: datetime
