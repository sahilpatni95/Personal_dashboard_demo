from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class BudgetCreate(BaseModel):
    category: str
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2020)
    limit_amount: float = Field(gt=0)
    notes: Optional[str] = None


class BudgetUpdate(BaseModel):
    limit_amount: Optional[float] = Field(None, gt=0)
    notes: Optional[str] = None


class BudgetResponse(BaseModel):
    id: str
    category: str
    month: int
    year: int
    limit_amount: float
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class BudgetStatusResponse(BaseModel):
    category: str
    budgeted: float
    spent: float
    remaining: float
    percentage_used: float
