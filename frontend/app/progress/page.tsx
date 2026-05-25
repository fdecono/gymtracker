export default function Progress() {
  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
        <h1 className="mb-4">Progress & Analytics</h1>
        <p style={{ color: "var(--text-secondary)" }} className="mb-8">
          Track your strength gains and workout consistency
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
                d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z"
              />
            </svg>
          </div>
          <h2 className="mb-2">No Progress Data</h2>
          <p style={{ color: "var(--text-tertiary)" }}>
            Complete more workouts to see your progress charts
          </p>
        </div>
      </div>
    </main>
  );
}
