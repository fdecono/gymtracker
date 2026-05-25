"use client";

import { useState, useEffect, useMemo } from "react";
import { useWorkouts } from "@/hooks/useWorkouts";
import WorkoutCalendar from "@/components/WorkoutCalendar";

export default function History() {
  const { workouts, loading } = useWorkouts();
  const [selectedWorkout, setSelectedWorkout] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  // Filter workouts by selected date (calendar view)
  const filteredWorkouts = useMemo(() => {
    if (viewMode === "list" || !selectedDate) return workouts;

    return workouts.filter((workout) => {
      const workoutDate = new Date(workout.startedAt);
      return (
        workoutDate.getDate() === selectedDate.getDate() &&
        workoutDate.getMonth() === selectedDate.getMonth() &&
        workoutDate.getFullYear() === selectedDate.getFullYear()
      );
    });
  }, [workouts, selectedDate, viewMode]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const selectedWorkoutData = workouts.find((w) => w.id === selectedWorkout);

  if (loading) {
    return (
      <main className="flex-1 overflow-auto">
        <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
          <h1 className="mb-4">Workout History</h1>
          <div
            className="rounded-lg p-8 text-center"
            style={{
              backgroundColor: "var(--bg-elevated-1)",
              border: "1px solid var(--border)",
            }}
          >
            <p style={{ color: "var(--text-secondary)" }}>Loading workouts...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
        {/* Header with View Toggle */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="mb-1">Workout History</h1>
            <p style={{ color: "var(--text-secondary)" }}>
              {workouts.length === 0
                ? "No workouts yet"
                : `${workouts.length} workout${workouts.length !== 1 ? "s" : ""} completed`}
            </p>
          </div>

          {/* View Toggle */}
          {workouts.length > 0 && (
            <div
              className="flex rounded-lg p-1"
              style={{
                backgroundColor: "var(--bg-elevated-2)",
                border: "1px solid var(--border)",
              }}
            >
              <button
                onClick={() => setViewMode("list")}
                className="px-3 py-1.5 rounded text-sm font-medium transition-colors"
                style={{
                  backgroundColor:
                    viewMode === "list"
                      ? "var(--purple-primary)"
                      : "transparent",
                  color:
                    viewMode === "list"
                      ? "var(--text-primary)"
                      : "var(--text-secondary)",
                }}
              >
                List
              </button>
              <button
                onClick={() => setViewMode("calendar")}
                className="px-3 py-1.5 rounded text-sm font-medium transition-colors"
                style={{
                  backgroundColor:
                    viewMode === "calendar"
                      ? "var(--purple-primary)"
                      : "transparent",
                  color:
                    viewMode === "calendar"
                      ? "var(--text-primary)"
                      : "var(--text-secondary)",
                }}
              >
                Calendar
              </button>
            </div>
          )}
        </div>

        {workouts.length === 0 ? (
          /* Empty State */
          <div
            className="rounded-lg p-8 text-center"
            style={{
              backgroundColor: "var(--bg-elevated-1)",
              border: "1px solid var(--border)",
            }}
          >
            <div className="mb-4 flex justify-center">
              <svg
                className="w-16 h-16"
                style={{ color: "var(--text-tertiary)" }}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
                />
              </svg>
            </div>
            <h2 className="mb-2">No Workout History</h2>
            <p style={{ color: "var(--text-tertiary)" }}>
              Complete your first workout to see it here
            </p>
          </div>
        ) : (
          <div>
            {/* Calendar View */}
            {viewMode === "calendar" && (
              <div className="mb-6">
                <WorkoutCalendar
                  workouts={workouts}
                  selectedDate={selectedDate}
                  onDateSelect={(date) => {
                    setSelectedDate(date);
                    setSelectedWorkout(null);
                  }}
                />
              </div>
            )}

            {/* Selected Date Header (Calendar View) */}
            {viewMode === "calendar" && selectedDate && (
              <div className="mb-4">
                <h3 className="font-semibold mb-1">
                  {selectedDate.toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </h3>
                <p style={{ color: "var(--text-secondary)" }}>
                  {filteredWorkouts.length === 0
                    ? "No workouts on this day"
                    : `${filteredWorkouts.length} workout${filteredWorkouts.length !== 1 ? "s" : ""}`}
                </p>
              </div>
            )}

            {/* Workout List */}
            {filteredWorkouts.length > 0 && (
              <div className="space-y-3">
                {filteredWorkouts.map((workout) => (
              <div
                key={workout.id}
                onClick={() =>
                  setSelectedWorkout(
                    selectedWorkout === workout.id ? null : workout.id
                  )
                }
                className="rounded-lg overflow-hidden cursor-pointer transition-all"
                style={{
                  backgroundColor: "var(--bg-elevated-1)",
                  border:
                    selectedWorkout === workout.id
                      ? "2px solid var(--purple-primary)"
                      : "1px solid var(--border)",
                }}
              >
                {/* Workout Summary */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">
                      {workout.planName || "Workout"}
                    </h3>
                    <div
                      className="text-sm"
                      style={{ color: "var(--text-tertiary)" }}
                    >
                      {formatDate(workout.startedAt)}
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-4 text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <div className="flex items-center gap-1">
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
                      <span>
                        {workout.durationSeconds
                          ? formatDuration(workout.durationSeconds)
                          : "N/A"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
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
                          d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                        />
                      </svg>
                      <span>{workout.sets.length} sets</span>
                    </div>
                    <div className="flex items-center gap-1">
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
                      <span>{formatTime(workout.startedAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Workout Details (Expanded) */}
                {selectedWorkout === workout.id && selectedWorkoutData && (
                  <div
                    className="border-t p-4"
                    style={{
                      borderColor: "var(--separator)",
                      backgroundColor: "var(--bg-elevated-2)",
                    }}
                  >
                    <h4
                      className="font-semibold mb-3 text-sm"
                      style={{ color: "var(--text-secondary)" }}
                    >
                      Exercise Breakdown
                    </h4>

                    {/* Group sets by exercise */}
                    {Object.entries(
                      selectedWorkoutData.sets.reduce((acc: any, set: any) => {
                        const exerciseId = set.exercise_id || set.exerciseId;
                        if (!acc[exerciseId]) {
                          acc[exerciseId] = [];
                        }
                        acc[exerciseId].push(set);
                        return acc;
                      }, {})
                    ).map(([exerciseId, sets]: [string, any]) => (
                      <div
                        key={exerciseId}
                        className="mb-3 last:mb-0 p-3 rounded-lg"
                        style={{ backgroundColor: "var(--bg-elevated-3)" }}
                      >
                        <div
                          className="font-medium mb-2 text-sm"
                          style={{ color: "var(--text-primary)" }}
                        >
                          Exercise {exerciseId}
                        </div>
                        <div className="space-y-1">
                          {sets.map((set: any, index: number) => (
                            <div
                              key={index}
                              className="flex items-center justify-between text-sm"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              <span>Set {index + 1}</span>
                              <span>
                                {set.weight} lbs × {set.reps} reps
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
