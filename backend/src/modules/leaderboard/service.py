from fastapi import HTTPException, status , Depends
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.users.models import User
from sqlalchemy import and_, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.users.models import User

def to_row(athlete: User, rank: int, current_id: int) -> dict:
    return {
        "id": athlete.id,
        "rank": rank,
        "name": athlete.display_name,
        "xp": athlete.lifetime_xp,
        "isCurrentUser": athlete.id == current_id,
    }

async def get_leaderboard_athletes(db : AsyncSession, user : User):
    filters = (User.is_active.is_(True), User.onboarded_at.is_not(None))
    result = await db.scalars(
        select(User)
        .where(User.is_active.is_(True), User.onboarded_at.is_not(None))
        .order_by(User.lifetime_xp.desc(), User.id)
        .limit(20)
    )
    athletes = [to_row(a, rank, user.id) for rank, a in enumerate(result.all(), start=1)]
    total = await db.scalar(
        select(func.count()).select_from(User).where(*filters)
    )

    in_top = any(row["isCurrentUser"] for row in athletes)
    if not in_top and user.is_active and user.onboarded_at:
        ahead = await db.scalar(
            select(func.count()).select_from(User).where(
                *filters,
                or_(
                    User.lifetime_xp > user.lifetime_xp,
                    and_(User.lifetime_xp == user.lifetime_xp, User.id < user.id),
                ),
            )
        )
        athletes.append(to_row(user , (ahead or 0) + 1, user.id))

    return {"total" : total , "athletes": athletes}
 