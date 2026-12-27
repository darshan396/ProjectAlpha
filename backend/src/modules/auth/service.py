from src.core.security import hash_password, verify_password
from sqlalchemy.ext.asyncio import AsyncSession
from src.modules.auth.schema import RegisterRequest, LoginRequest
from src.core.security import hash_password, create_token
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from src.modules.users.models import User
from sqlalchemy import select
async def register(db: AsyncSession, data : RegisterRequest):
    user = User(
        email = data.email.lower(),
        password_hash = hash_password(data.password)
    )

    db.add(user)

    try: 
        await db.commit()
        await db.refresh(user)
    except IntegrityError:
        await db.rollback()
        raise HTTPException(409, "Email already registered.")

    return create_token(user.id)


async def login(db: AsyncSession, data: LoginRequest) -> str:
    user = await db.scalar(select(User).where(User.email == data.email.lower()))
    if not user or not user.is_active or not verify_password(user.password_hash, data.password):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")
    return create_token(user.id)