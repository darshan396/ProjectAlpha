# Project-Alpha

Full-stack fitness tracking application organized as a monorepo with a React Native (Expo) frontend and a FastAPI + MySQL backend (in development) sharing a single API contract.

## Key Features (Frontend)

- **Workout Hub & Logger**: Live gradient HUD (**Timer**, **XP**, **Volume**, **Sets**, **Reps**), rest timer banner, PR detection, and receipt modal.
- **Custom & Predefined Workouts**: Create, rename, edit, and save reusable custom routines with live cross-group exercise search; hide/remove and restore the 5 built-in splits (**Push**, **Pull**, **Legs**, **Upper Power**, **Core & Stability**).
- **Swipeable Navigation**: Smooth horizontal swipe pager between **Workout ↔ Leaderboard ↔ Profile** with an animated Volt tab indicator.
- **Dual Leaderboards**: Animated **XP Rank** and **Strength** boards with `Gym`, `City`, `Country`, and `Global` scopes.
- **Profile & Gamification**: 8 animal tiers / 24 stages (`Bull` → `Dragon`), tier roadmap modal, calorie/macro meal logging, gym reviews, and activity history.
- **Dark Theme Consistency**: Obsidian & Volt UI across all screens, modals, and custom confirmation dialogs (`ConfirmModal`).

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
    ├── API_CONTRACT.md                    # Shared request/response schemas (/api/v1)
    ├── API_ROUTES_FINAL.md                # Reviewed final backend route spec (15 domains)
    └── Project-Alpha_API_Routes_Final.html # Print-ready A4 PDF version of final routes
```

## Connecting Frontend & Backend

1. Copy `frontend/.env.example` to `frontend/.env`.
2. Set up and start the backend on port `3000` (see the [Backend Guide](backend/README.md)).
3. Set `EXPO_PUBLIC_API_URL` in `frontend/.env`:
   - Web / iOS Simulator: `http://localhost:3000`
   - Android Emulator: `http://10.0.2.2:3000`
   - Physical device (Expo Go): `http://<your-computer-lan-ip>:3000`
4. Restart Expo so the updated public environment variable is picked up:
   ```bash
   cd frontend
   npx expo start -c
   ```

In development, `frontend/src/services/apiClient.ts` resolves the base URL from `EXPO_PUBLIC_API_URL` (or detects the local Expo dev server host on port `3000`).

> The API endpoints are not all built yet. Point `EXPO_PUBLIC_API_URL` at your running backend only for implemented routes.

## Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Guide](backend/README.md)
- [Shared API Contract](docs/API_CONTRACT.md)
- [Final API Routes (Markdown)](docs/API_ROUTES_FINAL.md)
- [Final API Routes (Print-Ready PDF)](docs/Project-Alpha_API_Routes_Final.html)

## Git Workflow

Keep frontend and backend changes in focused, Conventional Commit messages with scopes:

```text
feat(frontend): add rest timer controls
feat(backend): implement JWT login endpoint
docs(api): update workout receipt response schema
```