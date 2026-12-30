# Project-Alpha — Frontend

Cross-platform React Native (Expo) client for Project-Alpha, built with TypeScript (`strict: true`), React Navigation v7, and Zustand v5.

The app runs standalone with `AsyncStorage`-persisted state and mock API fallbacks when `EXPO_PUBLIC_API_URL` is unset. Defining `EXPO_PUBLIC_API_URL` switches `src/services/apiClient.ts` to a live backend without UI changes. See [backend/README.md](../backend/README.md) for server status.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Setup & Scripts](#setup--scripts)
3. [Environment & Networking](#environment--networking)
4. [Project Structure](#project-structure)
5. [Navigation Architecture](#navigation-architecture)
6. [State Management & Persistence](#state-management--persistence)
7. [Feature Modules & UI Patterns](#feature-modules--ui-patterns)
8. [Data Modules, Utilities & Theme Tokens](#data-modules-utilities--theme-tokens)
9. [Backend API Contract](#backend-api-contract)
10. [Platform & Configuration Notes](#platform--configuration-notes)
11. [Known Gaps & Technical Debt](#known-gaps--technical-debt)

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
| State & Persistence | `zustand` / `@react-native-async-storage/async-storage` | `^5.1.1` / `2.2.0` |
| Secure Token Storage | `expo-secure-store` | `~58.0.4` |
| Icons & Media | `@expo/vector-icons`, `expo-linear-gradient`, `react-native-svg` | `^15.0.2` / `~58.0.4` / `15.16.0` |
| Safe Areas & Screens | `react-native-safe-area-context`, `react-native-screens` | `~5.11.1` / `~4.31.0` |
| Status Bar | `expo-status-bar` | `~58.0.6` |

---

## Setup & Scripts

**Prerequisites:** Node.js `>= 22.13.0` (aligned with Expo SDK 58), plus Expo Go, a simulator/emulator, or a desktop browser.

```bash
npm install
npx expo start
```

| Command | Purpose |
| --- | --- |
| `npm start` / `npx expo start` | Start Metro bundler |
| `npx expo start -c` | Restart Metro with cleared cache (required after stylesheet export changes) |
| `npm run android` | Launch on Android emulator or device |
| `npm run ios` | Launch on iOS simulator or device |
| `npm run web` | Launch web bundler |
| `npx tsc --noEmit` | Strict TypeScript typecheck |
| `npx expo-doctor` | Validate Expo SDK and dependency compatibility |

Entry point: `index.ts` (`"main": "index.ts"` in `package.json`), which registers `App.tsx` via `registerRootComponent`.

---

## Environment & Networking

| Variable | Required | Default | Behavior |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_API_URL` | No | Unset (mock mode) | Base URL for API calls (`${EXPO_PUBLIC_API_URL}/api/v1<path>`). |

- **`src/services/apiClient.ts`**: Wraps `fetch`, sets `Content-Type: application/json`, injects `Authorization: Bearer <token>` when a token is stored, throws `Error('Request failed (<status>)')` on non-2xx responses, and returns endpoint mock payloads when `EXPO_PUBLIC_API_URL` is unset (in dev builds, also supports local dev-server host detection on port `3000`).
- **`src/services/tokenStorage.ts`**: Abstracts token persistence using `expo-secure-store` on iOS/Android and falling back to `AsyncStorage` on web.

---

## Project Structure

```text
frontend/
├── App.tsx                                      # SafeAreaProvider, StatusBar, RootNavigator
├── index.ts                                     # Expo root registration
├── app.json                                     # App metadata, dark theme, keyboard mode, plugins
├── package.json
├── tsconfig.json                                # Extends expo/tsconfig.base (strict: true)
├── assets/images/tiger-badge.png                # App icon, web favicon, badge asset
└── src/
    ├── components/
    │   ├── ConfirmModal.tsx                     # Reusable dark confirmation/alert modal
    │   ├── CustomKeyboard.tsx                   # Optional animated in-app keyboard component
    │   ├── RankBox.tsx                          # Tier-styled badge component
    │   └── TigerBadge.tsx                       # Reusable emblem image wrapper
    ├── constants/
    │   ├── exercises.ts                         # Static exercise definitions, lookup map & search helpers
    │   └── tiers.ts                             # Tier metadata, XP progress & color alpha helpers
    ├── features/
    │   ├── auth/screens/
    │   │   ├── LoginScreen.tsx (+ .styles.ts)
    │   │   └── RegisterScreen.tsx (+ .styles.ts)
    │   ├── leaderboard/
    │   │   ├── api.ts                           # Leaderboard fetch adapter
    │   │   ├── types.ts                         # Scope, BoardType, Athlete, Ranked types
    │   │   ├── components/                      # AthleteRow, BoardTabs, ScopeTabs, StickyUserBar, YourRankCard
    │   │   └── screens/LeaderboardScreen.tsx (+ .styles.ts)
    │   ├── profile/
    │   │   ├── api.ts                           # Profile fetch adapter
    │   │   ├── store.ts                         # Persisted profile slice
    │   │   ├── types.ts                         # Post, ProfileRank, UserProfile, Profile types
    │   │   ├── components/                      # ActivitiesTab, DetailSheet, FeedTab, IdentityCard,
    │   │   │                                    # NutritionCard, PhotosTab, ReviewsTab, StatsBento, TierCard, TierSheet
    │   │   └── screens/ProfileScreen.tsx (+ .styles.ts)
    │   └── workout/
    │       ├── api.ts                           # Workout submission adapter
    │       ├── store.ts                         # Persisted workout session, templates, history & PR state
    │       ├── types.ts                         # WorkoutSet, LoggedExercise, WorkoutTemplate, Receipt types
    │       ├── components/                      # ActiveExerciseEditModal, CustomWorkoutModal, ExerciseCard,
    │       │                                    # ExercisePicker, LogExerciseCard, PredefinedWorkoutsModal,
    │       │                                    # RestTimerBanner, SetChips, SummaryCard, WorkoutTemplateEditModal
    │       └── screens/
    │           ├── ReceiptScreen.tsx            # Modal summary view for completed workouts
    │           └── WorkoutTrackerScreen.tsx (+ .styles.ts)
    ├── navigation/
    │   ├── AppNavigator.tsx                     # Authenticated stack (Tabs + Receipt modal)
    │   ├── AuthStack.tsx                        # Unauthenticated stack (Login, Register)
    │   ├── MainTabs.tsx                         # Swipeable horizontal pager + animated tab bar
    │   ├── RootNavigator.tsx                    # Hydration gate, auth switch, dark nav theme
    │   └── types.ts                             # Navigator param list types
    ├── services/
    │   ├── apiClient.ts
    │   └── tokenStorage.ts
    ├── store/
    │   ├── preferences.ts                       # Unit display preference ('kg' | 'lb')
    │   └── session.ts                           # Auth identity, XP counter, hydration flag
    ├── theme/
    │   ├── colors.ts                            # Palette & semantic tokens
    │   ├── spacing.ts                           # Spacing & border radius scale
    │   └── typography.ts                        # Shared StyleSheet primitives (`ui`)
    └── utils/
        ├── format.ts                            # Weight, date & duration formatters
        └── units.ts                             # kg <-> lb conversion helpers
```

---

## Navigation Architecture

Built on React Navigation v7 with a custom dark theme (`voltTheme`). `RootNavigator` blocks route rendering until `useSession.hasHydrated` resolves, then gates between `AuthStack` and `AppNavigator` based on `session.name`.

`MainTabs` replaces the default tab view transition with a horizontal `Animated.ScrollView` pager (`pagingEnabled`, `decelerationRate="fast"`, `directionalLockEnabled`) linked to an animated top indicator bar.

```text
RootNavigator (awaits useSession.hasHydrated)
├── AuthStack (session.name === null)
│   ├── Login    -> LoginScreen
│   └── Register -> RegisterScreen
└── AppNavigator (session.name !== null)
    ├── Tabs -> MainTabs
    │   ├── Workout     -> WorkoutTrackerScreen
    │   ├── Leaderboard -> LeaderboardScreen
    │   └── Profile     -> ProfileScreen
    └── Receipt (modal, params: { receipt: Receipt })
```

| Route | Navigator | Params | Presentation |
| --- | --- | --- | --- |
| `Login` | `AuthStack` | `undefined` | Standard |
| `Register` | `AuthStack` | `undefined` | Standard |
| `Tabs` | `AppStack` | `undefined` | Header hidden |
| `Workout` | `MainTabs` | `undefined` | Tab |
| `Leaderboard` | `MainTabs` | `undefined` | Tab |
| `Profile` | `MainTabs` | `undefined` | Tab |
| `Receipt` | `AppStack` | `{ receipt: Receipt }` | Modal |

---

## State Management & Persistence

Global state uses Zustand v5 `persist` middleware backed by `AsyncStorage`. Authentication tokens are stored separately via `tokenStorage`.

| Store / Service | File | Storage Key | Persisted Fields | Runtime-Only |
| --- | --- | --- | --- | --- |
| `useSession` | `src/store/session.ts` | `volt.session` | `name`, `email`, `xp` | `hasHydrated` |
| `usePreferences` | `src/store/preferences.ts` | `volt.prefs` | `unit` (`'kg' \| 'lb'`) | — |
| `useWorkout` | `src/features/workout/store.ts` | `volt.workout` | `exercises`, `activeTitle`, `startedAt`, `history` (max 50), `personalRecords`, `customTemplates`, `hiddenPredefinedIds` | — |
| `useProfileStore` | `src/features/profile/store.ts` | `volt.profile` | `nutrition`, `feed`, `reviews`, `activities`, `photos`, `baseStreak`, `baseWorkouts`, `basePrs`, `hasSeeded` | — |
| `tokenStorage` | `src/services/tokenStorage.ts` | `volt.token` | Bearer token (`SecureStore` native / `AsyncStorage` web) | — |

**Sign-out behavior:** Removes `volt.token` and clears `session.name` / `session.email` without wiping local workout history, XP, PRs, nutrition logs, or review state.

**Weight storage invariant:** Weights are always stored internally in **kg** and converted at the display/input boundary via `src/utils/units.ts`.

---

## Feature Modules & UI Patterns

### Auth (`src/features/auth`)
- Client-side validation on email format (`@` and `.`) and password length (`>= 6` chars), password visibility toggle, submit-on-enter chaining, optional display name (falls back to email prefix), and Google sign-in entry points.
- Uses `KeyboardAvoidingView` configured for compatibility with Android `pan` mode.

### Workout (`src/features/workout`)
- **`WorkoutTrackerScreen`**: Orchestrates elapsed timer (`setInterval` against `startedAt`), rest timer countdown state, unit toggle (`usePreferences`), template CRUD, active exercise editing, and submission guards (`saving` flag + `!summary.sets`).
- **Template Management & Editing**:
  - `CustomWorkoutModal`: Create/edit custom routines with native keyboard handling, clamped Android safe-area insets, auto-hiding footer while typing, and live cross-group search (prefix matches prioritized).
  - `PredefinedWorkoutsModal`: Toggle visibility (`hiddenPredefinedIds`) and restore built-in templates.
  - `WorkoutTemplateEditModal`: Single-modal flow (inline exercise picker mode instead of stacked RN `Modal` instances) for editing template name, focus, exercise roster (add/swap/delete), and per-exercise target sets/reps (or seconds when `type === 'time'`).
  - Pressing a template card opens the editor; pressing the isolated **Start** pill (`e.stopPropagation?.()`) opens a confirmation `ConfirmModal` before calling `startTemplate(tpl)` and `applyPlanToActiveWorkout(tpl.id)`.
- **Active Logging & Live Edits**:
  - `LogExerciseCard` + `SetChips`: Controlled numeric inputs buffered to preserve partial decimals (e.g., `.`, `0.5`) across renders and unit switches; labels adapt from exercise metadata (`type`, `isBodyweight`, `perSide`).
  - Inline toolbar per active exercise exposes **Swap** (reuses `ExercisePicker` in swap mode, preventing duplicate IDs), **Sets & reps** (`ActiveExerciseEditModal` for bulk weight/rep/done editing and set add/delete), and **Remove** (`ConfirmModal`-gated removal).
  - `RestTimerBanner`: Driven by active exercise `restSeconds` with `-15s`, `+15s`, and dismiss handlers.
- **Submission & Confirmation Flows**:
  - **Finish workout** triggers `confirmFinish()` -> `ConfirmModal` (reports completed sets, formatted volume, and warns when unchecked sets remain) -> `saveWorkout(summary)` -> `completeWorkout(xp)` -> `addXp(receipt.xp)` -> navigates to `Receipt`. Save failures surface a single-action `ConfirmModal`.
  - **Discard workout**, custom deletion, predefined hiding, and active exercise removal all route through `ConfirmModal`.
- **`ReceiptScreen`**: Pure presentation modal consuming `route.params.receipt`. Filters displayed rows to `done === true`, resolves names/types via `EXERCISE_BY_ID`, and conditionally renders promotion (`didPromote`) and PR highlight states.

### Leaderboard (`src/features/leaderboard`)
- **`BoardTabs`**: Segmented control with a `160 ms` animated sliding pill indicator.
- **`LeaderboardScreen`**: Fetches data on scope/board changes, animates transitions with a `170 ms` directional slide/fade (`Easing.out(Easing.cubic)`), renders top-3 style variants in `AthleteRow`, computes delta to the preceding rank in `YourRankCard`, and pins `StickyUserBar` outside the scroll container.

### Profile (`src/features/profile`)
- Composes summary cards (`IdentityCard`, `TierCard`, `StatsBento`, `NutritionCard`) and modal sheets (`TierSheet`, `DetailSheet`) above local sub-tabs (`FeedTab`, `PhotosTab`, `ReviewsTab`, `ActivitiesTab`).
- `ActivitiesTab` and `FeedTab` merge persisted `useWorkout.history` entries with seeded profile data; tapping an activity receipt pushes the `Receipt` modal route.
- `ReviewsTab` mutates `useProfileStore` directly via an inline form. `NutritionCard` writes meal entries via a modal form.

### Shared Dialog & Keyboard Conventions
- **No native alerts**: All confirmations and error dialogs use `src/components/ConfirmModal.tsx`.
- **Stylesheet exports**: Screen stylesheets (including `WorkoutTrackerScreen.styles.ts`) must use `export default StyleSheet.create(...)`. If a `.styles.ts` file resolves to `undefined` or drops layout/colors, check for a default export mismatch or duplicate `.js` sibling file and run `npx expo start -c`.

---

## Data Modules, Utilities & Theme Tokens

### Static Constants & Helpers
- **`src/constants/exercises.ts`**: Exports typed catalog (`52` exercises across `6` muscle groups and `5` equipment types), `EXERCISE_BY_ID` lookup map, and search/filter helpers matching name, muscle group, equipment, and aliases.
- **`src/constants/tiers.ts`**: Exports progression tier metadata (`8` tiers, `24` stages, color hexes, `prestigeLocked` flag) and pure helpers: `getTierById`, `getTierProgress`, `didPromote`, `withAlpha(hex, alpha)`, and `formatXp`.
- **`src/utils/units.ts`**: `1 kg = 2.20462 lb`; `fromKg(kg, unit)` (rounds to 1 decimal) and `toKg(value, unit)`.
- **`src/utils/format.ts`**: Weight, date, and `MM:SS` / `Hh Mm` duration formatters.

### Design Tokens (`src/theme/`)
- **`colors.ts`**:
  - Surfaces & borders: `obsidian` (`#050608`), `bg` (`#0A0C10`), `surface` (`#11151C`), `surfaceAlt` (`#171C26`), `surfaceElevated` (`#1E2532`), `border` (`#232B3A`), `borderBright` (`#334055`)
  - Brand & accents: `volt` (`#C8FF00`), `cyan` (`#2CE6FF`)
  - Typography: `text` (`#F4F7FA`), `textSecondary` (`#A8B3C2`), `textMuted` (`#657285`)
  - Semantic & rank: `success` (`#38F29C`), `warning` (`#FFB800`), `danger` (`#FF4D5E`), `gold` (`#FFD166`), `silver` (`#CBD5E1`), `bronze` (`#D98E54`)
- **`spacing.ts`**: `xs: 4`, `sm: 8`, `md: 12`, `lg: 16`, `xl: 24`, `xxl: 32`; radius: `xs: 6`, `sm: 10`, `md: 14`, `lg: 18`, `xl: 24`, `pill: 999`.
- **`typography.ts`**: Shared `ui` `StyleSheet` primitives (`screen`, `card`, `row`, `title`, `h2`, `body`, `label`, `muted`, `input`, `chip`, `chipOn`, `button`, `buttonText`, `buttonSecondary`, `buttonSecondaryText`).

---

## Backend API Contract

Target paths follow `Volt_API_Routes.pdf`. All requests attach JSON headers and optional Bearer token via `apiClient.ts`.

| Method & Path | Caller | Request Body | Expected Response |
| --- | --- | --- | --- |
| `POST /api/v1/auth/register` | `RegisterScreen` | `{ email: string, password: string }` | `{ token: string }` |
| `POST /api/v1/users/me/onboarding` | `OnboardingStrengthScreen` | Onboarding payload | `{ ok: boolean }` |
| `POST /api/v1/auth/login` | `LoginScreen` | `{ email: string, password: string }` | `{ token: string }` |
| `POST /api/v1/workouts` | `features/workout/api.ts` | `Receipt` | `{ ok: boolean }` |
| `GET /api/v1/leaderboard?scope=global\|division\|friends` | `features/leaderboard/api.ts` | — | `Athlete[]` (`{ id, name, xp, isYou? }[]`) |
| `GET /api/v1/users/me` | `features/profile/api.ts` | — | `Profile` (`{ streak, workouts, prs, nutrition, feed, reviews, activities, photos }`) |

---

## Platform & Configuration Notes

- **Managed Expo workflow**: Configured via `app.json` (name `Project-Alpha`, slug `project-alpha`, `userInterfaceStyle: "dark"`, background `#0A0C10`, icon/favicon `./assets/images/tiger-badge.png`, plugins: `expo-secure-store`, `expo-status-bar`). No native `ios/` or `android/` directories are checked in.
- **Safe areas**: Handled dynamically across screens, modals, and `MainTabs` via `useSafeAreaInsets()`.
- **Android keyboard handling**: `app.json` sets `"android.softwareKeyboardLayoutMode": "pan"`. All screens and modals using `KeyboardAvoidingView` (`LoginScreen`, `RegisterScreen`, `CustomWorkoutModal`, `WorkoutTemplateEditModal`, `ActiveExerciseEditModal`) pass `behavior={Platform.OS === 'ios' ? 'padding' : undefined}` to prevent double-shifting or bottom gaps on Android.
- **Web compatibility**: `tokenStorage` transparently switches from `SecureStore` to `AsyncStorage`.

---

## Known Gaps & Technical Debt

- **Unpersisted template edits**: `predefinedOverrides` and `templatePlans` in `WorkoutTrackerScreen` currently live in component `useState` and reset on full app restart; migrate them into `useWorkout` (`volt.workout`) for persistence alongside `customTemplates`.
- **Legacy API adapter paths**: `features/leaderboard/api.ts` and `features/profile/api.ts` still reference older scopes/params (`gym`, `city`, `board`) and `/profile/me` pending alignment with the target API contract above.
- **Media upload missing**: `PhotosTab` renders an empty state placeholder until image picker and upload integration are implemented.
- **Streak calculation stub**: `Day streak` in `StatsBento` currently evaluates `baseStreak + (history.length > 0 ? 1 : 0)` rather than computing consecutive calendar dates.
- **Dev API fallback**: Verify `apiClient.ts` host detection on port `3000` matches your local backend port when testing against a live dev server.
- **Duplicate/stale stylesheet risk**: Avoid placing compiled `.js` siblings alongside `.styles.ts` files, as Metro resolves `.js` before `.ts`.