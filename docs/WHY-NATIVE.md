# Why the App-Blocker Must Be Native (Not React Native)

> **Destination:** this document belongs with **Nilay's backend + native module** work.
> It lives in the frontend repo for now (so the rationale isn't lost); **fold it into the
> backend README and `modules/sadhana-blocker/README.md` when Nilay creates them.**
> Audience: anyone who asks "why isn't the blocker just React Native?"

---

## The root constraint: Android's app sandbox

Every Android app runs in its own process under its own Linux UID, walled off from every other
app. By design, your app **cannot see what another app is doing, and cannot draw into another
app's screen**, unless the OS hands you a specific, user-granted, system-level capability.
React Native doesn't change this — RN is just a JS engine + a UI layer running *inside your
app's single process*. The question is never "can RN do it"; it's "does a normal app process
have an API for this." For blocking, the answer is: only through a few privileged native APIs.

A working blocker needs **four** distinct OS capabilities, each native-only.

## 1. Detect which app just came to the foreground

There is **no** public `getForegroundApp()` for normal apps. `ActivityManager.getRunningTasks()`
was deliberately neutered in API 21 — it now returns only your own app. The two sanctioned paths
are both native Android services:

- **`AccessibilityService`** — receives `TYPE_WINDOW_STATE_CHANGED` events in near-real-time,
  carrying the package name of the foreground window. Gold standard (instant, reliable). Cost:
  the user must enable your app as an Accessibility Service in Settings — a heavyweight permission.
- **`UsageStatsManager`** (`PACKAGE_USAGE_STATS`, "Usage access" permission) — you *poll*
  `queryEvents()` and infer the latest foreground package. Pull, not push: ~1–2 s latency and a
  battery cost. The fallback for users who won't grant Accessibility (or if Google restricts it).

Both are Kotlin/Java APIs with **no JavaScript binding**.

## 2. Draw the prayer overlay *on top of* the blocked app

When the blocked app is foreground, **your app's Activity isn't on screen** — so a React Native
component (which only exists inside your Activity's window) cannot appear above it. The overlay
must be a separate window the *system* composites above whatever's in front:

- **`SYSTEM_ALERT_WINDOW`** ("Display over other apps") + `WindowManager.addView(...)` with
  `TYPE_APPLICATION_OVERLAY` (API 26+), **or**
- **`TYPE_ACCESSIBILITY_OVERLAY`** (when an AccessibilityService is active) — more robust and
  harder for the user to swipe/back out of, which matters for a blocker.

Either way it's a native `View` added through `WindowManager` from a background service. RN's
renderer has no access to `WindowManager` and can't add a system-level window.

## 3. Stay alive in the background

A blocker is useless if Android kills it:

- A **foreground service** with a persistent notification.
- A **`BootReceiver`** (`RECEIVE_BOOT_COMPLETED`) to restart after reboot.
- A **`WorkManager`** periodic health-check to resurrect the service after OEM kills.
- Per-OEM mitigations — Xiaomi/MIUI, Oppo/ColorOS, Samsung, OnePlus are aggressive; each needs
  autostart-whitelist deep-links + a battery-optimization exemption
  (`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`).

All manifest-declared native components and background APIs. None expressible in JS.

## 4. Time-based locks (Night Lock / Morning Gate)

Firing at an exact wall-clock time despite Doze mode needs
`AlarmManager.setExactAndAllowWhileIdle()` (or `setAlarmClock()`). Native scheduling — JS timers
don't run while the app is backgrounded/dozing.

## What "wrap it as an Expo Module" actually means

An **Expo Module** is the native-module mechanism. Nilay writes Kotlin (a `Module` class
declaring `AsyncFunction`s and `Events`); Expo generates the JS↔native bridge. The RN side only
ever does:

```ts
import SadhanaBlocker from '../native';
await SadhanaBlocker.setBlockedApps(['com.instagram.android']);
await SadhanaBlocker.startBlockerService();
SadhanaBlocker.addListener('onPrayerCompleted', e => { /* ... */ });
```

That TypeScript is the only RN-facing part. Every call marshals into Kotlin, where 100% of the
blocking logic lives. "Build the blocker in React Native" collapses to "write a thin TS façade
over a required Kotlin engine." There is no version where the engine itself is JS.

## Why it can't run in Expo Go (and what that means)

Expo Go is a fixed, pre-compiled host with a baked-in set of native modules. It can't load
custom Kotlin, can't be granted an AccessibilityService for arbitrary code, and can't add your
`<service>`/`<receiver>`/permission entries to its manifest. To exercise the real blocker you
need a **dev client / EAS build / prebuild** that compiles the Kotlin into *your* APK (hence the
JDK 17 + Gradle requirement). That's why the frontend keeps a **mock** authoritative for UI
work: all screens are built/tested in Expo Go against `SadhanaBlocker.mock.ts`, and real blocking
is validated separately in a dev build on a physical Android phone.

## What stays pure React Native (~90%)

Every screen, navigation, the deity picker, scripture reader, the in-app prayer screen, settings,
the lock-list *picker UI*, content sync, the mock, and all `SadhanaBlocker.xxx()` calls. The
irreducible native core is small but unavoidable: foreground detection + overlay + service
resilience + scheduling.

## Two adjacent realities

- **iOS is a different universe.** No AccessibilityService equivalent, no custom-overlay-over-apps
  path. The only sanctioned mechanism is **Screen Time / FamilyControls + ManagedSettings +
  DeviceActivity** (Swift), which requires a special **Family Controls entitlement granted by
  Apple** — and even then you can't draw a custom overlay; you get Apple's limited "shield" UI.
  This mismatch is why V1 is Android-only.
- **Libraries don't rescue you.** Any `react-native-usage-stats` / "app blocker" npm package is
  itself a native module under the hood, and most only cover detection — not the overlay +
  OEM-resilience + scheduling — and are spottily maintained. A purpose-built Kotlin Expo Module
  (which Nilay has largely done) is the correct call.

## Net

The contract + mock boundary isn't bureaucracy — it's the direct consequence of this constraint.
It lets the frontend be built entirely in JS without opening Android Studio, while the genuinely
native ~10% proceeds in parallel and only meets the JS at integration.