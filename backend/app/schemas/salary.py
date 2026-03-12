from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class SalaryRecordCreate(BaseModel):
    month: int = Field(ge=1, le=12)
    year: int = Field(ge=2020)
    gross_amount: float = Field(gt=0)
    basic_salary: float = Field(ge=0, default=0)
    hra: float = Field(ge=0, default=0)
    special_allowance: float = Field(ge=0, default=0)
    pf_employee: float = Field(ge=0, default=0)
    professional_tax: float = Field(ge=0, default=0)
    tds: float = Field(ge=0, default=0)
    other_deductions: float = Field(ge=0, default=0)
    net_amount: float = Field(gt=0)
    is_bonus: bool = False
    notes: Optional[str] = None


class SalaryRecordUpdate(BaseModel):
    gross_amount: Optional[float] = Field(None, gt=0)
    basic_salary: Optional[float] = None
    hra: Optional[float] = None
    special_allowance: Optional[float] = None
    pf_employee: Optional[float] = None
    professional_tax: Optional[float] = None
    tds: Optional[float] = None
    other_deductions: Optional[float] = None
    net_amount: Optional[float] = Field(None, gt=0)
    is_bonus: Optional[bool] = None
    notes: Optional[str] = None


class SalaryRecordResponse(BaseModel):
    id: str
    month: int
    year: int
    gross_amount: float
    basic_salary: float
    hra: float
    special_allowance: float
    pf_employee: float
    professional_tax: float
    tds: float
    other_deductions: float
    net_amount: float
    total_deductions: float
    is_bonus: bool
    notes: Optional[str]
    created_at: datetime
    updated_at: datetime


class AnnualSummaryResponse(BaseModel):
    year: int
    total_gross: float
    total_net: float
    total_deductions: float
    total_bonuses: float
    months_recorded: int
    average_monthly_net: float
