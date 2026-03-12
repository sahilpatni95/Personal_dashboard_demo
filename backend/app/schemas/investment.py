from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date, datetime


class HoldingCreate(BaseModel):
    name: str = Field(max_length=100)
    ticker: Optional[str] = None
    type: str
    quantity: float = Field(gt=0)
    buy_price: float = Field(gt=0)
    current_price: float = Field(gt=0)
    buy_date: Optional[date] = None
    notes: Optional[str] = None


class HoldingUpdate(BaseModel):
    name: Optional[str] = None
    quantity: Optional[float] = None
    current_price: Optional[float] = None
    buy_price: Optional[float] = None
    notes: Optional[str] = None


class HoldingResponse(BaseModel):
    id: str
    name: str
    ticker: Optional[str]
    type: str
    quantity: float
    buy_price: float
    current_price: float
    buy_date: Optional[date]
    total_cost: float
    current_value: float
    gain_loss: float
    gain_loss_percentage: float
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class PortfolioSummaryResponse(BaseModel):
    total_invested: float
    total_current_value: float
    total_gain_loss: float
    total_gain_loss_percentage: float
    holdings_count: int


class AllocationItem(BaseModel):
    type: str
    total_value: float
    percentage: float
    holdings_count: int


class PortfolioSnapshotResponse(BaseModel):
    id: str
    date: date
    total_value: float
    total_cost_basis: float
    gain_loss: float
    created_at: datetime
