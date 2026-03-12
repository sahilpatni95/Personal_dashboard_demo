from pydantic import BaseModel
from typing import List, Optional
from datetime import date, datetime


class DashboardSummary(BaseModel):
    net_worth: float
    total_debt: float
    monthly_budget_remaining: float
    monthly_budget_total: float
    fitness_streak: int
    total_investments: float
    monthly_income: float
    monthly_expenses: float


class RecentActivity(BaseModel):
    type: str  # "transaction", "workout", "habit", "debt_payment"
    description: str
    amount: Optional[float] = None
    date: datetime
    category: Optional[str] = None


class SpendingTrendItem(BaseModel):
    month: str
    year: int
    total: float


class DebtProgressItem(BaseModel):
    name: str
    type: str
    original_amount: float
    current_balance: float
    paid_percentage: float


class InvestmentGrowthItem(BaseModel):
    date: date
    total_value: float
    total_cost_basis: float
