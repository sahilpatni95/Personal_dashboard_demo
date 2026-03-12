from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class WorkoutCreate(BaseModel):
    date: date
    exercise_type: str
    name: str = Field(max_length=100)
    duration_minutes: int = Field(gt=0)
    calories_burned: Optional[int] = Field(None, ge=0)
    notes: Optional[str] = None


class WorkoutUpdate(BaseModel):
    date: Optional[date] = None
    exercise_type: Optional[str] = None
    name: Optional[str] = None
    duration_minutes: Optional[int] = Field(None, gt=0)
    calories_burned: Optional[int] = Field(None, ge=0)
    notes: Optional[str] = None


class WorkoutResponse(BaseModel):
    id: str
    date: date
    exercise_type: str
    name: str
    duration_minutes: int
    calories_burned: Optional[int]
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class WorkoutListResponse(BaseModel):
    items: List[WorkoutResponse]
    total: int
    skip: int
    limit: int


class WeeklyStats(BaseModel):
    week_start: date
    total_workouts: int
    total_duration: int
    total_calories: int
    by_type: dict


class StreakResponse(BaseModel):
    current_streak: int
    longest_streak: int
