"use client";

import { useState } from "react";
import { useSyncQueue } from "@/hooks/useSyncQueue";

export default function SyncIndicator() {
  const { pendingCount, syncing, syncAll } = useSyncQueue();
  const [showDetails, setShowDetails] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<{
    success: number;
    failed: number;
  } | null>(null);

  const handleSync = async () => {
    const result = await syncAll();
    setLastSyncResult(result);

    // Clear result after 3 seconds
    setTimeout(() => setLastSyncResult(null), 3000);
  };

  if (pendingCount === 0 && !lastSyncResult) {
    return null; // Hide when nothing to sync
  }

  return (
    <div className="fixed bottom-20 right-4 z-40">
      <div
        className="rounded-lg p-3 shadow-lg transition-all"
        style={{
          backgroundColor: "var(--bg-elevated-2)",
          border: syncing
            ? "2px solid var(--purple-primary)"
            : "1px solid var(--border)",
        }}
      >
        {lastSyncResult ? (
          /* Sync Result */
          <div className="flex items-center gap-2 text-sm">
            {lastSyncResult.success > 0 && lastSyncResult.failed === 0 ? (
              <>
                <svg
                  className="w-5 h-5"
                  style={{ color: "var(--success)" }}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span style={{ color: "var(--success)" }}>
                  Synced {lastSyncResult.success} item
                  {lastSyncResult.success !== 1 ? "s" : ""}
                </span>
              </>
            ) : (
              <>
                <svg
                  className="w-5 h-5"
                  style={{ color: "var(--warning)" }}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                  />
                </svg>
                <span style={{ color: "var(--warning)" }}>
                  {lastSyncResult.failed} failed
                </span>
              </>
            )}
          </div>
        ) : (
          /* Pending Items */
          <div>
            <button
              onClick={handleSync}
              disabled={syncing}
              className="flex items-center gap-2 text-sm font-medium transition-colors disabled:opacity-50"
              style={{ color: "var(--text-primary)" }}
            >
              <svg
                className={`w-5 h-5 ${syncing ? "animate-spin" : ""}`}
                style={{ color: "var(--purple-primary)" }}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99"
                />
              </svg>
              <span>
                {syncing ? "Syncing..." : `${pendingCount} pending`}
              </span>
            </button>

            {showDetails && (
              <div
                className="mt-2 pt-2 text-xs"
                style={{
                  borderTop: "1px solid var(--separator)",
                  color: "var(--text-tertiary)",
                }}
              >
                Tap to sync with server
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
