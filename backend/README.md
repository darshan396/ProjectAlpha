# Project-Alpha — Backend

FastAPI + MySQL API for Project-Alpha, using async SQLAlchemy and Alembic. **In development:** the tier tables and their seed data are in place.

## Requirements

- Python
- MySQL 8.0.16 or later on `localhost:3306`

## Setup (Windows PowerShell)

1. In the project root, create and activate a virtual environment:
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```
2. Install dependencies and set up the database:
   ```powershell
   cd backend
   pip install -r requirements.txt
   python -m scripts.setup_db
   ```
   `setup_db` asks for your MySQL user and password, creates `alpha_db` if needed, and writes `DATABASE_URL` to `.env` (overwriting any existing value). If `.env` is missing, it is copied from `.env.example`.
3. Create the tables and seed them:
   ```powershell
   alembic upgrade head
   python -m scripts.seed
   ```
4. Start the server:
   ```powershell
   uvicorn src.main:app --reload --host 0.0.0.0 --port 3000
   ```

## Environment Variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | `mysql+aiomysql://<user>:<password>@localhost:3306/alpha_db` |

## Structure

```text
backend/
├── requirements.txt
├── alembic.ini
├── alembic/
│   ├── env.py
│   └── versions/            # Migrations
├── scripts/
│   ├── setup_db.py          # Creates the database, sets DATABASE_URL
│   └── seed.py              # Seeds 8 tiers and 24 stages
└── src/
    ├── core/
    │   └── database.py      # Async engine, session, Base, get_db
    └── modules/
        └── tiers/
            └── models.py    # Tier, TierStage
```

## Database

| Table | Holds |
| --- | --- |
| `tiers` | 8 ranks: name, finish, archetype, pillars, color |
| `tier_stages` | 3 stages per tier, each with its minimum XP |

After changing a model, create and apply a migration:

```powershell
alembic revision -m "describe the change"
alembic upgrade head
```

`alembic downgrade -1` undoes the last migration. It can delete data.

## Endpoint Checklist

`Volt_API_Routes.pdf` is the final route spec. All paths are under `/api/v1`. Core routes to build first:

- [ ] `POST /auth/register`
- [ ] `POST /auth/login`
- [ ] `GET /auth/me`
- [ ] `POST /users/me/onboarding`
- [ ] `GET /users/me`
- [ ] `GET /tiers`
- [ ] `GET /exercises`
- [ ] `POST /workouts`
- [ ] `POST /workouts/{workout_id}/finish`
- [ ] `GET /leaderboard`

See the [shared API contract](../docs/API_CONTRACT.md) for request and response shapes.