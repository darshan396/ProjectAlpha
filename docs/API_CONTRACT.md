# Project-Alpha — Shared API Contract

Base path: `${EXPO_PUBLIC_API_URL}/api/v1`

This document is the single source of truth shared between `frontend/` and `backend/`.

## Conventions

- Request and response bodies use `application/json`.
- Authenticated requests send:
  ```http
  Authorization: Bearer <token>
  ```
- Any non-2xx status code is treated as a failure by `frontend/src/services/apiClient.ts`.
- Weights are always transmitted and stored in **kilograms (`kg`)**; the frontend converts to `lb` only for display.
- Dates are ISO-8601 strings (e.g., `"2026-12-25T11:30:00.000Z"`).
- Exercise IDs match the slugs exported by `frontend/src/constants/exercises.ts` (e.g., `"bench-press"`, `"back-squat"`, `"plank"`).

---

## 1. Login

`POST /api/v1/auth/login`

Public endpoint.

### Request Body

```json
{
  "email": "athlete@example.com",
  "password": "secret-password"
}
```

### Response `200 OK`

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Error Responses

- `400 Bad Request` — Invalid email format or password shorter than 6 characters
- `401 Unauthorized` — Invalid credentials

---

## 2. Save Workout

`POST /api/v1/workouts`

Requires `Authorization: Bearer <token>`.

### Request Body (`Receipt`)

```json
{
  "id": "w-1766664000000",
  "title": "Chest & Shoulders workout",
  "date": "2026-12-25T11:30:00.000Z",
  "durationSec": 2400,
  "sets": 6,
  "volumeKg": 1920,
  "xp": 110,
  "prevXp": 1200,
  "prs": ["bench-press"],
  "exercises": [
    {
      "exerciseId": "bench-press",
      "sets": [
        { "weightKg": 80, "reps": 8, "done": true },
        { "weightKg": 80, "reps": 8, "done": true },
        { "weightKg": 80, "reps": 8, "done": true }
      ]
    }
  ]
}
```

Fields `id`, `title`, `durationSec`, `prevXp`, and `prs` are optional on the client `Receipt` type.

### Response `200 OK` (or `201 Created`)

```json
{
  "ok": true
}
```

---

## 3. Leaderboard

`GET /api/v1/leaderboard?scope=gym|city|global`

Requires `Authorization: Bearer <token>`.

### Query Parameters

| Param | Values | Default |
| --- | --- | --- |
| `scope` | `gym`, `city`, `global` | `gym` |

### Response `200 OK` (`Athlete[]`)

```json
[
  { "id": "u-1", "name": "Aarav", "xp": 96000 },
  { "id": "u-2", "name": "Meera", "xp": 41500 },
  { "id": "u-3", "name": "Kabir", "xp": 13200 }
]
```

Optional field: `isYou?: boolean`. The frontend merges the signed-in user's live `xp` and sorts descending.

---

## 4. Current User Profile

`GET /api/v1/profile/me`

Requires `Authorization: Bearer <token>`.

### Response `200 OK` (`Profile`)

```json
{
  "streak": 4,
  "workouts": 18,
  "prs": 3,
  "nutrition": {
    "calories": 2200,
    "protein": 130,
    "carbs": 260,
    "fat": 70
  },
  "feed": [
    { "id": "f1", "title": "New bench press PR", "detail": "80 kg for 5 reps" }
  ],
  "reviews": [
    { "id": "r1", "title": "Iron Gym", "detail": "Good racks, busy after 6 pm" }
  ],
  "activities": [
    { "id": "a1", "title": "Push day", "detail": "14 sets" }
  ],
  "photos": []
}
```

---

## Future Endpoints (Optional)

To persist every frontend action server-side later:

- `POST /api/v1/auth/register` — Account creation with display name
- `GET /api/v1/workouts` — Fetch saved workout history for `ActivitiesTab`
- `PUT /api/v1/profile/nutrition` — Sync daily nutrition totals
- `POST /api/v1/profile/reviews` — Persist gym reviews
- `POST /api/v1/profile/photos` — Upload progress photos
