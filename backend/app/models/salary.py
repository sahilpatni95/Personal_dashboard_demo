from beanie import Document, Indexed
from pydantic import Field
from datetime import datetime
from typing import Optional


class SalaryRecord(Document):
    user_id: Indexed(str)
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
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "salary_records"
