from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime, date
from typing import Optional
from enum import Enum


class InvestmentType(str, Enum):
    STOCK = "stock"
    MUTUAL_FUND = "mutual_fund"
    ETF = "etf"
    FD = "fd"
    GOLD = "gold"
    PPF = "ppf"
    CRYPTO = "crypto"
    BOND = "bond"
    OTHER = "other"


class Holding(Document):
    user_id: Indexed(str)
    name: str = Field(max_length=100)
    ticker: Optional[str] = Field(None, max_length=20)
    type: InvestmentType
    quantity: float = Field(gt=0)
    buy_price: float = Field(gt=0)
    current_price: float = Field(gt=0)
    buy_date: Optional[date] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "holdings"


class PortfolioSnapshot(Document):
    user_id: Indexed(str)
    date: Indexed(date)
    total_value: float = Field(ge=0)
    total_cost_basis: float = Field(ge=0)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "portfolio_snapshots"
