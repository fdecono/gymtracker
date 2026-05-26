# GymTracker — Design Handoff v2

**Model shift:** self-authored workouts built from a personal **exercise library**, trained as **sessions**, with a dedicated **records (PR)** screen that links back to the session each PR was set in.

> This supersedes `../design_handoff_gymtracker/` (v1), which was coach-message-import-centric. v2 **drops the paste/parse importer** and replaces it with an exercise library + a manual workout builder. Everything else (dark theme, tokens, the active-session "Strong pattern", history, progress charts) carries forward unchanged.

---

## What's in this folder

| File | Purpose |
|---|---|
| `GymTracker.html` | **Self-contained interactive prototype.** Open in any browser — no build step, no local server. The first phone is fully clickable; the rest are high-fidelity static artboards spotlighting each new flow. |
| `README.md` | This file — overview, screen index, how the pieces fit, build order. |
| `flows.md` | Screen-by-screen UI specs and the step-by-step user flows. The "what to build" detail. |
| `data-model.md` | Entities, the workout-template vs. session distinction, the prescription model, and the PR/records model. The "what to store" detail. |
| `../design_handoff_gymtracker/design-system.md` | **Unchanged source of truth** for colors, type, spacing, radii, motion. v2 adds no new tokens — reuse it as-is. |

### How to open the prototype
Double-click `GymTracker.html`, or drag it into any browser tab. It loads React + Babel from a CDN, so it needs internet on first paint. It is a **design reference**, not shippable code — recreate the screens with the project's real Next.js / component patterns.

---

## The mental model (read this first)

There are three distinct objects. Keeping them separate is the whole point of v2:

1. **Exercise** — a movement in your library (`Press Militar`, `Back Squat`…). Created once, reused across many workouts. Owns its muscle/equipment, form notes, PR, and history.
2. **Workout** — a reusable **template**. Sections → items, where each item is `{ an exercise + a prescription }`. A workout never stores what you *did*, only what you *intend* to do.
3. **Session** — one execution of a workout on a given day. It records the **actual** weight/reps/time you hit per set. Sessions are immutable history and the source of every chart and PR.

> Template (the plan) ≠ Session (what happened that day). A PR is just the best result found across all sessions for an exercise; tapping it opens that session.

---

## Navigation / IA

Bottom tab bar, four tabs (design-system says 3–5; hidden during an active session):

```
┌───────────┬───────────┬───────────┬───────────┐
│ Workouts  │ Exercises │  History  │ Progress  │
└───────────┴───────────┴───────────┴───────────┘
```

- **Workouts** → list of templates · workout detail/preview · **Workout Builder** · Active session · Summary
- **Exercises** → library index (search + muscle filter) · exercise detail (PR + e1RM trend + history) · exercise editor
- **History** → sessions list · session detail (set-by-set; deep-link target for PRs)
- **Progress** → volume + e1RM charts · **Records** entry → dedicated PR screen → (deep-links into History/session)

---

## Screen index (12 screens)

| # | Screen | Tab | New in v2? | Spec |
|---|---|---|---|---|
| 1 | Workouts index | Workouts | updated | flows.md §1 |
| 2 | Workout detail / preview | Workouts | updated (shows prescriptions + "Repeat") | flows.md §2 |
| 3 | **Workout Builder** | Workouts | updated (now library-driven) | flows.md §3 |
| 4 | **Exercise picker** (sheet) | Workouts | **new** | flows.md §3.1 |
| 5 | **Prescription editor** (sheet) | Workouts | **new** | flows.md §3.2 |
| 6 | Active session | Workouts | updated (type-aware logging) | flows.md §4 |
| 7 | Session summary | Workouts | carried | flows.md §5 |
| 8 | **Exercise library** index | Exercises | **new** | flows.md §6 |
| 9 | **Exercise detail** | Exercises | **new** | flows.md §7 |
| 10 | **Exercise editor** | Exercises | **new** | flows.md §8 |
| 11 | History list + Session detail | History | updated (PR-highlight target) | flows.md §9 |
| 12 | Progress + **Records (PR) screen** | Progress | **new** PR screen | flows.md §10 |

---

## The four prescription types

Every workout item carries a `rx` (prescription) of one of these types. The builder's prescription editor switches its fields by type; the active session renders a matching logger. Full schema in `data-model.md`.

| Type | `rx.type` | Prescribes | Active-session logger | Example summary |
|---|---|---|---|---|
| Sets × reps (× weight) | `sets` | sets, reps, weight, `bw` | weight + reps cells per set + ✓ | `4 × 10 @ 60kg` |
| Interval / EMOM | `emom` | minutes, repsPerMin, weight? | one chip per minute, log reps | `10 min · 4 reps/min` |
| Duration / hold | `duration` | sets, holdSec, weight? | weight + time cells per set + ✓ | `3 × 60s hold` |
| AMRAP / to failure | `amrap` | capMin, target? | single "reps/rounds done" field | `AMRAP 8 min` |

---

## Suggested build order

1. **Tokens + Tailwind config** from `../design_handoff_gymtracker/design-system.md` (no changes).
2. **Primitives**: `Btn`, `Chip`, `Card`, `SegMode`, `BackPill`, `TitleBlock`, `NumStep`, `SetCheck`, `Cell`, `Sheet`, `TabBar`, charts (`BarChart`, `LineChart`, `MiniTrend`). All exist in `GymTracker.html` — copy the visual spec, rebuild with project primitives.
3. **Data layer** (`data-model.md`): Dexie/IndexedDB stores for `exercises`, `workouts`, `sessions`, derived `prs`. Active-session draft → `localStorage`.
4. **Exercise library** (index → detail → editor) — it's the dependency for the builder.
5. **Workout builder** + exercise picker + prescription editor (the 4 types).
6. **Active session** with the type-aware loggers + auto rest timer; then **Summary** + PR detection.
7. **History** list + session detail, including the **PR-highlight scroll target**.
8. **Progress** + the dedicated **Records** screen + the record→session deep-link.
9. Polish: 280ms route fade, 280ms sheet slide-up, `prefers-reduced-motion`, offline indicator.

---

## Key interactions (don't lose these)

- **Prescription is set at build time, results are captured at session time.** The builder writes `rx`; the active screen reads `rx` to know which logger to show and seeds each row with the target as the default actual.
- **Rest timer** auto-starts (90s default) whenever a set/row is marked done; header pill flips from elapsed-time to accent countdown.
- **Finish CTA morph**: glassy grey `Finish · X/Y` → solid accent `Finish workout ✓` when all rows are done (250ms).
- **Records → session deep-link**: tapping a PR (from the Records screen *or* an exercise detail) navigates into the History tab, opens the originating session, and scrolls the PR exercise into view with a green highlight. This is the literal "go back to the session in which I reached them."
- **Repeat workout**: workout detail offers "Repeat — last done Nd ago", which starts a session pre-filled with the previous session's actual weights/reps.

---

## Tech constraints (carried from v1 / design-system)
Dark mode only · mobile-first 375–428px · offline-first (IndexedDB) · one-handed (critical taps in bottom 60%) · 48dp in-workout touch targets · elevation via the bg scale, never drop shadows · `--accent` as a single CSS var so the theme is re-skinnable.
