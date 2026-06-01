# SadhanaLock — Build Plan (v2)

> Supersedes the original master plan in `github.com/amans-coder/sanatan-lock`.
> Revised for the new two-owner structure, build-in-this-folder, and
> build-from-`App.js` approach. Last updated: 2026-06-01.

**Product:** A Hindu prayer (Sadhana) app for Android that blocks distracting apps until the
user prays. Opening a blocked app shows a deity-themed prayer overlay; tapping "Om" grants a
temporary unlock window. Free V1, Android only (minSdk 26 / targetSdk 34). No iOS, gamification,
audio, dark mode, or monetization in V1.

**Built from:** the existing `App.js` Prayer Lock prototype in this repo (an Expo/RN, ~22-screen
onboarding flow). We adapt its flow and visual style into SadhanaLock (Hindu content). `App.js`
is the team's own file and may be rewritten freely.

---

## 1. Ownership (two owners)

| Track | Owner | Scope |
|---|---|---|
| **Frontend** | **Claude Code (Aman)** | Entire Expo RN app: onboarding + all screens, theming / deity personalization, fonts, navigation, bundled-JSON content + sync client, the **mock** `SadhanaBlocker` module, Diagnostics screen, EAS/CI config, Play Store assets. Built **in this folder** from `App.js`. |
| **Native + Backend** | **Nilay (+ Claude Code)** | (a) **Kotlin app-blocker** as an Expo Module: `AccessibilityService`, overlay, `BootReceiver`, `HealthCheckWorker`, `ScheduleManager` (Night Lock + Morning Gate), `UsageStatsManager` fallback, permissions. (b) **Backend**: FastAPI + MongoDB content sync, Google Sign-In auth, input validation / CORS. |
| Content | Aman + team | 700 Gita verses, mantras for 7 deities, Chalisas, Stotrams, Aartis, 30-day festival dates (Devanagari + transliteration + English). Internal accuracy review. |

*Change from v1:* the separate Vibhor/Figma design track is removed — screen design now derives
from the existing `App.js` prototype. Nilay now owns **both** the native blocker and the whole
backend (previously the backend was unassigned).

### Why the blocker is not React Native

The app-blocker **cannot** be written in pure React Native / Expo JS. Detecting which app is in
the foreground (`AccessibilityService` `TYPE_WINDOW_STATE_CHANGED` / `UsageStatsManager`),
drawing an overlay over *another* app (`TYPE_ACCESSIBILITY_OVERLAY` via `WindowManager`),
surviving reboot and OEM battery-kills (`BootReceiver`, foreground service + `WorkManager`), and
exact-time Night Lock (`AlarmManager.setExactAndAllowWhileIdle()`) are all OS-level Android
capabilities with no JavaScript API. RN runs inside the app's own process and cannot observe or
interrupt other apps. The only viable shape is a **native Kotlin module wrapped as an Expo
Module** that RN calls (e.g. `SadhanaBlocker.startBlockerService()`). It only truly blocks in a
**dev / EAS build — never in Expo Go.**

---

## 2. The contract is the boundary

Two seams, both **mockable by the frontend** so neither owner blocks the other:

- **`SadhanaBlocker` Expo Module API** (TS ↔ Kotlin) — per the repo's `NATIVE_MODULE_CONTRACT.md`:
  `getInstalledApps()`, `getAppIcon(pkg)`, `setBlockedApps()`, `getBlockedApps()`,
  `setBlockingMode()` / `getBlockingMode()`, `setOverlayContent()`, `setSelectedDeity()`,
  `startBlockerService()` / `stopBlockerService()`, `getBlockerState()`, `markMorningPrayerDone()`,
  `debugShowOverlay()`, the permission methods (accessibility / overlay / battery), and events
  `onOverlayShown` / `onPrayerCompleted` / `onServiceStateChanged`.
- **Backend REST API** — deities, gita, mantras, chalisas, festivals, check-in, auth.

Frontend ships **`SadhanaBlocker.mock.ts`** (fake apps, instant resolves, dev-toggleable
permission state, manual event firing from the Diagnostics screen) plus a bundled-JSON content
source, so the UI runs fully in Expo Go before any native code or server exists. A single
feature flag (`__DEV__` / build profile) flips mock → real at integration.

---

## 3. Build location & structure (this folder)

`prayer-lock-rn/` is the **frontend project root**. Proposed layout as it grows:

