"use client";

import { useState } from "react";
import ExerciseCard from "@/components/ExerciseCard";
import RestTimer from "@/components/RestTimer";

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
  const [completedExercises, setCompletedExercises] = useState<string[]>([]);
  const [showRestTimer, setShowRestTimer] = useState(false);

  const handleExerciseComplete = (exerciseId: string, sets: any[]) => {
    console.log(`Exercise ${exerciseId} completed:`, sets);
    setCompletedExercises([...completedExercises, exerciseId]);
    setShowRestTimer(true);
  };

  const allExercisesComplete =
    completedExercises.length === sampleWorkout.exercises.length;

  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4 py-8 md:px-6 md:py-12">
        {/* Workout Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1>{sampleWorkout.name}</h1>
            <button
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
              <span>32 min</span>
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
            <p style={{ color: "var(--text-secondary)" }}>
              Great job! You completed all exercises.
            </p>
            <button
              className="mt-4 px-6 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: "var(--success)",
                color: "var(--text-primary)",
              }}
            >
              Finish & Save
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
    </main>
  );
}
