# Database Schema Migration to v2

## Overview
Migrating from current schema to v2 design specification that supports:
- 4 prescription types (sets, emom, duration, amrap)
- Workout (template) vs Session (execution) distinction
- Enhanced PR tracking with e1RM and session links
- Updated Exercise model

---

## Schema Changes

### 1. Exercise Library (MODIFY)

**Current:**
```sql
CREATE TABLE exercise_library (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  muscle_group TEXT NOT NULL,  -- ❌ Change to 'muscle'
  equipment TEXT,
  is_custom INTEGER,
  user_id TEXT,
  created_at INTEGER
);
```

**V2:**
```sql
CREATE TABLE exercise_library (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  muscle TEXT NOT NULL,  -- ✅ Single muscle (not group)
  equipment TEXT NOT NULL,  -- ✅ Required
  is_bodyweight INTEGER NOT NULL DEFAULT 0,  -- ✅ New
  default_rx_type TEXT NOT NULL DEFAULT 'sets',  -- ✅ New: 'sets'|'emom'|'duration'|'amrap'
  notes TEXT,  -- ✅ Form cues/setup
  is_custom INTEGER NOT NULL DEFAULT 0,
  user_id TEXT,
  created_at INTEGER NOT NULL
);
```

**Migration:**
- Rename `muscle_group` → `muscle`
- Make `equipment` required (default 'Bodyweight' for nulls)
- Add `is_bodyweight` column (default 0)
- Add `default_rx_type` column (default 'sets')
- Rename `description` → `notes`

---

### 2. Plan Exercises (MODIFY) - Add Prescription Support

**Current:**
```sql
CREATE TABLE plan_exercises (
  id TEXT PRIMARY KEY,
  section_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  target_sets INTEGER NOT NULL,  -- ❌ Only supports 'sets' type
  target_reps TEXT NOT NULL,
  target_weight REAL,
  notes TEXT
);
```

**V2:**
```sql
CREATE TABLE plan_exercises (
  id TEXT PRIMARY KEY,
  section_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,  -- Denormalized for performance
  order_index INTEGER NOT NULL,

  -- Prescription (discriminated union stored as columns)
  rx_type TEXT NOT NULL CHECK(rx_type IN ('sets', 'emom', 'duration', 'amrap')),

  -- Sets fields (type='sets')
  rx_sets INTEGER,
  rx_reps INTEGER,
  rx_weight REAL,
  rx_bodyweight INTEGER DEFAULT 0,
  rx_ramping INTEGER DEFAULT 0,

  -- EMOM fields (type='emom')
  rx_minutes INTEGER,
  rx_reps_per_min INTEGER,
  rx_emom_weight REAL,

  -- Duration fields (type='duration')
  rx_duration_sets INTEGER,
  rx_hold_sec INTEGER,
  rx_duration_weight REAL,
  rx_duration_bodyweight INTEGER DEFAULT 0,

  -- AMRAP fields (type='amrap')
  rx_cap_min INTEGER,
  rx_target TEXT,

  notes TEXT,
  FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
);
```

**Migration:**
- Add `rx_type` column (default 'sets' for existing records)
- Rename `target_sets` → `rx_sets`
- Rename `target_reps` → `rx_reps`
- Rename `target_weight` → `rx_weight`
- Add new prescription columns (all nullable)

---

### 3. Sessions (RENAME from 'workouts') + Add SessionExercise Structure

**Current:**
```sql
CREATE TABLE workouts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  plan_id TEXT,
  plan_name TEXT,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  duration_seconds INTEGER,
  notes TEXT,
  synced INTEGER DEFAULT 0
);

CREATE TABLE workout_sets (
  id TEXT PRIMARY KEY,
  workout_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  order_index INTEGER NOT NULL,
  reps INTEGER NOT NULL,
  weight REAL,
  rpe INTEGER,
  is_warmup INTEGER DEFAULT 0,
  notes TEXT
);
```

