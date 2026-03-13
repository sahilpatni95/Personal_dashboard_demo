from fastapi import APIRouter, Depends
from datetime import datetime

from app.auth import get_current_user
from app.models.user import User
from app.models.user_profile import UserProfile
from app.schemas.user_profile import UserProfileUpdate, UserProfileResponse

router = APIRouter()


def to_response(p: UserProfile) -> UserProfileResponse:
    return UserProfileResponse(
        id=str(p.id),
        name=p.name,
        email=p.email,
        avatar_url=p.avatar_url,
        currency=p.currency,
        timezone=p.timezone,
        date_format=p.date_format,
        theme=p.theme,
        created_at=p.created_at,
        updated_at=p.updated_at,
    )


@router.get("/", response_model=UserProfileResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    profile = await UserProfile.find_one(UserProfile.user_id == uid)
    if not profile:
        profile = UserProfile(user_id=uid, name=current_user.name, email=current_user.email)
        await profile.insert()
    return to_response(profile)


@router.put("/", response_model=UserProfileResponse)
async def update_profile(data: UserProfileUpdate, current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    profile = await UserProfile.find_one(UserProfile.user_id == uid)
    if not profile:
        profile = UserProfile(user_id=uid, name=current_user.name, email=current_user.email)
        await profile.insert()

    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await profile.set(update_data)
    return to_response(profile)
