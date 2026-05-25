export default function Settings() {
  return (
    <main className="flex-1 overflow-auto">
      <div className="px-4" style={{ paddingTop: "60px", paddingBottom: "32px" }}>
        <h1 className="mb-4">Settings</h1>
        <p style={{ color: "var(--text-secondary)" }} className="mb-8">
          Configure your preferences and account
        </p>

        {/* Settings List */}
        <div
          className="rounded-lg overflow-hidden"
          style={{
            backgroundColor: "var(--bg-elevated-1)",
            border: "1px solid var(--border)",
          }}
        >
          {[
            { label: "Account", description: "Manage your profile" },
            { label: "Units", description: "lbs / kg" },
            { label: "Rest Timer", description: "Default rest duration" },
            { label: "Notifications", description: "Rest timer alerts" },
            { label: "Data Sync", description: "Cloud backup settings" },
            { label: "About", description: "App version and info" },
          ].map((item, index, array) => (
            <div
              key={item.label}
              className="px-4 py-4 flex items-center justify-between"
              style={{
                borderBottom:
                  index < array.length - 1
                    ? "1px solid var(--separator)"
                    : "none",
              }}
            >
              <div>
                <div style={{ color: "var(--text-primary)" }}>
                  {item.label}
                </div>
                <div
                  className="text-sm"
                  style={{ color: "var(--text-tertiary)" }}
                >
                  {item.description}
                </div>
              </div>
              <svg
                className="w-5 h-5"
                style={{ color: "var(--text-tertiary)" }}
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
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
