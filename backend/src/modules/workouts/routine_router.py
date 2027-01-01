"""/api/v1/workout-routines — reusable workout templates.

Not to be confused with /workouts, which stores completed sessions.
"""
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from src.core.database import get_db
from src.core.dependencies import get_current_user
from src.modules.users.models import User
from src.modules.workouts.routine_schema import (
    WorkoutRoutineCreate,
    WorkoutRoutineResponse,
    WorkoutRoutineUpdate,
)
from src.modules.workouts.routine_service import (
    create_routine,
    delete_routine,
    list_routines,
    update_routine,
)

router = APIRouter(prefix="/workout-routines", tags=["workout-routines"])


@router.get("", response_model=list[WorkoutRoutineResponse])
async def get_workout_routines(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await list_routines(db, user)


@router.post(
    "",
    response_model=WorkoutRoutineResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_workout_routine(
    payload: WorkoutRoutineCreate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await create_routine(db, user, payload)


@router.patch("/{routine_id}", response_model=WorkoutRoutineResponse)
async def patch_workout_routine(
    routine_id: int,
    payload: WorkoutRoutineUpdate,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await update_routine(db, user, routine_id, payload)


@router.delete("/{routine_id}")
async def remove_workout_routine(
    routine_id: int,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    return await delete_routine(db, user, routine_id)