from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime, date
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.investment import Holding, PortfolioSnapshot
from app.schemas.investment import (
    HoldingCreate,
    HoldingUpdate,
    HoldingResponse,
    PortfolioSummaryResponse,
    AllocationItem,
    PortfolioSnapshotResponse,
)

router = APIRouter()


def holding_to_response(h: Holding) -> HoldingResponse:
    total_cost = h.quantity * h.buy_price
    current_value = h.quantity * h.current_price
    gain_loss = current_value - total_cost
    gain_loss_pct = (gain_loss / total_cost * 100) if total_cost > 0 else 0
    return HoldingResponse(
        id=str(h.id),
        name=h.name,
        ticker=h.ticker,
        type=h.type,
        quantity=h.quantity,
        buy_price=h.buy_price,
        current_price=h.current_price,
        buy_date=h.buy_date,
        total_cost=round(total_cost, 2),
        current_value=round(current_value, 2),
        gain_loss=round(gain_loss, 2),
        gain_loss_percentage=round(gain_loss_pct, 2),
        notes=h.notes,
        created_at=h.created_at,
        updated_at=h.updated_at,
    )


@router.get("/holdings", response_model=list[HoldingResponse])
async def list_holdings(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    holdings = await Holding.find(Holding.user_id == uid).sort("-created_at").to_list()
    return [holding_to_response(h) for h in holdings]


@router.get("/holdings/{id}", response_model=HoldingResponse)
async def get_holding(id: str, current_user: User = Depends(get_current_user)):
    h = await Holding.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Holding not found")
    return holding_to_response(h)


@router.post("/holdings", response_model=HoldingResponse, status_code=201)
async def create_holding(data: HoldingCreate, current_user: User = Depends(get_current_user)):
    h = Holding(user_id=str(current_user.id), **data.model_dump())
    await h.insert()
    return holding_to_response(h)


@router.put("/holdings/{id}", response_model=HoldingResponse)
async def update_holding(id: str, data: HoldingUpdate, current_user: User = Depends(get_current_user)):
    h = await Holding.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Holding not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await h.set(update_data)
    return holding_to_response(h)


@router.delete("/holdings/{id}", status_code=204)
async def delete_holding(id: str, current_user: User = Depends(get_current_user)):
    h = await Holding.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Holding not found")
    await h.delete()


@router.get("/portfolio/summary", response_model=PortfolioSummaryResponse)
async def portfolio_summary(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    holdings = await Holding.find(Holding.user_id == uid).to_list()
    total_invested = sum(h.quantity * h.buy_price for h in holdings)
    total_value = sum(h.quantity * h.current_price for h in holdings)
    gain_loss = total_value - total_invested
    gain_loss_pct = (gain_loss / total_invested * 100) if total_invested > 0 else 0

    return PortfolioSummaryResponse(
        total_invested=round(total_invested, 2),
        total_current_value=round(total_value, 2),
        total_gain_loss=round(gain_loss, 2),
        total_gain_loss_percentage=round(gain_loss_pct, 2),
        holdings_count=len(holdings),
    )


@router.get("/portfolio/allocation", response_model=list[AllocationItem])
async def portfolio_allocation(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    holdings = await Holding.find(Holding.user_id == uid).to_list()
    by_type = {}
    total_value = 0
    for h in holdings:
        val = h.quantity * h.current_price
        total_value += val
        if h.type not in by_type:
            by_type[h.type] = {"value": 0, "count": 0}
        by_type[h.type]["value"] += val
        by_type[h.type]["count"] += 1

    return [
        AllocationItem(
            type=t,
            total_value=round(data["value"], 2),
            percentage=round(data["value"] / total_value * 100, 1) if total_value > 0 else 0,
            holdings_count=data["count"],
        )
        for t, data in sorted(by_type.items(), key=lambda x: -x[1]["value"])
    ]


@router.get("/portfolio/performance", response_model=list[PortfolioSnapshotResponse])
async def portfolio_performance(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    snapshots = await PortfolioSnapshot.find(PortfolioSnapshot.user_id == uid).sort("date").to_list()
    return [
        PortfolioSnapshotResponse(
            id=str(s.id),
            date=s.date,
            total_value=s.total_value,
            total_cost_basis=s.total_cost_basis,
            gain_loss=round(s.total_value - s.total_cost_basis, 2),
            created_at=s.created_at,
        )
        for s in snapshots
    ]


@router.post("/portfolio/snapshot", response_model=PortfolioSnapshotResponse, status_code=201)
async def create_snapshot(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    holdings = await Holding.find(Holding.user_id == uid).to_list()
    total_value = sum(h.quantity * h.current_price for h in holdings)
    total_cost = sum(h.quantity * h.buy_price for h in holdings)

    s = PortfolioSnapshot(
        user_id=uid,
        date=date.today(),
        total_value=round(total_value, 2),
        total_cost_basis=round(total_cost, 2),
    )
    await s.insert()
    return PortfolioSnapshotResponse(
        id=str(s.id),
        date=s.date,
        total_value=s.total_value,
        total_cost_basis=s.total_cost_basis,
        gain_loss=round(s.total_value - s.total_cost_basis, 2),
        created_at=s.created_at,
    )
