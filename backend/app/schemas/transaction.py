from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class TransactionCreate(BaseModel):
    type: str
    category: str
    amount: float = Field(gt=0)
    description: str = Field(max_length=200)
    date: date
    notes: Optional[str] = None


class TransactionUpdate(BaseModel):
    type: Optional[str] = None
    category: Optional[str] = None
    amount: Optional[float] = Field(None, gt=0)
    description: Optional[str] = Field(None, max_length=200)
    date: Optional[date] = None
    notes: Optional[str] = None


class TransactionResponse(BaseModel):
    id: str
    type: str
    category: str
    amount: float
    description: str
    date: date
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class TransactionListResponse(BaseModel):
    items: List[TransactionResponse]
    total: int
    skip: int
    limit: int


class MonthlySummary(BaseModel):
    month: int
    year: int
    total_income: float
    total_expenses: float
    net: float


class CategorySpending(BaseModel):
    category: str
    total: float
    percentage: float
