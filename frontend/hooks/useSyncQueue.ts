import { useState, useEffect, useCallback } from "react";
import { getDB, SyncQueueItem } from "@/lib/db";

export function useSyncQueue() {
  const [queue, setQueue] = useState<SyncQueueItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadQueue();
  }, []);

  const loadQueue = async () => {
    try {
      setLoading(true);
      const db = await getDB();
      const allItems = await db.getAllFromIndex(
        "sync-queue",
        "by-created",
        IDBKeyRange.lowerBound(0)
      );

      // Sort by created date ascending (FIFO)
      allItems.sort((a, b) => a.createdAt - b.createdAt);

      setQueue(allItems);
      setError(null);
    } catch (err) {
      setError(err as Error);
      console.error("Failed to load sync queue:", err);
    } finally {
      setLoading(false);
    }
  };

  const addToQueue = async (
    operation: "create" | "update" | "delete",
    entity: "plan" | "workout" | "exercise",
    entityId: string,
    data: unknown
  ): Promise<void> => {
    try {
      const db = await getDB();
      const id = `sync-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      const item: SyncQueueItem = {
        id,
        operation,
        entity,
        entityId,
        data,
        createdAt: Date.now(),
        attempts: 0,
        lastAttempt: null,
        error: null,
      };

      await db.add("sync-queue", item);
      await loadQueue();
    } catch (err) {
      console.error("Failed to add to sync queue:", err);
      throw err;
    }
  };

  const removeFromQueue = async (id: string): Promise<void> => {
    try {
      const db = await getDB();
      await db.delete("sync-queue", id);
      await loadQueue();
    } catch (err) {
      console.error("Failed to remove from sync queue:", err);
      throw err;
    }
  };

  const updateQueueItem = async (
    id: string,
    updates: Partial<SyncQueueItem>
  ): Promise<void> => {
    try {
      const db = await getDB();
      const item = await db.get("sync-queue", id);

      if (!item) {
        throw new Error(`Sync queue item ${id} not found`);
      }

      const updated = { ...item, ...updates };
      await db.put("sync-queue", updated);
      await loadQueue();
    } catch (err) {
      console.error("Failed to update sync queue item:", err);
      throw err;
    }
  };

  const syncItem = async (item: SyncQueueItem): Promise<boolean> => {
    try {
      // Update attempt count and timestamp
      await updateQueueItem(item.id, {
        attempts: item.attempts + 1,
        lastAttempt: Date.now(),
      });

      // TODO: Replace with actual API calls when backend is ready
      const apiEndpoint = getApiEndpoint(item.entity);
      const method = getHttpMethod(item.operation);

      // Simulated API call
      // In production, this would be:
      // const response = await fetch(`${apiEndpoint}/${item.entityId}`, {
      //   method,
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(item.data),
      // });
      //
      // if (!response.ok) {
      //   throw new Error(`API error: ${response.statusText}`);
      // }

      // For now, just log the operation
      console.log(`[Sync Queue] Would sync: ${item.operation} ${item.entity} ${item.entityId}`);

      // If sync successful, remove from queue
      await removeFromQueue(item.id);

      // Mark the entity as synced in its respective store
      await markEntityAsSynced(item.entity, item.entityId);

      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";

      // Update item with error
      await updateQueueItem(item.id, {
        error: errorMessage,
      });

      console.error(`Failed to sync item ${item.id}:`, err);
      return false;
    }
  };

  const syncAll = async (): Promise<{ success: number; failed: number }> => {
    if (syncing) {
      console.log("Sync already in progress");
      return { success: 0, failed: 0 };
    }

    try {
      setSyncing(true);
      let successCount = 0;
      let failedCount = 0;

      // Process items one at a time (FIFO)
      for (const item of queue) {
        // Skip items that have failed too many times
        if (item.attempts >= 3) {
          console.log(`Skipping item ${item.id} - too many attempts`);
          failedCount++;
          continue;
        }

        const success = await syncItem(item);
        if (success) {
          successCount++;
        } else {
          failedCount++;
        }

        // Small delay between requests to avoid overwhelming the API
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      await loadQueue();
      return { success: successCount, failed: failedCount };
    } catch (err) {
      setError(err as Error);
      console.error("Failed to sync queue:", err);
      return { success: 0, failed: queue.length };
    } finally {
      setSyncing(false);
    }
  };

  const clearQueue = async (): Promise<void> => {
    try {
      const db = await getDB();
      for (const item of queue) {
        await db.delete("sync-queue", item.id);
      }
      await loadQueue();
    } catch (err) {
      console.error("Failed to clear queue:", err);
      throw err;
    }
  };

  const getApiEndpoint = (entity: string): string => {
    // TODO: Replace with actual API base URL
    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    switch (entity) {
      case "plan":
        return `${API_BASE}/plans`;
      case "workout":
        return `${API_BASE}/workouts`;
      case "exercise":
        return `${API_BASE}/exercises`;
      default:
        throw new Error(`Unknown entity: ${entity}`);
    }
  };

  const getHttpMethod = (operation: string): string => {
    switch (operation) {
      case "create":
        return "POST";
      case "update":
        return "PUT";
      case "delete":
        return "DELETE";
      default:
        throw new Error(`Unknown operation: ${operation}`);
    }
  };

  const markEntityAsSynced = async (
    entity: string,
    entityId: string
  ): Promise<void> => {
    try {
      const db = await getDB();

      if (entity === "workout") {
        const workout = await db.get("workouts", entityId);
        if (workout) {
          await db.put("workouts", { ...workout, synced: true });
        }
      }

      // Plans and exercises don't have synced field in current schema
      // This can be extended when needed
    } catch (err) {
      console.error(`Failed to mark ${entity} ${entityId} as synced:`, err);
    }
  };

  return {
    queue,
    loading,
    syncing,
    error,
    pendingCount: queue.length,
    addToQueue,
    removeFromQueue,
    syncItem,
    syncAll,
    clearQueue,
    refresh: loadQueue,
  };
}
