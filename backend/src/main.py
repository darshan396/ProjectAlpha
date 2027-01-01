from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from src.core.database import engine, Base, get_db
from sqlalchemy.orm import Session
from src.modules.auth.router import router as auth_router
from src.modules.users.router import router as onboarding_router
from src.modules.leaderboard.router import router as leaderboard_router
from src.modules.workouts.routine_router import router as routine_router
from src.modules.workouts.workout_router import router as workout_router

app = FastAPI()


print("Server running")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081", "http://127.0.0.1:8081"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root(db: Session = Depends(get_db)):
    return {"status": "Database connected."}
app.include_router(auth_router, prefix="/api/v1")
app.include_router(onboarding_router, prefix="/api/v1")
app.include_router(leaderboard_router, prefix="/api/v1")
app.include_router(routine_router, prefix="/api/v1")
app.include_router(workout_router, prefix="/api/v1")