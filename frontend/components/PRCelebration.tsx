"use client";

import { useEffect, useState } from "react";

interface PRCelebrationProps {
  exerciseName: string;
  recordType: "max-weight" | "max-reps" | "max-volume";
  newValue: number;
  previousValue: number | null;
  onDismiss: () => void;
}

export default function PRCelebration({
  exerciseName,
  recordType,
  newValue,
  previousValue,
  onDismiss,
}: PRCelebrationProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation after mount
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const getRecordLabel = () => {
    switch (recordType) {
      case "max-weight":
        return "Max Weight";
      case "max-reps":
        return "Max Reps";
      case "max-volume":
        return "Max Volume";
    }
  };

  const getValueDisplay = () => {
    switch (recordType) {
      case "max-weight":
        return `${newValue} lbs`;
      case "max-reps":
        return `${newValue} reps`;
      case "max-volume":
        return `${newValue} lbs`;
    }
  };

  const getImprovement = () => {
    if (!previousValue) return null;
    const diff = newValue - previousValue;
    const percent = ((diff / previousValue) * 100).toFixed(1);
    return { diff, percent };
  };

  const improvement = getImprovement();

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${
        isVisible ? "opacity-100" : "opacity-0"
      }`}
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.9)",
      }}
      onClick={onDismiss}
    >
      <div
        className={`w-full max-w-md mx-4 rounded-2xl p-8 text-center transition-all duration-500 ${
          isVisible ? "scale-100" : "scale-90"
        }`}
        style={{
          backgroundColor: "var(--bg-elevated-1)",
          border: "2px solid var(--purple-primary)",
          boxShadow: "0 0 40px rgba(167, 139, 250, 0.4)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Trophy Icon with Animation */}
        <div className="mb-6 flex justify-center">
          <div
            className={`transition-all duration-700 ${
              isVisible ? "scale-100 rotate-0" : "scale-0 rotate-180"
            }`}
          >
            <svg
              className="w-24 h-24"
              style={{ color: "var(--warning)" }}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M5.166 2.621v.858c-1.035.148-2.059.33-3.071.543a.75.75 0 00-.584.859 6.753 6.753 0 006.138 5.6 6.73 6.73 0 002.743 1.346A6.707 6.707 0 019.279 15H8.54c-1.036 0-1.875.84-1.875 1.875V19.5h-.75a2.25 2.25 0 00-2.25 2.25c0 .414.336.75.75.75h15a.75.75 0 00.75-.75 2.25 2.25 0 00-2.25-2.25h-.75v-2.625c0-1.036-.84-1.875-1.875-1.875h-.739a6.706 6.706 0 01-1.112-3.173 6.73 6.73 0 002.743-1.347 6.753 6.753 0 006.139-5.6.75.75 0 00-.585-.858 47.077 47.077 0 00-3.07-.543V2.62a.75.75 0 00-.658-.744 49.22 49.22 0 00-6.093-.377c-2.063 0-4.096.128-6.093.377a.75.75 0 00-.657.744zm0 2.629c0 1.196.312 2.32.857 3.294A5.266 5.266 0 013.16 5.337a45.6 45.6 0 012.006-.343v.256zm13.5 0v-.256c.674.1 1.343.214 2.006.343a5.265 5.265 0 01-2.863 3.207 6.72 6.72 0 00.857-3.294z" />
            </svg>
          </div>
        </div>

        {/* PR Title */}
        <h2
          className="mb-2 text-2xl font-bold"
          style={{ color: "var(--warning)" }}
        >
          New Personal Record!
        </h2>

        {/* Exercise Name */}
        <h3 className="mb-4 text-xl font-semibold">{exerciseName}</h3>

        {/* Record Details */}
        <div
          className="mb-6 p-4 rounded-lg"
          style={{
            backgroundColor: "var(--bg-elevated-2)",
            border: "1px solid var(--purple-primary)",
          }}
        >
          <div
            className="text-sm mb-2"
            style={{ color: "var(--text-secondary)" }}
          >
            {getRecordLabel()}
          </div>
          <div className="text-4xl font-bold mb-2" style={{ color: "var(--warning)" }}>
            {getValueDisplay()}
          </div>

          {improvement && (
            <div className="flex items-center justify-center gap-2">
              <svg
                className="w-5 h-5"
                style={{ color: "var(--success)" }}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
                />
              </svg>
              <span
                className="text-lg font-semibold"
                style={{ color: "var(--success)" }}
              >
                +{improvement.diff}{" "}
                {recordType === "max-reps" ? "reps" : "lbs"} (+
                {improvement.percent}%)
              </span>
            </div>
          )}

          {!improvement && (
            <div style={{ color: "var(--text-tertiary)" }}>
              First time tracking this exercise!
            </div>
          )}
        </div>

        {/* Dismiss Button */}
        <button
          onClick={onDismiss}
          className="w-full px-6 py-3 rounded-lg font-medium transition-colors"
          style={{
            backgroundColor: "var(--purple-primary)",
            color: "var(--text-primary)",
          }}
        >
          Continue Workout
        </button>

        {/* Confetti Effect (optional visual enhancement) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className={`absolute w-2 h-2 rounded-full transition-all duration-1000 ${
                isVisible ? "opacity-0" : "opacity-100"
              }`}
              style={{
                backgroundColor:
                  i % 3 === 0
                    ? "var(--purple-primary)"
                    : i % 3 === 1
                      ? "var(--warning)"
                      : "var(--success)",
                left: `${Math.random() * 100}%`,
                top: `-10px`,
                transform: isVisible
                  ? `translateY(${300 + Math.random() * 200}px) rotate(${Math.random() * 720}deg)`
                  : "translateY(0) rotate(0deg)",
                transitionDelay: `${i * 50}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
