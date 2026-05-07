export default function Plans() {
  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4 py-8 md:px-6 md:py-12">
        <h1 className="mb-4">Workout Plans</h1>
        <p style={{ color: "var(--text-secondary)" }} className="mb-8">
          Manage your coach-provided workout plans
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
                d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z"
              />
            </svg>
          </div>
          <h2 className="mb-2">No Plans Yet</h2>
          <p className="mb-6" style={{ color: "var(--text-tertiary)" }}>
            Import a plan from your coach to get started
          </p>
          <button
            className="px-6 py-3 rounded-lg font-medium transition-colors"
            style={{
              backgroundColor: "var(--purple-primary)",
              color: "var(--text-primary)",
            }}
          >
            Import Plan
          </button>
        </div>
      </div>
    </main>
  );
}
