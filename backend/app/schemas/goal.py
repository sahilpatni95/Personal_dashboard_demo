from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class GoalCreate(BaseModel):
    title: str = Field(max_length=200)
    description: Optional[str] = None
    category: str
    target_value: Optional[float] = None
    current_value: float = 0
    unit: Optional[str] = None
    target_date: Optional[date] = None


class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    status: Optional[str] = None
    target_value: Optional[float] = None
    current_value: Optional[float] = None
    unit: Optional[str] = None
    target_date: Optional[date] = None


class GoalResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    category: str
    status: str
    target_value: Optional[float]
    current_value: float
    unit: Optional[str]
    target_date: Optional[date]
    completed_date: Optional[date]
    progress_percentage: float
    created_at: datetime
    updated_at: datetime


class GoalProgressUpdate(BaseModel):
    current_value: float
