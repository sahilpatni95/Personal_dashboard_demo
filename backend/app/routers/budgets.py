from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
from datetime import date, datetime
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.budget import Budget
from app.models.transaction import Transaction
from app.schemas.budget import (
    BudgetCreate,
    BudgetUpdate,
    BudgetResponse,
    BudgetStatusResponse,
)

router = APIRouter()


def to_response(b: Budget) -> BudgetResponse:
    return BudgetResponse(
        id=str(b.id),
        category=b.category,
        month=b.month,
        year=b.year,
        limit_amount=b.limit_amount,
        notes=b.notes,
        created_at=b.created_at,
        updated_at=b.updated_at,
    )


@router.get("/", response_model=list[BudgetResponse])
async def list_budgets(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(...),
    current_user: User = Depends(get_current_user),
):
    uid = str(current_user.id)
    budgets = await Budget.find(
        Budget.user_id == uid, Budget.month == month, Budget.year == year
    ).to_list()
    return [to_response(b) for b in budgets]


@router.post("/", response_model=BudgetResponse, status_code=201)
async def create_budget(data: BudgetCreate, current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    existing = await Budget.find_one(
        Budget.user_id == uid,
        Budget.category == data.category,
        Budget.month == data.month,
        Budget.year == data.year,
    )
    if existing:
        existing.limit_amount = data.limit_amount
        existing.notes = data.notes
        existing.updated_at = datetime.utcnow()
        await existing.save()
        return to_response(existing)

    b = Budget(user_id=uid, **data.model_dump())
    await b.insert()
    return to_response(b)


@router.put("/{id}", response_model=BudgetResponse)
async def update_budget(id: str, data: BudgetUpdate, current_user: User = Depends(get_current_user)):
    b = await Budget.get(PydanticObjectId(id))
    if not b or b.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Budget not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await b.set(update_data)
    return to_response(b)


@router.delete("/{id}", status_code=204)
async def delete_budget(id: str, current_user: User = Depends(get_current_user)):
    b = await Budget.get(PydanticObjectId(id))
    if not b or b.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Budget not found")
    await b.delete()


@router.get("/status", response_model=list[BudgetStatusResponse])
async def budget_status(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(...),
    current_user: User = Depends(get_current_user),
):
    uid = str(current_user.id)
    budgets = await Budget.find(
        Budget.user_id == uid, Budget.month == month, Budget.year == year
    ).to_list()

    start = datetime(year, month, 1)
    if month == 12:
        end = datetime(year + 1, 1, 1)
    else:
        end = datetime(year, month + 1, 1)

    pipeline = [
        {"$match": {"user_id": uid, "type": "expense", "date": {"$gte": start, "$lt": end}}},
        {"$group": {"_id": "$category", "total": {"$sum": "$amount"}}},
    ]
    spending = await Transaction.get_pymongo_collection().aggregate(pipeline).to_list(length=None)
    spending_map = {s["_id"]: s["total"] for s in spending}

    results = []
    for b in budgets:
        spent = spending_map.get(b.category, 0)
        results.append(
            BudgetStatusResponse(
                category=b.category,
                budgeted=b.limit_amount,
                spent=round(spent, 2),
                remaining=round(b.limit_amount - spent, 2),
                percentage_used=round(spent / b.limit_amount * 100, 1) if b.limit_amount > 0 else 0,
            )
        )
    return results
