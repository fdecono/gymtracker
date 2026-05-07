"use client";

import { useState } from "react";

interface SetRowProps {
  setNumber: number;
  previousWeight?: number;
  previousReps?: number;
  onComplete: (data: { weight: number; reps: number }) => void;
  isCompleted?: boolean;
}

export default function SetRow({
  setNumber,
  previousWeight = 0,
  previousReps = 10,
  onComplete,
  isCompleted = false,
}: SetRowProps) {
  const [weight, setWeight] = useState(previousWeight);
  const [reps, setReps] = useState(previousReps);
  const [completed, setCompleted] = useState(isCompleted);

  const handleComplete = () => {
    if (!completed) {
      onComplete({ weight, reps });
      setCompleted(true);
    }
  };

  const incrementWeight = () => setWeight((w) => w + 5);
  const decrementWeight = () => setWeight((w) => Math.max(0, w - 5));
  const incrementReps = () => setReps((r) => r + 1);
  const decrementReps = () => setReps((r) => Math.max(1, r - 1));

  return (
    <div
      className="flex items-center gap-3 p-3 rounded-lg"
      style={{
        backgroundColor: completed
          ? "rgba(167, 139, 250, 0.1)"
          : "var(--bg-elevated-2)",
        border: completed
          ? "1px solid var(--purple-primary)"
          : "1px solid var(--border)",
      }}
    >
      {/* Set Number */}
      <div
        className="w-8 text-center font-semibold"
        style={{
          color: completed ? "var(--purple-primary)" : "var(--text-secondary)",
        }}
      >
        {setNumber}
      </div>

      {/* Weight Input with Steppers */}
      <div className="flex-1 flex items-center gap-2">
        <button
          onClick={decrementWeight}
          disabled={completed}
          className="rounded-lg transition-colors"
          style={{
            width: "48px",
            height: "48px",
            backgroundColor: "var(--bg-elevated-3)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            opacity: completed ? 0.5 : 1,
          }}
          aria-label="Decrease weight"
        >
          <span className="text-2xl font-light">−</span>
        </button>

        <div className="flex-1 text-center">
          <input
            type="number"
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            disabled={completed}
            className="w-full text-center rounded-lg font-semibold"
            style={{
              height: "64px",
              fontSize: "24px",
              backgroundColor: "var(--bg-elevated-3)",
              border: "2px solid var(--border)",
              color: "var(--text-primary)",
              opacity: completed ? 0.7 : 1,
            }}
            aria-label={`Set ${setNumber} weight`}
          />
          <div
            className="text-xs mt-1"
            style={{ color: "var(--text-tertiary)" }}
          >
            lbs
          </div>
        </div>

        <button
          onClick={incrementWeight}
          disabled={completed}
          className="rounded-lg transition-colors"
          style={{
            width: "48px",
            height: "48px",
            backgroundColor: "var(--bg-elevated-3)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            opacity: completed ? 0.5 : 1,
          }}
          aria-label="Increase weight"
        >
          <span className="text-2xl font-light">+</span>
        </button>
      </div>

      {/* Reps Input with Steppers */}
      <div className="flex-1 flex items-center gap-2">
        <button
          onClick={decrementReps}
          disabled={completed}
          className="rounded-lg transition-colors"
          style={{
            width: "48px",
            height: "48px",
            backgroundColor: "var(--bg-elevated-3)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            opacity: completed ? 0.5 : 1,
          }}
          aria-label="Decrease reps"
        >
          <span className="text-2xl font-light">−</span>
        </button>

        <div className="flex-1 text-center">
          <input
            type="number"
            value={reps}
            onChange={(e) => setReps(Number(e.target.value))}
            disabled={completed}
            className="w-full text-center rounded-lg font-semibold"
            style={{
              height: "64px",
              fontSize: "24px",
              backgroundColor: "var(--bg-elevated-3)",
              border: "2px solid var(--border)",
              color: "var(--text-primary)",
              opacity: completed ? 0.7 : 1,
            }}
            aria-label={`Set ${setNumber} reps`}
          />
          <div
            className="text-xs mt-1"
            style={{ color: "var(--text-tertiary)" }}
          >
            reps
          </div>
        </div>

        <button
          onClick={incrementReps}
          disabled={completed}
          className="rounded-lg transition-colors"
          style={{
            width: "48px",
            height: "48px",
            backgroundColor: "var(--bg-elevated-3)",
            border: "1px solid var(--border)",
            color: "var(--text-primary)",
            opacity: completed ? 0.5 : 1,
          }}
          aria-label="Increase reps"
        >
          <span className="text-2xl font-light">+</span>
        </button>
      </div>

      {/* Complete Checkbox */}
      <button
        onClick={handleComplete}
        disabled={completed}
        className="rounded-lg transition-all"
        style={{
          width: "48px",
          height: "48px",
          minWidth: "48px",
          backgroundColor: completed
            ? "var(--purple-primary)"
            : "transparent",
          border: completed
            ? "2px solid var(--purple-primary)"
            : "2px solid var(--border)",
          color: "var(--text-primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        aria-label={
          completed ? `Set ${setNumber} completed` : `Complete set ${setNumber}`
        }
        aria-pressed={completed}
      >
        {completed && (
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.5 12.75l6 6 9-13.5"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
