import * as SQLite from 'expo-sqlite';

/**
 * GymTracker SQLite Database
 * Offline-first data storage for workout plans, history, and pending sync
 *
 * Ported from IndexedDB schema (v2) with section-based plan structure
 */

// Database instance
let db: SQLite.SQLiteDatabase | null = null;

/**
 * Initialize SQLite database and create tables
 */
export function initDatabase(): SQLite.SQLiteDatabase {
  if (db) {
    return db;
  }

  db = SQLite.openDatabaseSync('gymtracker.db');

  // Create tables
  db.execSync(`
    -- Plans table
    CREATE TABLE IF NOT EXISTS plans (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      is_active INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      day INTEGER
    );

    CREATE INDEX IF NOT EXISTS idx_plans_user_id ON plans(user_id);
    CREATE INDEX IF NOT EXISTS idx_plans_is_active ON plans(is_active);
    CREATE INDEX IF NOT EXISTS idx_plans_created_at ON plans(created_at);

    -- Sections table (nested within plans)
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

    -- Plan exercises (nested within sections)
    CREATE TABLE IF NOT EXISTS plan_exercises (
      id TEXT PRIMARY KEY NOT NULL,
      section_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      target_sets INTEGER NOT NULL,
      target_reps TEXT NOT NULL,
      target_weight REAL,
      notes TEXT,
      FOREIGN KEY (section_id) REFERENCES sections(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_plan_exercises_section_id ON plan_exercises(section_id);
    CREATE INDEX IF NOT EXISTS idx_plan_exercises_order ON plan_exercises(section_id, order_index);

    -- Exercise library table
    CREATE TABLE IF NOT EXISTS exercise_library (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      muscle_group TEXT NOT NULL,
      equipment TEXT,
      is_custom INTEGER NOT NULL DEFAULT 0,
      user_id TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_exercise_library_muscle_group ON exercise_library(muscle_group);
    CREATE INDEX IF NOT EXISTS idx_exercise_library_user_id ON exercise_library(user_id);
    CREATE INDEX IF NOT EXISTS idx_exercise_library_name ON exercise_library(name);

    -- Workouts table
    CREATE TABLE IF NOT EXISTS workouts (
      id TEXT PRIMARY KEY NOT NULL,
      user_id TEXT NOT NULL,
      plan_id TEXT,
      plan_name TEXT,
      started_at INTEGER NOT NULL,
      completed_at INTEGER,
      duration_seconds INTEGER,
      notes TEXT,
      synced INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (plan_id) REFERENCES plans(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_workouts_user_id ON workouts(user_id);
    CREATE INDEX IF NOT EXISTS idx_workouts_started_at ON workouts(started_at DESC);
    CREATE INDEX IF NOT EXISTS idx_workouts_plan_id ON workouts(plan_id);
    CREATE INDEX IF NOT EXISTS idx_workouts_synced ON workouts(synced);
    CREATE INDEX IF NOT EXISTS idx_workouts_user_date ON workouts(user_id, started_at DESC);

    -- Workout sets table
    CREATE TABLE IF NOT EXISTS workout_sets (
      id TEXT PRIMARY KEY NOT NULL,
      workout_id TEXT NOT NULL,
      exercise_id TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      order_index INTEGER NOT NULL,
      reps INTEGER NOT NULL,
      weight REAL,
      rpe INTEGER CHECK (rpe >= 1 AND rpe <= 10),
      is_warmup INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_workout_sets_workout_id ON workout_sets(workout_id);
    CREATE INDEX IF NOT EXISTS idx_workout_sets_exercise_id ON workout_sets(exercise_id);
    CREATE INDEX IF NOT EXISTS idx_workout_sets_order ON workout_sets(workout_id, order_index);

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
      record_type TEXT NOT NULL CHECK(record_type IN ('max-weight', 'max-reps', 'max-volume')),
      value REAL NOT NULL,
      workout_id TEXT,
      achieved_at INTEGER NOT NULL,
      FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_personal_records_user_id ON personal_records(user_id);
    CREATE INDEX IF NOT EXISTS idx_personal_records_exercise_id ON personal_records(exercise_id);
    CREATE INDEX IF NOT EXISTS idx_personal_records_achieved_at ON personal_records(achieved_at DESC);
    CREATE INDEX IF NOT EXISTS idx_personal_records_user_exercise ON personal_records(user_id, exercise_id, record_type);
  `);

  console.log('✅ Database initialized successfully');
  return db;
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

// TypeScript types matching the schema

export interface Plan {
  id: string;
  userId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
  day?: number;
  sections: Section[];
}

export interface Section {
  id: string;
  planId: string;
  name: string;
  kind: 'warmup' | 'power' | 'main' | 'aux';
  rounds?: number;
  time?: number;
  notes?: string;
  orderIndex: number;
  exercises: PlanExercise[];
}

export interface PlanExercise {
  id: string;
  sectionId: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  targetSets: number;
  targetReps: string;
  targetWeight: number | null;
  notes: string | null;
}

export interface ExerciseLibraryItem {
  id: string;
  name: string;
  description: string | null;
  muscleGroup: string;
  equipment: string | null;
  isCustom: boolean;
  userId: string | null;
  createdAt: number;
}

export interface Workout {
  id: string;
  userId: string;
  planId: string | null;
  planName: string | null;
  startedAt: number;
  completedAt: number | null;
  durationSeconds: number | null;
  notes: string | null;
  synced: boolean;
  sets: WorkoutSet[];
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

export interface PersonalRecord {
  id: string;
  userId: string;
  exerciseId: string;
  exerciseName: string;
  recordType: 'max-weight' | 'max-reps' | 'max-volume';
  value: number;
  workoutId: string | null;
  achievedAt: number;
}

// Helper functions for SQLite boolean conversion
export function boolToInt(value: boolean): number {
  return value ? 1 : 0;
}

export function intToBool(value: number): boolean {
  return value === 1;
}
