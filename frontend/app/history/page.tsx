export default function History() {
  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4 py-8 md:px-6 md:py-12">
        <h1 className="mb-4">Workout History</h1>
        <p style={{ color: "var(--text-secondary)" }} className="mb-8">
          View your past workouts and progress
        </p>

        {/* Empty State */}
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
      </div>
    </main>
  );
}
