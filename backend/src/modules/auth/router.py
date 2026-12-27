from fastapi import APIRouter, HTTPException, status, Depends
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.ext.asyncio import AsyncSession
from src.core.database import get_db
from src.modules.auth.service import register, login
from src.modules.auth.schema import RegisterRequest, LoginRequest
router = APIRouter(
    prefix="/auth",
    tags=["auth"]
)
class UserResigter(BaseModel):
    email: EmailStr
    password : str = Field(min_length=8, max_length=128)


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(user : RegisterRequest, db: AsyncSession = Depends(get_db) ):
    return {"token": await register(db, user)}

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def login_user(user : LoginRequest, db: AsyncSession = Depends(get_db) ):
    return {"token": await login(db, user)}