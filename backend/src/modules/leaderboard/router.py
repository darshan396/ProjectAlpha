from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.core.dependencies import get_current_user
from src.modules.leaderboard.service import get_leaderboard_athletes
from src.modules.users.models import User
router = APIRouter(
    prefix="/leaderboard",
    tags=["leaderboard"]
)


@router.get("")
async def get_leaderboard(
    scope : str = "global",
    user : User = Depends(get_current_user),
    db :  AsyncSession = Depends(get_db)
    ):

    return await get_leaderboard_athletes(db , user)
     