**V2:**
```sql
-- Rename table: workouts → sessions
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  workout_id TEXT NOT NULL,  -- ✅ Points to the workout template (plans table)
  user_id TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  finished_at INTEGER,  -- ✅ Rename from completed_at
  date TEXT NOT NULL,  -- ✅ YYYY-MM-DD for queries
  duration_min INTEGER,  -- ✅ Cached at finish
  volume INTEGER,  -- ✅ Cached at finish: Σ(weight×reps)
  pr_ex_ids TEXT,  -- ✅ JSON array of exercise IDs that PR'd
  notes TEXT,
  synced INTEGER DEFAULT 0
);

-- Session exercises (replaces flat workout_sets)
CREATE TABLE session_exercises (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  item_id TEXT NOT NULL,  -- ✅ WorkoutItem.id from template
  exercise_id TEXT NOT NULL,  -- ✅ Denormalized for PR lookups
  exercise_name TEXT NOT NULL,
  order_index INTEGER NOT NULL,

  -- Snapshot of prescription at execution time
  rx_type TEXT NOT NULL,
  rx_data TEXT NOT NULL,  -- ✅ JSON snapshot of full prescription

  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

-- Set rows (actual logged data)
CREATE TABLE set_rows (
  id TEXT PRIMARY KEY,
  session_exercise_id TEXT NOT NULL,
  row_index INTEGER NOT NULL,  -- i: 0-based
  weight REAL NOT NULL,
  reps INTEGER NOT NULL,  -- or rounds for amrap
  sec INTEGER,  -- for duration types
  done INTEGER NOT NULL DEFAULT 0,

  FOREIGN KEY (session_exercise_id) REFERENCES session_exercises(id) ON DELETE CASCADE
);

CREATE INDEX idx_sessions_workout_id ON sessions(workout_id);
CREATE INDEX idx_sessions_date ON sessions(date DESC);
CREATE INDEX idx_sessions_user_date ON sessions(user_id, date DESC);
CREATE INDEX idx_session_exercises_session_id ON session_exercises(session_id);
CREATE INDEX idx_session_exercises_exercise_id ON session_exercises(exercise_id);
CREATE INDEX idx_set_rows_session_exercise_id ON set_rows(session_exercise_id);
```

**Migration:**
- Rename `workouts` → `sessions`
- Add `workout_id` (map from `plan_id`)
- Add `date` column (extract from `started_at`)
- Rename `completed_at` → `finished_at`
- Rename `duration_seconds` → `duration_min` (convert to minutes)
- Add `volume` and `pr_ex_ids` columns
- Restructure `workout_sets` → `session_exercises` + `set_rows`

---

### 4. Personal Records (MODIFY) - Add v2 Fields

**Current:**
```sql
CREATE TABLE personal_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,
  record_type TEXT NOT NULL CHECK(record_type IN ('max-weight', 'max-reps', 'max-volume')),
  value REAL NOT NULL,
  workout_id TEXT,
  achieved_at INTEGER NOT NULL
);
```

**V2:**
```sql
CREATE TABLE personal_records (
  id TEXT PRIMARY KEY,
  exercise_id TEXT NOT NULL,
  exercise_name TEXT NOT NULL,  -- Denormalized
  type TEXT NOT NULL CHECK(type IN ('1RM', '5RM', 'Volume', 'Reps')),  -- ✅ Updated types
  value REAL NOT NULL,  -- Headline number
  weight REAL NOT NULL,  -- Best weight (0 for bodyweight/rep PRs)
  reps INTEGER NOT NULL,
  e1rm REAL,  -- ✅ Estimated 1RM (Epley formula)
  date TEXT NOT NULL,  -- ✅ YYYY-MM-DD
  session_id TEXT NOT NULL,  -- ✅ Deep-link to originating session
  delta TEXT,  -- ✅ "+2 kg" / "+1 rep" vs previous
  user_id TEXT NOT NULL,

  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
);

CREATE INDEX idx_prs_exercise_id ON personal_records(exercise_id);
CREATE INDEX idx_prs_session_id ON personal_records(session_id);
CREATE INDEX idx_prs_user_exercise_type ON personal_records(user_id, exercise_id, type);
```

**Migration:**
- Rename `record_type` → `type`
- Update type values: 'max-weight' → '1RM', etc.
- Add `weight` and `reps` columns (extract from value)
- Add `e1rm` column (compute: weight × (1 + reps/30))
- Add `date` column (extract from `achieved_at`)
- Rename `workout_id` → `session_id`
- Add `delta` column (nullable for now)

