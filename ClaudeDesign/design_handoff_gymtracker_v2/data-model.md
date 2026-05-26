# GymTracker v2 — Data & State Model

The data contract behind the v2 flows. Types are TypeScript-flavoured; the prototype's `GT_*` sample data in `GymTracker.html` is the canonical shape reference. Offline-first: persist to IndexedDB (Dexie), keep the active-session draft in `localStorage`.

---

## Entities at a glance

```
Exercise  1 ───< WorkoutItem >─── 1  Workout(template)
                                       │ 1
                                       └──< Session(execution) >── many SetRows
Exercise  1 ───< PR (derived from Sessions)
```

- **Exercise** is the reusable catalog entry.
- **Workout** is a template: ordered sections, each with ordered items; an item = one exercise + one prescription. No results live here.
- **Session** is one dated execution of a workout; it holds the actual logged set rows. Immutable history.
- **PR** is *derived* — recomputed from sessions; each PR points back to the session that set it.

---

## Exercise

```ts
type Muscle = 'Shoulders'|'Chest'|'Back'|'Legs'|'Core'|'Arms'|'Full body';
type Equipment = 'Barbell'|'Dumbbell'|'Kettlebell'|'Machine'|'Cable'|'Bodyweight'|'Rings'|'Band'|'Med ball'|'Other';

interface Exercise {
  id: string;
  name: string;
  muscle: Muscle;          // primary muscle (single, for filtering)
  equip: Equipment;
  bw: boolean;             // bodyweight movement
  defaultRx: RxType;       // pre-selects the prescription editor when added to a workout
  note?: string;           // form cues / setup
  // derived (not stored): usedIn count, current PR, history — computed from workouts+sessions
}
```

## Prescription  (the 4 types)

A discriminated union on `type`. This is the heart of v2 — set in the builder, read by the active logger.

```ts
type RxType = 'sets' | 'emom' | 'duration' | 'amrap';

type Prescription =
  | { type:'sets';     sets:number; reps:number; weight:number; bw?:boolean; ramping?:boolean }
  | { type:'emom';     minutes:number; repsPerMin:number; weight?:number }
  | { type:'duration'; sets:number; holdSec:number; weight?:number; bw?:boolean }
  | { type:'amrap';    capMin:number; target?:string };   // target is free text, e.g. "3×12"
```

Two helpers used everywhere (see `GymTracker.html`):

```ts
rxSummary(rx): string   // human one-liner for previews & detail screens
rxSetCount(rx): number  // loggable rows in a live session:
                        //   sets→sets · emom→minutes · duration→sets · amrap→1
```

| type | summary example | rows generated | each row logs |
|---|---|---|---|
| `sets` | `4 × 10 @ 60kg` | `sets` rows | `{weight, reps, done}` |
| `emom` | `10 min · 4 reps/min` | `minutes` rows (one per minute) | `{reps, done}` |
| `duration` | `3 × 60s hold @ 24kg` | `sets` rows | `{weight, sec, done}` |
| `amrap` | `AMRAP 8 min` | 1 row | `{reps, done}` (reps = rounds/reps achieved) |

## Workout (template)

```ts
type SectionKind = 'warmup'|'power'|'main'|'aux';   // 🔥 / ⚡ / 🏋️ / ➕

interface WorkoutItem {
  id: string;
  exId: string;            // → Exercise.id
  rx: Prescription;
}
interface Section {
  id: string;
  name: string;            // e.g. "Entrada", "Principal"
  kind: SectionKind;
  rounds?: number;         // circuit metadata (optional, e.g. "3 rondas")
  time?: number;           // minutes (optional)
  note?: string;
  items: WorkoutItem[];    // ordered
}
interface Workout {
  id: string;
  day?: number;            // optional label ("Día 22")
  title: string;
  estMin: number;          // estimate (or derived)
  sections: Section[];     // ordered
  // derived (not stored): timesDone, lastDone — from sessions
}
```

