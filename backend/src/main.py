from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from src.core.database import engine, Base, get_db
from sqlalchemy.orm import Session
from src.modules.auth.router import router as auth_router


app = FastAPI()


print("Server running")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8081"],  # Expo web
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root(db: Session = Depends(get_db)):
    return {"status": "Database connected."}
app.include_router(auth_router, prefix="/api/v1")