# Project-Alpha

Full-stack fitness tracking application organized as a monorepo with a React Native (Expo) frontend and a dedicated backend directory sharing a single API contract.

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
├── backend/                   # API server (to be connected)
│   ├── .env.example
│   └── README.md              # Backend setup & endpoint checklist
└── docs/
    └── API_CONTRACT.md        # Shared request/response schemas (/api/v1)
```

## Connecting Frontend & Backend

1. Copy environment templates:
   - `frontend/.env.example` → `frontend/.env`
   - `backend/.env.example` → `backend/.env`
2. Start the backend server (default port `3000`).
3. Set `EXPO_PUBLIC_API_URL` in `frontend/.env`:
   - Web / iOS Simulator: `http://localhost:3000`
   - Android Emulator: `http://10.0.2.2:3000`
   - Physical device (Expo Go): `http://<your-computer-lan-ip>:3000`
4. Restart Expo so the updated public environment variable is picked up:
   ```bash
   cd frontend
   npx expo start -c
   ```

When `EXPO_PUBLIC_API_URL` is unset, the frontend automatically runs in local mock mode with AsyncStorage persistence.

## Documentation

- [Frontend Documentation](frontend/README.md)
- [Backend Guide](backend/README.md)
- [Shared API Contract](docs/API_CONTRACT.md)

## Git Workflow

Keep frontend and backend changes in focused, Conventional Commit messages with scopes:

```text
feat(frontend): add rest timer controls
feat(backend): implement JWT login endpoint
docs(api): update workout receipt response schema
```
