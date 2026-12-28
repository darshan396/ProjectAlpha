from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.users.service import onboarding
from src.modules.users.schema import OnboardingRequest
from src.modules.users.models import User
from src.core.database import get_db
from src.core.dependencies import get_current_user
from src.modules.tiers.models import TierStage, Tier
from sqlalchemy import select
from datetime import date
router = APIRouter(
    prefix="/users/me",
    tags=["users"]
)

@router.post("/onboarding")
async def save_onboarding_data(
    data: OnboardingRequest,
    user: User = Depends(get_current_user),
    db : AsyncSession = Depends(get_db)
):
    await onboarding(db, user,data)
    return {"ok" : True}


@router.get("")
async def get_profile_data(
    user : User = Depends(get_current_user),
    db : AsyncSession = Depends(get_db)
    ):
    stage = await db.scalar(
        select(TierStage)
        .where(TierStage.min_xp <= user.lifetime_xp)
        .order_by(TierStage.min_xp.desc())
        .limit(1)
    )

    if stage is None:
        raise HTTPException(
            status_code=500,
            detail="No tier stage configured."
        )

    tier = await db.get(Tier, stage.tier_id)


    if tier is None:
        raise HTTPException(
            status_code=500,
            detail="Tier configuration is invalid."
        )
    strength = await db.get(Tier, user.strength_tier_id) if user.strength_tier_id else None
    dob, today, = user.date_of_birth, date.today()
    age = today.year - dob.year -((today.month, today.day) < (dob.month , dob.day)) if dob else None
    
    
    
    return {
        "display_name": user.display_name,
        "handle": user.handle,
        "bio": user.bio,
        "avatar_url": user.profile_image,
        "age": age,
        "country": user.country,
        "region": user.region,
        "body_weight_kg": float(user.body_weight_kg) if user.body_weight_kg else None,
        "xp": user.lifetime_xp,
        "rank": {"tier": tier.name, "title": stage.title},
        "strength_tier": strength.name if strength else None,
    }
