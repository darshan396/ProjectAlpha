from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.core.dependencies import get_current_user
from src.modules.users.models import User
from src.modules.workouts import workout_service
from src.modules.workouts.workout_schema import FinishedWorkout

router = APIRouter(prefix="/workouts", tags=["workouts"])


@router.post("", status_code=status.HTTP_201_CREATED)
async def save_workout(
    data: FinishedWorkout,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return {"ok": True, "id": await workout_service.save_workout(db, user, data)}