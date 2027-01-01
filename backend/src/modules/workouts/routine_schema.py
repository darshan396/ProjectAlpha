"""Pydantic schemas for reusable workout routines (/api/v1/workout-routines).

Assumes Pydantic v2 (FastAPI's default). On Pydantic v1, swap
`model_fields_set` for `__fields_set__` in routine_service.py.
"""
from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator

MAX_EXERCISES_PER_ROUTINE = 50


class RoutineExerciseCreate(BaseModel):
    exercise_slug: str = Field(min_length=1, max_length=150)
    target_sets: int = Field(gt=0, le=100)
    target_reps: int = Field(gt=0, le=1000)

    @field_validator("exercise_slug")
    @classmethod
    def _validate_slug(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("exercise_slug must not be empty")
        return value


class WorkoutRoutineCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    focus: Optional[str] = Field(default=None, max_length=150)
    exercises: List[RoutineExerciseCreate] = Field(
        min_length=1,
        max_length=MAX_EXERCISES_PER_ROUTINE,
    )

    @field_validator("name")
    @classmethod
    def _validate_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("name must not be empty")
        return value

    @field_validator("focus")
    @classmethod
    def _validate_focus(cls, value: Optional[str]) -> Optional[str]:
        return None if value is None else (value.strip() or None)


class WorkoutRoutineUpdate(BaseModel):
    """Every field optional; absent keys mean "leave unchanged".

    `focus: null` clears the focus. `exercises: null` is rejected in the
    service, because a routine must always keep at least one exercise.
    """

    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    focus: Optional[str] = Field(default=None, max_length=150)
    exercises: Optional[List[RoutineExerciseCreate]] = Field(
        default=None,
        min_length=1,
        max_length=MAX_EXERCISES_PER_ROUTINE,
    )

    @field_validator("name")
    @classmethod
    def _validate_name(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        value = value.strip()
        if not value:
            raise ValueError("name must not be empty")
        return value

    @field_validator("focus")
    @classmethod
    def _validate_focus(cls, value: Optional[str]) -> Optional[str]:
        return None if value is None else (value.strip() or None)


class RoutineExerciseResponse(BaseModel):
    exercise_id: int
    exercise_slug: str
    exercise_name: str
    sequence: int
    target_sets: int
    target_reps: int


class WorkoutRoutineResponse(BaseModel):
    id: int
    name: str
    focus: Optional[str]
    created_at: datetime
    exercises: List[RoutineExerciseResponse]