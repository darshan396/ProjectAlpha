from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class Estimated1RM(BaseModel):
    squat: float | None = None
    bench: float | None = None
    deadlift: float | None = None


class OnboardingRequest(BaseModel):
    display_name: str = Field(min_length=2, max_length=50)
    handle: str = Field(min_length=3, max_length=30, pattern=r"^[a-z0-9_]+$")
    dob: date
    body_weight: float = Field(gt=0)
    unit: Literal["kg", "lb"]
    strength_standard: Literal["men", "women"]
    days_per_week: int = Field(ge=1, le=7)
    estimated_1rm: Estimated1RM
    height_cm: float | None = None
    level: Literal["beginner", "intermediate"]
    experience: str | None = None
    main_goal: str | None = None
    country: str | None = None
    region: str | None = None