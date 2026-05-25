"use client";

import { usePlans } from "@/hooks/usePlans";
import Link from "next/link";

export default function Home() {
  const { plans, loading } = usePlans();

  // Get today's date formatted
  const today = new Date();
  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const dateLabel = dateFormatter.format(today);

  // Get today's active plan (if any)
  const todaysPlan = plans.find((p) => p.isActive);

  // Get all plans (for saved plans list)
  const savedPlans = plans;

  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
        {/* Date Label */}
        <p
          className="mb-2"
          style={{
            fontSize: "13px",
            color: "#A1A1A6",
            letterSpacing: "0.2px",
          }}
        >
          {dateLabel}
        </p>

        {/* Workouts Title */}
        <h1 className="mb-6">Workouts</h1>

        {/* Today's Plan Card */}
        {todaysPlan ? (
          <div
            className="rounded-lg p-4 mb-8"
            style={{
              background: "linear-gradient(135deg, rgba(167, 139, 250, 0.15), #1E1E1E)",
              border: "1px solid rgba(167, 139, 250, 0.4)",
              borderRadius: "16px",
            }}
          >
            {/* Eyebrow */}
            <div
              className="text-[11px] font-semibold uppercase tracking-wide mb-2"
              style={{ color: "var(--purple-primary)", letterSpacing: "0.8px" }}
            >
              TODAY'S PLAN
            </div>

            {/* Title */}
            <h3
              className="mb-4"
              style={{
                fontSize: "20px",
                fontWeight: 600,
                color: "var(--text-primary)",
              }}
            >
              {todaysPlan.name}
            </h3>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Link href={`/workout?planId=${todaysPlan.id}`} className="flex-1">
                <button
                  className="w-full px-4 py-3 rounded-lg font-semibold transition-colors"
                  style={{
                    backgroundColor: "var(--purple-primary)",
                    color: "var(--text-primary)",
                    fontSize: "15px",
                  }}
                >
                  Start workout
                </button>
              </Link>
              <Link href={`/plans`}>
                <button
                  className="px-4 py-3 rounded-lg font-medium transition-colors"
                  style={{
                    backgroundColor: "transparent",
                    border: "1.5px solid var(--border)",
                    color: "var(--text-primary)",
                    fontSize: "15px",
                  }}
                >
                  Preview
                </button>
              </Link>
            </div>
          </div>
        ) : (
          <div
            className="rounded-lg p-6 mb-8 text-center"
            style={{
              backgroundColor: "var(--bg-elevated-1)",
              border: "1px solid var(--border)",
              borderRadius: "16px",
            }}
          >
            <p style={{ color: "var(--text-secondary)" }} className="mb-3">
              No active plan for today
            </p>
            <Link href="/plans">
              <button
                className="px-5 py-2.5 rounded-lg font-medium transition-colors text-sm"
                style={{
                  backgroundColor: "var(--purple-primary)",
                  color: "var(--text-primary)",
                }}
              >
                Browse plans
              </button>
            </Link>
          </div>
        )}

        {/* Saved Plans Section Header */}
        <div className="flex items-center justify-between mb-3">
          <h4
            style={{
              fontSize: "17px",
              fontWeight: 600,
              letterSpacing: "-0.3px",
              color: "var(--text-primary)",
            }}
          >
            Saved plans · {savedPlans.length}
          </h4>
          <Link href="/plans">
            <button
              className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
              style={{
                backgroundColor: "var(--bg-elevated-2)",
                color: "var(--purple-primary)",
              }}
            >
              + Add
            </button>
          </Link>
        </div>

        {/* Saved Plans List */}
        {loading ? (
          <div
            className="rounded-lg p-6 text-center"
            style={{
              backgroundColor: "var(--bg-elevated-1)",
              border: "1px solid var(--border)",
            }}
          >
            <p style={{ color: "var(--text-secondary)" }}>Loading plans...</p>
          </div>
        ) : savedPlans.length === 0 ? (
          <div
            className="rounded-lg p-6 text-center"
            style={{
              backgroundColor: "var(--bg-elevated-1)",
              border: "1px solid var(--border)",
            }}
          >
            <p style={{ color: "var(--text-secondary)" }} className="mb-3">
              No saved plans yet
            </p>
            <Link href="/plans">
              <button
                className="px-5 py-2.5 rounded-lg font-medium transition-colors text-sm"
                style={{
                  backgroundColor: "var(--purple-primary)",
                  color: "var(--text-primary)",
                }}
              >
                Create your first plan
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {savedPlans.map((plan) => {
              const totalExercises = plan.sections.reduce(
                (sum, section) => sum + section.exercises.length,
                0
              );
              const totalSets = plan.sections.reduce(
                (sum, section) =>
                  sum +
                  section.exercises.reduce(
                    (exSum, ex) => exSum + ex.targetSets,
                    0
                  ),
                0
              );

              return (
                <Link key={plan.id} href={`/plans`}>
                  <div
                    className="rounded-lg p-4 transition-colors hover:border-opacity-80"
                    style={{
                      backgroundColor: "#1E1E1E",
                      border: "1px solid var(--border)",
                      borderRadius: "16px",
                    }}
                  >
                    {/* Eyebrow */}
                    <div
                      className="flex items-center gap-2 mb-1.5"
                      style={{
                        fontSize: "12px",
                        color: "var(--text-disabled)",
                      }}
                    >
                      {plan.day && (
                        <>
                          <span style={{ color: "var(--purple-primary)" }}>
                            Día {plan.day}
                          </span>
                          <span>·</span>
                        </>
                      )}
                      <span>Last 3d ago</span>
                    </div>

                    {/* Title */}
                    <h4
                      className="mb-2"
                      style={{
                        fontSize: "17px",
                        fontWeight: 600,
                        letterSpacing: "-0.3px",
                        color: "var(--text-primary)",
                      }}
                    >
                      {plan.name}
                    </h4>

                    {/* Meta */}
                    <div
                      className="flex items-center gap-3 mb-3"
                      style={{
                        fontSize: "12px",
                        color: "var(--text-tertiary)",
                      }}
                    >
                      <span>{totalExercises} exercises</span>
                      <span>·</span>
                      <span>{totalSets} sets</span>
                      <span>·</span>
                      <span>~45min</span>
                    </div>

                    {/* Section Pills */}
                    <div className="flex flex-wrap gap-1.5">
                      {plan.sections.map((section) => {
                        const emoji =
                          section.kind === "warmup"
                            ? "🔥"
                            : section.kind === "power"
                            ? "⚡"
                            : section.kind === "main"
                            ? "🏋️"
                            : "➕";

                        return (
                          <div
                            key={section.id}
                            className="px-2 py-1 rounded-full"
                            style={{
                              backgroundColor: "var(--bg-elevated-3)",
                              fontSize: "11px",
                              color: "var(--text-secondary)",
                            }}
                          >
                            {emoji} {section.name}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
