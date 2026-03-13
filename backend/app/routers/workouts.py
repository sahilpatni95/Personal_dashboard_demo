from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
from datetime import date, datetime, timedelta
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.workout import Workout
from app.schemas.workout import (
    WorkoutCreate,
    WorkoutUpdate,
    WorkoutResponse,
    WorkoutListResponse,
    StreakResponse,
)

router = APIRouter()


def to_response(w: Workout) -> WorkoutResponse:
    return WorkoutResponse(
        id=str(w.id),
        date=w.date,
        exercise_type=w.exercise_type,
        name=w.name,
        duration_minutes=w.duration_minutes,
        calories_burned=w.calories_burned,
        notes=w.notes,
        created_at=w.created_at,
        updated_at=w.updated_at,
    )


@router.get("/", response_model=WorkoutListResponse)
async def list_workouts(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    exercise_type: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
):
    uid = str(current_user.id)
    query = {"user_id": uid}
    if exercise_type:
        query["exercise_type"] = exercise_type
    if start_date or end_date:
        date_filter = {}
        if start_date:
            date_filter["$gte"] = start_date
        if end_date:
            date_filter["$lte"] = end_date
        query["date"] = date_filter

    total = await Workout.find(query).count()
    items = await Workout.find(query).sort("-date").skip(skip).limit(limit).to_list()

    return WorkoutListResponse(
        items=[to_response(w) for w in items],
        total=total,
        skip=skip,
        limit=limit,
    )


@router.get("/streak", response_model=StreakResponse)
async def get_streak(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    all_workouts = await Workout.find(Workout.user_id == uid).sort("-date").to_list()
    if not all_workouts:
        return StreakResponse(current_streak=0, longest_streak=0)

    workout_dates = sorted(set(w.date for w in all_workouts), reverse=True)
    today = date.today()

    # Current streak
    current = 0
    check_date = today
    for d in workout_dates:
        if d == check_date:
            current += 1
            check_date -= timedelta(days=1)
        elif d == check_date - timedelta(days=1):
            check_date = d
            current += 1
            check_date -= timedelta(days=1)
        elif d < check_date:
            break

    # If today has no workout, check if yesterday starts a streak
    if current == 0 and workout_dates and workout_dates[0] == today - timedelta(days=1):
        check_date = today - timedelta(days=1)
        for d in workout_dates:
            if d == check_date:
                current += 1
                check_date -= timedelta(days=1)
            elif d < check_date:
                break

    # Longest streak
    sorted_dates = sorted(set(w.date for w in all_workouts))
    longest = 1
    streak = 1
    for i in range(1, len(sorted_dates)):
        if sorted_dates[i] - sorted_dates[i - 1] == timedelta(days=1):
            streak += 1
            longest = max(longest, streak)
        else:
            streak = 1

    return StreakResponse(current_streak=current, longest_streak=longest)


@router.get("/stats/weekly", response_model=dict)
async def weekly_stats(ref_date: Optional[date] = None, current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    d = ref_date or date.today()
    week_start = d - timedelta(days=d.weekday())
    week_end = week_start + timedelta(days=6)

    workouts = await Workout.find(
        {"user_id": uid, "date": {"$gte": week_start, "$lte": week_end}}
    ).to_list()

    by_type = {}
    total_duration = 0
    total_calories = 0
    for w in workouts:
        total_duration += w.duration_minutes
        total_calories += w.calories_burned or 0
        by_type[w.exercise_type] = by_type.get(w.exercise_type, 0) + 1

    return {
        "week_start": week_start.isoformat(),
        "total_workouts": len(workouts),
        "total_duration": total_duration,
        "total_calories": total_calories,
        "by_type": by_type,
    }


@router.get("/stats/monthly", response_model=dict)
async def monthly_stats(
    month: int = Query(..., ge=1, le=12),
    year: int = Query(...),
    current_user: User = Depends(get_current_user),
):
    uid = str(current_user.id)
    start = date(year, month, 1)
    if month == 12:
        end = date(year + 1, 1, 1)
    else:
        end = date(year, month + 1, 1)

    workouts = await Workout.find({"user_id": uid, "date": {"$gte": start, "$lt": end}}).to_list()

    by_type = {}
    total_duration = 0
    total_calories = 0
    daily_calories = {}
    for w in workouts:
        total_duration += w.duration_minutes
        total_calories += w.calories_burned or 0
        by_type[w.exercise_type] = by_type.get(w.exercise_type, 0) + 1
        day_key = w.date.isoformat()
        daily_calories[day_key] = daily_calories.get(day_key, 0) + (w.calories_burned or 0)

    return {
        "month": month,
        "year": year,
        "total_workouts": len(workouts),
        "total_duration": total_duration,
        "total_calories": total_calories,
        "by_type": by_type,
        "daily_calories": daily_calories,
    }


@router.get("/{id}", response_model=WorkoutResponse)
async def get_workout(id: str, current_user: User = Depends(get_current_user)):
    w = await Workout.get(PydanticObjectId(id))
    if not w or w.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Workout not found")
    return to_response(w)


@router.post("/", response_model=WorkoutResponse, status_code=201)
async def create_workout(data: WorkoutCreate, current_user: User = Depends(get_current_user)):
    w = Workout(user_id=str(current_user.id), **data.model_dump())
    await w.insert()
    return to_response(w)


@router.put("/{id}", response_model=WorkoutResponse)
async def update_workout(id: str, data: WorkoutUpdate, current_user: User = Depends(get_current_user)):
    w = await Workout.get(PydanticObjectId(id))
    if not w or w.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Workout not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await w.set(update_data)
    return to_response(w)


@router.delete("/{id}", status_code=204)
async def delete_workout(id: str, current_user: User = Depends(get_current_user)):
    w = await Workout.get(PydanticObjectId(id))
    if not w or w.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Workout not found")
    await w.delete()
