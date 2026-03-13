from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
from datetime import date, datetime
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.transaction import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
    TransactionListResponse,
    MonthlySummary,
    CategorySpending,
)

router = APIRouter()


def to_response(t: Transaction) -> TransactionResponse:
    return TransactionResponse(
        id=str(t.id),
        type=t.type,
        category=t.category,
        amount=t.amount,
        description=t.description,
        date=t.date,
        notes=t.notes,
        created_at=t.created_at,
        updated_at=t.updated_at,
    )


@router.get("/", response_model=TransactionListResponse)
async def list_transactions(
    type: Optional[str] = None,
    category: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
):
    query = {"user_id": str(current_user.id)}
    if type:
        query["type"] = type
    if category:
        query["category"] = category
    if start_date or end_date:
        date_filter = {}
        if start_date:
            date_filter["$gte"] = start_date
        if end_date:
            date_filter["$lte"] = end_date
        query["date"] = date_filter

    total = await Transaction.find(query).count()
    items = await Transaction.find(query).sort("-date").skip(skip).limit(limit).to_list()

    return TransactionListResponse(
        items=[to_response(t) for t in items],
        total=total,
        skip=skip,
        limit=limit,
    )


@router.get("/{id}", response_model=TransactionResponse)
async def get_transaction(id: str, current_user: User = Depends(get_current_user)):
    t = await Transaction.get(PydanticObjectId(id))
    if not t or t.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Transaction not found")
    return to_response(t)


@router.post("/", response_model=TransactionResponse, status_code=201)
async def create_transaction(data: TransactionCreate, current_user: User = Depends(get_current_user)):
    t = Transaction(user_id=str(current_user.id), **data.model_dump())
    await t.insert()
    return to_response(t)


@router.put("/{id}", response_model=TransactionResponse)
async def update_transaction(id: str, data: TransactionUpdate, current_user: User = Depends(get_current_user)):
    t = await Transaction.get(PydanticObjectId(id))
    if not t or t.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Transaction not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await t.set(update_data)
    return to_response(t)


@router.delete("/{id}", status_code=204)
async def delete_transaction(id: str, current_user: User = Depends(get_current_user)):
    t = await Transaction.get(PydanticObjectId(id))
    if not t or t.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Transaction not found")
    await t.delete()


@router.get("/stats/monthly", response_model=list[MonthlySummary])
async def monthly_stats(year: int = Query(...), current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    pipeline = [
        {"$match": {"user_id": uid, "date": {"$gte": datetime(year, 1, 1), "$lte": datetime(year, 12, 31)}}},
        {
            "$group": {
                "_id": {"month": {"$month": "$date"}, "type": "$type"},
                "total": {"$sum": "$amount"},
            }
        },
    ]
    results = await Transaction.get_pymongo_collection().aggregate(pipeline).to_list(length=None)

    monthly = {}
    for r in results:
        m = r["_id"]["month"]
        if m not in monthly:
            monthly[m] = {"income": 0, "expense": 0}
        monthly[m][r["_id"]["type"]] = r["total"]

    return [
        MonthlySummary(
            month=m,
            year=year,
            total_income=data.get("income", 0),
            total_expenses=data.get("expense", 0),
            net=data.get("income", 0) - data.get("expense", 0),
        )
        for m, data in sorted(monthly.items())
    ]


@router.get("/stats/by-category", response_model=list[CategorySpending])
async def spending_by_category(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(...),
    current_user: User = Depends(get_current_user),
):
    uid = str(current_user.id)
    start = datetime(year, month, 1)
    if month == 12:
        end = datetime(year + 1, 1, 1)
    else:
        end = datetime(year, month + 1, 1)

    pipeline = [
        {"$match": {"user_id": uid, "type": "expense", "date": {"$gte": start, "$lt": end}}},
        {"$group": {"_id": "$category", "total": {"$sum": "$amount"}}},
        {"$sort": {"total": -1}},
    ]
    results = await Transaction.get_pymongo_collection().aggregate(pipeline).to_list(length=None)
    grand_total = sum(r["total"] for r in results) or 1

    return [
        CategorySpending(
            category=r["_id"],
            total=r["total"],
            percentage=round(r["total"] / grand_total * 100, 1),
        )
        for r in results
    ]
