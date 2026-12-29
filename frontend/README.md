# Project-Alpha — Frontend Documentation

Project-Alpha is a cross-platform React Native (Expo) fitness tracking app built with TypeScript, React Navigation, and Zustand. Athletes can log workouts with live timers and rest countdowns, earn XP, break personal records (PRs), climb animal-themed progression tiers, compare rankings on scope-based leaderboards, and manage daily nutrition and gym reviews.

Out of the box, the frontend runs completely offline with persisted local state and mock API responses. Setting `EXPO_PUBLIC_API_URL` switches network calls to a live backend without changing any UI code. The [backend](../backend/README.md) is still in development, so leave it unset until the endpoints in the [API contract](#backend-api-contract) are built.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Getting Started](#getting-started)
3. [Environment Variables](#environment-variables)
4. [Project Structure](#project-structure)
5. [Navigation Architecture](#navigation-architecture)
6. [Features & Screens](#features--screens)
7. [State Management & Persistence](#state-management--persistence)
8. [XP, Personal Records & Tier System](#xp-personal-records--tier-system)
9. [Exercise Library](#exercise-library)
10. [Theme & Design Tokens](#theme--design-tokens)
11. [Backend API Contract](#backend-api-contract)
12. [Platform Notes](#platform-notes)
13. [Scripts & Verification](#scripts--verification)
14. [Configuration Notes](#configuration-notes)

---

## Tech Stack

| Layer | Package | Version |
| --- | --- | --- |
| Runtime / SDK | `expo` | `~58.1.4` |
| UI Framework | `react` / `react-native` | `19.3.0` / `0.88.2` |
| Language | `typescript` (`strict: true`) | `~6.0.3` |
| Navigation | `@react-navigation/native` | `^7.5.5` |
| Stack Navigator | `@react-navigation/native-stack` | `^7.22.0` |
| Tab Navigator | `@react-navigation/bottom-tabs` | `^7.24.0` |
| State & Persistence | `zustand` + `@react-native-async-storage/async-storage` | `^5.1.1` / `2.2.0` |
| Secure Token Storage | `expo-secure-store` | `~58.0.4` |
| Icons & Gradients | `@expo/vector-icons`, `expo-linear-gradient`, `react-native-svg` | `^15.0.2` / `~58.0.4` / `15.16.0` |
| Safe Areas & Screens | `react-native-safe-area-context`, `react-native-screens` | `~5.11.1` / `~4.31.0` |
| Status Bar | `expo-status-bar` | `~58.0.6` |

---

## Getting Started

### Prerequisites

- Node.js `>= 22.13.0` (matching Expo SDK 58 engine requirements)
- Expo Go on iOS/Android, an iOS Simulator / Android Emulator, or a desktop browser for web

### Install & Run

```bash
npm install
npx expo start
```

Platform shortcuts:

```bash
npm run android   # expo start --android
npm run ios       # expo start --ios
npm run web       # expo start --web
```

The entry point is `index.ts` (`"main": "index.ts"` in `package.json`), which registers `App.tsx` via `registerRootComponent`.

---

## Environment Variables

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | No | Unset (mock mode) | Base URL for backend requests (e.g., `https://api.example.com`). Requests are sent to `${EXPO_PUBLIC_API_URL}/api/v1<path>`. |

When `EXPO_PUBLIC_API_URL` is unset, `src/services/apiClient.ts` returns each endpoint's mock payload directly.

---

## Project Structure

```text
frontend/
├── App.tsx                                    # SafeAreaProvider, StatusBar, RootNavigator
├── index.ts                                   # Expo root registration
├── app.json                                   # Expo app config (Project-Alpha, dark theme, plugins)
├── package.json
├── tsconfig.json                              # Extends expo/tsconfig.base with strict: true
├── assets/
│   └── images/
│       └── tiger-badge.png                    # App icon, favicon, and badge image
└── src/
    ├── components/
    │   ├── ConfirmModal.tsx                   # Dark Obsidian/Volt/Danger confirmation dialog
    │   ├── CustomKeyboard.tsx                 # Optional reusable in-app animated Volt keyboard
    │   ├── RankBox.tsx                        # Tier-colored pill displaying current stage name
    │   └── TigerBadge.tsx                     # Reusable tiger badge image component
    ├── constants/
    │   ├── exercises.ts                       # 52 exercises, muscle groups, equipment, search & format helpers
    │   └── tiers.ts                           # 8 tiers, 24 stages, XP math, promotion checks, alpha helper
    ├── features/
    │   ├── auth/
    │   │   └── screens/
    │   │       ├── LoginScreen.tsx            # Email/password login + Google sign-in + sign-up link
    │   │       ├── LoginScreen.styles.ts
    │   │       ├── RegisterScreen.tsx         # Account creation screen
    │   │       └── RegisterScreen.styles.ts
    │   ├── leaderboard/
    │   │   ├── api.ts                         # GET /leaderboard?scope=&board=
    │   │   ├── types.ts                       # Scope, BoardType, Athlete, Ranked types
    │   │   ├── components/
    │   │   │   ├── AthleteRow.tsx             # Rank row with medal accents (XP or Strength)
    │   │   │   ├── BoardTabs.tsx              # Animated XP Rank / Strength sliding pill toggle
    │   │   │   ├── ScopeTabs.tsx              # Gym / City / Country / Global segmented control
    │   │   │   ├── StickyUserBar.tsx          # Pinned bottom bar showing current user rank
    │   │   │   └── YourRankCard.tsx           # Summary card with XP or Strength gap to next athlete
    │   │   └── screens/
    │   │       ├── LeaderboardScreen.tsx      # Slide-transitioned XP & Strength boards
    │   │       └── LeaderboardScreen.styles.ts
    │   ├── profile/
    │   │   ├── api.ts                         # GET /users/me
    │   │   ├── store.ts                       # Persisted nutrition, feed, reviews, photos & base stats
    │   │   ├── types.ts                       # Post, ProfileRank, UserProfile, Profile types
    │   │   ├── components/
    │   │   │   ├── ActivitiesTab.tsx          # Completed workout receipts + fallback activities
    │   │   │   ├── DetailSheet.tsx            # Modal sheet for feed/review post details
    │   │   │   ├── FeedTab.tsx                # Post list with empty state
    │   │   │   ├── IdentityCard.tsx           # Avatar ring, handle, bio, meta chips, dark sign-out modal
    │   │   │   ├── NutritionCard.tsx          # Calorie/macro progress bars + Log meal modal
    │   │   │   ├── PhotosTab.tsx              # Progress photo grid / empty state
    │   │   │   ├── ReviewsTab.tsx             # Gym reviews list + inline Add review form
    │   │   │   ├── StatsBento.tsx             # 3-column Day streak / Workouts / PRs cards
    │   │   │   ├── TierCard.tsx               # Current tier card with pillars & XP progress bar
    │   │   │   └── TierSheet.tsx              # Full 8-tier, 24-stage roadmap modal
    │   │   └── screens/
    │   │       ├── ProfileScreen.tsx
    │   │       └── ProfileScreen.styles.ts
    │   └── workout/
    │       ├── api.ts                         # POST /workouts
    │       ├── store.ts                       # Persisted active workout, custom templates, hidden predefined IDs, history & PRs
    │       ├── types.ts                       # WorkoutSet, LoggedExercise, WorkoutTemplate, Receipt types
    │       ├── components/
    │       │   ├── CustomWorkoutModal.tsx     # Create, rename & edit custom workouts with live search
    │       │   ├── ExerciseCard.tsx           # Exercise row with badges & added state
    │       │   ├── ExercisePicker.tsx         # Modal with search, muscle & equipment filters
    │       │   ├── LogExerciseCard.tsx        # Active exercise card with set progress & rest trigger
    │       │   ├── PredefinedWorkoutsModal.tsx # Add/remove/restore built-in splits
    │       │   ├── RestTimerBanner.tsx        # Live countdown banner with -15s/+15s/Skip
    │       │   ├── SetChips.tsx               # Controlled numeric set inputs, check-off & delete
    │       │   └── SummaryCard.tsx            # Gradient HUD: live timer, XP, volume, sets & reps
    │       └── screens/
    │           ├── ReceiptScreen.tsx          # Post-workout modal with PRs & promotion banner
    │           ├── WorkoutTrackerScreen.tsx   # Main workout hub, custom/predefined splits & logger
    │           └── WorkoutTrackerScreen.styles.ts
    ├── navigation/
    │   ├── AppNavigator.tsx                   # Authenticated stack (Tabs + Receipt modal)
    │   ├── AuthStack.tsx                      # Unauthenticated stack (Login, Register)
    │   ├── MainTabs.tsx                       # Swipeable horizontal pager + animated Volt tab bar
    │   ├── RootNavigator.tsx                  # Auth gate, dark theme, hydration indicator
    │   └── types.ts                           # Param list types for all navigators
    ├── services/
    │   ├── apiClient.ts                       # Fetch wrapper with Bearer token & mock fallback
    │   └── tokenStorage.ts                    # SecureStore (native) / AsyncStorage (web)
    ├── store/
    │   ├── preferences.ts                     # Persisted kg/lb unit preference
    │   └── session.ts                         # Persisted name, email, xp, hydration flag
    ├── theme/
    │   ├── colors.ts                          # Obsidian/Volt/Cyan dark palette & tier colors
    │   ├── spacing.ts                         # Spacing & border radius scale
    │   └── typography.ts                      # Shared StyleSheet primitives (`ui`)
    └── utils/
        ├── format.ts                          # Weight, date, and MM:SS / Hh Mm duration formatting
        └── units.ts                           # kg <-> lb conversion (1 kg = 2.20462 lb)
```

---

## Navigation Architecture

Navigation uses React Navigation v7 with a custom dark theme (`voltTheme`) matching `src/theme/colors.ts`. `MainTabs` renders a horizontal `Animated.ScrollView` pager (`pagingEnabled`, `decelerationRate="fast"`, `directionalLockEnabled`) so users can swipe directly between **Workout ↔ Leaderboard ↔ Profile** with a live sliding Volt top indicator bar.

```text
RootNavigator (waits for useSession.hasHydrated)
├── AuthStack (when session.name is null)
│   ├── Login    -> LoginScreen
│   └── Register -> RegisterScreen
└── AppNavigator (when session.name is set)
    ├── Tabs -> MainTabs (Swipeable Pager + Animated Volt Tab Bar)
    │   ├── Workout     -> WorkoutTrackerScreen  (barbell icon)
    │   ├── Leaderboard -> LeaderboardScreen     (trophy icon)
    │   └── Profile     -> ProfileScreen         (person icon)
    └── Receipt (modal presentation, params: { receipt: Receipt })
```

| Route | Navigator | Params | Presentation |
| --- | --- | --- | --- |
| `Login` | `AuthStack` | `undefined` | Standard |
| `Tabs` | `AppStack` | `undefined` | Header hidden |
| `Workout` | `MainTabs` | `undefined` | Tab |
| `Leaderboard` | `MainTabs` | `undefined` | Tab |
| `Profile` | `MainTabs` | `undefined` | Tab |
| `Receipt` | `AppStack` | `{ receipt: Receipt }` | Modal |

---

## Features & Screens

### Login (`LoginScreen`)
- Optional **Display name** input (defaults to the portion of the email before `@`).
- **Email** validation (must contain `@` and `.`) and **Password** validation (minimum 6 characters).
- Show/hide password toggle, keyboard avoidance, and submit-on-enter flow.
- **Continue as demo athlete** button signs in immediately as `Alex` (`alex@project-alpha.app`) with `demo-token`.

### Workout Tracker (`WorkoutTrackerScreen`)
- **Live Metrics HUD (`SummaryCard`)**: Two-tier gradient card displaying **Timer** (`MM:SS` / `Hh Mm` with live green dot), **XP** (`+XP` badge), **Current Volume** (`kg` / `lb`), **Sets**, and **Reps** in tabular numerals.
- **Unit toggle (`kg` / `lb`)**: Persisted globally via `usePreferences`; updates all weight inputs and volume displays immediately.
- **Custom Workouts (`CustomWorkoutModal`)**:
  - Build reusable custom splits with a name, optional focus/subtitle, and any combination of exercises from the 52-exercise library.
  - Uses the **native phone keyboard** with clamped Android safe-area insets and auto-hiding footer while typing to prevent Android edge-to-edge modal gaps.
  - Live search automatically scans **all muscle groups** (sorting starts-with matches first).
  - Supports inline validation (*Enter a workout name* / *Select at least 1 exercise*), **Save**, **Save & Start**, **Rename / Edit** (`create-outline`), and **Delete** (via dark `ConfirmModal`).
  - Active sessions can also be saved as reusable custom templates from the header **Save** chip.
- **Predefined Workouts (`PredefinedWorkoutsModal`)**:
  - 5 built-in splits (**Push Day**, **Pull Day**, **Leg Day**, **Upper Power**, **Core & Stability**) with exercise preview pills, exercise count, estimated duration, and one-tap **Start**.
  - Users can **remove** individual predefined splits (`×` button with dark `ConfirmModal`) and re-add them anytime via **Manage** (or **Restore all**).
- **Recent Sessions**: Displays the 3 latest completed workouts with date, sets, volume, and `+XP` (tapping opens `ReceiptScreen`).
- **Exercise Picker modal** (`ExercisePicker`):
  - Full-text search across exercise name, muscle group, equipment, and aliases (e.g., `rdl`, `ohp`, `bp`, `bss`).
  - Horizontal filter chips for **Muscle group** (`All`, `Chest`, `Back`, `Legs`, `Shoulders`, `Arms`, `Core`) and **Equipment** (`All`, `Barbell`, `Dumbbell`, `Machine`, `Cable`, `Bodyweight`).
  - Displays badges for muscle group, equipment, and compound lifts, plus an added-state checkmark for exercises already in the session.
- **Set logging** (`LogExerciseCard` & `SetChips`):
  - Displays target rep range, completion ratio (`done/total`), and a trash button to remove an exercise.
  - Controlled numeric inputs buffered cleanly for decimal weights (`.`, `0.5`, etc.) and unit toggling.
  - Labels adapt automatically for bodyweight (`+KG`/`+LB`, `BW` placeholder), timed (`SEC`), and unilateral (`REPS/S`) exercises.
  - **Add set** clones the previous set's values (unchecked). Individual sets can be deleted when more than 1 set remains.
- **Rest timer** (`RestTimerBanner`):
  - Starts automatically when checking off a set, or manually by tapping the rest pill on any exercise card.
  - Uses each exercise's configured `restSeconds` with `-15s`, `+15s`, and `Skip`/`Dismiss` controls.
- **Finish & Discard**:
  - **Finish workout** is enabled once at least 1 set is marked done. It sends the workout summary to `saveWorkout`, records PRs and history in `useWorkout`, adds XP to `useSession`, clears the active session, and opens `ReceiptScreen`.
  - **Discard workout** uses the dark Volt-themed `ConfirmModal` before clearing the active session.

### Workout Receipt (`ReceiptScreen`)
- Displays workout title (auto-generated from the top 2 muscle groups logged), date, total XP earned, duration, completed sets, and total volume.
- Shows a **Tier promoted!** or **Stage promoted!** banner whenever `didPromote(prevXp, prevXp + xp)` detects advancement.
- Highlights exercises where a personal record was broken with a **PR** badge and gold border.
- Can also be reopened later from **Profile → Activities**.

### Leaderboard (`LeaderboardScreen`)
- **Dual Boards (`BoardTabs`)**: Switch between **XP Rank** and **Strength** with a **160 ms** sliding Volt pill and a crisp **170 ms** directional slide/fade transition (`Easing.out(Easing.cubic)`).
- **Scopes (`ScopeTabs`)**: `Gym`, `City`, `Country`, and `Global`, fetched via `GET /api/v1/leaderboard?scope=<scope>&board=<board>`.
- **YourRankCard**: Shows standing (`#rank / total`), current tier/stage badge, and exact XP or strength point gap needed to pass the athlete immediately above.
- **AthleteRow**: Applies gold/silver/bronze borders to top 3 ranks, displays XP or strength score, and highlights your row in Volt.
- **StickyUserBar**: Keeps your current standing visible at the bottom of the screen.

### Profile (`ProfileScreen`)
- **IdentityCard**: Tier-colored avatar ring with `TigerBadge`, display name, email, `RankBox`, XP total, and sign-out button (with confirmation alert).
- **TierCard** & **TierSheet**: Displays current tier, finish, stage roman numeral, tagline, 3 pillars, and milestone progress bar. Tapping opens the full roadmap modal showing all 8 tiers and 24 stages.
- **StatsBento**: 3-column summary cards for:
  - **Day streak**: `baseStreak + (history.length > 0 ? 1 : 0)` (seeded `baseStreak`: `4`)
  - **Workouts**: `baseWorkouts + history.length` (seeded `baseWorkouts`: `18`)
  - **PRs**: `basePrs + sum(receipt.prs.length)` (seeded `basePrs`: `3`)
- **NutritionCard**: Calorie and macro progress bars against daily goals, a **Log** modal to add meals (`calories`, `protein`, `carbs`, `fat`), and a reset button.
  - Seeded defaults: `2,200 kcal`, `130g` protein, `260g` carbs, `70g` fat
  - Daily goals: `2,600 kcal`, `160g` protein, `300g` carbs, `80g` fat
- **Sub-tabs**:
  - **Feed**: Merges up to 10 most recent completed workout summaries with existing feed posts.
  - **Photos**: Responsive photo grid or empty state.
  - **Reviews**: Includes an inline **Write review** form (gym name + note) persisted to `useProfileStore`.
  - **Activities**: Lists completed workout receipts first (tapping opens `ReceiptScreen`), followed by seeded fallback activities.

---

## State Management & Persistence

All client state is managed with Zustand v5 and persisted via `AsyncStorage` (tokens use `SecureStore` on native and `AsyncStorage` on web).

| Store / Service | File | Storage Key | Persisted Fields |
| --- | --- | --- | --- |
| `useSession` | `src/store/session.ts` | `volt.session` | `name`, `email`, `xp` (`hasHydrated` is runtime-only) |
| `usePreferences` | `src/store/preferences.ts` | `volt.prefs` | `unit` (`'kg' \| 'lb'`) |
| `useWorkout` | `src/features/workout/store.ts` | `volt.workout` | `exercises`, `activeTitle`, `startedAt`, `history` (capped at 50), `personalRecords`, `customTemplates`, `hiddenPredefinedIds` |
| `useProfileStore` | `src/features/profile/store.ts` | `volt.profile` | `nutrition`, `feed`, `reviews`, `activities`, `photos`, `baseStreak`, `baseWorkouts`, `basePrs`, `hasSeeded` |
| `tokenStorage` | `src/services/tokenStorage.ts` | `volt.token` | Auth bearer token (`SecureStore` on iOS/Android, `AsyncStorage` on web) |

Signing out clears `volt.token` and resets `session.name` and `session.email`, while preserving workout history, XP, PRs, nutrition, and reviews on device.

---

## XP, Personal Records & Tier System

### XP Formula

Implemented in `src/features/workout/store.ts`:

- **Base workout XP** (when `sets > 0`): `50 + (sets * 10)`
- **Personal record bonus**: `+25` XP per broken PR

### Personal Record Scoring

For each exercise with at least one completed set when finishing a workout:

- Timed exercises (`type === 'time'`): highest `reps` (seconds held)
- Bodyweight exercises with `weightKg === 0`: highest `reps`
- Weighted exercises: highest `weightKg`

The first time an exercise is logged, its baseline PR is stored silently (no PR banner). On subsequent workouts, beating the stored score records a broken PR, adds the exercise ID to `receipt.prs`, and grants `+25` bonus XP.

### Tier Progression Table

Defined in `src/constants/tiers.ts`:

| Level | Tier | Finish | Color | Base XP | Stage I | Stage II | Stage III | Pillars |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Bull | Bronze | `#C77B30` | 0 | Calf (0) | Young Bull (300) | Iron Bull (650) | Grit, Discipline, Foundation |
| 2 | Lion | Silver | `#BFC3C9` | 1,000 | Cub (1,000) | Young King (2,250) | Lionheart (3,600) | Authority, Confidence, Pride |
| 3 | Tiger | Gold | `#F2C037` | 5,000 | Striped Hunter (5,000) | Blood Tiger (7,300) | War Tiger (9,600) | Intensity, Speed, Power |
| 4 | Crocodile | Jade | `#2EC46D` | 12,000 | Hatchling (12,000) | Swamp Stalker (16,000) | Death Roll (20,000) | Control, Tenacity, Endurance |
| 5 | Gorilla | Steel | `#8593A3` | 24,000 | Silverback (24,000) | Ironback (29,000) | War Gorilla (34,500) | Brute Force, Strength, Dominance |
| 6 | Bear | Glacier | `#7DD3FC` | 40,000 | Grizzly (40,000) | Mountain Bear (47,000) | Titan Bear (54,500) | Mass, Resilience, Stability |
| 7 | Mammoth | Ancient | `#BFA27A` | 62,000 | Frostborn (62,000) | Tuskbreaker (71,000) | Ancient Colossus (80,500) | Legacy, Colossal, Prestige |
| 8 | Dragon | Mythic | `#DC2626` | 90,000 | Drake (90,000) | Sky Tyrant (110,000) | Apex Dragon (135,000) | Dominion, Absolute Power, Legend |

Note: Dragon has `prestigeLocked: true` in its tier metadata.

Key helpers exported from `src/constants/tiers.ts`:
- `getTierById(id)` — Lookup by tier ID.
- `getTierProgress(xp)` — Returns current tier, stage, next milestone, XP remaining, and progress percentages.
- `didPromote(previousXp, nextXp)` — Detects stage or tier promotions.
- `withAlpha(hex, alpha)` — Converts a 6-digit hex color to `rgba(...)`.
- `formatXp(xp)` — Formats XP with US locale separators (e.g., `12,000 XP`).

---

## Exercise Library

Defined in `src/constants/exercises.ts`. Contains **52 exercises** (49 rep-based, 3 timed) across 6 muscle groups and 5 equipment types (`Barbell`, `Dumbbell`, `Machine`, `Cable`, `Bodyweight`).

| Muscle Group | Count | Exercises |
| --- | --- | --- |
| Chest | 9 | Bench Press, Incline Bench Press, Decline Bench Press, Dumbbell Press, Incline Dumbbell Press, Chest Fly, Cable Crossover, Push-Ups, Chest Dips |
| Back | 9 | Deadlift, Pull-Ups, Chin-Ups, Lat Pulldown, Barbell Row, Dumbbell Row, Seated Cable Row, T-Bar Row, Back Extension |
| Legs | 10 | Back Squat, Front Squat, Leg Press, Romanian Deadlift, Bulgarian Split Squat, Walking Lunges, Leg Extension, Leg Curl, Hip Thrust, Calf Raise |
| Shoulders | 8 | Overhead Press, Dumbbell Shoulder Press, Arnold Press, Lateral Raise, Front Raise, Rear Delt Fly, Face Pull, Shrugs |
| Arms | 8 | Barbell Curl, Dumbbell Curl, Hammer Curl, Preacher Curl, Tricep Pushdown, Skull Crushers, Overhead Tricep Extension, Close-Grip Bench Press |
| Core | 8 | Crunches, Hanging Leg Raise, Cable Crunch, Russian Twist, Ab Wheel Rollout, Plank *(timed)*, Side Plank *(timed, per side)*, Hollow Hold *(timed)* |

Each exercise includes: `id` (URL-safe slug), `name`, `muscleGroup`, `type` (`'reps' | 'time'`), `equipment`, `isCompound`, `isBodyweight`, `defaultSets` (default `3`), `defaultTarget`, `repRange`, `restSeconds`, and optional `perSide` / `aliases`.

---

## Theme & Design Tokens

### Colors (`src/theme/colors.ts`)

| Token | Value | Usage |
| --- | --- | --- |
| `obsidian` | `#050608` | Deepest backdrop & sticky footer |
| `bg` | `#0A0C10` | Primary screen background |
| `surface` | `#11151C` | Cards, tab bar, modals |
| `surfaceAlt` | `#171C26` | Inputs, chips, progress tracks |
| `surfaceElevated` | `#1E2532` | Badges, rest timer banner |
| `border` / `borderBright` | `#232B3A` / `#334055` | Card and control borders |
| `volt` | `#C8FF00` | Primary brand accent & CTA buttons |
| `cyan` | `#2CE6FF` | Volume, compound badges, rest accents |
| `text` / `textSecondary` / `textMuted` | `#F4F7FA` / `#A8B3C2` / `#657285` | Text hierarchy |
| `success` / `warning` / `danger` | `#38F29C` / `#FFB800` / `#FF4D5E` | Semantic status colors |
| `gold` / `silver` / `bronze` | `#FFD166` / `#CBD5E1` / `#D98E54` | Leaderboard top 3 & PR badges |

### Spacing & Radius (`src/theme/spacing.ts`)

- **Spacing**: `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 24`, `xxl: 32`
- **Radius**: `xs: 6`, `sm: 10`, `md: 14`, `lg: 18`, `xl: 24`, `pill: 999`

### Unit Conversion (`src/utils/units.ts`)

- Uses `1 kg = 2.20462 lb`.
- Weights are stored internally in **kg** and converted on display via `fromKg(kg, unit)` (rounded to 1 decimal place).
- Input edits convert back via `toKg(value, unit)`.

---

## Backend API Contract

Routes follow `Volt_API_Routes.pdf`. The leaderboard and profile `api.ts` files still use the older scopes (`gym`, `city`) and `/profile/me` until they are updated; see the [Backend Guide](../backend/README.md) for what exists so far.

`src/services/apiClient.ts` attaches `Content-Type: application/json` and, when a token exists, `Authorization: Bearer <token>`. Non-2xx responses throw `Error('Request failed (<status>)')`.

| Method & Path | Caller | Request Body | Expected Response |
| --- | --- | --- | --- |
| `POST /api/v1/auth/register` | `RegisterScreen` | `{ email: string, password: string }` | `{ token: string }` |
| `POST /api/v1/users/me/onboarding` | `OnboardingStrengthScreen` | Onboarding answers | `{ ok: boolean }` |
| `POST /api/v1/auth/login` | `LoginScreen` | `{ email: string, password: string }` | `{ token: string }` |
| `POST /api/v1/workouts` | `features/workout/api.ts` | `Receipt` | `{ ok: boolean }` |
| `GET /api/v1/leaderboard?scope=global\|division\|friends` | `features/leaderboard/api.ts` | — | `Athlete[]` (`{ id, name, xp, isYou? }[]`) |
| `GET /api/v1/users/me` | `features/profile/api.ts` | — | `Profile` (`{ streak, workouts, prs, nutrition, feed, reviews, activities, photos }`) |

---

## Platform Notes

- **iOS & Android**: Auth tokens are stored via `expo-secure-store`. Safe-area insets are respected on all screens, modals, and the bottom tab bar via `useSafeAreaInsets()`.
- **Web**: `tokenStorage` automatically falls back to `AsyncStorage` so sign-in and sign-out function without `expo-secure-store` errors.
- **No native build changes**: The project uses Expo's managed workflow (`app.json` plugins: `expo-secure-store`, `expo-status-bar`) with no checked-in `ios/` or `android/` directories.

---

## Scripts & Verification

```bash
npm start          # Start Expo dev server
npm run android    # Launch on Android emulator / device
npm run ios        # Launch on iOS simulator / device
npm run web        # Launch web bundler
npx tsc --noEmit   # Run TypeScript strict typecheck
npx expo-doctor    # Check Expo SDK & dependency compatibility
```

---

## Configuration Notes

- `app.json` configures the app name (`Project-Alpha`), slug (`project-alpha`), dark appearance (`userInterfaceStyle: "dark"`), background color (`#0A0C10`), `"android.softwareKeyboardLayoutMode": "pan"`, and points `icon` and `web.favicon` to `./assets/images/tiger-badge.png`.
- All confirmation dialogs use the custom dark `ConfirmModal` component (`src/components/ConfirmModal.tsx`) instead of native system `Alert.alert` dialogs.
- `LoginScreen`, `RegisterScreen`, and `CustomWorkoutModal` use `KeyboardAvoidingView` with `behavior={Platform.OS === 'ios' ? 'padding' : undefined}` to avoid conflicting with Android's `pan` keyboard mode.
- `apiClient.ts` resolves the base URL from `EXPO_PUBLIC_API_URL` (or detects the local dev server host on port `3000` in development).
- Progress photos in `PhotosTab` currently render an empty state until image upload/picking is integrated.
- The `Day streak` counter currently increments by `1` once at least one workout is logged in local history (`baseStreak + (history.length > 0 ? 1 : 0)`).