import { openDB, DBSchema, IDBPDatabase } from "idb";

/**
 * GymTracker IndexedDB Schema
 * Offline-first data storage for workout plans, history, and pending sync
 */

interface GymTrackerDB extends DBSchema {
  plans: {
    key: string;
    value: {
      id: string;
      userId: string;
      name: string;
      description: string;
      isActive: boolean;
      createdAt: number;
      updatedAt: number;
      exercises: {
        id: string;
        exerciseId: string;
        exerciseName: string;
        orderIndex: number;
        targetSets: number;
        targetReps: string; // e.g., "8-12" or "10"
        targetWeight: number | null;
        notes: string | null;
      }[];
    };
    indexes: { "by-user": string; "by-active": number };
  };
  exercises: {
    key: string;
    value: {
      id: string;
      name: string;
      description: string | null;
      muscleGroup: string;
      equipment: string | null;
      isCustom: boolean;
      userId: string | null;
      createdAt: number;
    };
    indexes: { "by-muscle-group": string; "by-user": string };
  };
  workouts: {
    key: string;
    value: {
      id: string;
      userId: string;
      planId: string | null;
      planName: string | null;
      startedAt: number;
      completedAt: number | null;
      durationSeconds: number | null;
      notes: string | null;
      sets: {
        id: string;
        exerciseId: string;
        exerciseName: string;
        orderIndex: number;
        reps: number;
        weight: number | null;
        rpe: number | null; // Rate of Perceived Exertion (1-10)
        isWarmup: boolean;
        notes: string | null;
      }[];
      synced: boolean;
    };
    indexes: { "by-user": string; "by-date": number; "by-sync": number };
  };
  "sync-queue": {
    key: string;
    value: {
      id: string;
      operation: "create" | "update" | "delete";
      entity: "plan" | "workout" | "exercise";
      entityId: string;
      data: unknown;
      createdAt: number;
      attempts: number;
      lastAttempt: number | null;
      error: string | null;
    };
    indexes: { "by-entity": string; "by-created": number };
  };
  "personal-records": {
    key: string;
    value: {
      id: string;
      userId: string;
      exerciseId: string;
      exerciseName: string;
      recordType: "max-weight" | "max-reps" | "max-volume";
      value: number;
      workoutId: string;
      achievedAt: number;
    };
    indexes: { "by-exercise": string; "by-date": number };
  };
}

let dbInstance: IDBPDatabase<GymTrackerDB> | null = null;

/**
 * Initialize IndexedDB database
 */
export async function initDB(): Promise<IDBPDatabase<GymTrackerDB>> {
  if (dbInstance) {
    return dbInstance;
  }

  dbInstance = await openDB<GymTrackerDB>("gymtracker", 1, {
    upgrade(db) {
      // Plans store
      if (!db.objectStoreNames.contains("plans")) {
        const plansStore = db.createObjectStore("plans", { keyPath: "id" });
        plansStore.createIndex("by-user", "userId");
        plansStore.createIndex("by-active", "isActive");
      }

      // Exercises store
      if (!db.objectStoreNames.contains("exercises")) {
        const exercisesStore = db.createObjectStore("exercises", {
          keyPath: "id",
        });
        exercisesStore.createIndex("by-muscle-group", "muscleGroup");
        exercisesStore.createIndex("by-user", "userId");
      }

      // Workouts store
      if (!db.objectStoreNames.contains("workouts")) {
        const workoutsStore = db.createObjectStore("workouts", {
          keyPath: "id",
        });
        workoutsStore.createIndex("by-user", "userId");
        workoutsStore.createIndex("by-date", "startedAt");
        workoutsStore.createIndex("by-sync", "synced");
      }

      // Sync queue store
      if (!db.objectStoreNames.contains("sync-queue")) {
        const syncQueueStore = db.createObjectStore("sync-queue", {
          keyPath: "id",
        });
        syncQueueStore.createIndex("by-entity", "entity");
        syncQueueStore.createIndex("by-created", "createdAt");
      }

      // Personal records store
      if (!db.objectStoreNames.contains("personal-records")) {
        const prStore = db.createObjectStore("personal-records", {
          keyPath: "id",
        });
        prStore.createIndex("by-exercise", "exerciseId");
        prStore.createIndex("by-date", "achievedAt");
      }
    },
  });

  return dbInstance;
}

/**
 * Get database instance (initialize if needed)
 */
export async function getDB(): Promise<IDBPDatabase<GymTrackerDB>> {
  if (!dbInstance) {
    return initDB();
  }
  return dbInstance;
}

/**
 * Close database connection
 */
export function closeDB(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

// Export types for use in components
export type { GymTrackerDB };
export type Plan = GymTrackerDB["plans"]["value"];
export type Exercise = GymTrackerDB["exercises"]["value"];
export type Workout = GymTrackerDB["workouts"]["value"];
export type SyncQueueItem = GymTrackerDB["sync-queue"]["value"];
export type PersonalRecord = GymTrackerDB["personal-records"]["value"];