```
prayer-lock-rn/
├── PLAN.md, PROGRESS.md, TODOS.md
├── app.json            # identity → SadhanaLock / sadhanalock / com.sadhanalock.app
├── App.js              # → migrates into app/ + src/ (Expo Router)
├── src/
│   ├── theme/colors.ts # deity tokens (saffron #E65100, Krishna #1565C0, …)
│   ├── components/     # GradientButton, OptionCard, ProgressBar, Frame (lifted from App.js)
│   ├── store/          # Zustand
│   ├── content/        # bundled JSON loaders + sync client
│   └── native/         # SadhanaBlocker.types.ts, .mock.ts, index.ts (flag-flips to real)
├── content/            # deities.json, gita/, mantras/, chalisas/, stotrams/, festivals.json
├── modules/sadhana-blocker/   # Nilay: Kotlin Expo Module (won't run in Expo Go)
└── backend/                   # Nilay: FastAPI + MongoDB (lives here — decided)
```

This maps cleanly onto the `sanatan-lock` repo's `/frontend` if/when pushed; Nilay's `modules/`
and `backend/` are his to fill.

---

## 4. Frontend tech stack

Expo SDK 51 (current here) — *bump to SDK 54 per repo at Phase 1 if Nilay's module needs it*;
React Native, TypeScript, Expo Router, Zustand, AsyncStorage wrapper, `mhah-panchang`,
`expo-notifications`, `react-native-reanimated`, `expo-font` (Noto Sans Devanagari + Poppins),
`@expo/vector-icons`, plus `expo-linear-gradient` + `@react-native-community/slider` (already
installed). Crash reporting: Firebase Crashlytics only.

---

## 5. Frontend phases (Claude Code)

- **Phase 1 — Foundations:** set app identity → SadhanaLock; create `src/theme/colors.ts` deity
  tokens; wire fonts; Expo Router skeleton; lift `App.js` shared bits (`GradientButton`,
  `OptionCard`, `Frame`, `ProgressBar`) into `src/components/`; add `SadhanaBlocker.mock.ts` +
  a Diagnostics screen with dev toggles.
- **Phase 2 — Onboarding (from `App.js`):** adapt the existing 22-step flow to Hindu — replace
  the *Christian denomination* question with a **deity picker** (Krishna, Shiva, Hanuman,
  Lakshmi, Ganesh, Durga, Saraswati), swap copy to Sadhana / mantra framing, add Devanagari
  support, apply the saffron theme; keep sliders, name entry, "how it works," and social proof.
  Rewrite `App.js` freely.
- **Phase 3 — Core screens:** Home (verse-of-day, panchang, streak), Deity picker, Scripture
  reader (Gita / Chalisas / Stotrams), Prayer screen (Devanagari + Om button), Lock list
  (`getInstalledApps()` via mock), Panchang, Daily check-in, Settings (Night Lock schedule,
  Morning Gate, mode, detection method) — all reusing the `App.js` component style.
- **Phase 4 — Integration:** flip mock → real `SadhanaBlocker`; wire backend content sync behind
  a flag; offline bundled-JSON fallback; notifications; produce a dev / EAS build for real
  blocking on device.

---

## 6. Native + Backend (Nilay) — coordination summary

Native blocker per repo Track B (mostly code-complete: Phases 1–4, pending a JDK 17 compile +
device testing). Backend: FastAPI endpoints + MongoDB, Google Sign-In, input validation / CORS.
Both land behind the contracts in §2; the frontend stays on mocks until each is ready.

**Docs (for Nilay):** `docs/WHY-NATIVE.md` explains why the blocker must be native (not pure RN)
— the Android sandbox, foreground detection, overlay, service resilience, and scheduling APIs
involved. **Fold this into the backend README and `modules/sadhana-blocker/README.md` when Nilay
creates them.**

---

## 7. Key risks (frontend-relevant)

- Native module needs a **dev build** (Android Studio / Gradle / JDK 17) — never runs in Expo
  Go; keep the mock authoritative for UI work.
- **Devanagari rendering** — bundle Noto Sans Devanagari; test early on a real device.
- Google Play **AccessibilityService declaration** — honest declaration + demo video (Aman).
- **Mock ↔ real divergence** — the TS contract is the source of truth; PR review on any change.

---

## 8. Definition of Done (frontend V1)

Onboarding (language → deity → permission explainers); Home with verse-of-day + panchang; 7
selectable deities with adaptive theming; scripture reader; prayer screen; lock list on real
installed apps; settings (Night Lock, Morning Gate, mode); Diagnostics; Devanagari renders
correctly; notifications fire; app is fully functional offline from bundled JSON; integrates
with Nilay's real module + backend behind a flag; signed APK < 30 MB.

---

## Decisions & deferred items

- **Backend location — DECIDED:** lives in this folder's `backend/` (Nilay).
- **Expo SDK 51 vs 54 — DEFERRED:** match Nilay's native module later.
- **Deity list & order — DEFERRED:** team to provide later (needed for the Phase 2 onboarding deity picker).