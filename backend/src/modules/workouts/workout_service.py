from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.users.models import User
from src.modules.workouts.models import Exercise, Workout, WorkoutExercise, WorkoutSet
from src.modules.workouts.workout_schema import FinishedWorkout


def _to_naive_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        return value
    return value.astimezone(timezone.utc).replace(tzinfo=None)


async def save_workout(db: AsyncSession, user: User, data: FinishedWorkout) -> int:
    done = [
        (e.exerciseId, [s for s in e.sets if s.done and s.reps > 0])
        for e in data.exercises
    ]
    done = [(slug, sets) for slug, sets in done if sets]
    if not done:
        raise HTTPException(422, "No completed sets")

    slugs = list(dict.fromkeys(slug for slug, _ in done))
    rows = await db.scalars(select(Exercise).where(Exercise.slug.in_(slugs)))
    ids = {e.slug: e.id for e in rows}
    if any(slug not in ids for slug in slugs):
        raise HTTPException(422, "Unknown exercise")

    completed_at = datetime.now(timezone.utc).replace(tzinfo=None)

    if data.startedAt is not None:
        started_at = _to_naive_utc(data.startedAt)
        if started_at > completed_at + timedelta(minutes=5):
            raise HTTPException(422, "startedAt cannot be in the future")
        started_at = min(started_at, completed_at)
        duration = (
            data.durationSec
            if data.durationSec is not None
            else min(86400, max(0, int((completed_at - started_at).total_seconds())))
        )
    else:
        duration = data.durationSec or 0
        started_at = completed_at - timedelta(seconds=duration)

    workout = Workout(
        user_id=user.id,
        status="completed",
        started_at=started_at,
        completed_at=completed_at,
        duration=duration,
        exercises=[
            WorkoutExercise(
                exercise_id=ids[slug],
                sequence=position,
                sets=[
                    WorkoutSet(
                        set_number=n,
                        reps=s.reps,
                        weight_kg=Decimal(str(round(s.weightKg, 2))),
                        is_completed=True,
                    )
                    for n, s in enumerate(sets, start=1)
                ],
            )
            for position, (slug, sets) in enumerate(done, start=1)
        ],
    )
    db.add(workout)
    await db.flush()
    workout_id = workout.id
    await db.commit()
    return workout_id