---

## TypeScript Type Updates

### Exercise
```typescript
export type Muscle = 'Shoulders' | 'Chest' | 'Back' | 'Legs' | 'Core' | 'Arms' | 'Full body';
export type Equipment = 'Barbell' | 'Dumbbell' | 'Kettlebell' | 'Machine' | 'Cable' | 'Bodyweight' | 'Rings' | 'Band' | 'Med ball' | 'Other';
export type RxType = 'sets' | 'emom' | 'duration' | 'amrap';

export interface Exercise {
  id: string;
  name: string;
  muscle: Muscle;
  equipment: Equipment;
  isBodyweight: boolean;
  defaultRxType: RxType;
  notes?: string;
  isCustom: boolean;
  userId?: string;
  createdAt: number;
}
```

### Prescription (Discriminated Union)
```typescript
export type Prescription =
  | { type: 'sets'; sets: number; reps: number; weight: number; bodyweight?: boolean; ramping?: boolean }
  | { type: 'emom'; minutes: number; repsPerMin: number; weight?: number }
  | { type: 'duration'; sets: number; holdSec: number; weight?: number; bodyweight?: boolean }
  | { type: 'amrap'; capMin: number; target?: string };
```

### WorkoutItem (in PlanExercise)
```typescript
export interface WorkoutItem {
  id: string;
  sectionId: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  rx: Prescription;  // ✅ Replace flat target fields
  notes?: string;
}
```

### Session
```typescript
export interface Session {
  id: string;
  workoutId: string;
  userId: string;
  startedAt: number;
  finishedAt?: number;
  date: string;  // YYYY-MM-DD
  exercises: SessionExercise[];
  durationMin?: number;
  volume?: number;
  prExIds?: string[];
}

export interface SessionExercise {
  id: string;
  sessionId: string;
  itemId: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  rx: Prescription;  // Snapshot
  rows: SetRow[];
}

export interface SetRow {
  id: string;
  sessionExerciseId: string;
  i: number;
  weight: number;
  reps: number;
  sec?: number;
  done: boolean;
}
```

### PR
```typescript
export type PRType = '1RM' | '5RM' | 'Volume' | 'Reps';

export interface PR {
  id: string;
  exerciseId: string;
  exerciseName: string;
  type: PRType;
  value: number;
  weight: number;
  reps: number;
  e1rm?: number;
  date: string;
  sessionId: string;
  delta?: string;
  userId: string;
}
```

---

## Migration Steps

1. **Backup current database** (export to JSON)
2. **Exercise Library:**
   - Add new columns with defaults
   - Migrate data: `UPDATE exercise_library SET muscle = muscle_group, equipment = COALESCE(equipment, 'Bodyweight')`
   - Drop old columns
3. **Plan Exercises:**
   - Add `rx_type` and prescription columns
   - Migrate: `UPDATE plan_exercises SET rx_type = 'sets', rx_sets = target_sets, rx_reps = CAST(target_reps AS INTEGER), rx_weight = target_weight`
4. **Sessions:**
   - Rename table: `ALTER TABLE workouts RENAME TO sessions`
   - Add new columns
   - Create `session_exercises` and `set_rows` tables
   - Migrate `workout_sets` → `session_exercises` + `set_rows`
5. **PRs:**
   - Add new columns
   - Migrate record types
   - Compute e1RM for existing records

---

## Compatibility Notes

- **Plans table** → Rename conceptually to "Workouts" (templates) in UI
- **Sessions table** → Actual workout executions
- Existing "plans" work as "workout templates" with section structure intact
- Migration preserves all existing data, just restructures it

---

## Review Checklist

- [ ] Exercise model matches v2 spec
- [ ] Prescription types fully supported
- [ ] Session structure separates template from execution
- [ ] PR tracking includes session links and e1RM
- [ ] Indexes optimized for queries (sessions by date, PRs by exercise)
- [ ] All foreign keys preserved with CASCADE deletes
- [ ] TypeScript types match SQL schema
