from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
from datetime import datetime, date
from beanie import PydanticObjectId

from app.auth import get_current_user
from app.models.user import User
from app.models.goal import Goal, GoalStatus
from app.schemas.goal import GoalCreate, GoalUpdate, GoalResponse, GoalProgressUpdate

router = APIRouter()


def to_response(g: Goal) -> GoalResponse:
    progress = 0
    if g.target_value and g.target_value > 0:
        progress = min(100, round(g.current_value / g.target_value * 100, 1))
    elif g.status == GoalStatus.COMPLETED:
        progress = 100
    return GoalResponse(
        id=str(g.id),
        title=g.title,
        description=g.description,
        category=g.category,
        status=g.status,
        target_value=g.target_value,
        current_value=g.current_value,
        unit=g.unit,
        target_date=g.target_date,
        completed_date=g.completed_date,
        progress_percentage=progress,
        created_at=g.created_at,
        updated_at=g.updated_at,
    )


@router.get("/", response_model=list[GoalResponse])
async def list_goals(
    category: Optional[str] = None,
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
):
    uid = str(current_user.id)
    query = {"user_id": uid}
    if category:
        query["category"] = category
    if status:
        query["status"] = status
    goals = await Goal.find(query).sort("-created_at").to_list()
    return [to_response(g) for g in goals]


@router.get("/{id}", response_model=GoalResponse)
async def get_goal(id: str, current_user: User = Depends(get_current_user)):
    g = await Goal.get(PydanticObjectId(id))
    if not g or g.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Goal not found")
    return to_response(g)


@router.post("/", response_model=GoalResponse, status_code=201)
async def create_goal(data: GoalCreate, current_user: User = Depends(get_current_user)):
    g = Goal(user_id=str(current_user.id), **data.model_dump())
    await g.insert()
    return to_response(g)


@router.put("/{id}", response_model=GoalResponse)
async def update_goal(id: str, data: GoalUpdate, current_user: User = Depends(get_current_user)):
    g = await Goal.get(PydanticObjectId(id))
    if not g or g.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Goal not found")
    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        if update_data.get("status") == "completed" and not g.completed_date:
            update_data["completed_date"] = date.today()
        update_data["updated_at"] = datetime.utcnow()
        await g.set(update_data)
    return to_response(g)


@router.delete("/{id}", status_code=204)
async def delete_goal(id: str, current_user: User = Depends(get_current_user)):
    g = await Goal.get(PydanticObjectId(id))
    if not g or g.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Goal not found")
    await g.delete()


@router.patch("/{id}/progress", response_model=GoalResponse)
async def update_progress(id: str, data: GoalProgressUpdate, current_user: User = Depends(get_current_user)):
    g = await Goal.get(PydanticObjectId(id))
    if not g or g.user_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="Goal not found")
    updates = {"current_value": data.current_value, "updated_at": datetime.utcnow()}
    if g.target_value and data.current_value >= g.target_value:
        updates["status"] = GoalStatus.COMPLETED
        updates["completed_date"] = date.today()
    elif g.status == GoalStatus.NOT_STARTED:
        updates["status"] = GoalStatus.IN_PROGRESS
    await g.set(updates)
    return to_response(g)
