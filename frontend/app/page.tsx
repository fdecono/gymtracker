import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4 py-8 md:px-6 md:py-12">
        <h1 className="mb-3">GymTracker</h1>
        <p style={{ color: "var(--text-secondary)" }} className="mb-10">
          Welcome to GymTracker - Your offline-first workout companion
        </p>

        {/* Empty State */}
        <div
          className="rounded-lg p-8 text-center mb-6"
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
                d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3"
              />
            </svg>
          </div>
          <h2 className="mb-2">No Active Workout</h2>
          <p
            className="mb-6"
            style={{ color: "var(--text-tertiary)" }}
          >
            Start a workout or create a plan to get started
          </p>
          <Link href="/workout">
            <button
              className="px-6 py-3 rounded-lg font-medium transition-colors"
              style={{
                backgroundColor: "var(--purple-primary)",
                color: "var(--text-primary)",
              }}
            >
              Start Workout
            </button>
          </Link>
        </div>

        {/* Quick Stats (Placeholder) */}
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {[
            { label: "This Week", value: "0" },
            { label: "Total PRs", value: "0" },
            { label: "Streak", value: "0" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg p-3 md:p-4 text-center"
              style={{
                backgroundColor: "var(--bg-elevated-1)",
                border: "1px solid var(--border)",
              }}
            >
              <div
                className="text-2xl font-semibold mb-1"
                style={{ color: "var(--text-primary)" }}
              >
                {stat.value}
              </div>
              <div
                className="text-xs"
                style={{ color: "var(--text-tertiary)" }}
              >
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