Derived workout stats (compute, don't store): `totalExercises = Σ items`; `totalSets = Σ rxSetCount(item.rx)`.

## Session (execution / history)

```ts
interface SetRow {
  i: number;
  weight: number;          // actual
  reps: number;            // actual (or rounds for amrap)
  sec?: number;            // actual hold, for duration rows
  done: boolean;
}
interface SessionExercise {
  itemId: string;          // → WorkoutItem.id
  exId: string;            // → Exercise.id (denormalized for fast PR lookups)
  rx: Prescription;        // snapshot of the prescription at execution time
  rows: SetRow[];          // seeded from rx targets, edited live
}
interface Session {
  id: string;
  workoutId: string;
  startedAt: number;       // epoch ms
  finishedAt?: number;
  date: string;            // YYYY-MM-DD
  exercises: SessionExercise[];
  // derived & cached at finish: durationMin, volume, prExIds[]
}
```

- **Seed**: `buildSession(workout)` flattens items → `SessionExercise`, creating `rxSetCount(rx)` rows pre-filled with the target as the default actual.
- **Snapshot the `rx`** into the session so later edits to the template don't rewrite history.
- **Finish**: `volume = Σ(weight×reps)` over done rows; persist `durationMin`, `volume`, and the `prExIds` that PR'd this session.

## PR / Records (derived)

PRs are recomputed whenever a session is saved. Keep the current best per exercise per record-type; store the `sessionId` so the UI can deep-link back.

```ts
type PRType = '1RM' | '5RM' | 'Volume' | 'Reps';   // ext, keyed by rep-target as needed

interface PR {
  id: string;
  exId: string;            // → Exercise.id
  type: PRType;
  value: number;           // headline number (weight for load PRs, reps for rep PRs)
  weight: number;          // best weight (0 for pure bodyweight/rep PRs)
  reps: number;
  e1rm?: number;           // estimated 1RM (Epley) for trend charts
  date: string;
  sessionId: string;       // ← the session this PR was set in  (powers "go back to the session")
  delta?: string;          // "+2 kg" / "+1 rep" vs previous best, for display
}
```

Estimated 1RM (Epley): `e1rm = weight × (1 + reps/30)`. Use it for the e1RM trend on exercise detail and Progress.

**Detection rules (MVP):** for `sets`/`duration` items, a PR fires when a completed row's `weight` (or `e1rm`) exceeds the prior best for that exercise; for `amrap`/`emom`, when total reps/rounds exceed the prior best (`Reps`/`Volume`). Keep this in one pure `recomputePRs(sessions): PR[]` function so it's testable.

---

## Suggested store

```ts
interface Store {
  exercises: Exercise[];
  workouts: Workout[];
  sessions: Session[];
  activeSession?: Session;          // draft, mirrored to localStorage

  // exercises
  upsertExercise(e: Exercise): void;
  // workouts (templates)
  saveWorkout(w: Workout): void;    // builder Save (create or edit)
  // sessions
  startSession(workoutId: string): void;
  repeatSession(workoutId: string): void;   // seed rows from the last session's actuals
  toggleRow(exIdx, rowIdx): void;
  updateRow(exIdx, rowIdx, patch): void;
  finishSession(): { durationMin; volume; sets; prs };

  // derived
  prs(): PR[];                              // recomputed from sessions
  prForExercise(exId): PR | undefined;
  sessionForPR(prId): Session;              // deep-link target
}
```

### Persistence (Dexie)
Tables: `exercises`, `workouts`, `sessions`. Indexes: `sessions.by(date)`, `sessions.by(workoutId)`, and a `sessionExercise.exId` lookup for PR/history queries. Active draft in `localStorage` for instant crash/offline recovery. PRs can be a derived cache table rebuilt on session write.

---

## Sample data
`GymTracker.html` ships realistic fixtures you can lift directly: `GT_EXERCISES` (16 movements), `GT_WORKOUTS` (3 templates exercising **all four** prescription types — see "Press Militar Max" which mixes `sets` + `emom` + `duration` + `amrap`), `GT_SESSIONS`, `GT_PRS` (each with a `sessionId`), `GT_PR_TREND`, `GT_WEEKLY_VOL`.
