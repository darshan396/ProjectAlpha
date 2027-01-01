from datetime import datetime
from pydantic import BaseModel, Field


class SetIn(BaseModel):
    weightKg: float = Field(ge=0, le=2000)
    reps: int = Field(ge=0, le=10000)
    done: bool


class ExerciseIn(BaseModel):
    exerciseId: str
    sets: list[SetIn] = Field(max_length=50)


class FinishedWorkout(BaseModel):
    title: str | None = Field(default=None, max_length=100)
    startedAt: datetime | None = None
    durationSec: int | None = Field(default=None, ge=0, le=86400)
    exercises: list[ExerciseIn] = Field(min_length=1, max_length=30)