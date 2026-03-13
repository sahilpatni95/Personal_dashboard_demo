from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime, date
from typing import Optional
from enum import Enum


class DebtType(str, Enum):
    HOME_LOAN = "home_loan"
    EDUCATION_LOAN = "education_loan"
    VEHICLE_LOAN = "vehicle_loan"
    CREDIT_CARD = "credit_card"
    PERSONAL_LOAN = "personal_loan"
    GOLD_LOAN = "gold_loan"
    OTHER = "other"


class DebtAccount(Document):
    user_id: Indexed(str)
    name: str = Field(max_length=100)
    type: DebtType
    original_amount: float = Field(gt=0)
    current_balance: float = Field(ge=0)
    interest_rate: float = Field(ge=0, le=100)
    minimum_payment: float = Field(ge=0)
    due_date: Optional[int] = Field(None, ge=1, le=31)
    start_date: Optional[date] = None
    is_active: bool = True
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "debt_accounts"


class DebtPayment(Document):
    user_id: Indexed(str)
    debt_account_id: Indexed(str)
    amount: float = Field(gt=0)
    date: Indexed(date)
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "debt_payments"
