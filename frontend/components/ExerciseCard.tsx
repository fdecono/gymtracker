"use client";

import { useState } from "react";
import SetRow from "./SetRow";

interface Set {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

interface ExerciseCardProps {
  exerciseName: string;
  targetSets: number;
  targetReps: string;
  targetWeight?: number;
  onComplete: (sets: Omit<Set, "id">[]) => void;
}

export default function ExerciseCard({
  exerciseName,
  targetSets,
  targetReps,
  targetWeight = 0,
  onComplete,
}: ExerciseCardProps) {
  const [sets, setSets] = useState<Set[]>(
    Array.from({ length: targetSets }, (_, i) => ({
      id: `set-${i + 1}`,
      weight: i === 0 ? targetWeight : 0,
      reps: Number(targetReps.split("-")[0]) || 10,
      completed: false,
    }))
  );

  const [isActive, setIsActive] = useState(false);

  const handleSetComplete = (index: number, data: { weight: number; reps: number }) => {
    const updatedSets = [...sets];
    updatedSets[index] = {
      ...updatedSets[index],
      weight: data.weight,
      reps: data.reps,
      completed: true,
    };

    // Auto-populate next set with same weight/reps (Strong pattern)
    if (index < sets.length - 1 && !updatedSets[index + 1].completed) {
      updatedSets[index + 1] = {
        ...updatedSets[index + 1],
        weight: data.weight,
        reps: data.reps,
      };
    }

    setSets(updatedSets);

    // Check if all sets completed
    const allCompleted = updatedSets.every((set) => set.completed);
    if (allCompleted) {
      onComplete(
        updatedSets.map(({ id, ...rest }) => rest)
      );
    }
  };

  const completedCount = sets.filter((set) => set.completed).length;
  const progressPercent = (completedCount / targetSets) * 100;

  return (
    <div
      className="rounded-lg overflow-hidden mb-6"
      style={{
        backgroundColor: "var(--bg-elevated-1)",
        border: isActive
          ? "2px solid var(--purple-primary)"
          : "1px solid var(--border)",
      }}
    >
      {/* Exercise Header */}
      <div
        className="p-4 flex items-center justify-between cursor-pointer"
        onClick={() => setIsActive(!isActive)}
      >
        <div className="flex-1">
          <h3 className="font-semibold mb-1">{exerciseName}</h3>
          <div
            className="text-sm"
            style={{ color: "var(--text-tertiary)" }}
          >
            {targetSets} sets × {targetReps} reps
            {targetWeight > 0 && ` @ ${targetWeight} lbs`}
          </div>
        </div>

        {/* Progress Badge */}
        <div
          className="px-3 py-1 rounded-full text-sm font-medium mr-3"
          style={{
            backgroundColor:
              completedCount === targetSets
                ? "rgba(48, 209, 88, 0.2)"
                : "rgba(167, 139, 250, 0.2)",
            color:
              completedCount === targetSets
                ? "var(--success)"
                : "var(--purple-primary)",
          }}
        >
          {completedCount}/{targetSets}
        </div>

        {/* Expand Icon */}
        <svg
          className="w-5 h-5 transition-transform"
          style={{
            color: "var(--text-tertiary)",
            transform: isActive ? "rotate(180deg)" : "rotate(0deg)",
          }}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19.5 8.25l-7.5 7.5-7.5-7.5"
          />
        </svg>
      </div>

      {/* Progress Bar */}
      <div
        className="h-1"
        style={{ backgroundColor: "var(--bg-elevated-2)" }}
      >
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${progressPercent}%`,
            backgroundColor:
              completedCount === targetSets
                ? "var(--success)"
                : "var(--purple-primary)",
          }}
        />
      </div>

      {/* Sets List (Expanded) */}
      {isActive && (
        <div className="p-4 space-y-3">
          {sets.map((set, index) => (
            <SetRow
              key={set.id}
              setNumber={index + 1}
              previousWeight={set.weight}
              previousReps={set.reps}
              isCompleted={set.completed}
              onComplete={(data) => handleSetComplete(index, data)}
            />
          ))}

          {/* Quick Actions */}
          <div className="flex gap-2 mt-4">
            <button
              className="flex-1 py-3 rounded-lg font-medium text-sm transition-colors"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              Add Note
            </button>
            <button
              className="flex-1 py-3 rounded-lg font-medium text-sm transition-colors"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              Add Set
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
