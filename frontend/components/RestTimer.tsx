"use client";

import { useState, useEffect, useRef } from "react";

interface RestTimerProps {
  duration?: number; // seconds
  onComplete?: () => void;
}

export default function RestTimer({
  duration = 90,
  onComplete,
}: RestTimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration);
  const [isActive, setIsActive] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((time) => {
          if (time <= 1) {
            setIsActive(false);
            onComplete?.();
            return duration;
          }
          return time - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isActive, timeLeft, duration, onComplete]);

  const startTimer = () => {
    setTimeLeft(duration);
    setIsActive(true);
  };

  const stopTimer = () => {
    setIsActive(false);
    setTimeLeft(duration);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isWarning = timeLeft <= 10 && timeLeft > 0;
  const isComplete = timeLeft === 0 && !isActive;

  const progressPercent = ((duration - timeLeft) / duration) * 100;

  return (
    <div
      className="rounded-lg p-6 text-center"
      style={{
        backgroundColor: "var(--bg-elevated-1)",
        border: `2px solid ${
          isComplete
            ? "var(--success)"
            : isWarning
            ? "var(--warning)"
            : "var(--border)"
        }`,
      }}
    >
      {/* Timer Display */}
      <div
        className="font-bold mb-4"
        style={{
          fontSize: "64px",
          lineHeight: 1,
          color: isComplete
            ? "var(--success)"
            : isWarning
            ? "var(--warning)"
            : "var(--text-primary)",
        }}
      >
        {minutes}:{seconds.toString().padStart(2, "0")}
      </div>

      {/* Progress Bar */}
      <div
        className="h-2 rounded-full mb-6 overflow-hidden"
        style={{ backgroundColor: "var(--bg-elevated-2)" }}
      >
        <div
          className="h-full transition-all duration-1000 ease-linear"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: isComplete
              ? "var(--success)"
              : isWarning
              ? "var(--warning)"
              : "var(--purple-primary)",
          }}
        />
      </div>

      {/* Controls */}
      <div className="flex gap-3">
        {!isActive ? (
          <button
            onClick={startTimer}
            className="flex-1 py-3 rounded-lg font-medium transition-colors"
            style={{
              backgroundColor: "var(--purple-primary)",
              color: "var(--text-primary)",
            }}
          >
            {isComplete ? "Rest Again" : "Start Rest"}
          </button>
        ) : (
          <>
            <button
              onClick={() => setIsActive(false)}
              className="flex-1 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
              }}
            >
              Pause
            </button>
            <button
              onClick={stopTimer}
              className="flex-1 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: "transparent",
                border: "1px solid var(--error)",
                color: "var(--error)",
              }}
            >
              Reset
            </button>
          </>
        )}
      </div>

      {/* Status Text */}
      <div
        className="mt-4 text-sm"
        style={{
          color: isComplete
            ? "var(--success)"
            : isWarning
            ? "var(--warning)"
            : "var(--text-tertiary)",
        }}
      >
        {isComplete
          ? "Rest complete! Ready for next set"
          : isActive
          ? "Resting..."
          : "Tap to start rest timer"}
      </div>
    </div>
  );
}
