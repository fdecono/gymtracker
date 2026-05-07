import { useState, useEffect } from "react";
import { getDB, Workout } from "@/lib/db";
import { useSyncQueue } from "./useSyncQueue";

export function useWorkouts(userId: string = "demo-user") {
  const { addToQueue } = useSyncQueue();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadWorkouts();
  }, [userId]);

  const loadWorkouts = async () => {
    try {
      setLoading(true);
      const db = await getDB();
      const allWorkouts = await db
        .getAllFromIndex("workouts", "by-user", userId);

      // Sort by date descending (most recent first)
      allWorkouts.sort((a, b) => b.startedAt - a.startedAt);

      setWorkouts(allWorkouts);
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error("Failed to load workouts:", err);
    } finally {
      setLoading(false);
    }
  };

  const saveWorkout = async (workout: Omit<Workout, "id">) => {
    try {
      const db = await getDB();
      const id = `workout-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const fullWorkout: Workout = {
        ...workout,
        id,
      };

      await db.add("workouts", fullWorkout);

      // Add to sync queue
      await addToQueue("create", "workout", id, fullWorkout);

      await loadWorkouts();

      return fullWorkout;
    } catch (err) {
      setError(err as Error);
      console.error("Failed to save workout:", err);
      throw err;
    }
  };

  const updateWorkout = async (id: string, updates: Partial<Workout>) => {
    try {
      const db = await getDB();
      const workout = await db.get("workouts", id);

      if (!workout) {
        throw new Error(`Workout ${id} not found`);
      }

      const updated = { ...workout, ...updates };
      await db.put("workouts", updated);

      // Add to sync queue
      await addToQueue("update", "workout", id, updated);

      await loadWorkouts();

      return updated;
    } catch (err) {
      setError(err as Error);
      console.error("Failed to update workout:", err);
      throw err;
    }
  };

  const deleteWorkout = async (id: string) => {
    try {
      const db = await getDB();
      const workout = await db.get("workouts", id);

      await db.delete("workouts", id);

      // Add to sync queue
      if (workout) {
        await addToQueue("delete", "workout", id, { id });
      }

      await loadWorkouts();
    } catch (err) {
      setError(err as Error);
      console.error("Failed to delete workout:", err);
      throw err;
    }
  };

  const getWorkoutsByDateRange = async (startDate: number, endDate: number) => {
    try {
      const db = await getDB();
      const allWorkouts = await db.getAllFromIndex("workouts", "by-date");

      return allWorkouts.filter(
        (w) => w.startedAt >= startDate && w.startedAt <= endDate
      );
    } catch (err) {
      console.error("Failed to get workouts by date range:", err);
      return [];
    }
  };

  return {
    workouts,
    loading,
    error,
    saveWorkout,
    updateWorkout,
    deleteWorkout,
    getWorkoutsByDateRange,
    refresh: loadWorkouts,
  };
}
