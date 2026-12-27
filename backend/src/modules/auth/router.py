from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
router = APIRouter(
    prefix="/auth",
    tags=["auth"]
)
class UserResigter(BaseModel):
    email: EmailStr
    password : str = Field(min_length=8, max_length=128)


@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register_user(user: UserResigter):
    print(f"Email: {user.email} Password: {user.password}", flush=True)
    return {"token": "dev-token"}