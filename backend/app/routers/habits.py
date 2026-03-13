from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
from datetime import date, datetime, timedelta
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.habit import Habit, HabitLog
from app.schemas.habit import (
    HabitCreate,
    HabitUpdate,
    HabitResponse,
    HabitWithStatus,
    HabitLogCreate,
    HabitLogResponse,
)

router = APIRouter()


def to_response(h: Habit) -> HabitResponse:
    return HabitResponse(
        id=str(h.id),
        name=h.name,
        category=h.category,
        frequency=h.frequency,
        target_per_period=h.target_per_period,
        is_active=h.is_active,
        color=h.color,
        created_at=h.created_at,
        updated_at=h.updated_at,
    )


async def calc_streak(habit_id: str) -> int:
    logs = await HabitLog.find(
        HabitLog.habit_id == habit_id, HabitLog.completed == True
    ).sort("-date").to_list()
    if not logs:
        return 0

    log_dates = sorted(set(l.date for l in logs), reverse=True)
    today = date.today()
    streak = 0
    check = today

    if log_dates[0] != today and log_dates[0] != today - timedelta(days=1):
        return 0

    if log_dates[0] == today - timedelta(days=1):
        check = today - timedelta(days=1)

    for d in log_dates:
        if d == check:
            streak += 1
            check -= timedelta(days=1)
        elif d < check:
            break
    return streak


@router.get("/", response_model=list[HabitResponse])
async def list_habits(
    is_active: Optional[bool] = None,
    category: Optional[str] = None,
    current_user: User = Depends(get_current_user),
):
    uid = str(current_user.id)
    query = {"user_id": uid}
    if is_active is not None:
        query["is_active"] = is_active
    if category:
        query["category"] = category
    habits = await Habit.find(query).sort("-created_at").to_list()
    return [to_response(h) for h in habits]


@router.get("/today", response_model=list[HabitWithStatus])
async def today_habits(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    habits = await Habit.find(Habit.user_id == uid, Habit.is_active == True).to_list()
    today = date.today()
    result = []
    for h in habits:
        log = await HabitLog.find_one(
            HabitLog.habit_id == str(h.id),
            HabitLog.date == today,
        )
        streak = await calc_streak(str(h.id))
        result.append(
            HabitWithStatus(
                id=str(h.id),
                name=h.name,
                category=h.category,
                frequency=h.frequency,
                target_per_period=h.target_per_period,
                color=h.color,
                completed_today=log is not None and log.completed,
                current_streak=streak,
            )
        )
    return result


@router.get("/{id}", response_model=HabitResponse)
async def get_habit(id: str, current_user: User = Depends(get_current_user)):
    h = await Habit.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Habit not found")
    return to_response(h)


@router.post("/", response_model=HabitResponse, status_code=201)
async def create_habit(data: HabitCreate, current_user: User = Depends(get_current_user)):
    h = Habit(user_id=str(current_user.id), **data.model_dump())
    await h.insert()
    return to_response(h)


@router.put("/{id}", response_model=HabitResponse)
async def update_habit(id: str, data: HabitUpdate, current_user: User = Depends(get_current_user)):
    h = await Habit.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Habit not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await h.set(update_data)
    return to_response(h)


@router.delete("/{id}", status_code=204)
async def delete_habit(id: str, current_user: User = Depends(get_current_user)):
    h = await Habit.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Habit not found")
    await h.delete()
    await HabitLog.find(HabitLog.habit_id == id).delete()


@router.get("/{id}/logs", response_model=list[HabitLogResponse])
async def get_logs(
    id: str,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
):
    h = await Habit.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Habit not found")

    query = {"habit_id": id}
    if start_date or end_date:
        date_filter = {}
        if start_date:
            date_filter["$gte"] = start_date
        if end_date:
            date_filter["$lte"] = end_date
        query["date"] = date_filter

    logs = await HabitLog.find(query).sort("-date").to_list()
    return [
        HabitLogResponse(
            id=str(l.id),
            habit_id=l.habit_id,
            date=l.date,
            completed=l.completed,
            created_at=l.created_at,
        )
        for l in logs
    ]


@router.post("/{id}/log", response_model=HabitLogResponse, status_code=201)
async def toggle_log(id: str, data: HabitLogCreate = HabitLogCreate(), current_user: User = Depends(get_current_user)):
    h = await Habit.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Habit not found")

    log_date = data.date or date.today()
    existing = await HabitLog.find_one(
        HabitLog.habit_id == id,
        HabitLog.date == log_date,
    )

    if existing:
        existing.completed = not existing.completed
        await existing.save()
        return HabitLogResponse(
            id=str(existing.id),
            habit_id=existing.habit_id,
            date=existing.date,
            completed=existing.completed,
            created_at=existing.created_at,
        )

    log = HabitLog(user_id=str(current_user.id), habit_id=id, date=log_date, completed=True)
    await log.insert()
    return HabitLogResponse(
        id=str(log.id),
        habit_id=log.habit_id,
        date=log.date,
        completed=log.completed,
        created_at=log.created_at,
    )


@router.get("/{id}/streak", response_model=dict)
async def get_habit_streak(id: str, current_user: User = Depends(get_current_user)):
    h = await Habit.get(PydanticObjectId(id))
    if not h or h.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Habit not found")
    streak = await calc_streak(id)
    return {"habit_id": id, "current_streak": streak}
