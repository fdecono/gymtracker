"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ExerciseCard from "@/components/ExerciseCard";
import RestTimer from "@/components/RestTimer";
import PRCelebration from "@/components/PRCelebration";
import { useWorkouts } from "@/hooks/useWorkouts";
import { usePersonalRecords } from "@/hooks/usePersonalRecords";

// Sample workout data
const sampleWorkout = {
  name: "Push Day A",
  exercises: [
    {
      id: "1",
      name: "Bench Press",
      targetSets: 4,
      targetReps: "8-10",
      targetWeight: 185,
    },
    {
      id: "2",
      name: "Overhead Press",
      targetSets: 3,
      targetReps: "10-12",
      targetWeight: 95,
    },
    {
      id: "3",
      name: "Incline Dumbbell Press",
      targetSets: 3,
      targetReps: "10-12",
      targetWeight: 60,
    },
    {
      id: "4",
      name: "Tricep Pushdowns",
      targetSets: 3,
      targetReps: "12-15",
      targetWeight: 40,
    },
  ],
};

export default function WorkoutPage() {
  const router = useRouter();
  const { saveWorkout } = useWorkouts();
  const { checkAndUpdateRecord } = usePersonalRecords();

  const [workoutStartTime] = useState(Date.now());
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [workoutSets, setWorkoutSets] = useState<any[]>([]);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [currentPR, setCurrentPR] = useState<{
    exerciseName: string;
    recordType: "max-weight" | "max-reps" | "max-volume";
    newValue: number;
    previousValue: number | null;
  } | null>(null);

  // Update duration every second
  useEffect(() => {
    const interval = setInterval(() => {
      setDuration(Math.floor((Date.now() - workoutStartTime) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [workoutStartTime]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  const handleExerciseComplete = async (exerciseId: string, sets: any[]) => {
    const exercise = sampleWorkout.exercises.find((e) => e.id === exerciseId);

    if (exercise) {
      // Transform sets to match IndexedDB schema
      const transformedSets = sets.map((set, index) => ({
        id: `set-${Date.now()}-${index}`,
        workout_id: "", // Will be set when workout is saved
        exercise_id: exerciseId,
        exerciseName: exercise.name,
        order_index: index + 1,
        reps: set.reps,
        weight: set.weight,
        rpe: null,
        is_warmup: false,
        notes: null,
      }));

      setWorkoutSets((prev) => [...prev, ...transformedSets]);

      // Check for PRs
      await checkForPRs(exerciseId, exercise.name, sets);
    }

    setCompletedExercises([...completedExercises, exerciseId]);
    setShowRestTimer(true);
  };

  const checkForPRs = async (
    exerciseId: string,
    exerciseName: string,
    sets: any[]
  ) => {
    try {
      // Calculate max weight
      const maxWeight = Math.max(...sets.map((s) => s.weight || 0));

      // Calculate max reps (at any weight)
      const maxReps = Math.max(...sets.map((s) => s.reps || 0));

      // Calculate max volume (weight × reps for single set)
      const maxVolume = Math.max(
        ...sets.map((s) => (s.weight || 0) * (s.reps || 0))
      );

      // Temporary workout ID for PR tracking
      const tempWorkoutId = `workout-${workoutStartTime}`;

      // Check max weight PR
      if (maxWeight > 0) {
        const weightResult = await checkAndUpdateRecord(
          exerciseId,
          exerciseName,
          tempWorkoutId,
          "max-weight",
          maxWeight
        );

        if (weightResult.isNewRecord) {
          setCurrentPR({
            exerciseName,
            recordType: "max-weight",
            newValue: maxWeight,
            previousValue: weightResult.previousValue,
          });
          return; // Show one PR at a time
        }
      }

      // Check max reps PR
      if (maxReps > 0) {
        const repsResult = await checkAndUpdateRecord(
          exerciseId,
          exerciseName,
          tempWorkoutId,
          "max-reps",
          maxReps
        );

        if (repsResult.isNewRecord) {
          setCurrentPR({
            exerciseName,
            recordType: "max-reps",
            newValue: maxReps,
            previousValue: repsResult.previousValue,
          });
          return;
        }
      }

      // Check max volume PR
      if (maxVolume > 0) {
        const volumeResult = await checkAndUpdateRecord(
          exerciseId,
          exerciseName,
          tempWorkoutId,
          "max-volume",
          maxVolume
        );

        if (volumeResult.isNewRecord) {
          setCurrentPR({
            exerciseName,
            recordType: "max-volume",
            newValue: maxVolume,
            previousValue: volumeResult.previousValue,
          });
        }
      }
    } catch (error) {
      console.error("Failed to check PRs:", error);
    }
  };

  const handleFinishWorkout = async () => {
    try {
      setIsSaving(true);

      const workout = {
        userId: "demo-user",
        planId: null,
        planName: sampleWorkout.name,
        startedAt: workoutStartTime,
        completedAt: Date.now(),
        durationSeconds: Math.floor((Date.now() - workoutStartTime) / 1000),
        notes: null,
        sets: workoutSets,
        synced: false,
      };

      await saveWorkout(workout);

      // Navigate to history
      router.push("/history");
    } catch (error) {
      console.error("Failed to save workout:", error);
      alert("Failed to save workout. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEndWorkout = () => {
    if (
      confirm(
        "Are you sure you want to end this workout? Your progress will be lost if not saved."
      )
    ) {
      router.push("/");
    }
  };

  const allExercisesComplete =
    completedExercises.length === sampleWorkout.exercises.length;

  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
        {/* Workout Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1>{sampleWorkout.name}</h1>
            <button
              onClick={handleEndWorkout}
              className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--error)",
                color: "var(--error)",
              }}
            >
              End Workout
            </button>
          </div>
          <div
            className="flex items-center gap-4 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>{formatDuration(duration)}</span>
            </div>
            <div className="flex items-center gap-2">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span>
                {completedExercises.length}/{sampleWorkout.exercises.length}{" "}
                exercises
              </span>
            </div>
          </div>
        </div>

        {/* Rest Timer (Conditional) */}
        {showRestTimer && !allExercisesComplete && (
          <div className="mb-6">
            <RestTimer
              duration={90}
              onComplete={() => setShowRestTimer(false)}
            />
          </div>
        )}

        {/* Completion Message */}
        {allExercisesComplete && (
          <div
            className="rounded-lg p-6 text-center mb-6"
            style={{
              backgroundColor: "rgba(48, 209, 88, 0.1)",
              border: "2px solid var(--success)",
            }}
          >
            <div className="mb-3 flex justify-center">
              <svg
                className="w-16 h-16"
                style={{ color: "var(--success)" }}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="mb-2" style={{ color: "var(--success)" }}>
              Workout Complete!
            </h2>
            <p style={{ color: "var(--text-secondary)" }} className="mb-1">
              Great job! You completed all exercises.
            </p>
            <p
              style={{ color: "var(--text-tertiary)" }}
              className="text-sm mb-4"
            >
              Duration: {formatDuration(duration)} • {workoutSets.length} total
              sets
            </p>
            <button
              onClick={handleFinishWorkout}
              disabled={isSaving}
              className="px-6 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
              style={{
                backgroundColor: "var(--success)",
                color: "var(--text-primary)",
              }}
            >
              {isSaving ? "Saving..." : "Finish & Save"}
            </button>
          </div>
        )}

        {/* Exercise List */}
        <div>
          {sampleWorkout.exercises.map((exercise) => (
            <ExerciseCard
              key={exercise.id}
              exerciseName={exercise.name}
              targetSets={exercise.targetSets}
              targetReps={exercise.targetReps}
              targetWeight={exercise.targetWeight}
              onComplete={(sets) => handleExerciseComplete(exercise.id, sets)}
            />
          ))}
        </div>
      </div>

      {/* PR Celebration Modal */}
      {currentPR && (
        <PRCelebration
          exerciseName={currentPR.exerciseName}
          recordType={currentPR.recordType}
          newValue={currentPR.newValue}
          previousValue={currentPR.previousValue}
          onDismiss={() => setCurrentPR(null)}
        />
      )}
    </main>
  );
}
