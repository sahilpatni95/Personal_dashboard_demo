from fastapi import APIRouter
from datetime import datetime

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
async def get_profile():
    profile = await UserProfile.find_one()
    if not profile:
        # Auto-create default profile for single user
        profile = UserProfile()
        await profile.insert()
    return to_response(profile)


@router.put("/", response_model=UserProfileResponse)
async def update_profile(data: UserProfileUpdate):
    profile = await UserProfile.find_one()
    if not profile:
        profile = UserProfile()
        await profile.insert()

    update_data = data.model_dump(exclude_unset=True)
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        await profile.set(update_data)
    return to_response(profile)
