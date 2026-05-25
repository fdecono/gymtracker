"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePlans } from "@/hooks/usePlans";
import PlanImport from "@/components/PlanImport";

export default function Plans() {
  const router = useRouter();
  const { plans, loading, savePlan, updatePlan, deletePlan } = usePlans();
  const [showImport, setShowImport] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const handleImport = async (planData: {
    name: string;
    description: string;
    exercises: {
      exerciseName: string;
      targetSets: number;
      targetReps: string;
      targetWeight: number | null;
      notes: string | null;
    }[];
  }) => {
    try {
      // Transform parsed exercises to match schema
      const exercises = planData.exercises.map((ex, index) => ({
        id: `exercise-${Date.now()}-${index}`,
        exerciseId: `${ex.exerciseName.toLowerCase().replace(/\s+/g, "-")}-${index}`,
        exerciseName: ex.exerciseName,
        orderIndex: index + 1,
        targetSets: ex.targetSets,
        targetReps: ex.targetReps,
        targetWeight: ex.targetWeight,
        notes: ex.notes,
      }));

      // Wrap exercises in a default "Main" section
      await savePlan({
        userId: "demo-user",
        name: planData.name,
        description: planData.description,
        isActive: true,
        sections: [
          {
            id: `section-${Date.now()}`,
            name: "Main",
            kind: "main",
            exercises,
          },
        ],
      });

      setShowImport(false);
    } catch (error) {
      console.error("Failed to import plan:", error);
      alert("Failed to import plan. Please try again.");
    }
  };

  const handleToggleActive = async (planId: string, currentActive: boolean) => {
    try {
      await updatePlan(planId, { isActive: !currentActive });
    } catch (error) {
      console.error("Failed to update plan:", error);
    }
  };

  const handleDeletePlan = async (planId: string) => {
    if (confirm("Are you sure you want to delete this plan?")) {
      try {
        await deletePlan(planId);
      } catch (error) {
        console.error("Failed to delete plan:", error);
      }
    }
  };

  const handleStartWorkout = (planId: string) => {
    // TODO: Pass plan data to workout page via query params or state
    router.push(`/workout?planId=${planId}`);
  };

  const selectedPlanData = plans.find((p) => p.id === selectedPlan);

  if (loading) {
    return (
      <main className="flex-1 overflow-auto">
        <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
          <h1 className="mb-4">Workout Plans</h1>
          <div
            className="rounded-lg p-8 text-center"
            style={{
              backgroundColor: "var(--bg-elevated-1)",
              border: "1px solid var(--border)",
            }}
          >
            <p style={{ color: "var(--text-secondary)" }}>Loading plans...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="mb-1">Workout Plans</h1>
            <p style={{ color: "var(--text-secondary)" }}>
              {plans.length === 0
                ? "Import a plan from your coach"
                : `${plans.length} plan${plans.length !== 1 ? "s" : ""} available`}
            </p>
          </div>
          <button
            onClick={() => setShowImport(true)}
            className="px-4 py-2 rounded-lg font-medium transition-colors"
            style={{
              backgroundColor: "var(--purple-primary)",
              color: "var(--text-primary)",
            }}
          >
            Import
          </button>
        </div>

        {plans.length === 0 ? (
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
                  d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
                />
              </svg>
            </div>
            <h2 className="mb-2">No Plans Yet</h2>
            <p className="mb-6" style={{ color: "var(--text-tertiary)" }}>
              Import a plan from your coach to get started
            </p>
            <button
              onClick={() => setShowImport(true)}
              className="px-6 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: "var(--purple-primary)",
                color: "var(--text-primary)",
              }}
            >
              Import Plan
            </button>
          </div>
        ) : (
          /* Plans List */
          <div className="space-y-3">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-lg overflow-hidden"
                style={{
                  backgroundColor: "var(--bg-elevated-1)",
                  border:
                    selectedPlan === plan.id
                      ? "2px solid var(--purple-primary)"
                      : "1px solid var(--border)",
                }}
              >
                {/* Plan Summary */}
                <div
                  className="p-4 cursor-pointer"
                  onClick={() =>
                    setSelectedPlan(selectedPlan === plan.id ? null : plan.id)
                  }
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{plan.name}</h3>
                        {plan.isActive && (
                          <span
                            className="text-xs px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: "rgba(167, 139, 250, 0.2)",
                              color: "var(--purple-primary)",
                            }}
                          >
                            Active
                          </span>
                        )}
                      </div>
                      {plan.description && (
                        <p
                          className="text-sm"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {plan.description}
                        </p>
                      )}
                    </div>
                    <svg
                      className={`w-5 h-5 transition-transform ${
                        selectedPlan === plan.id ? "rotate-180" : ""
                      }`}
                      style={{ color: "var(--text-tertiary)" }}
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
                          d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"
                        />
                      </svg>
                      <span>
                        {plan.sections.reduce(
                          (total, section) => total + section.exercises.length,
                          0
                        )}{" "}
                        exercises
                      </span>
                    </div>
                  </div>
                </div>

                {/* Plan Details (Expanded) */}
                {selectedPlan === plan.id && selectedPlanData && (
                  <div
                    className="border-t p-4"
                    style={{
                      borderColor: "var(--separator)",
                      backgroundColor: "var(--bg-elevated-2)",
                    }}
                  >
                    {/* Sections & Exercises List */}
                    <div className="mb-4 space-y-4">
                      {selectedPlanData.sections.map((section) => (
                        <div key={section.id}>
                          {/* Section Header */}
                          <div className="mb-2">
                            <h4
                              className="font-semibold text-sm uppercase tracking-wide"
                              style={{ color: "var(--text-secondary)" }}
                            >
                              {section.name}
                              {section.rounds && ` • ${section.rounds} rounds`}
                              {section.time && ` • ${section.time} min`}
                            </h4>
                          </div>

                          {/* Section Exercises */}
                          <div className="space-y-2">
                            {section.exercises.map((exercise) => (
                              <div
                                key={exercise.id}
                                className="p-3 rounded-lg"
                                style={{
                                  backgroundColor: "var(--bg-elevated-3)",
                                }}
                              >
                                <div
                                  className="font-medium mb-1"
                                  style={{ color: "var(--text-primary)" }}
                                >
                                  {exercise.exerciseName}
                                </div>
                                <div
                                  className="text-sm flex items-center gap-3"
                                  style={{ color: "var(--text-secondary)" }}
                                >
                                  <span>
                                    {exercise.targetSets} sets ×{" "}
                                    {exercise.targetReps} reps
                                  </span>
                                  {exercise.targetWeight && (
                                    <span>@ {exercise.targetWeight} lbs</span>
                                  )}
                                </div>
                                {exercise.notes && (
                                  <div
                                    className="text-sm mt-1"
                                    style={{ color: "var(--text-tertiary)" }}
                                  >
                                    {exercise.notes}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleStartWorkout(plan.id)}
                        className="flex-1 px-4 py-2 rounded-lg font-medium transition-colors"
                        style={{
                          backgroundColor: "var(--purple-primary)",
                          color: "var(--text-primary)",
                        }}
                      >
                        Start Workout
                      </button>
                      <button
                        onClick={() =>
                          handleToggleActive(plan.id, plan.isActive)
                        }
                        className="px-4 py-2 rounded-lg font-medium transition-colors"
                        style={{
                          backgroundColor: "transparent",
                          border: "1px solid var(--border)",
                          color: "var(--text-primary)",
                        }}
                      >
                        {plan.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => handleDeletePlan(plan.id)}
                        className="px-4 py-2 rounded-lg font-medium transition-colors"
                        style={{
                          backgroundColor: "transparent",
                          border: "1px solid var(--error)",
                          color: "var(--error)",
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Import Modal */}
      {showImport && (
        <PlanImport
          onImport={handleImport}
          onCancel={() => setShowImport(false)}
        />
      )}
    </main>
  );
}
