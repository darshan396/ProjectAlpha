from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from src.core.database import get_db
from src.core.dependencies import get_current_user
from src.modules.users.models import User
from src.modules.workouts.models import (
    Exercise,
    RoutineExercise,
    WorkoutRoutine,
)
from src.modules.workouts.schema import (
    WorkoutRoutineCreate,
    WorkoutRoutineUpdate,
    WorkoutRoutineResponse,
)

router = APIRouter()


async def get_routine(
    routine_id: int,
    user_id: int,
    db: AsyncSession,
) -> WorkoutRoutine:
    result = await db.execute(
        select(WorkoutRoutine)
        .options(
            selectinload(WorkoutRoutine.exercises)
            .selectinload(RoutineExercise.exercise)
        )
        .where(
            WorkoutRoutine.id == routine_id,
            WorkoutRoutine.user_id == user_id,
        )
    )

    routine = result.scalar_one_or_none()

    if routine is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workout routine not found",
        )

    return routine


def serialize_routine(routine: WorkoutRoutine) -> dict:
    return {
        "id": routine.id,
        "name": routine.name,
        "focus": routine.focus,
        "exercises": [
            {
                "exercise_id": item.exercise_id,
                "exercise_slug": item.exercise.slug,
                "target_sets": item.target_sets,
                "target_reps": item.target_reps,
            }
            for item in routine.exercises
        ],
    }


async def resolve_exercises(payload_exercises, db: AsyncSession):
    slugs = [item.exercise_slug for item in payload_exercises]

    if len(slugs) != len(set(slugs)):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Duplicate exercises are not allowed",
        )

    result = await db.execute(
        select(Exercise).where(Exercise.slug.in_(slugs))
    )
    exercises = {exercise.slug: exercise for exercise in result.scalars().all()}

    missing = set(slugs) - set(exercises)

    if missing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unknown exercise slugs: {', '.join(sorted(missing))}",
        )

    return exercises


@router.post(
    "/workout-routines",
    response_model=WorkoutRoutineResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_workout_routine(
    payload: WorkoutRoutineCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    exercise_map = await resolve_exercises(payload.exercises, db)

    routine = WorkoutRoutine(
        user_id=current_user.id,
        name=payload.name.strip(),
        focus=payload.focus.strip() if payload.focus else None,
    )

    try:
        db.add(routine)
        await db.flush()

        for sequence, item in enumerate(payload.exercises):
            db.add(
                RoutineExercise(
                    routine_id=routine.id,
                    exercise_id=exercise_map[item.exercise_slug].id,
                    sequence=sequence,
                    target_sets=item.target_sets,
                    target_reps=item.target_reps,
                )
            )

        await db.commit()

        routine = await get_routine(routine.id, current_user.id, db)
        return serialize_routine(routine)

    except Exception:
        await db.rollback()
        raise


@router.get(
    "/workout-routines",
    response_model=list[WorkoutRoutineResponse],
)
async def list_workout_routines(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(WorkoutRoutine)
        .options(
            selectinload(WorkoutRoutine.exercises)
            .selectinload(RoutineExercise.exercise)
        )
        .where(WorkoutRoutine.user_id == current_user.id)
        .order_by(WorkoutRoutine.created_at.desc())
    )

    routines = result.scalars().all()
    return [serialize_routine(routine) for routine in routines]


@router.patch(
    "/workout-routines/{routine_id}",
    response_model=WorkoutRoutineResponse,
)
async def update_workout_routine(
    routine_id: int,
    payload: WorkoutRoutineUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    routine = await get_routine(routine_id, current_user.id, db)

    try:
        if payload.name is not None:
            routine.name = payload.name.strip()

        if payload.focus is not None:
            routine.focus = payload.focus.strip() or None

        if payload.exercises is not None:
            exercise_map = await resolve_exercises(payload.exercises, db)

            routine.exercises.clear()
            await db.flush()

            for sequence, item in enumerate(payload.exercises):
                routine.exercises.append(
                    RoutineExercise(
                        exercise_id=exercise_map[item.exercise_slug].id,
                        sequence=sequence,
                        target_sets=item.target_sets,
                        target_reps=item.target_reps,
                    )
                )

        await db.commit()

        routine = await get_routine(routine_id, current_user.id, db)
        return serialize_routine(routine)

    except Exception:
        await db.rollback()
        raise


@router.delete(
    "/workout-routines/{routine_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
async def delete_workout_routine(
    routine_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    routine = await get_routine(routine_id, current_user.id, db)

    await db.delete(routine)
    await db.commit()

    return None