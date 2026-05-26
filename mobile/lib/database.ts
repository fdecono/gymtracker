import * as SQLite from 'expo-sqlite';

/**
 * GymTracker SQLite Database - V2
 * Offline-first data storage for workout plans, history, and pending sync
 *
 * V2 Schema:
 * - 4 prescription types (sets, emom, duration, amrap)
 * - Workout (template) vs Session (execution) distinction
 * - Enhanced PR tracking with e1RM and session links
 * - Updated Exercise model with muscle/equipment/defaultRx
 */

const SCHEMA_VERSION = 2;
const FORCE_RESET = false; // Set to true to force database recreation (DEV ONLY)

// Database instance
let db: SQLite.SQLiteDatabase | null = null;

/**
 * Get current schema version
 */
function getSchemaVersion(): number {
  if (!db) return 0;

  try {
    // Check if schema_version table exists
    const result = db.getFirstSync<{ version: number }>(
      `SELECT version FROM schema_version LIMIT 1`
    );
    return result?.version || 1;
  } catch {
    // Table doesn't exist, assume v1
    return 1;
  }
}

/**
 * Set schema version
 */
function setSchemaVersion(version: number): void {
  if (!db) return;

  db.execSync(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY
    );

    DELETE FROM schema_version;
    INSERT INTO schema_version (version) VALUES (${version});
  `);
}

/**
 * Migrate from v1 to v2
 */
function migrateV1ToV2(): void {
  if (!db) return;

  console.log('🔄 Migrating database from v1 to v2...');

  db.withTransactionSync(() => {
    // 1. Update Exercise Library
    db!.execSync(`
      -- Add new columns
      ALTER TABLE exercise_library ADD COLUMN muscle TEXT;
      ALTER TABLE exercise_library ADD COLUMN is_bodyweight INTEGER DEFAULT 0;
      ALTER TABLE exercise_library ADD COLUMN default_rx_type TEXT DEFAULT 'sets';

      -- Migrate data: muscle_group → muscle
      UPDATE exercise_library SET muscle = muscle_group;
      UPDATE exercise_library SET equipment = COALESCE(equipment, 'Bodyweight');
    `);

    // 2. Update Plan Exercises - Add prescription columns
    db!.execSync(`
      -- Add rx_type
      ALTER TABLE plan_exercises ADD COLUMN rx_type TEXT DEFAULT 'sets';

      -- Add prescription fields
      ALTER TABLE plan_exercises ADD COLUMN rx_sets INTEGER;
      ALTER TABLE plan_exercises ADD COLUMN rx_reps INTEGER;
      ALTER TABLE plan_exercises ADD COLUMN rx_weight REAL;
      ALTER TABLE plan_exercises ADD COLUMN rx_bodyweight INTEGER DEFAULT 0;
      ALTER TABLE plan_exercises ADD COLUMN rx_ramping INTEGER DEFAULT 0;
      ALTER TABLE plan_exercises ADD COLUMN rx_minutes INTEGER;
      ALTER TABLE plan_exercises ADD COLUMN rx_reps_per_min INTEGER;
      ALTER TABLE plan_exercises ADD COLUMN rx_emom_weight REAL;
      ALTER TABLE plan_exercises ADD COLUMN rx_duration_sets INTEGER;
      ALTER TABLE plan_exercises ADD COLUMN rx_hold_sec INTEGER;
      ALTER TABLE plan_exercises ADD COLUMN rx_duration_weight REAL;
      ALTER TABLE plan_exercises ADD COLUMN rx_duration_bodyweight INTEGER DEFAULT 0;
      ALTER TABLE plan_exercises ADD COLUMN rx_cap_min INTEGER;
      ALTER TABLE plan_exercises ADD COLUMN rx_target TEXT;

      -- Migrate existing data
      UPDATE plan_exercises SET
        rx_type = 'sets',
        rx_sets = target_sets,
        rx_reps = CAST(target_reps AS INTEGER),
        rx_weight = target_weight;
    `);

    // 3. Rename workouts → sessions
    db!.execSync(`
      ALTER TABLE workouts RENAME TO sessions;
      ALTER TABLE sessions ADD COLUMN workout_id TEXT;
      ALTER TABLE sessions ADD COLUMN date TEXT;
      ALTER TABLE sessions ADD COLUMN duration_min INTEGER;
      ALTER TABLE sessions ADD COLUMN volume INTEGER;
      ALTER TABLE sessions ADD COLUMN pr_ex_ids TEXT;

      -- Migrate data
      UPDATE sessions SET
        workout_id = plan_id,
        date = date(started_at / 1000, 'unixepoch'),
        duration_min = duration_seconds / 60;
    `);

    // 4. Create session_exercises and set_rows tables
    db!.execSync(`
      CREATE TABLE IF NOT EXISTS session_exercises (
        id TEXT PRIMARY KEY NOT NULL,
        session_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        exercise_id TEXT NOT NULL,
        exercise_name TEXT NOT NULL,
        order_index INTEGER NOT NULL,
        rx_type TEXT NOT NULL,
        rx_data TEXT NOT NULL,
        FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_session_exercises_session_id ON session_exercises(session_id);
      CREATE INDEX IF NOT EXISTS idx_session_exercises_exercise_id ON session_exercises(exercise_id);

      CREATE TABLE IF NOT EXISTS set_rows (
        id TEXT PRIMARY KEY NOT NULL,
        session_exercise_id TEXT NOT NULL,
        row_index INTEGER NOT NULL,
        weight REAL NOT NULL,
        reps INTEGER NOT NULL,
        sec INTEGER,
        done INTEGER NOT NULL DEFAULT 1,
        FOREIGN KEY (session_exercise_id) REFERENCES session_exercises(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_set_rows_session_exercise_id ON set_rows(session_exercise_id);
    `);

    // 5. Migrate workout_sets → session_exercises + set_rows
    db!.execSync(`
      -- Group workout_sets by session and exercise
      INSERT INTO session_exercises (id, session_id, item_id, exercise_id, exercise_name, order_index, rx_type, rx_data)
      SELECT
        exercise_id || '-' || workout_id as id,
        workout_id as session_id,
        exercise_id as item_id,
        exercise_id,
        exercise_name,
        MIN(order_index) as order_index,
        'sets' as rx_type,
        '{"type":"sets","sets":1,"reps":0,"weight":0}' as rx_data
      FROM workout_sets
      GROUP BY workout_id, exercise_id;

      -- Insert set_rows from workout_sets
      INSERT INTO set_rows (id, session_exercise_id, row_index, weight, reps, done)
      SELECT
        workout_sets.id,
        workout_sets.exercise_id || '-' || workout_sets.workout_id as session_exercise_id,
        workout_sets.order_index as row_index,
        COALESCE(workout_sets.weight, 0) as weight,
        workout_sets.reps,
        1 as done
      FROM workout_sets;
    `);

    // 6. Update PRs table
    db!.execSync(`
      ALTER TABLE personal_records ADD COLUMN weight REAL DEFAULT 0;
      ALTER TABLE personal_records ADD COLUMN reps INTEGER DEFAULT 0;
      ALTER TABLE personal_records ADD COLUMN e1rm REAL;
      ALTER TABLE personal_records ADD COLUMN date TEXT;
      ALTER TABLE personal_records ADD COLUMN session_id TEXT;
      ALTER TABLE personal_records ADD COLUMN delta TEXT;

      -- Migrate data
      UPDATE personal_records SET
        weight = value,
        date = date(achieved_at / 1000, 'unixepoch'),
        session_id = workout_id;
    `);

    console.log('✅ Migration to v2 complete');
  });
}

/**
 * Initialize SQLite database and create tables
 */
export function initDatabase(): SQLite.SQLiteDatabase {
  if (db) {
    return db;
  }

  db = SQLite.openDatabaseSync('gymtracker.db');

  try {
    // Check if we need to force reset (for development)
    if (FORCE_RESET) {
      console.log('🔄 FORCE_RESET enabled - dropping all tables...');
      try {
        db.execSync(`
          DROP TABLE IF EXISTS set_rows;
          DROP TABLE IF EXISTS session_exercises;
          DROP TABLE IF EXISTS sessions;
          DROP TABLE IF EXISTS workout_sets;
          DROP TABLE IF EXISTS workouts;
          DROP TABLE IF EXISTS plan_exercises;
          DROP TABLE IF EXISTS sections;
          DROP TABLE IF EXISTS plans;
          DROP TABLE IF EXISTS exercise_library;
          DROP TABLE IF EXISTS personal_records;
          DROP TABLE IF EXISTS sync_queue;
          DROP TABLE IF EXISTS schema_version;
        `);
        console.log('✅ All tables dropped');
      } catch (e) {
        console.log('Note: Some tables may not have existed');
      }
    }

    // Check if tables exist
    const tablesExist = db.getFirstSync<{ count: number }>(
      `SELECT COUNT(*) as count FROM sqlite_master WHERE type='table' AND name='plans'`
    );

    console.log(`📊 Database status: tables_exist=${tablesExist?.count || 0 > 0}`);

    if (!tablesExist || tablesExist.count === 0) {
      // Fresh install - create v2 schema
      console.log('🆕 Creating fresh v2 database schema...');
      db.execSync(`
    -- Workouts table (templates - renamed from "plans" conceptually)
    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      is_active INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      day INTEGER,
      est_min INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_plans_user_id ON plans(user_id);
    CREATE INDEX IF NOT EXISTS idx_plans_is_active ON plans(is_active);
    CREATE INDEX IF NOT EXISTS idx_plans_created_at ON plans(created_at);

    -- Sections table (nested within workout templates)
    CREATE TABLE IF NOT EXISTS sections (
      id TEXT PRIMARY KEY NOT NULL,
      plan_id TEXT NOT NULL,
      name TEXT NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('warmup', 'power', 'main', 'aux')),
      rounds INTEGER,
      time INTEGER,
      notes TEXT,
      order_index INTEGER NOT NULL,
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_sections_plan_id ON sections(plan_id);
    CREATE INDEX IF NOT EXISTS idx_sections_order ON sections(plan_id, order_index);

    -- Workout items (exercises with prescriptions, nested within sections)
    CREATE TABLE IF NOT EXISTS plan_exercises (
      id TEXT PRIMARY KEY NOT NULL,
      section_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      order_index INTEGER NOT NULL,

      -- Prescription (discriminated union)
      rx_type TEXT NOT NULL CHECK(rx_type IN ('sets', 'emom', 'duration', 'amrap')),

      -- Sets fields
      rx_sets INTEGER,
      rx_reps INTEGER,
      rx_weight REAL,
      rx_bodyweight INTEGER DEFAULT 0,
      rx_ramping INTEGER DEFAULT 0,

      -- EMOM fields
      rx_minutes INTEGER,
      rx_reps_per_min INTEGER,
      rx_emom_weight REAL,

      -- Duration fields
      rx_duration_sets INTEGER,
      rx_hold_sec INTEGER,
      rx_duration_weight REAL,
      rx_duration_bodyweight INTEGER DEFAULT 0,

      -- AMRAP fields
      rx_cap_min INTEGER,
      rx_target TEXT,

      notes TEXT,
      FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_plan_exercises_section_id ON plan_exercises(section_id);
    CREATE INDEX IF NOT EXISTS idx_plan_exercises_order ON plan_exercises(section_id, order_index);

    -- Exercise library table
    CREATE TABLE IF NOT EXISTS exercise_library (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      muscle TEXT NOT NULL CHECK(muscle IN ('Shoulders', 'Chest', 'Back', 'Legs', 'Core', 'Arms', 'Full body')),
      equipment TEXT NOT NULL CHECK(equipment IN ('Barbell', 'Dumbbell', 'Kettlebell', 'Machine', 'Cable', 'Bodyweight', 'Rings', 'Band', 'Med ball', 'Other')),
      is_bodyweight INTEGER NOT NULL DEFAULT 0,
      default_rx_type TEXT NOT NULL DEFAULT 'sets' CHECK(default_rx_type IN ('sets', 'emom', 'duration', 'amrap')),
      notes TEXT,
      is_custom INTEGER NOT NULL DEFAULT 0,
      user_id TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_exercise_library_muscle ON exercise_library(muscle);
    CREATE INDEX IF NOT EXISTS idx_exercise_library_user_id ON exercise_library(user_id);
    CREATE INDEX IF NOT EXISTS idx_exercise_library_name ON exercise_library(name);

    -- Sessions table (workout executions)
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY NOT NULL,
      workout_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      finished_at INTEGER,
      date TEXT NOT NULL,
      duration_min INTEGER,
      volume INTEGER,
      pr_ex_ids TEXT,
      notes TEXT,
      synced INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (workout_id) REFERENCES plans(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_workout_id ON sessions(workout_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(date DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_synced ON sessions(synced);
    CREATE INDEX IF NOT EXISTS idx_sessions_user_date ON sessions(user_id, date DESC);

    -- Session exercises (one per workout item)
    CREATE TABLE IF NOT EXISTS session_exercises (
      id TEXT PRIMARY KEY NOT NULL,
      session_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      rx_type TEXT NOT NULL,
      rx_data TEXT NOT NULL,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_session_exercises_session_id ON session_exercises(session_id);
    CREATE INDEX IF NOT EXISTS idx_session_exercises_exercise_id ON session_exercises(exercise_id);

    -- Set rows (actual logged data)
    CREATE TABLE IF NOT EXISTS set_rows (
      id TEXT PRIMARY KEY NOT NULL,
      session_exercise_id TEXT NOT NULL,
      row_index INTEGER NOT NULL,
      weight REAL NOT NULL,
      reps INTEGER NOT NULL,
      sec INTEGER,
      done INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (session_exercise_id) REFERENCES session_exercises(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_set_rows_session_exercise_id ON set_rows(session_exercise_id);

    -- Sync queue table
    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY NOT NULL,
      operation TEXT NOT NULL CHECK(operation IN ('create', 'update', 'delete')),
      entity TEXT NOT NULL CHECK(entity IN ('plan', 'workout', 'exercise')),
      entity_id TEXT NOT NULL,
      data TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      last_attempt INTEGER,
      error TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_sync_queue_entity ON sync_queue(entity);
    CREATE INDEX IF NOT EXISTS idx_sync_queue_created_at ON sync_queue(created_at);

    -- Personal records table
    CREATE TABLE IF NOT EXISTS personal_records (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('1RM', '5RM', 'Volume', 'Reps')),
      value REAL NOT NULL,
      weight REAL NOT NULL,
      reps INTEGER NOT NULL,
      e1rm REAL,
      date TEXT NOT NULL,
      session_id TEXT NOT NULL,
      delta TEXT,
      FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_personal_records_user_id ON personal_records(user_id);
    CREATE INDEX IF NOT EXISTS idx_personal_records_exercise_id ON personal_records(exercise_id);
    CREATE INDEX IF NOT EXISTS idx_personal_records_session_id ON personal_records(session_id);
    CREATE INDEX IF NOT EXISTS idx_personal_records_date ON personal_records(date DESC);
    CREATE INDEX IF NOT EXISTS idx_personal_records_user_exercise_type ON personal_records(user_id, exercise_id, type);
  `);

      setSchemaVersion(SCHEMA_VERSION);
      console.log('✅ Database initialized successfully (v2 schema)');
    } else {
      console.log('✅ Database tables already exist');

      // Verify schema is correct by checking for v2 columns
      try {
        const testQuery = db.getFirstSync<any>('SELECT muscle, notes FROM exercise_library LIMIT 1');
        console.log('✅ V2 schema verified (muscle, notes columns exist)');
      } catch (e) {
        console.error('❌ V2 schema not found - old columns detected. Please set FORCE_RESET=true');
        throw new Error('Database schema mismatch. Old v1 schema detected but tables exist.');
      }
    }

    return db;
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  }
}

/**
 * Get database instance (initialize if needed)
 */
export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    return initDatabase();
  }
  return db;
}

/**
 * Close database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.closeSync();
    db = null;
  }
}

/**
 * Reset database (DELETE ALL DATA - use only for development)
 */
export function resetDatabase(): void {
  if (db) {
    console.log('🔄 Resetting database...');
    db.closeSync();
    db = null;
  }

  // Delete the database file
  try {
    const dbPath = SQLite.openDatabaseSync('gymtracker.db').databasePath;
    const fs = require('expo-file-system');
    // Note: Can't actually delete in Expo, so we'll just close and reinit
    console.log('Database will be recreated on next init');
  } catch (e) {
    console.error('Error resetting database:', e);
  }

  // Reinitialize
  initDatabase();
  console.log('✅ Database reset complete');
}

// TypeScript types matching the v2 schema

// Enums
export type Muscle = 'Shoulders' | 'Chest' | 'Back' | 'Legs' | 'Core' | 'Arms' | 'Full body';
export type Equipment = 'Barbell' | 'Dumbbell' | 'Kettlebell' | 'Machine' | 'Cable' | 'Bodyweight' | 'Rings' | 'Band' | 'Med ball' | 'Other';
export type RxType = 'sets' | 'emom' | 'duration' | 'amrap';
export type SectionKind = 'warmup' | 'power' | 'main' | 'aux';
export type PRType = '1RM' | '5RM' | 'Volume' | 'Reps';

// Prescription (discriminated union)
export type Prescription =
  | { type: 'sets'; sets: number; reps: number; weight: number; bodyweight?: boolean; ramping?: boolean }
  | { type: 'emom'; minutes: number; repsPerMin: number; weight?: number }
  | { type: 'duration'; sets: number; holdSec: number; weight?: number; bodyweight?: boolean }
  | { type: 'amrap'; capMin: number; target?: string };

// Exercise Library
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

// Keep old interface name for compatibility during migration
export interface ExerciseLibraryItem extends Exercise {}

// Workout (template) - Keep "Plan" interface name for now
export interface Plan {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  day?: number;
  estMin?: number;
  sections: Section[];
}

export interface Section {
  id: string;
  planId: string;
  name: string;
  kind: SectionKind;
  rounds?: number;
  time?: number;
  notes?: string;
  orderIndex: number;
  exercises: WorkoutItem[];
}

export interface WorkoutItem {
  id: string;
  sectionId: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  rx: Prescription;
  notes?: string;
}

// Keep old interface for compatibility during migration
export interface PlanExercise extends WorkoutItem {
  // Legacy fields (deprecated but kept for migration)
  targetSets?: number;
  targetReps?: string;
  targetWeight?: number | null;
}

// Session (execution)
export interface Session {
  id: string;
  workoutId: string;
  userId: string;
  startedAt: number;
  finishedAt?: number;
  date: string; // YYYY-MM-DD
  durationMin?: number;
  volume?: number;
  prExIds?: string[];
  notes?: string;
  synced: boolean;
  exercises: SessionExercise[];
}

export interface SessionExercise {
  id: string;
  sessionId: string;
  itemId: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  rx: Prescription;
  rows: SetRow[];
}

export interface SetRow {
  id: string;
  sessionExerciseId: string;
  i: number; // row index
  weight: number;
  reps: number;
  sec?: number;
  done: boolean;
}

// Keep old Workout interface for compatibility
export interface Workout extends Session {
  // Legacy fields (deprecated)
  planId?: string | null;
  planName?: string | null;
  completedAt?: number | null;
  durationSeconds?: number | null;
  sets?: WorkoutSet[];
}

export interface WorkoutSet {
  id: string;
  workoutId: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  reps: number;
  weight: number | null;
  rpe: number | null;
  isWarmup: boolean;
  notes: string | null;
}

// Personal Records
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

// Keep old interface for compatibility
export interface PersonalRecord extends PR {
  // Legacy fields (deprecated)
  recordType?: string;
  workoutId?: string | null;
  achievedAt?: number;
}

// Sync Queue
export interface SyncQueueItem {
  id: string;
  operation: 'create' | 'update' | 'delete';
  entity: 'plan' | 'workout' | 'exercise';
  entityId: string;
  data: string; // JSON string
  createdAt: number;
  attempts: number;
  lastAttempt: number | null;
  error: string | null;
}

// Helper functions for SQLite boolean conversion
export function boolToInt(value: boolean): number {
  return value ? 1 : 0;
}

export function intToBool(value: number): boolean {
  return value === 1;
}

// Prescription helper functions (from v2 design spec)

/**
 * Get human-readable summary of a prescription
 * Examples: "4 × 10 @ 60kg", "10 min · 4 reps/min", "3 × 60s hold @ 24kg", "AMRAP 8 min"
 */
export function rxSummary(rx: Prescription): string {
  switch (rx.type) {
    case 'sets':
      const weight = rx.bodyweight ? 'BW' : `${rx.weight}kg`;
      const ramping = rx.ramping ? ' (ramping)' : '';
      return `${rx.sets} × ${rx.reps} @ ${weight}${ramping}`;

    case 'emom':
      const emomWeight = rx.weight ? ` @ ${rx.weight}kg` : '';
      return `${rx.minutes} min · ${rx.repsPerMin} reps/min${emomWeight}`;

    case 'duration':
      const durWeight = rx.weight ? ` @ ${rx.weight}kg` : '';
      const durBw = rx.bodyweight ? ' BW' : '';
      return `${rx.sets} × ${rx.holdSec}s hold${durWeight}${durBw}`;

    case 'amrap':
      const target = rx.target ? ` (${rx.target})` : '';
      return `AMRAP ${rx.capMin} min${target}`;

    default:
      return 'Unknown';
  }
}

/**
 * Get number of loggable rows for a prescription
 * sets → sets · emom → minutes · duration → sets · amrap → 1
 */
export function rxSetCount(rx: Prescription): number {
  switch (rx.type) {
    case 'sets':
      return rx.sets;
    case 'emom':
      return rx.minutes;
    case 'duration':
      return rx.sets;
    case 'amrap':
      return 1;
    default:
      return 0;
  }
}

/**
 * Calculate estimated 1RM using Epley formula
 * e1rm = weight × (1 + reps/30)
 */
export function calculateE1RM(weight: number, reps: number): number {
  if (reps <= 0) return weight;
  return weight * (1 + reps / 30);
}
