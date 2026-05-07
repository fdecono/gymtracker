"use client";

import { useState, useMemo } from "react";
import type { Workout } from "@/lib/db";

interface WorkoutCalendarProps {
  workouts: Workout[];
  onDateSelect: (date: Date) => void;
  selectedDate: Date | null;
}

export default function WorkoutCalendar({
  workouts,
  onDateSelect,
  selectedDate,
}: WorkoutCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Get workouts by date (grouped by day)
  const workoutsByDate = useMemo(() => {
    const map = new Map<string, Workout[]>();
    workouts.forEach((workout) => {
      const date = new Date(workout.startedAt);
      const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)!.push(workout);
    });
    return map;
  }, [workouts]);

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days: (Date | null)[] = [];

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [currentMonth]);

  const goToPreviousMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
    );
  };

  const goToNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
    );
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
  };

  const getDateKey = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isSelected = (date: Date) => {
    if (!selectedDate) return false;
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    );
  };

  const monthName = currentMonth.toLocaleDateString("en-US", { month: "long" });
  const year = currentMonth.getFullYear();

  return (
    <div
      className="rounded-lg p-4"
      style={{
        backgroundColor: "var(--bg-elevated-1)",
        border: "1px solid var(--border)",
      }}
    >
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">
          {monthName} {year}
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={goToToday}
            className="px-3 py-1 rounded-lg text-sm font-medium transition-colors"
            style={{
              backgroundColor: "var(--bg-elevated-2)",
              color: "var(--text-secondary)",
            }}
          >
            Today
          </button>
          <button
            onClick={goToPreviousMonth}
            className="p-2 rounded-lg transition-colors"
            style={{
              backgroundColor: "var(--bg-elevated-2)",
            }}
            aria-label="Previous month"
          >
            <svg
              className="w-4 h-4"
              style={{ color: "var(--text-primary)" }}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 19.5L8.25 12l7.5-7.5"
              />
            </svg>
          </button>
          <button
            onClick={goToNextMonth}
            className="p-2 rounded-lg transition-colors"
            style={{
              backgroundColor: "var(--bg-elevated-2)",
            }}
            aria-label="Next month"
          >
            <svg
              className="w-4 h-4"
              style={{ color: "var(--text-primary)" }}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium py-2"
            style={{ color: "var(--text-tertiary)" }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((date, index) => {
          if (!date) {
            return <div key={`empty-${index}`} />;
          }

          const dateKey = getDateKey(date);
          const hasWorkouts = workoutsByDate.has(dateKey);
          const workoutCount = workoutsByDate.get(dateKey)?.length || 0;
          const isTodayDate = isToday(date);
          const isSelectedDate = isSelected(date);

          return (
            <button
              key={dateKey}
              onClick={() => onDateSelect(date)}
              className="aspect-square p-1 rounded-lg transition-all relative"
              style={{
                backgroundColor: isSelectedDate
                  ? "var(--purple-primary)"
                  : hasWorkouts
                    ? "var(--bg-elevated-3)"
                    : "transparent",
                border: isTodayDate
                  ? "2px solid var(--purple-primary)"
                  : "1px solid transparent",
                color: isSelectedDate
                  ? "var(--text-primary)"
                  : hasWorkouts
                    ? "var(--text-primary)"
                    : "var(--text-secondary)",
              }}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <span className="text-sm font-medium">{date.getDate()}</span>
                {hasWorkouts && (
                  <div className="flex gap-0.5 mt-1">
                    {Array.from({ length: Math.min(workoutCount, 3) }).map(
                      (_, i) => (
                        <div
                          key={i}
                          className="w-1 h-1 rounded-full"
                          style={{
                            backgroundColor: isSelectedDate
                              ? "var(--text-primary)"
                              : "var(--purple-primary)",
                          }}
                        />
                      )
                    )}
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Summary Stats */}
      <div
        className="mt-4 pt-4 flex items-center justify-center gap-6 text-sm"
        style={{
          borderTop: "1px solid var(--separator)",
          color: "var(--text-secondary)",
        }}
      >
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded"
            style={{ backgroundColor: "var(--bg-elevated-3)" }}
          />
          <span>Workout day</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded"
            style={{ border: "2px solid var(--purple-primary)" }}
          />
          <span>Today</span>
        </div>
      </div>
    </div>
  );
}
