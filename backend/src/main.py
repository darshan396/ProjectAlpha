from fastapi import FastAPI, Depends
from src.core.database import engine, Base, get_db
from sqlalchemy.orm import Session

app = FastAPI()
print("Server running")
@app.get("/")
def read_root(db: Session = Depends(get_db)):
    return {"status": "Database connected."}