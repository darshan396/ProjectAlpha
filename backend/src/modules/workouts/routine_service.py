"""CRUD for reusable workout routines.

Enforced here, never on the client:
- the owner is always the JWT user; any owner id in the body is ignored
- routine lookups are filtered by user_id, so another user's routine is
  indistinguishable from a missing one (404, not 403)
- slugs are resolved to Exercise.id server side
- duplicate slugs in one routine are rejected
- sequence is 1-based and follows the submitted order
- every field is validated *before* the ORM is mutated, so a rejected PATCH
  leaves the stored routine untouched
"""
from __future__ import annotations

from typing import Optional, Sequence

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload, selectinload

from src.modules.users.models import User
from src.modules.workouts.models import Exercise, RoutineExercise, WorkoutRoutine
from src.modules.workouts.routine_schema import (
    RoutineExerciseCreate,
    RoutineExerciseResponse,
    WorkoutRoutineCreate,
    WorkoutRoutineResponse,
    WorkoutRoutineUpdate,
)

# One query for routines, one for routine_exercises, one for exercises.
# No lazy loads, so no MissingGreenlet in async context.
_ROUTINE_LOAD = selectinload(WorkoutRoutine.exercises).joinedload(
    RoutineExercise.exercise
)


async def _resolve_exercises(
    db: AsyncSession,
    items: Sequence[RoutineExerciseCreate],
) -> list[tuple[Exercise, RoutineExerciseCreate]]:
    slugs = [item.exercise_slug for item in items]

    duplicates = sorted({slug for slug in slugs if slugs.count(slug) > 1})
    if duplicates:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Duplicate exercises in routine: {', '.join(duplicates)}",
        )

    rows = (await db.scalars(select(Exercise).where(Exercise.slug.in_(slugs)))).all()
    by_slug = {exercise.slug: exercise for exercise in rows}

    unknown = [slug for slug in slugs if slug not in by_slug]
    if unknown:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Unknown exercise slug(s): {', '.join(unknown)}",
        )

    return [(by_slug[item.exercise_slug], item) for item in items]


def _build_children(
    resolved: Sequence[tuple[Exercise, RoutineExerciseCreate]],
) -> list[RoutineExercise]:
    return [
        RoutineExercise(
            exercise_id=exercise.id,
            sequence=index,
            target_sets=item.target_sets,
            target_reps=item.target_reps,
        )
        for index, (exercise, item) in enumerate(resolved, start=1)
    ]


async def _load_routine(
    db: AsyncSession,
    routine_id: int,
    user_id: int,
) -> Optional[WorkoutRoutine]:
    stmt = (
        select(WorkoutRoutine)
        .where(
            WorkoutRoutine.id == routine_id,
            WorkoutRoutine.user_id == user_id,
        )
        .options(_ROUTINE_LOAD)
        .execution_options(populate_existing=True)
    )
    return await db.scalar(stmt)


def _serialize(routine: WorkoutRoutine) -> WorkoutRoutineResponse:
    children = sorted(routine.exercises, key=lambda row: row.sequence)
    return WorkoutRoutineResponse(
        id=routine.id,
        name=routine.name,
        focus=routine.focus,
        created_at=routine.created_at,
        exercises=[
            RoutineExerciseResponse(
                exercise_id=child.exercise_id,
                exercise_slug=child.exercise.slug,
                exercise_name=child.exercise.name,
                sequence=child.sequence,
                target_sets=child.target_sets,
                target_reps=child.target_reps,
            )
            for child in children
        ],
    )


async def list_routines(
    db: AsyncSession,
    user: User,
) -> list[WorkoutRoutineResponse]:
    stmt = (
        select(WorkoutRoutine)
        .where(WorkoutRoutine.user_id == user.id)
        .order_by(WorkoutRoutine.created_at.desc(), WorkoutRoutine.id.desc())
        .options(_ROUTINE_LOAD)
    )
    routines = (await db.execute(stmt)).scalars().unique().all()
    return [_serialize(routine) for routine in routines]


async def create_routine(
    db: AsyncSession,
    user: User,
    data: WorkoutRoutineCreate,
) -> WorkoutRoutineResponse:
    resolved = await _resolve_exercises(db, data.exercises)

    routine = WorkoutRoutine(
        user_id=user.id,
        name=data.name,
        focus=data.focus,
    )
    routine.exercises = _build_children(resolved)

    db.add(routine)
    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "Could not save routine. Please try again.",
        )

    fresh = await _load_routine(db, routine.id, user.id)
    if fresh is None:  # defensive: should not happen right after a commit
        raise HTTPException(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "Routine was saved but could not be reloaded.",
        )
    return _serialize(fresh)


async def update_routine(
    db: AsyncSession,
    user: User,
    routine_id: int,
    data: WorkoutRoutineUpdate,
) -> WorkoutRoutineResponse:
    routine = await _load_routine(db, routine_id, user.id)
    if routine is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Routine not found")

    provided = set(data.model_fields_set)

    if "name" in provided and data.name is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "name cannot be null")

    resolved: Optional[list[tuple[Exercise, RoutineExerciseCreate]]] = None
    if "exercises" in provided:
        if data.exercises is None:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                "exercises cannot be null; a routine needs at least one exercise",
            )
        # Resolve first: a bad slug aborts before anything is modified.
        resolved = await _resolve_exercises(db, data.exercises)

    if "name" in provided and data.name is not None:
        routine.name = data.name

    if "focus" in provided:
        routine.focus = data.focus  # already trimmed / nulled by the schema

    if resolved is not None:
        routine.exercises.clear()  # delete-orphan cascade
        await db.flush()
        routine.exercises.extend(_build_children(resolved))

    try:
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "Could not update routine. Please try again.",
        )

    fresh = await _load_routine(db, routine_id, user.id)
    if fresh is None:  # defensive
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Routine not found")
    return _serialize(fresh)


async def delete_routine(
    db: AsyncSession,
    user: User,
    routine_id: int,
) -> dict[str, bool]:
    routine = await _load_routine(db, routine_id, user.id)
    if routine is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Routine not found")

    try:
        await db.delete(routine)
        await db.commit()
    except SQLAlchemyError:
        await db.rollback()
        raise HTTPException(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "Could not delete routine. Please try again.",
        )

    # apiClient always parses JSON, so never answer 204 here.
    return {"ok": True}