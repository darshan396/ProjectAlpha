from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.users.service import onboarding
from src.modules.users.schema import OnboardingRequest
from src.modules.users.models import User
from src.core.database import get_db
from src.core.dependencies import get_current_user
router = APIRouter(
    prefix="/users/me",
    tags=["users"]
)

@router.post("/onboarding")
async def save_onboarding_data(
    data: OnboardingRequest,
    user: User = Depends(get_current_user),
    db : AsyncSession = Depends(get_db)
):
    await onboarding(db, user,data)
    return {"ok" : True}
