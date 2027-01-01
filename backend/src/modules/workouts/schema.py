from typing import List

from pydantic import BaseModel, Field, ConfigDict


class RoutineExerciseCreate(BaseModel):
    exercise_slug: str = Field(min_length=1, max_length=150)
    target_sets: int = Field(default=3, gt=0)
    target_reps: int = Field(default=10, gt=0)


class WorkoutRoutineCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    focus: str | None = Field(default=None, max_length=150)
    exercises: List[RoutineExerciseCreate] = Field(min_length=1)


class WorkoutRoutineUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    focus: str | None = Field(default=None, max_length=150)
    exercises: List[RoutineExerciseCreate] | None = Field(default=None, min_length=1)


class RoutineExerciseResponse(BaseModel):
    exercise_id: int
    exercise_slug: str
    target_sets: int
    target_reps: int

    model_config = ConfigDict(from_attributes=True)


class WorkoutRoutineResponse(BaseModel):
    id: int
    name: str
    focus: str | None
    exercises: List[RoutineExerciseResponse]

    model_config = ConfigDict(from_attributes=True)