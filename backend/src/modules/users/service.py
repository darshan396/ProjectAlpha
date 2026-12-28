from bisect import bisect_right
from datetime import datetime, timezone
from decimal import Decimal
from statistics import median

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from src.modules.users.models import StrengthRecord, User
from src.modules.users.schema import OnboardingRequest

LB_TO_KG = 0.45359237

# body-weight ratios needed for tiers 2 (Lion) to 8 (Dragon), men
FACTORS = {
    "squat": [1.0, 1.25, 1.75, 2.0, 2.25, 2.5, 2.75],
    "bench": [0.75, 1.0, 1.25, 1.5, 1.75, 1.9, 2.0],
    "deadlift": [1.25, 1.5, 2.0, 2.5, 2.75, 3.0, 3.25],
}
WOMEN_SCALE = {"squat": 0.8, "bench": 0.65, "deadlift": 0.8}


def to_decimal(value: float) -> Decimal:
    return Decimal(str(round(value, 2)))


async def onboarding(db: AsyncSession, user: User, data: OnboardingRequest) -> None:
    to_kg = LB_TO_KG if data.unit == "lb" else 1
    body_weight = data.body_weight * to_kg

    user.display_name = data.display_name
    user.handle = data.handle
    user.date_of_birth = data.dob
    user.body_weight_kg = to_decimal(body_weight)
    user.unit = data.unit
    user.strength_standard = data.strength_standard
    user.days_per_week = data.days_per_week
    user.height_cm = to_decimal(data.height_cm) if data.height_cm else None
    user.experience = data.experience
    user.main_goal = data.main_goal
    user.country = data.country
    user.region = data.region
    user.onboarded_at = datetime.now(timezone.utc).replace(tzinfo=None)

    levels = []
    has_lifts = False
    for lift, thresholds in FACTORS.items():
        value = getattr(data.estimated_1rm, lift)
        if not value:
            levels.append(1)  # not entered counts as Bull
            continue
        has_lifts = True
        e1rm = value * to_kg
        scale = WOMEN_SCALE[lift] if data.strength_standard == "women" else 1
        levels.append(bisect_right([t * scale for t in thresholds], e1rm / body_weight) + 1)
        db.add(StrengthRecord(
            user_id=user.id,
            lift=lift,
            e1rm_kg=to_decimal(e1rm),
            body_weight_kg=to_decimal(body_weight),
        ))

    user.strength_tier_id = int(median(levels)) if has_lifts else None

    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, " Handle already exists.")