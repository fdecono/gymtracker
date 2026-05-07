import { useState, useEffect } from "react";
import { getDB, PersonalRecord } from "@/lib/db";

export function usePersonalRecords(userId: string = "demo-user") {
  const [records, setRecords] = useState<PersonalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadRecords();
  }, [userId]);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const db = await getDB();
      const allRecords = await db.getAll("personal-records");

      // Filter by userId and sort by date descending
      const userRecords = allRecords.filter((r) => r.userId === userId);
      userRecords.sort((a, b) => b.achievedAt - a.achievedAt);

      setRecords(userRecords);
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error("Failed to load personal records:", err);
    } finally {
      setLoading(false);
    }
  };

  const getRecordForExercise = async (
    exerciseId: string,
    recordType: "max-weight" | "max-reps" | "max-volume"
  ): Promise<PersonalRecord | null> => {
    try {
      const db = await getDB();
      const allRecords = await db.getAllFromIndex(
        "personal-records",
        "by-exercise",
        exerciseId
      );

      const matching = allRecords.filter(
        (r) => r.recordType === recordType && r.userId === userId
      );

      if (matching.length === 0) return null;

      // Return the record with the highest value
      return matching.reduce((max, current) =>
        current.value > max.value ? current : max
      );
    } catch (err) {
      console.error("Failed to get record for exercise:", err);
      return null;
    }
  };

  const checkAndUpdateRecord = async (
    exerciseId: string,
    exerciseName: string,
    workoutId: string,
    recordType: "max-weight" | "max-reps" | "max-volume",
    value: number
  ): Promise<{ isNewRecord: boolean; previousValue: number | null }> => {
    try {
      const currentRecord = await getRecordForExercise(exerciseId, recordType);

      if (!currentRecord || value > currentRecord.value) {
        // New PR!
        const db = await getDB();
        const id = `pr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const newRecord: PersonalRecord = {
          id,
          userId,
          exerciseId,
          exerciseName,
          recordType,
          value,
          workoutId,
          achievedAt: Date.now(),
        };

        await db.add("personal-records", newRecord);
        await loadRecords();

        return {
          isNewRecord: true,
          previousValue: currentRecord?.value || null,
        };
      }

      return {
        isNewRecord: false,
        previousValue: currentRecord?.value || null,
      };
    } catch (err) {
      console.error("Failed to check/update record:", err);
      return { isNewRecord: false, previousValue: null };
    }
  };

  const deleteRecord = async (id: string) => {
    try {
      const db = await getDB();
      await db.delete("personal-records", id);
      await loadRecords();
    } catch (err) {
      setError(err as Error);
      console.error("Failed to delete record:", err);
      throw err;
    }
  };

  const getRecordsByExercise = (exerciseId: string) => {
    return records.filter((r) => r.exerciseId === exerciseId);
  };

  return {
    records,
    loading,
    error,
    getRecordForExercise,
    checkAndUpdateRecord,
    deleteRecord,
    getRecordsByExercise,
    refresh: loadRecords,
  };
}
