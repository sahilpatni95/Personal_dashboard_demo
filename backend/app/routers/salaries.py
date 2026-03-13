from fastapi import APIRouter, Query, HTTPException, Depends
from datetime import datetime
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.salary import SalaryRecord
from app.schemas.salary import (
    SalaryRecordCreate,
    SalaryRecordUpdate,
    SalaryRecordResponse,
    AnnualSummaryResponse,
)

router = APIRouter()


def to_response(s: SalaryRecord) -> SalaryRecordResponse:
    total_ded = (
        s.pf_employee + s.professional_tax + s.tds + s.other_deductions
    )
    return SalaryRecordResponse(
        id=str(s.id),
        month=s.month,
        year=s.year,
        gross_amount=s.gross_amount,
        basic_salary=s.basic_salary,
        hra=s.hra,
        special_allowance=s.special_allowance,
        pf_employee=s.pf_employee,
        professional_tax=s.professional_tax,
        tds=s.tds,
        other_deductions=s.other_deductions,
        net_amount=s.net_amount,
        total_deductions=round(total_ded, 2),
        is_bonus=s.is_bonus,
        notes=s.notes,
        created_at=s.created_at,
        updated_at=s.updated_at,
    )


@router.get("/", response_model=list[SalaryRecordResponse])
async def list_salaries(year: int = Query(None), current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    query = {"user_id": uid}
    if year:
        query["year"] = year
    records = await SalaryRecord.find(query).sort([("year", -1), ("month", -1)]).to_list()
    return [to_response(s) for s in records]


@router.get("/annual-summary", response_model=AnnualSummaryResponse)
async def annual_summary(year: int = Query(...), current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    records = await SalaryRecord.find(SalaryRecord.user_id == uid, SalaryRecord.year == year).to_list()
    if not records:
        return AnnualSummaryResponse(
            year=year, total_gross=0, total_net=0, total_deductions=0,
            total_bonuses=0, months_recorded=0, average_monthly_net=0,
        )

    total_gross = sum(r.gross_amount for r in records)
    total_net = sum(r.net_amount for r in records)
    total_bonuses = sum(r.gross_amount for r in records if r.is_bonus)
    regular = [r for r in records if not r.is_bonus]
    months = len(regular)

    return AnnualSummaryResponse(
        year=year,
        total_gross=round(total_gross, 2),
        total_net=round(total_net, 2),
        total_deductions=round(total_gross - total_net, 2),
        total_bonuses=round(total_bonuses, 2),
        months_recorded=months,
        average_monthly_net=round(total_net / months, 2) if months > 0 else 0,
    )


@router.get("/year-over-year", response_model=list[AnnualSummaryResponse])
async def year_over_year(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    pipeline = [
        {"$match": {"user_id": uid}},
        {"$group": {"_id": "$year"}},
        {"$sort": {"_id": -1}},
    ]
    years_result = await SalaryRecord.get_pymongo_collection().aggregate(pipeline).to_list(length=None)
    summaries = []
    for yr in years_result:
        records = await SalaryRecord.find(
            SalaryRecord.user_id == uid, SalaryRecord.year == yr["_id"]
        ).to_list()
        total_gross = sum(r.gross_amount for r in records)
        total_net = sum(r.net_amount for r in records)
        total_bonuses = sum(r.gross_amount for r in records if r.is_bonus)
        regular = [r for r in records if not r.is_bonus]
        months = len(regular)
        summaries.append(
            AnnualSummaryResponse(
                year=yr["_id"],
                total_gross=round(total_gross, 2),
                total_net=round(total_net, 2),
                total_deductions=round(total_gross - total_net, 2),
                total_bonuses=round(total_bonuses, 2),
                months_recorded=months,
                average_monthly_net=round(total_net / months, 2) if months > 0 else 0,
            )
        )
    return summaries


@router.get("/{id}", response_model=SalaryRecordResponse)
async def get_salary(id: str, current_user: User = Depends(get_current_user)):
    s = await SalaryRecord.get(PydanticObjectId(id))
    if not s or s.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Salary record not found")
    return to_response(s)


@router.post("/", response_model=SalaryRecordResponse, status_code=201)
async def create_salary(data: SalaryRecordCreate, current_user: User = Depends(get_current_user)):
    s = SalaryRecord(user_id=str(current_user.id), **data.model_dump())
    await s.insert()
    return to_response(s)


@router.put("/{id}", response_model=SalaryRecordResponse)
async def update_salary(id: str, data: SalaryRecordUpdate, current_user: User = Depends(get_current_user)):
    s = await SalaryRecord.get(PydanticObjectId(id))
    if not s or s.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Salary record not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await s.set(update_data)
    return to_response(s)


@router.delete("/{id}", status_code=204)
async def delete_salary(id: str, current_user: User = Depends(get_current_user)):
    s = await SalaryRecord.get(PydanticObjectId(id))
    if not s or s.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Salary record not found")
    await s.delete()
