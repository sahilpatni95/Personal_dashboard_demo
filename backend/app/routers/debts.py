from fastapi import APIRouter, Query, HTTPException, Depends
from datetime import datetime
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.debt import DebtAccount, DebtPayment
from app.schemas.debt import (
    DebtAccountCreate,
    DebtAccountUpdate,
    DebtAccountResponse,
    DebtPaymentCreate,
    DebtPaymentResponse,
    DebtOverviewResponse,
)

router = APIRouter()


def account_to_response(d: DebtAccount) -> DebtAccountResponse:
    paid_pct = ((d.original_amount - d.current_balance) / d.original_amount * 100) if d.original_amount > 0 else 0
    return DebtAccountResponse(
        id=str(d.id),
        name=d.name,
        type=d.type,
        original_amount=d.original_amount,
        current_balance=d.current_balance,
        interest_rate=d.interest_rate,
        minimum_payment=d.minimum_payment,
        due_date=d.due_date,
        start_date=d.start_date,
        is_active=d.is_active,
        paid_percentage=round(paid_pct, 1),
        notes=d.notes,
        created_at=d.created_at,
        updated_at=d.updated_at,
    )


def payment_to_response(p: DebtPayment) -> DebtPaymentResponse:
    return DebtPaymentResponse(
        id=str(p.id),
        debt_account_id=p.debt_account_id,
        amount=p.amount,
        date=p.date,
        notes=p.notes,
        created_at=p.created_at,
    )


@router.get("/", response_model=list[DebtAccountResponse])
async def list_debts(is_active: bool = None, current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    query = {"user_id": uid}
    if is_active is not None:
        query["is_active"] = is_active
    debts = await DebtAccount.find(query).sort("-created_at").to_list()
    return [account_to_response(d) for d in debts]


@router.get("/overview", response_model=DebtOverviewResponse)
async def debt_overview(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    debts = await DebtAccount.find(DebtAccount.user_id == uid, DebtAccount.is_active == True).to_list()
    total_debt = sum(d.current_balance for d in debts)
    total_min = sum(d.minimum_payment for d in debts)
    total_original = sum(d.original_amount for d in debts)
    overall_paid = ((total_original - total_debt) / total_original * 100) if total_original > 0 else 0

    return DebtOverviewResponse(
        total_debt=round(total_debt, 2),
        total_minimum_payments=round(total_min, 2),
        total_original=round(total_original, 2),
        overall_paid_percentage=round(overall_paid, 1),
        accounts=[account_to_response(d) for d in debts],
    )


@router.get("/{id}", response_model=DebtAccountResponse)
async def get_debt(id: str, current_user: User = Depends(get_current_user)):
    d = await DebtAccount.get(PydanticObjectId(id))
    if not d or d.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Debt account not found")
    return account_to_response(d)


@router.post("/", response_model=DebtAccountResponse, status_code=201)
async def create_debt(data: DebtAccountCreate, current_user: User = Depends(get_current_user)):
    d = DebtAccount(user_id=str(current_user.id), **data.model_dump())
    await d.insert()
    return account_to_response(d)


@router.put("/{id}", response_model=DebtAccountResponse)
async def update_debt(id: str, data: DebtAccountUpdate, current_user: User = Depends(get_current_user)):
    d = await DebtAccount.get(PydanticObjectId(id))
    if not d or d.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Debt account not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await d.set(update_data)
    return account_to_response(d)


@router.delete("/{id}", status_code=204)
async def delete_debt(id: str, current_user: User = Depends(get_current_user)):
    d = await DebtAccount.get(PydanticObjectId(id))
    if not d or d.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Debt account not found")
    await d.delete()
    await DebtPayment.find(DebtPayment.debt_account_id == id).delete()


@router.get("/{id}/payments", response_model=list[DebtPaymentResponse])
async def list_payments(id: str, current_user: User = Depends(get_current_user)):
    d = await DebtAccount.get(PydanticObjectId(id))
    if not d or d.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Debt account not found")
    payments = await DebtPayment.find(DebtPayment.debt_account_id == id).sort("-date").to_list()
    return [payment_to_response(p) for p in payments]


@router.post("/{id}/payments", response_model=DebtPaymentResponse, status_code=201)
async def create_payment(id: str, data: DebtPaymentCreate, current_user: User = Depends(get_current_user)):
    d = await DebtAccount.get(PydanticObjectId(id))
    if not d or d.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Debt account not found")

    p = DebtPayment(user_id=str(current_user.id), debt_account_id=id, **data.model_dump())
    await p.insert()

    new_balance = max(0, d.current_balance - data.amount)
    await d.set({"current_balance": new_balance, "updated_at": datetime.utcnow()})

    return payment_to_response(p)


@router.delete("/{id}/payments/{payment_id}", status_code=204)
async def delete_payment(id: str, payment_id: str, current_user: User = Depends(get_current_user)):
    p = await DebtPayment.get(PydanticObjectId(payment_id))
    if not p or p.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Payment not found")
    await p.delete()
