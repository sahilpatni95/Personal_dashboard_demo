from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class DebtAccountCreate(BaseModel):
    name: str = Field(max_length=100)
    type: str
    original_amount: float = Field(gt=0)
    current_balance: float = Field(ge=0)
    interest_rate: float = Field(ge=0, le=100)
    minimum_payment: float = Field(ge=0)
    due_date: Optional[int] = Field(None, ge=1, le=31)
    start_date: Optional[date] = None
    notes: Optional[str] = None


class DebtAccountUpdate(BaseModel):
    name: Optional[str] = None
    current_balance: Optional[float] = None
    interest_rate: Optional[float] = None
    minimum_payment: Optional[float] = None
    due_date: Optional[int] = None
    is_active: Optional[bool] = None
    notes: Optional[str] = None


class DebtAccountResponse(BaseModel):
    id: str
    name: str
    type: str
    original_amount: float
    current_balance: float
    interest_rate: float
    minimum_payment: float
    due_date: Optional[int]
    start_date: Optional[date]
    is_active: bool
    paid_percentage: float
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class DebtPaymentCreate(BaseModel):
    amount: float = Field(gt=0)
    date: date
    notes: Optional[str] = None


class DebtPaymentResponse(BaseModel):
    id: str
    debt_account_id: str
    amount: float
    date: date
    notes: Optional[str]
    created_at: datetime


class DebtOverviewResponse(BaseModel):
    total_debt: float
    total_minimum_payments: float
    total_original: float
    overall_paid_percentage: float
    accounts: List[DebtAccountResponse]
