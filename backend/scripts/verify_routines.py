"""Validate the workout-routines service against your real database.

Run from backend/:   python -m scripts.verify_routines
Exercises create / list / partial PATCH / reorder / bad slug /
cross-user isolation / delete, then deletes everything it created.
"""
import asyncio
import uuid

from fastapi import HTTPException
from sqlalchemy import delete, select

from src.core.database import SessionLocal, engine
from src.modules.users.models import User
from src.modules.workouts.models import Exercise
from src.modules.workouts.routine_schemas import (
    RoutineExerciseCreate,
    WorkoutRoutineCreate,
    WorkoutRoutineUpdate,
)
from src.modules.workouts.routine_service import (
    create_routine,
    delete_routine,
    list_routines,
    update_routine,
)


def check(label: str, condition: bool) -> None:
    print(f"{'PASS' if condition else 'FAIL'}  {label}")
    if not condition:
        raise SystemExit(1)


async def run() -> None:
    async with SessionLocal() as db:
        exercises = (await db.scalars(select(Exercise).order_by(Exercise.id).limit(3))).all()
        check("3 seeded exercises available", len(exercises) == 3)
        slugs = [exercise.slug for exercise in exercises]

        owner = await db.scalar(select(User).order_by(User.id).limit(1))
        check("an existing user to own the test routine", owner is not None)

        intruder = User(
            email=f"verify+{uuid.uuid4().hex}@example.invalid",
            password_hash="unused",
        )
        db.add(intruder)
        await db.commit()
        await db.refresh(intruder)

        try:
            created = await create_routine(
                db,
                owner,
                WorkoutRoutineCreate(
                    name="Verify Routine",
                    focus="Smoke test",
                    exercises=[
                        RoutineExerciseCreate(exercise_slug=slug, target_sets=index, target_reps=index * 5)
                        for index, slug in enumerate(slugs, start=1)
                    ],
                ),
            )
            check("create returns slugs in submitted order", [e.exercise_slug for e in created.exercises] == slugs)
            check("sequence is 1..n", [e.sequence for e in created.exercises] == [1, 2, 3])
            check("exercise_id resolved from slug", all(e.exercise_id for e in created.exercises))
            check("targets stored", [e.target_sets for e in created.exercises] == [1, 2, 3])

            listed = await list_routines(db, owner)
            check("list includes the new routine", any(r.id == created.id for r in listed))

            renamed = await update_routine(db, owner, created.id, WorkoutRoutineUpdate(name="Verify Renamed"))
            check("partial PATCH keeps exercises", renamed.name == "Verify Renamed" and len(renamed.exercises) == 3)

            reordered = await update_routine(
                db,
                owner,
                created.id,
                WorkoutRoutineUpdate(
                    focus=None,
                    exercises=[
                        RoutineExerciseCreate(exercise_slug=slugs[2], target_sets=4, target_reps=6),
                        RoutineExerciseCreate(exercise_slug=slugs[0], target_sets=5, target_reps=5),
                    ],
                ),
            )
            check("exercise order preserved", [e.exercise_slug for e in reordered.exercises] == [slugs[2], slugs[0]])
            check("sets/reps updated", reordered.exercises[0].target_sets == 4 and reordered.exercises[1].target_reps == 5)
            check("focus cleared by explicit null", reordered.focus is None)

            try:
                await update_routine(
                    db,
                    owner,
                    created.id,
                    WorkoutRoutineUpdate(
                        exercises=[RoutineExerciseCreate(exercise_slug="no-such-slug", target_sets=3, target_reps=3)]
                    ),
                )
                check("unknown slug rejected", False)
            except HTTPException as exc:
                check("unknown slug rejected with 400", exc.status_code == 400)

            unchanged = next(r for r in await list_routines(db, owner) if r.id == created.id)
            check("failed PATCH left the routine intact", len(unchanged.exercises) == 2)

            try:
                await create_routine(
                    db,
                    owner,
                    WorkoutRoutineCreate(
                        name="Dup",
                        exercises=[
                            RoutineExerciseCreate(exercise_slug=slugs[0], target_sets=3, target_reps=5),
                            RoutineExerciseCreate(exercise_slug=slugs[0], target_sets=3, target_reps=5),
                        ],
                    ),
                )
                check("duplicate slug rejected", False)
            except HTTPException as exc:
                check("duplicate slug rejected with 400", exc.status_code == 400)

            try:
                await update_routine(db, intruder, created.id, WorkoutRoutineUpdate(name="hijacked"))
                check("other user cannot PATCH", False)
            except HTTPException as exc:
                check("other user PATCH gets 404", exc.status_code == 404)

            try:
                await delete_routine(db, intruder, created.id)
                check("other user cannot DELETE", False)
            except HTTPException as exc:
                check("other user DELETE gets 404", exc.status_code == 404)

            result = await delete_routine(db, owner, created.id)
            check("delete returns {'ok': True}", result == {"ok": True})
            check("deleted routine is gone", all(r.id != created.id for r in await list_routines(db, owner)))
        finally:
            await db.execute(delete(User).where(User.id == intruder.id))
            await db.commit()


async def main() -> None:
    try:
        await run()
    finally:
        await engine.dispose()


if __name__ == "__main__":
    asyncio.run(main())