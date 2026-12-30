# Project-Alpha

Full-stack fitness tracking application structured as a monorepo with a React Native (Expo) client and a FastAPI + MySQL backend (in development) aligned to a shared `/api/v1` API contract.

## Architecture Overview

| Package | Stack / Format | Role | Status |
| --- | --- | --- | --- |
| `frontend/` | React Native (Expo), TypeScript, React Navigation, Zustand | Cross-platform client with persisted local state and mock API fallback via `apiClient.ts` | Active |
| `backend/` | FastAPI, MySQL, Alembic | REST API server, database migrations, and DB scripts (`setup_db.py`, `seed.py`) | In development |
| `docs/` | Markdown & printable HTML | Shared `/api/v1` contract and reviewed 15-domain route specification | Active |

Refer to each package's README for implementation details, setup instructions, and current gaps.

## Repository Structure

```text
Project Alpha/
├── README.md                  # Monorepo overview & workflow
├── .gitignore                 # Root ignore rules (frontend + backend + env)
├── frontend/                  # Expo / React Native client app
│   ├── App.tsx
│   ├── app.json
│   ├── .env.example
│   ├── README.md              # Detailed frontend documentation
│   └── src/
├── backend/                   # FastAPI server (in development)
│   ├── .env.example
│   ├── README.md              # Backend setup & endpoint checklist
│   ├── requirements.txt
│   ├── alembic.ini
│   ├── alembic/               # Database migrations
│   ├── scripts/               # setup_db.py, seed.py
│   └── src/                   # core/ and modules/
└── docs/
    ├── API_CONTRACT.md                     # Shared request/response schemas (/api/v1)
    ├── API_ROUTES_FINAL.md                 # Reviewed final backend route spec (15 domains)
    └── Project-Alpha_API_Routes_Final.html # Print-ready A4 PDF version of final routes
```

## Connecting Frontend & Backend

1. Copy `frontend/.env.example` to `frontend/.env`.
2. Configure and start the backend on port `3000` (see the [Backend Guide](backend/README.md)).
3. Set `EXPO_PUBLIC_API_URL` in `frontend/.env`:
   - Web / iOS Simulator: `http://localhost:3000`
   - Android Emulator: `http://10.0.2.2:3000`
   - Physical device (Expo Go): `http://<your-computer-lan-ip>:3000`
4. Restart Expo with a cleared cache so the updated public environment variable takes effect:
   ```bash
   cd frontend
   npx expo start -c
   ```

In development, `frontend/src/services/apiClient.ts` resolves the base URL from `EXPO_PUBLIC_API_URL` (or detects the local Expo dev server host on port `3000`).

> Not all API endpoints are implemented yet. Point `EXPO_PUBLIC_API_URL` at a running backend only for completed routes.

## Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Guide](backend/README.md)
- [Shared API Contract](docs/API_CONTRACT.md)
- [Final API Routes (Markdown)](docs/API_ROUTES_FINAL.md)
- [Final API Routes (Print-Ready PDF)](docs/Project-Alpha_API_Routes_Final.html)

## Git Workflow

Keep frontend and backend changes scoped using Conventional Commits:

```text
feat(frontend): add rest timer controls
feat(backend): implement JWT login endpoint
docs(api): update workout receipt response schema
```