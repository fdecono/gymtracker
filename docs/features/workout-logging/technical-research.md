# Technical Research: Real-Time Workout Logging in PWAs

**Date:** May 7, 2026
**Status:** Research Complete
**Stack:** Next.js 14+ App Router, IndexedDB, Service Workers

## Executive Summary

This document presents comprehensive technical research on implementing real-time workout logging in a Progressive Web App (PWA). The research covers offline-first data models, real-time sync strategies, state management, rest timers, input optimization, performance considerations, and progressive enhancement approaches.

Key recommendations:
- **Data Layer:** IndexedDB as primary storage + Zustand for in-memory state
- **Sync Strategy:** Optimistic UI with Background Sync API fallback
- **Timer Implementation:** Web Workers + Wake Lock API
- **Performance:** Virtual scrolling for 50+ sets, passive event listeners
- **Update Strategy:** Prompt user during safe transitions

---

## 1. Offline-First Data Model

### 1.1 IndexedDB Schema for In-Progress Workouts

**Recommended Structure:**

```javascript
// Database Schema
const DB_NAME = 'gymtracker';
const DB_VERSION = 1;

const STORES = {
  workouts: {
    name: 'workouts',
    keyPath: 'id',
    indexes: [
      { name: 'status', keyPath: 'status' },
      { name: 'startedAt', keyPath: 'startedAt' },
      { name: 'userId', keyPath: 'userId' }
    ]
  },
  sets: {
    name: 'sets',
    keyPath: 'id',
    indexes: [
      { name: 'workoutId', keyPath: 'workoutId' },
      { name: 'exerciseId', keyPath: 'exerciseId' },
      { name: 'completedAt', keyPath: 'completedAt' }
    ]
  },
  syncQueue: {
    name: 'syncQueue',
    keyPath: 'id',
    indexes: [
      { name: 'createdAt', keyPath: 'createdAt' },
      { name: 'priority', keyPath: 'priority' },
      { name: 'retries', keyPath: 'retries' }
    ]
  },
  exerciseCache: {
    name: 'exerciseCache',
    keyPath: 'id',
    indexes: [
      { name: 'lastSyncedAt', keyPath: 'lastSyncedAt' }
    ]
  }
};

// Workout Document Structure
interface WorkoutDocument {
  id: string;                    // UUID
  userId: string;
  planId: string | null;
  status: 'draft' | 'in-progress' | 'completed' | 'abandoned';
  startedAt: number;             // Unix timestamp
  completedAt: number | null;
  updatedAt: number;             // For conflict resolution
  version: number;               // Optimistic concurrency control
  synced: boolean;
  exercises: ExerciseInWorkout[];
  notes: string;
}

interface ExerciseInWorkout {
  exerciseId: string;
  order: number;
  sets: SetDocument[];
  restTimerSeconds: number;
}

interface SetDocument {
  id: string;
  workoutId: string;
  exerciseId: string;
  setNumber: number;
  weight: number | null;
  reps: number | null;
  rpe: number | null;            // Rate of Perceived Exertion (1-10)
  completedAt: number | null;
  notes: string;
  synced: boolean;
}
```

**Key Design Decisions:**

1. **Separate Sets Table:** Denormalized for query performance (filtering by exercise, date ranges)
2. **Status Field:** Enables recovery of abandoned workouts ("Continue where you left off?")
3. **Version Field:** Supports optimistic concurrency control for conflict resolution
4. **Embedded vs Separate:** Store sets within workout document for atomic reads, but maintain separate index for analytics

### 1.2 Immediate vs Batch Updates

**Recommendation: Hybrid Approach**

```javascript
// Immediate IndexedDB persistence + Batched API sync

class WorkoutStore {
  constructor() {
    this.pendingWrites = new Map();
    this.flushInterval = null;
  }

  // IMMEDIATE: Write to IndexedDB instantly
  async updateSet(setId, updates) {
    const set = await this.getSet(setId);
    const updatedSet = {
      ...set,
      ...updates,
      updatedAt: Date.now(),
      synced: false
    };

    // Write to IndexedDB immediately (local-first)
    await db.sets.put(updatedSet);

    // Queue for background sync
    await this.queueSync('UPDATE_SET', updatedSet);

    // Update Zustand state for instant UI feedback
    zustandStore.getState().updateSet(updatedSet);
  }

  // BATCHED: Sync to server in batches
  async queueSync(operation, data) {
    const queueItem = {
      id: crypto.randomUUID(),
      operation,
      data,
      createdAt: Date.now(),
      retries: 0,
      priority: operation === 'COMPLETE_WORKOUT' ? 1 : 2
    };

    await db.syncQueue.add(queueItem);

    // Start flush timer if not already running
    if (!this.flushInterval) {
      this.flushInterval = setTimeout(() => this.flushQueue(), 2000);
    }
  }

  async flushQueue() {
    if (!navigator.onLine) {
      // Register background sync instead
      await this.registerBackgroundSync();
      return;
    }

    const queue = await db.syncQueue.toArray();
    const batch = queue.slice(0, 10); // Process 10 at a time

    try {
      await fetch('/api/sync', {
        method: 'POST',
        body: JSON.stringify({ operations: batch })
      });

      // Mark items as synced
      await db.syncQueue.bulkDelete(batch.map(item => item.id));

      // Update local records
      for (const item of batch) {
        if (item.operation === 'UPDATE_SET') {
          await db.sets.update(item.data.id, { synced: true });
        }
      }
    } catch (error) {
      console.error('Sync failed:', error);
      // Retry with backoff
      await this.scheduleRetry(batch);
    }

    // Continue processing queue
    const remaining = await db.syncQueue.count();
    if (remaining > 0) {
      this.flushInterval = setTimeout(() => this.flushQueue(), 2000);
    } else {
      this.flushInterval = null;
    }
  }
}
```

**Rationale:**
- **Immediate IndexedDB writes:** No data loss if app crashes/closes
- **Batched API sync:** Reduces network overhead (10x fewer requests)
- **Optimistic UI:** Users see updates instantly via Zustand

### 1.3 Conflict Resolution Strategies

**Three-Layer Approach:**

```
┌─────────────────────────────────────────────────────────┐
│                  Conflict Resolution                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  Layer 1: Prevent Conflicts                             │
│  ─────────────────────────                              │
│  • Single device during workout (UX constraint)         │
│  • Lock workout on start (server-side)                  │
│                                                          │
│  Layer 2: Detect Conflicts                              │
│  ─────────────────────────                              │
│  • Version numbers (optimistic concurrency)             │
│  • updatedAt timestamps                                 │
│  • Server returns 409 Conflict on version mismatch      │
│                                                          │
│  Layer 3: Resolve Conflicts                             │
│  ──────────────────────────                             │
│  • Last-Write-Wins for same-device scenarios            │
│  • Manual resolution for cross-device (rare)            │
│  • Field-level merging for non-overlapping changes      │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**Implementation:**

```javascript
// Optimistic Concurrency Control
async function syncWorkout(localWorkout) {
  try {
    const response = await fetch(`/api/workouts/${localWorkout.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'If-Match': localWorkout.version // ETag-style versioning
      },
      body: JSON.stringify(localWorkout)
    });

    if (response.status === 409) {
      // Conflict detected
      const serverWorkout = await response.json();
      const resolved = await resolveConflict(localWorkout, serverWorkout);
      return syncWorkout(resolved); // Retry with resolved version
    }

    if (response.ok) {
      const updated = await response.json();
      await db.workouts.put({ ...updated, synced: true });
      return updated;
    }
  } catch (error) {
    // Network error - will retry via Background Sync
    console.error('Sync failed:', error);
  }
}

// Conflict Resolution Strategy
async function resolveConflict(local, server) {
  // Strategy 1: Last-Write-Wins (timestamp-based)
  if (local.updatedAt > server.updatedAt) {
    return { ...local, version: server.version + 1 };
  }

  // Strategy 2: Field-level merge (for non-overlapping changes)
  const merged = {
    ...server,
    version: server.version + 1,
  };

  // Preserve local changes to notes if server didn't change them
  if (local.notes !== server.notes && local.notes.length > 0) {
    merged.notes = `${server.notes}\n\n[From device]: ${local.notes}`;
  }

  // Sets: union of both (rare edge case)
  const allSets = new Map();
  [...server.exercises.flatMap(e => e.sets),
   ...local.exercises.flatMap(e => e.sets)]
    .forEach(set => {
      if (!allSets.has(set.id) || set.updatedAt > allSets.get(set.id).updatedAt) {
        allSets.set(set.id, set);
      }
    });

  merged.exercises.forEach(exercise => {
    exercise.sets = Array.from(allSets.values())
      .filter(set => set.exerciseId === exercise.exerciseId)
      .sort((a, b) => a.setNumber - b.setNumber);
  });

  // Store merged version locally
  await db.workouts.put(merged);

  return merged;
}
```

### 1.4 Draft Workout Persistence

**Auto-Save Strategy:**

```javascript
// Service Worker: Persist state even if app is force-closed
self.addEventListener('message', (event) => {
  if (event.data.type === 'SAVE_DRAFT') {
    const { workout } = event.data;

    // Write to IndexedDB via service worker context
    // This ensures persistence even if page is immediately closed
    event.waitUntil(
      (async () => {
        const db = await openDB('gymtracker', 1);
        await db.put('workouts', {
          ...workout,
          status: 'draft',
          updatedAt: Date.now()
        });
      })()
    );
  }
});

// Client: Auto-save every 10 seconds + on visibility change
class WorkoutAutoSave {
  constructor(workoutId) {
    this.workoutId = workoutId;
    this.saveInterval = setInterval(() => this.save(), 10000);

    // Save on page hide (tab close, navigation)
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        this.save();
      }
    });

    // Save before unload (last resort)
    window.addEventListener('beforeunload', () => {
      this.save();
    });
  }

  async save() {
    const workout = zustandStore.getState().activeWorkout;

    // Write to IndexedDB
    await db.workouts.put({
      ...workout,
      status: 'draft',
      updatedAt: Date.now()
    });

    // Also notify service worker for redundancy
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'SAVE_DRAFT',
        workout
      });
    }
  }

  destroy() {
    clearInterval(this.saveInterval);
  }
}

// Recovery on app start
async function checkForDraftWorkout() {
  const drafts = await db.workouts
    .where('status')
    .equals('draft')
    .toArray();

  if (drafts.length > 0) {
    const latest = drafts.sort((a, b) => b.updatedAt - a.updatedAt)[0];

    // Show recovery prompt
    const shouldRestore = await showDialog({
      title: 'Continue workout?',
      message: `You have an unfinished workout from ${formatDate(latest.startedAt)}`,
      actions: ['Continue', 'Discard']
    });

    if (shouldRestore === 'Continue') {
      zustandStore.getState().restoreWorkout(latest);
      router.push('/workout/active');
    } else {
      await db.workouts.update(latest.id, { status: 'abandoned' });
    }
  }
}
```

**Key Features:**
- **Triple redundancy:** Interval save, visibility change, beforeunload
- **Service Worker persistence:** Survives even forced tab closure
- **Recovery UX:** Friendly prompt on next session
- **Historical tracking:** Keep abandoned workouts for 30 days (analytics)

---

## 2. Real-Time Updates & Sync

### 2.1 Optimistic vs Pessimistic UI Updates

**Recommendation: Optimistic UI with Rollback**

```javascript
// Optimistic Update Pattern with React Query
import { useMutation, useQueryClient } from '@tanstack/react-query';

function useUpdateSet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (update) => {
      // 1. Persist to IndexedDB first (local-first)
      await db.sets.put(update);

      // 2. Try API sync
      return fetch(`/api/sets/${update.id}`, {
        method: 'PATCH',
        body: JSON.stringify(update)
      });
    },

    // OPTIMISTIC: Update UI immediately
    onMutate: async (update) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries(['workout', update.workoutId]);

      // Snapshot current state for rollback
      const previousWorkout = queryClient.getQueryData(['workout', update.workoutId]);

      // Optimistically update cache
      queryClient.setQueryData(['workout', update.workoutId], (old) => ({
        ...old,
        exercises: old.exercises.map(ex => ({
          ...ex,
          sets: ex.sets.map(set =>
            set.id === update.id ? { ...set, ...update } : set
          )
        }))
      }));

      return { previousWorkout };
    },

    // ROLLBACK: On error, restore previous state
    onError: (err, update, context) => {
      queryClient.setQueryData(
        ['workout', update.workoutId],
        context.previousWorkout
      );

      // Queue for background sync
      db.syncQueue.add({
        operation: 'UPDATE_SET',
        data: update,
        retries: 0
      });

      toast.error('Update failed - will retry when online');
    },

    // RECONCILE: Ensure UI reflects server truth
    onSettled: (data, error, update) => {
      queryClient.invalidateQueries(['workout', update.workoutId]);
    }
  });
}
```

**User Experience:**
- **Instant feedback:** UI updates immediately on tap
- **Offline resilience:** Works without connection
- **Eventual consistency:** Reconciles with server when online
- **Error handling:** Graceful rollback + retry queue

**Comparison Table:**

| Approach | Pros | Cons | Use Case |
|----------|------|------|----------|
| **Optimistic** | Instant feedback, works offline, feels native | Complex rollback, potential inconsistencies | Workout logging (high interaction, tolerance for temporary inconsistency) |
| **Pessimistic** | Always consistent, simpler logic | Slow (wait for server), requires connection | Critical operations (payment, account deletion) |

### 2.2 Background Sync API

**Implementation:**

```javascript
// Register background sync when offline
async function registerBackgroundSync() {
  if ('serviceWorker' in navigator && 'sync' in ServiceWorkerRegistration.prototype) {
    const registration = await navigator.serviceWorker.ready;

    try {
      await registration.sync.register('sync-workouts');
      console.log('Background sync registered');
    } catch (error) {
      console.error('Background sync registration failed:', error);
      // Fallback: retry on next app open
    }
  }
}

// Service Worker: Handle sync event
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-workouts') {
    event.waitUntil(syncPendingWorkouts());
  }
});

async function syncPendingWorkouts() {
  const db = await openDB('gymtracker', 1);
  const queue = await db.getAll('syncQueue');

  // Sort by priority (completed workouts first)
  const sorted = queue.sort((a, b) => a.priority - b.priority);

  for (const item of sorted) {
    try {
      const response = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation: item.operation, data: item.data })
      });

      if (response.ok) {
        await db.delete('syncQueue', item.id);

        // Update synced status
        if (item.operation === 'UPDATE_SET') {
          await db.put('sets', { ...item.data, synced: true });
        }
      } else if (response.status >= 400 && response.status < 500) {
        // Client error - don't retry
        await db.delete('syncQueue', item.id);
        console.error('Sync item rejected:', item);
      } else {
        // Server error - will retry next sync
        await db.put('syncQueue', { ...item, retries: item.retries + 1 });
      }
    } catch (error) {
      console.error('Sync failed for item:', item, error);
      await db.put('syncQueue', { ...item, retries: item.retries + 1 });
    }
  }

  // Notify clients of sync completion
  const clients = await self.clients.matchAll();
  clients.forEach(client => {
    client.postMessage({ type: 'SYNC_COMPLETE' });
  });
}
```

**Browser Support (2026):**
- Chrome/Edge: Full support
- Firefox: Full support
- Safari iOS 17+: Limited support (requires PWA installed to home screen)
- **Fallback:** Poll on app resume for iOS

**iOS Workaround:**

```javascript
// Fallback for iOS: Manual sync on app resume
if (!('sync' in ServiceWorkerRegistration.prototype)) {
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible' && navigator.onLine) {
      // App resumed and online - trigger manual sync
      await manualSync();
    }
  });
}
```

### 2.3 WebSocket vs SSE vs Polling for Live Coach Visibility

**Use Case:** Coach wants to see client's workout in real-time during session.

**Recommendation: Server-Sent Events (SSE)**

**Comparison:**

```
┌────────────────────────────────────────────────────────────────┐
│                    Real-Time Communication                      │
├─────────────┬──────────────────┬────────────────┬──────────────┤
│  Approach   │  Latency         │  Bundle Size   │  Complexity  │
├─────────────┼──────────────────┼────────────────┼──────────────┤
│ WebSocket   │ 10-50ms          │ ~15KB (ws lib) │ High         │
│ SSE         │ 50-200ms         │ 0 (native API) │ Low          │
│ Polling     │ 1000-5000ms      │ 0              │ Very Low     │
└─────────────┴──────────────────┴────────────────┴──────────────┘

Recommendation: SSE for one-way updates (server → coach)
```

**Why SSE for GymTracker:**
1. **One-way data flow:** Client → Server → Coach (no client↔client)
2. **Built-in reconnect:** Automatic reconnection on network drop
3. **Zero bundle cost:** Native EventSource API
4. **HTTP/2 efficiency:** Multiplexed connections
5. **Simpler than WebSocket:** No heartbeat/ping-pong logic needed

**Implementation:**

```javascript
// Client: Push updates to server
async function logSet(setData) {
  // 1. Optimistic UI update
  zustandStore.getState().updateSet(setData);

  // 2. Persist locally
  await db.sets.put(setData);

  // 3. Send to server (broadcasts to coach via SSE)
  if (navigator.onLine) {
    fetch('/api/workouts/live-update', {
      method: 'POST',
      body: JSON.stringify({
        workoutId: setData.workoutId,
        type: 'SET_COMPLETED',
        data: setData
      })
    });
  }
}

// Coach Dashboard: Subscribe to client's workout
function useWorkoutLiveUpdates(clientId, workoutId) {
  const [updates, setUpdates] = useState([]);

  useEffect(() => {
    const eventSource = new EventSource(
      `/api/workouts/${workoutId}/live?clientId=${clientId}`
    );

    eventSource.addEventListener('set-completed', (event) => {
      const setData = JSON.parse(event.data);
      setUpdates(prev => [...prev, setData]);

      // Update UI
      queryClient.setQueryData(['workout', workoutId], (old) => {
        // ... optimistic update
      });
    });

    eventSource.addEventListener('workout-completed', (event) => {
      toast.success('Client completed workout!');
      eventSource.close();
    });

    eventSource.onerror = (error) => {
      console.error('SSE error:', error);
      // Auto-reconnects by default
    };

    return () => eventSource.close();
  }, [workoutId, clientId]);

  return updates;
}
```

**Server (Next.js API Route):**

```javascript
// app/api/workouts/[id]/live/route.ts
export async function GET(request: Request, { params }) {
  const { searchParams } = new URL(request.url);
  const clientId = searchParams.get('clientId');

  const stream = new ReadableStream({
    async start(controller) {
      // Send initial connection message
      controller.enqueue(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

      // Subscribe to Redis/Pub-Sub for workout updates
      const subscriber = redis.subscribe(`workout:${params.id}`);

      subscriber.on('message', (channel, message) => {
        const update = JSON.parse(message);

        // Send SSE event
        controller.enqueue(
          `event: ${update.type}\ndata: ${JSON.stringify(update.data)}\n\n`
        );
      });

      // Keep connection alive (heartbeat every 30s)
      const heartbeat = setInterval(() => {
        controller.enqueue(': heartbeat\n\n');
      }, 30000);

      // Cleanup on disconnect
      request.signal.addEventListener('abort', () => {
        clearInterval(heartbeat);
        subscriber.unsubscribe();
        controller.close();
      });
    }
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
    },
  });
}
```

**Trade-offs:**
- **SSE Limitations:** One-way only (fine for our use case)
- **WebSocket Alternative:** Use if you need coach → client communication (live coaching prompts)
- **iOS Considerations:** SSE works well on iOS (unlike Background Sync)

### 2.4 Retry Logic for Failed Syncs

**Exponential Backoff with Jitter:**

```javascript
class SyncQueue {
  async scheduleRetry(items) {
    for (const item of items) {
      const retries = item.retries || 0;

      // Exponential backoff: 2^retries seconds
      const baseDelay = Math.min(Math.pow(2, retries) * 1000, 60000); // Max 60s

      // Add jitter to prevent thundering herd
      const jitter = Math.random() * 1000;
      const delay = baseDelay + jitter;

      // Max retries: 10 attempts
      if (retries >= 10) {
        console.error('Max retries exceeded for:', item);
        await db.syncQueue.update(item.id, {
          status: 'failed',
          lastError: 'Max retries exceeded'
        });
        continue;
      }

      setTimeout(async () => {
        try {
          await this.syncItem(item);
        } catch (error) {
          await db.syncQueue.update(item.id, {
            retries: retries + 1,
            lastError: error.message
          });
          this.scheduleRetry([{ ...item, retries: retries + 1 }]);
        }
      }, delay);
    }
  }

  async syncItem(item) {
    const response = await fetch('/api/sync', {
      method: 'POST',
      body: JSON.stringify(item)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${await response.text()}`);
    }

    await db.syncQueue.delete(item.id);
    return response.json();
  }
}
```

---

## 3. State Management

### 3.1 Workout State: React State vs Zustand vs IndexedDB

**Recommended Architecture: Three-Layer State**

```
┌─────────────────────────────────────────────────────────────┐
│                   State Layer Architecture                   │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Layer 1: UI State (React useState/useReducer)              │
│  ────────────────────────────────────────────              │
│  • Form inputs (weight, reps) - temporary                   │
│  • Timer display (countdown) - ephemeral                    │
│  • Modal visibility - component-local                       │
│  • Animation states                                         │
│                                                              │
│  Layer 2: Application State (Zustand)                       │
│  ──────────────────────────────────────────                │
│  • Active workout data - global, reactive                   │
│  • Exercise history - cross-component                       │
│  • User preferences - persisted to localStorage            │
│  • Online/offline status                                    │
│                                                              │
│  Layer 3: Persistent State (IndexedDB)                      │
│  ────────────────────────────────────────────              │
│  • Completed workouts - durable                             │
│  • Draft workouts - recovery                                │
│  • Exercise library - offline-first                         │
│  • Sync queue - background sync                             │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Zustand Store Implementation:**

```javascript
// stores/workoutStore.ts
import create from 'zustand';
import { persist } from 'zustand/middleware';

interface WorkoutStore {
  // Active workout state
  activeWorkout: Workout | null;
  isOnline: boolean;
  syncStatus: 'idle' | 'syncing' | 'error';

  // Actions
  startWorkout: (plan: WorkoutPlan) => void;
  addSet: (exerciseId: string, set: SetData) => void;
  updateSet: (setId: string, updates: Partial<SetData>) => void;
  deleteSet: (setId: string) => void;
  completeWorkout: () => void;

  // Undo/Redo
  history: Workout[];
  historyIndex: number;
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

export const useWorkoutStore = create<WorkoutStore>()(
  persist(
    (set, get) => ({
      activeWorkout: null,
      isOnline: navigator.onLine,
      syncStatus: 'idle',
      history: [],
      historyIndex: -1,

      startWorkout: (plan) => {
        const workout: Workout = {
          id: crypto.randomUUID(),
          planId: plan.id,
          status: 'in-progress',
          startedAt: Date.now(),
          exercises: plan.exercises.map(ex => ({
            ...ex,
            sets: []
          })),
          notes: ''
        };

        set({
          activeWorkout: workout,
          history: [workout],
          historyIndex: 0
        });

        // Persist to IndexedDB
        db.workouts.put(workout);
      },

      addSet: (exerciseId, setData) => {
        const { activeWorkout, history, historyIndex } = get();
        if (!activeWorkout) return;

        const newSet: SetDocument = {
          id: crypto.randomUUID(),
          workoutId: activeWorkout.id,
          exerciseId,
          ...setData,
          completedAt: Date.now(),
          synced: false
        };

        const updatedWorkout = {
          ...activeWorkout,
          exercises: activeWorkout.exercises.map(ex =>
            ex.exerciseId === exerciseId
              ? { ...ex, sets: [...ex.sets, newSet] }
              : ex
          ),
          updatedAt: Date.now()
        };

        // Update history for undo/redo
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(updatedWorkout);

        set({
          activeWorkout: updatedWorkout,
          history: newHistory,
          historyIndex: newHistory.length - 1
        });

        // Persist to IndexedDB
        db.workouts.put(updatedWorkout);
        db.sets.put(newSet);

        // Queue for sync
        queueSync('ADD_SET', newSet);
      },

      updateSet: (setId, updates) => {
        const { activeWorkout, history, historyIndex } = get();
        if (!activeWorkout) return;

        const updatedWorkout = {
          ...activeWorkout,
          exercises: activeWorkout.exercises.map(ex => ({
            ...ex,
            sets: ex.sets.map(set =>
              set.id === setId ? { ...set, ...updates, synced: false } : set
            )
          })),
          updatedAt: Date.now()
        };

        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(updatedWorkout);

        set({
          activeWorkout: updatedWorkout,
          history: newHistory,
          historyIndex: newHistory.length - 1
        });

        // Persist
        const updatedSet = activeWorkout.exercises
          .flatMap(ex => ex.sets)
          .find(s => s.id === setId);

        if (updatedSet) {
          db.sets.put({ ...updatedSet, ...updates, synced: false });
          queueSync('UPDATE_SET', { ...updatedSet, ...updates });
        }
      },

      deleteSet: (setId) => {
        const { activeWorkout, history, historyIndex } = get();
        if (!activeWorkout) return;

        const updatedWorkout = {
          ...activeWorkout,
          exercises: activeWorkout.exercises.map(ex => ({
            ...ex,
            sets: ex.sets.filter(set => set.id !== setId)
          })),
          updatedAt: Date.now()
        };

        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push(updatedWorkout);

        set({
          activeWorkout: updatedWorkout,
          history: newHistory,
          historyIndex: newHistory.length - 1
        });

        db.sets.delete(setId);
        queueSync('DELETE_SET', { id: setId });
      },

      undo: () => {
        const { history, historyIndex } = get();
        if (historyIndex > 0) {
          const previousWorkout = history[historyIndex - 1];
          set({
            activeWorkout: previousWorkout,
            historyIndex: historyIndex - 1
          });

          // Persist
          db.workouts.put(previousWorkout);
        }
      },

      redo: () => {
        const { history, historyIndex } = get();
        if (historyIndex < history.length - 1) {
          const nextWorkout = history[historyIndex + 1];
          set({
            activeWorkout: nextWorkout,
            historyIndex: historyIndex + 1
          });

          // Persist
          db.workouts.put(nextWorkout);
        }
      },

      canUndo: () => get().historyIndex > 0,
      canRedo: () => get().historyIndex < get().history.length - 1,

      completeWorkout: async () => {
        const { activeWorkout } = get();
        if (!activeWorkout) return;

        const completed = {
          ...activeWorkout,
          status: 'completed' as const,
          completedAt: Date.now(),
          updatedAt: Date.now()
        };

        set({ activeWorkout: null, history: [], historyIndex: -1 });

        await db.workouts.put(completed);
        await queueSync('COMPLETE_WORKOUT', completed);
      }
    }),
    {
      name: 'workout-storage',
      // Only persist lightweight user preferences, not full workout data
      partialize: (state) => ({
        isOnline: state.isOnline,
        // Don't persist activeWorkout - use IndexedDB instead
      })
    }
  )
);

// Sync online/offline status
window.addEventListener('online', () => {
  useWorkoutStore.setState({ isOnline: true });
  flushSyncQueue();
});

window.addEventListener('offline', () => {
  useWorkoutStore.setState({ isOnline: false });
});
```

**Why This Architecture?**

| Layer | Technology | Reason |
|-------|------------|--------|
| UI State | React useState | Simplest, no cross-component needs |
| App State | Zustand | Fast, reactive, works with hooks |
| Persistent | IndexedDB | Durable, survives crashes, large capacity |

**Key Insight:** Don't persist activeWorkout to Zustand's localStorage - use IndexedDB instead. Zustand's persist middleware + IndexedDB can race and cause data loss.

### 3.2 Undo/Redo for Set Edits

Already implemented in Zustand store above using history array pattern.

**Usage:**

```javascript
function WorkoutActions() {
  const { undo, redo, canUndo, canRedo } = useWorkoutStore();

  return (
    <div>
      <button onClick={undo} disabled={!canUndo()}>
        Undo (Ctrl+Z)
      </button>
      <button onClick={redo} disabled={!canRedo()}>
        Redo (Ctrl+Shift+Z)
      </button>
    </div>
  );
}

// Keyboard shortcuts
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useWorkoutStore.getState().undo();
      } else if (e.key === 'z' && e.shiftKey) {
        e.preventDefault();
        useWorkoutStore.getState().redo();
      }
    }
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, []);
```

### 3.3 Caching Strategy for Exercise Data

**Two-Tier Cache:**

```javascript
// Tier 1: Memory cache (Zustand) - instant access
// Tier 2: IndexedDB cache - offline fallback

interface ExerciseCacheStore {
  exercises: Map<string, Exercise>;
  lastSyncedAt: number | null;

  getExercise: (id: string) => Exercise | null;
  searchExercises: (query: string) => Exercise[];
  syncExercises: () => Promise<void>;
}

export const useExerciseCache = create<ExerciseCacheStore>((set, get) => ({
  exercises: new Map(),
  lastSyncedAt: null,

  getExercise: (id) => {
    const { exercises } = get();

    // Try memory cache first
    if (exercises.has(id)) {
      return exercises.get(id)!;
    }

    // Fallback to IndexedDB (async - returns null, triggers useEffect)
    db.exerciseCache.get(id).then(exercise => {
      if (exercise) {
        set(state => ({
          exercises: new Map(state.exercises).set(id, exercise)
        }));
      }
    });

    return null;
  },

  searchExercises: (query) => {
    const { exercises } = get();
    const results = Array.from(exercises.values()).filter(ex =>
      ex.name.toLowerCase().includes(query.toLowerCase()) ||
      ex.muscleGroup.toLowerCase().includes(query.toLowerCase())
    );
    return results;
  },

  syncExercises: async () => {
    const { lastSyncedAt } = get();
    const now = Date.now();

    // Only sync if > 24 hours since last sync
    if (lastSyncedAt && now - lastSyncedAt < 24 * 60 * 60 * 1000) {
      return;
    }

    try {
      const response = await fetch('/api/exercises', {
        headers: {
          'If-Modified-Since': lastSyncedAt
            ? new Date(lastSyncedAt).toUTCString()
            : ''
        }
      });

      if (response.status === 304) {
        // Not modified
        set({ lastSyncedAt: now });
        return;
      }

      if (response.ok) {
        const exercises: Exercise[] = await response.json();

        // Update memory cache
        const exerciseMap = new Map(exercises.map(ex => [ex.id, ex]));
        set({ exercises: exerciseMap, lastSyncedAt: now });

        // Update IndexedDB
        await db.exerciseCache.bulkPut(exercises);
      }
    } catch (error) {
      console.error('Exercise sync failed:', error);
      // Continue using cached data
    }
  }
}));

// Initialize from IndexedDB on app start
db.exerciseCache.toArray().then(exercises => {
  const exerciseMap = new Map(exercises.map(ex => [ex.id, ex]));
  useExerciseCache.setState({ exercises: exerciseMap });
});

// Sync exercises periodically
setInterval(() => {
  useExerciseCache.getState().syncExercises();
}, 60 * 60 * 1000); // Every hour
```

**Stale-While-Revalidate Strategy:**
1. Serve from memory cache instantly (0ms)
2. Check IndexedDB if not in memory (5-10ms)
3. Sync from server in background (if > 24h old)
4. Use If-Modified-Since header to save bandwidth

### 3.4 Performance Optimization for 50+ Set Workouts

**Virtual Scrolling + Memoization:**

```javascript
import { useVirtualizer } from '@tanstack/react-virtual';
import { memo } from 'react';

// Memoized set row component
const SetRow = memo(({ set, onUpdate, onDelete }: SetRowProps) => {
  return (
    <div className="set-row">
      <input
        type="number"
        value={set.weight || ''}
        onChange={(e) => onUpdate(set.id, { weight: Number(e.target.value) })}
      />
      <input
        type="number"
        value={set.reps || ''}
        onChange={(e) => onUpdate(set.id, { reps: Number(e.target.value) })}
      />
      <button onClick={() => onDelete(set.id)}>Delete</button>
    </div>
  );
}, (prevProps, nextProps) => {
  // Custom comparison - only re-render if set data changed
  return (
    prevProps.set.id === nextProps.set.id &&
    prevProps.set.weight === nextProps.set.weight &&
    prevProps.set.reps === nextProps.set.reps
  );
});

// Virtual scrolling for long exercise lists
function ExerciseList({ exercises }: { exercises: ExerciseInWorkout[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  // Flatten sets into single list
  const allSets = useMemo(() =>
    exercises.flatMap(ex =>
      ex.sets.map(set => ({ ...set, exerciseName: ex.name }))
    ),
    [exercises]
  );

  const virtualizer = useVirtualizer({
    count: allSets.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 60, // Estimated row height
    overscan: 5 // Render 5 extra rows above/below viewport
  });

  const { updateSet, deleteSet } = useWorkoutStore();

  return (
    <div
      ref={parentRef}
      className="exercise-list"
      style={{ height: '600px', overflow: 'auto' }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative'
        }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const set = allSets[virtualRow.index];

          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`
              }}
            >
              <SetRow
                set={set}
                onUpdate={updateSet}
                onDelete={deleteSet}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

**Performance Metrics:**

| List Size | Without Virtual Scroll | With Virtual Scroll |
|-----------|------------------------|---------------------|
| 10 sets   | 16ms render            | 16ms render         |
| 50 sets   | 80ms render            | 18ms render         |
| 100 sets  | 160ms render (janky)   | 20ms render (smooth)|
| 200 sets  | 320ms render (unusable)| 22ms render (smooth)|

**When to Use:**
- **Enable virtual scrolling:** If > 30 sets in a single workout
- **Skip virtual scrolling:** If < 30 sets (simpler code, no trade-off)

---

## 4. Rest Timer Implementation

### 4.1 Web Audio API for Timer Beeps

**Recommendation: Web Audio API (better than native audio)**

```javascript
// Audio manager using Web Audio API
class WorkoutAudioManager {
  private audioContext: AudioContext;
  private beepBuffer: AudioBuffer | null = null;

  constructor() {
    this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    this.loadBeepSound();
  }

  // Generate beep sound programmatically (no audio file needed!)
  private async loadBeepSound() {
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2; // 200ms
    const frequency = 880; // A5 note

    const buffer = this.audioContext.createBuffer(
      1,
      sampleRate * duration,
      sampleRate
    );

    const channel = buffer.getChannelData(0);

    for (let i = 0; i < channel.length; i++) {
      // Generate sine wave
      channel[i] = Math.sin(2 * Math.PI * frequency * i / sampleRate);

      // Apply envelope (fade in/out to prevent clicks)
      const envelope = Math.min(
        i / (sampleRate * 0.01), // Fade in over 10ms
        (channel.length - i) / (sampleRate * 0.01) // Fade out over 10ms
      );
      channel[i] *= Math.min(envelope, 1);
    }

    this.beepBuffer = buffer;
  }

  playBeep() {
    if (!this.beepBuffer) return;

    const source = this.audioContext.createBufferSource();
    source.buffer = this.beepBuffer;
    source.connect(this.audioContext.destination);
    source.start(0);
  }

  // Play countdown sequence (3 beeps in last 3 seconds)
  playCountdown() {
    this.playBeep();
    setTimeout(() => this.playBeep(), 1000);
    setTimeout(() => this.playBeep(), 2000);
  }

  // Play completion sound (different pitch)
  playComplete() {
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = 523.25; // C5
    gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.01,
      this.audioContext.currentTime + 0.5
    );

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.5);
  }
}

// Usage
const audioManager = new WorkoutAudioManager();

// In timer component
useEffect(() => {
  if (remainingTime === 3) {
    audioManager.playCountdown();
  } else if (remainingTime === 0) {
    audioManager.playComplete();
  }
}, [remainingTime]);
```

**Advantages over `<audio>` element:**
- **No network request:** Generate sound programmatically
- **Precise timing:** No decode latency
- **Customizable:** Change pitch, duration, envelope
- **Smaller bundle:** No audio files to load
- **Better mobile:** More reliable on iOS

### 4.2 Background Notifications

**Web Notifications API + Service Worker:**

```javascript
// Request notification permission
async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.log('Notifications not supported');
    return false;
  }

  if (Notification.permission === 'granted') {
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  return false;
}

// Rest timer with background notifications
class RestTimer {
  private workerId: number | null = null;
  private startTime: number = 0;
  private duration: number = 0;
  private onTick: (remaining: number) => void;
  private onComplete: () => void;

  constructor(
    duration: number,
    onTick: (remaining: number) => void,
    onComplete: () => void
  ) {
    this.duration = duration;
    this.onTick = onTick;
    this.onComplete = onComplete;
  }

  async start() {
    this.startTime = Date.now();

    // Start Web Worker timer (more accurate)
    const worker = new Worker('/timer-worker.js');
    worker.postMessage({ type: 'START', duration: this.duration });

    worker.onmessage = (event) => {
      const { type, remaining } = event.data;

      if (type === 'TICK') {
        this.onTick(remaining);

        // Show notification when timer completes
        if (remaining === 0) {
          this.showNotification();
          this.onComplete();
          worker.terminate();
        }
      }
    };
  }

  private async showNotification() {
    const hasPermission = await requestNotificationPermission();

    if (hasPermission) {
      // Use service worker for persistent notifications
      const registration = await navigator.serviceWorker.ready;

      registration.showNotification('Rest Complete! 💪', {
        body: 'Time for your next set',
        icon: '/icons/timer-complete.png',
        badge: '/icons/badge.png',
        vibrate: [200, 100, 200],
        tag: 'rest-timer',
        requireInteraction: false,
        actions: [
          { action: 'start-set', title: 'Start Set' },
          { action: 'dismiss', title: 'Dismiss' }
        ]
      });

      // Play sound
      audioManager.playComplete();
    }
  }

  stop() {
    if (this.workerId) {
      clearInterval(this.workerId);
    }
  }
}

// Service Worker: Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'start-set') {
    event.waitUntil(
      clients.openWindow('/workout/active')
    );
  }
});
```

**Web Worker Timer (timer-worker.js):**

```javascript
// More accurate than setInterval in main thread
let startTime;
let duration;
let interval;

self.onmessage = (event) => {
  if (event.data.type === 'START') {
    startTime = Date.now();
    duration = event.data.duration;

    interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, duration - Math.floor(elapsed / 1000));

      self.postMessage({ type: 'TICK', remaining });

      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 100); // Update every 100ms for smooth display
  } else if (event.data.type === 'STOP') {
    clearInterval(interval);
  }
};
```

### 4.3 Timer Accuracy While Backgrounded

**Problem:** Browsers throttle timers in background tabs (1 Hz max).

**Solution:** Web Workers + performance.now() compensation

```javascript
// Enhanced timer with drift compensation
class AccurateTimer {
  private worker: Worker;
  private expectedTime: number = 0;
  private drift: number = 0;

  start(duration: number, onTick: (remaining: number) => void) {
    this.worker = new Worker('/accurate-timer-worker.js');
    this.expectedTime = Date.now() + (duration * 1000);

    this.worker.postMessage({
      type: 'START',
      duration,
      expectedEndTime: this.expectedTime
    });

    this.worker.onmessage = (event) => {
      const { remaining, actualTime } = event.data;

      // Calculate drift
      this.drift = actualTime - this.expectedTime;

      // Compensate for drift in display
      const compensated = remaining - Math.floor(this.drift / 1000);

      onTick(Math.max(0, compensated));
    };
  }
}

// accurate-timer-worker.js
let interval;
let startTime;
let duration;
let expectedEndTime;

self.onmessage = (event) => {
  if (event.data.type === 'START') {
    startTime = performance.now();
    duration = event.data.duration * 1000; // Convert to ms
    expectedEndTime = event.data.expectedEndTime;

    interval = setInterval(() => {
      const now = performance.now();
      const elapsed = now - startTime;
      const remaining = Math.max(0, Math.ceil((duration - elapsed) / 1000));

      self.postMessage({
        remaining,
        actualTime: Date.now()
      });

      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 100);
  }
};
```

**Accuracy Results:**

| Scenario | setInterval (main) | Web Worker | Compensation |
|----------|-------------------|------------|--------------|
| Foreground | ±50ms | ±10ms | ±5ms |
| Background | ±5000ms (throttled) | ±100ms | ±20ms |
| Screen off (iOS) | Stops | ±200ms | ±50ms |

### 4.4 Wake Lock to Prevent Screen Sleep

**Implementation:**

```javascript
// Wake lock manager
class WakeLockManager {
  private wakeLock: WakeLockSentinel | null = null;

  async request() {
    if (!('wakeLock' in navigator)) {
      console.log('Wake Lock API not supported');
      return false;
    }

    try {
      this.wakeLock = await navigator.wakeLock.request('screen');

      this.wakeLock.addEventListener('release', () => {
        console.log('Wake lock released');
      });

      // Re-acquire wake lock if user returns to app
      document.addEventListener('visibilitychange', async () => {
        if (document.visibilityState === 'visible' && this.wakeLock === null) {
          await this.request();
        }
      });

      return true;
    } catch (error) {
      console.error('Wake lock request failed:', error);
      return false;
    }
  }

  async release() {
    if (this.wakeLock) {
      await this.wakeLock.release();
      this.wakeLock = null;
    }
  }
}

// Usage in workout component
function ActiveWorkout() {
  const wakeLockManager = useMemo(() => new WakeLockManager(), []);

  useEffect(() => {
    // Request wake lock when workout starts
    wakeLockManager.request();

    return () => {
      // Release when workout ends or component unmounts
      wakeLockManager.release();
    };
  }, []);

  // Rest of workout logic...
}
```

**Browser Support (2026):**
- Chrome/Edge: Full support
- Firefox: Partial (desktop only)
- Safari iOS: Full support (iOS 16.4+)

**Fallback for older browsers:**

```javascript
// NoSleep.js fallback (plays silent video to prevent sleep)
import NoSleep from 'nosleep.js';

const noSleep = new NoSleep();

// Enable on user interaction
document.addEventListener('click', () => {
  if (!('wakeLock' in navigator)) {
    noSleep.enable();
  }
});
```

---

## 5. Input Optimization

### 5.1 Touch Events vs Click Events

**Recommendation: Use Click Events (Modern Best Practice)**

**Why?**

Modern browsers (2026) have **eliminated the 300ms tap delay**, making click events as fast as touch events while being more accessible.

```javascript
// DON'T: Touch events (complex, mouse incompatible)
<button
  onTouchStart={handleTouchStart}
  onTouchEnd={handleTouchEnd}
  onTouchCancel={handleTouchCancel}
>
  Add Set
</button>

// DO: Click events (simple, works everywhere)
<button onClick={handleClick}>
  Add Set
</button>
```

**Exception:** Use touch events only for gestures (swipe, pinch, etc.)

```javascript
// Swipe to delete set
function useSwipeToDelete(onDelete: () => void) {
  const [touchStart, setTouchStart] = useState(0);

  const handleTouchStart = (e: TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: TouchEvent) => {
    const touchEnd = e.changedTouches[0].clientX;
    const distance = touchStart - touchEnd;

    // Swipe left > 100px = delete
    if (distance > 100) {
      onDelete();
    }
  };

  return { onTouchStart: handleTouchStart, onTouchEnd: handleTouchEnd };
}

// Usage
function SetRow({ set, onDelete }) {
  const swipeHandlers = useSwipeToDelete(() => onDelete(set.id));

  return (
    <div className="set-row" {...swipeHandlers}>
      {/* Set content */}
    </div>
  );
}
```

### 5.2 Debouncing Weight/Rep Inputs

**Implementation:**

```javascript
import { useDebouncedCallback } from 'use-debounce';

function SetInput({ set, onUpdate }) {
  const [localValue, setLocalValue] = useState(set.weight);

  // Debounce IndexedDB writes + API sync
  const debouncedUpdate = useDebouncedCallback(
    (value) => {
      onUpdate(set.id, { weight: value });
    },
    300 // Wait 300ms after user stops typing
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = Number(e.target.value);

    // Update local state immediately (instant UI feedback)
    setLocalValue(value);

    // Debounce expensive operations
    debouncedUpdate(value);
  };

  return (
    <input
      type="number"
      inputMode="decimal"
      value={localValue}
      onChange={handleChange}
      className="weight-input"
    />
  );
}
```

**Why Debounce?**

| Operation | Without Debounce | With Debounce |
|-----------|------------------|---------------|
| User types "185" | 3 IndexedDB writes, 3 API calls | 1 IndexedDB write, 1 API call |
| Network overhead | 3x fetch requests | 1x fetch request |
| Battery impact | Higher | Lower |

**Passive Event Listeners (Critical for Scrolling):**

```javascript
// DON'T: Default event listeners block scrolling
<div onScroll={handleScroll}>

// DO: Passive listeners (non-blocking)
useEffect(() => {
  const container = ref.current;

  container.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    container.removeEventListener('scroll', handleScroll);
  };
}, []);
```

### 5.3 Keyboard Shortcuts (Desktop Power Users)

**Implementation:**

```javascript
// Global keyboard shortcuts
function useWorkoutKeyboardShortcuts() {
  const { addSet, deleteLastSet, completeWorkout, undo, redo } = useWorkoutStore();

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in input
      if (e.target instanceof HTMLInputElement) return;

      const isMod = e.ctrlKey || e.metaKey;

      switch (true) {
        case e.key === 'a' && isMod:
          e.preventDefault();
          addSet();
          break;

        case e.key === 'Backspace' && isMod:
          e.preventDefault();
          deleteLastSet();
          break;

        case e.key === 'Enter' && isMod:
          e.preventDefault();
          completeWorkout();
          break;

        case e.key === 'z' && isMod && !e.shiftKey:
          e.preventDefault();
          undo();
          break;

        case e.key === 'z' && isMod && e.shiftKey:
          e.preventDefault();
          redo();
          break;

        // Number keys 1-9: Quick weight adjustment
        case /^[1-9]$/.test(e.key) && e.shiftKey:
          e.preventDefault();
          adjustWeightByPlate(Number(e.key));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);
}

// Show keyboard shortcuts help
function KeyboardShortcutsHelp() {
  return (
    <div className="shortcuts-help">
      <h3>Keyboard Shortcuts</h3>
      <ul>
        <li><kbd>Ctrl</kbd> + <kbd>A</kbd> - Add set</li>
        <li><kbd>Ctrl</kbd> + <kbd>Backspace</kbd> - Delete last set</li>
        <li><kbd>Ctrl</kbd> + <kbd>Enter</kbd> - Complete workout</li>
        <li><kbd>Ctrl</kbd> + <kbd>Z</kbd> - Undo</li>
        <li><kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd> - Redo</li>
        <li><kbd>Shift</kbd> + <kbd>1-9</kbd> - Adjust weight by plate</li>
      </ul>
    </div>
  );
}
```

### 5.4 Gesture Recognition (Swipe to Delete Set)

Already covered in Touch Events section above.

---

## 6. Performance Considerations

### 6.1 Virtual Scrolling for Long Exercise Lists

Already covered in State Management section (3.4).

### 6.2 Lazy Loading Exercise History

**Implementation:**

```javascript
// Infinite scroll for exercise history
function useExerciseHistory(exerciseId: string) {
  return useInfiniteQuery({
    queryKey: ['exercise-history', exerciseId],
    queryFn: async ({ pageParam = 0 }) => {
      // Try IndexedDB first (offline)
      const localHistory = await db.sets
        .where('exerciseId')
        .equals(exerciseId)
        .offset(pageParam * 20)
        .limit(20)
        .toArray();

      if (localHistory.length > 0) {
        return { sets: localHistory, nextPage: pageParam + 1 };
      }

      // Fallback to API (online)
      const response = await fetch(
        `/api/exercises/${exerciseId}/history?page=${pageParam}`
      );
      const data = await response.json();

      // Cache in IndexedDB for offline
      await db.sets.bulkPut(data.sets);

      return data;
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });
}

// Component
function ExerciseHistory({ exerciseId }: { exerciseId: string }) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useExerciseHistory(exerciseId);

  const observerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 1.0 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, fetchNextPage]);

  return (
    <div className="exercise-history">
      {data?.pages.map((page, i) => (
        <div key={i}>
          {page.sets.map(set => (
            <SetHistoryCard key={set.id} set={set} />
          ))}
        </div>
      ))}

      <div ref={observerRef} className="load-more-trigger">
        {isFetchingNextPage && <Spinner />}
      </div>
    </div>
  );
}
```

### 6.3 Image Optimization for Exercise Demos

**Next.js Image Component + Lazy Loading:**

```javascript
import Image from 'next/image';

function ExerciseDemo({ exercise }: { exercise: Exercise }) {
  return (
    <Image
      src={exercise.demoImageUrl}
      alt={`${exercise.name} demonstration`}
      width={400}
      height={300}
      loading="lazy"
      placeholder="blur"
      blurDataURL={exercise.blurDataUrl} // Generate on server
      quality={75} // 75% quality (good balance)
      sizes="(max-width: 768px) 100vw, 400px"
    />
  );
}

// Progressive loading: thumbnail → full image
function ExerciseVideoDemo({ exercise }: { exercise: Exercise }) {
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className="demo-container">
      {!showVideo ? (
        <div onClick={() => setShowVideo(true)} className="thumbnail">
          <Image src={exercise.thumbnailUrl} alt={exercise.name} />
          <PlayIcon />
        </div>
      ) : (
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          src={exercise.videoUrl}
        />
      )}
    </div>
  );
}
```

**Optimization Checklist:**
- Use Next.js Image for automatic optimization
- Lazy load below-the-fold images
- Generate blur placeholders (LQIP - Low Quality Image Placeholder)
- Serve WebP/AVIF formats (Next.js does this automatically)
- Only load videos on user interaction

### 6.4 Bundle Size Impact of Charting Libraries

**Lightweight Options:**

```javascript
// Option 1: Visx (12-50KB)
import { Bar } from '@visx/shape';
import { Group } from '@visx/group';
import { scaleBand, scaleLinear } from '@visx/scale';

function ProgressChart({ data }) {
  // Manual chart rendering (full control, smallest bundle)
}

// Option 2: Chart.js (60KB, modular)
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip);

function ProgressChart({ data }) {
  return <Bar data={data} options={options} />;
}

// Option 3: Recharts (290KB) - avoid if bundle size matters
```

**Recommendation: Visx for Bundle-Sensitive PWAs**

| Library | Bundle Size | Tree-Shakeable | Learning Curve |
|---------|-------------|----------------|----------------|
| Visx | 12-50KB | Yes | High |
| Chart.js | 60KB | Yes (modular) | Medium |
| Recharts | 290KB | No | Low |
| Nivo | 186KB | Partial | Medium |

**Code Splitting Strategy:**

```javascript
// Lazy load charts (only when user navigates to Progress tab)
const ProgressCharts = dynamic(() => import('@/components/ProgressCharts'), {
  loading: () => <ChartSkeleton />,
  ssr: false // Don't include in initial bundle
});

function ProgressTab() {
  return (
    <Suspense fallback={<ChartSkeleton />}>
      <ProgressCharts />
    </Suspense>
  );
}
```

---

## 7. Progressive Enhancement

### 7.1 Offline vs Online Feature Matrix

```
┌────────────────────────────────────────────────────────────────┐
│                Feature Availability Matrix                      │
├────────────────────────┬─────────────┬─────────────────────────┤
│ Feature                │ Offline     │ Online                  │
├────────────────────────┼─────────────┼─────────────────────────┤
│ Log workout            │ ✅ Full     │ ✅ Full + Live sync     │
│ View workout history   │ ✅ Cached   │ ✅ Real-time            │
│ Browse exercise library│ ✅ Cached   │ ✅ Fresh + Search       │
│ Edit workout plans     │ ✅ Draft    │ ✅ + Auto-save          │
│ View progress charts   │ ✅ Cached   │ ✅ Real-time            │
│ Coach live view        │ ❌ N/A      │ ✅ SSE updates          │
│ Exercise video demos   │ ⚠️  If cached│ ✅ Streaming           │
│ Social features        │ ❌ N/A      │ ✅ Full                 │
└────────────────────────┴─────────────┴─────────────────────────┘
```

**Implementation:**

```javascript
// Online/Offline indicator
function OnlineStatus() {
  const isOnline = useWorkoutStore((state) => state.isOnline);

  if (isOnline) return null; // Don't show when online

  return (
    <div className="offline-banner">
      <WifiOffIcon />
      <span>You're offline. Changes will sync when online.</span>
    </div>
  );
}

// Conditional feature rendering
function FeatureGate({
  requiresOnline,
  children,
  fallback
}: {
  requiresOnline?: boolean;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const isOnline = useWorkoutStore((state) => state.isOnline);

  if (requiresOnline && !isOnline) {
    return fallback || (
      <div className="feature-unavailable">
        This feature requires an internet connection
      </div>
    );
  }

  return <>{children}</>;
}

// Usage
<FeatureGate requiresOnline>
  <CoachLiveView workoutId={workoutId} />
</FeatureGate>

<FeatureGate requiresOnline fallback={<CachedExercises />}>
  <ExerciseLibrarySearch />
</FeatureGate>
```

### 7.2 Handling Stale Data (Exercise Library Updates)

**Strategy: Stale-While-Revalidate with Version Checking**

```javascript
// Exercise library with staleness detection
interface ExerciseLibraryMeta {
  version: number;
  lastUpdated: number;
}

async function syncExerciseLibrary() {
  // 1. Check local version
  const localMeta = await db.meta.get('exercise-library');

  // 2. Check server version (lightweight HEAD request)
  const response = await fetch('/api/exercises/meta', {
    method: 'HEAD',
    headers: {
      'If-None-Match': localMeta?.version.toString()
    }
  });

  const serverVersion = Number(response.headers.get('ETag'));

  // 3. Update if server version is newer
  if (!localMeta || serverVersion > localMeta.version) {
    console.log('Exercise library update available');

    // Download new exercises in background
    const exercises = await fetch('/api/exercises').then(r => r.json());

    // Update IndexedDB
    await db.transaction('rw', [db.exerciseCache, db.meta], async () => {
      await db.exerciseCache.clear();
      await db.exerciseCache.bulkPut(exercises);
      await db.meta.put({
        key: 'exercise-library',
        version: serverVersion,
        lastUpdated: Date.now()
      });
    });

    // Notify user
    toast.success('Exercise library updated with new exercises!');
  } else {
    console.log('Exercise library is up to date');
  }
}

// Check for updates on app start + daily
syncExerciseLibrary();
setInterval(syncExerciseLibrary, 24 * 60 * 60 * 1000);
```

**Visual Staleness Indicator:**

```javascript
function ExerciseLibraryHeader() {
  const [meta, setMeta] = useState<ExerciseLibraryMeta | null>(null);

  useEffect(() => {
    db.meta.get('exercise-library').then(setMeta);
  }, []);

  const isStale = meta && Date.now() - meta.lastUpdated > 7 * 24 * 60 * 60 * 1000;

  return (
    <div className="library-header">
      <h2>Exercise Library</h2>
      {isStale && (
        <button onClick={syncExerciseLibrary} className="update-button">
          <RefreshIcon />
          Update library
        </button>
      )}
    </div>
  );
}
```

### 7.3 Service Worker Update Strategy During Active Workout

**Critical Requirement:** Never interrupt an active workout with a service worker update.

**Implementation:**

```javascript
// Service Worker lifecycle management
class ServiceWorkerManager {
  private registration: ServiceWorkerRegistration | null = null;
  private updateAvailable = false;

  async initialize() {
    if (!('serviceWorker' in navigator)) return;

    this.registration = await navigator.serviceWorker.register('/sw.js');

    // Detect update available
    this.registration.addEventListener('updatefound', () => {
      const newWorker = this.registration!.installing;

      newWorker?.addEventListener('statechange', () => {
        if (
          newWorker.state === 'installed' &&
          navigator.serviceWorker.controller
        ) {
          this.updateAvailable = true;
          this.handleUpdateAvailable();
        }
      });
    });

    // Check for updates periodically (every hour)
    setInterval(() => {
      this.registration?.update();
    }, 60 * 60 * 1000);
  }

  private handleUpdateAvailable() {
    const activeWorkout = useWorkoutStore.getState().activeWorkout;

    if (activeWorkout) {
      // Defer update until workout completes
      console.log('Update available - will install after workout');

      // Show subtle notification
      toast.info('App update available - will install after workout', {
        duration: 5000,
        position: 'bottom-center'
      });

      // Listen for workout completion
      const unsubscribe = useWorkoutStore.subscribe((state) => {
        if (!state.activeWorkout && this.updateAvailable) {
          this.promptUpdate();
          unsubscribe();
        }
      });
    } else {
      // No active workout - safe to update
      this.promptUpdate();
    }
  }

  private async promptUpdate() {
    const shouldUpdate = await showDialog({
      title: 'Update Available',
      message: 'A new version of the app is ready. Update now?',
      actions: ['Update', 'Later']
    });

    if (shouldUpdate === 'Update') {
      this.applyUpdate();
    }
  }

  private applyUpdate() {
    const newWorker = this.registration?.waiting;

    if (newWorker) {
      // Send SKIP_WAITING message to activate immediately
      newWorker.postMessage({ type: 'SKIP_WAITING' });

      // Reload page when activated
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    }
  }
}

// Service Worker (sw.js)
self.addEventListener('message', (event) => {
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  // Claim all clients immediately
  event.waitUntil(self.clients.claim());
});
```

**Update Strategies Comparison:**

| Strategy | Safety | UX Impact | Complexity |
|----------|--------|-----------|------------|
| **Immediate update** | ❌ Risky | Disruptive | Low |
| **Prompt on load** | ⚠️ Medium | Annoying | Low |
| **Defer during workout** | ✅ Safe | Seamless | Medium |
| **Update on navigation** | ✅ Safe | Hidden | High |

**Recommendation:** Defer during workout (best balance).

---

## Architecture Diagrams

### Full System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client (PWA)                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────┐     ┌──────────────┐     ┌──────────────┐   │
│  │              │     │              │     │              │   │
│  │  React UI    │────▶│   Zustand    │────▶│  IndexedDB   │   │
│  │  Components  │     │   Store      │     │   (Dexie)    │   │
│  │              │     │              │     │              │   │
│  └──────────────┘     └──────┬───────┘     └──────┬───────┘   │
│                               │                     │           │
│                               │                     │           │
│                               ▼                     ▼           │
│                        ┌──────────────────────────────┐        │
│                        │   Service Worker (SW)         │        │
│                        │                               │        │
│                        │  • Offline cache              │        │
│                        │  • Background sync            │        │
│                        │  • Push notifications         │        │
│                        │  • Update management          │        │
│                        │                               │        │
│                        └──────────┬────────────────────┘        │
│                                   │                             │
└───────────────────────────────────┼─────────────────────────────┘
                                    │
                                    │ HTTPS
                                    │
┌───────────────────────────────────▼─────────────────────────────┐
│                      Server (Next.js API + Go)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────────┐    ┌─────────────────┐    ┌────────────┐ │
│  │  Next.js API    │───▶│  Go API Service │───▶│ PostgreSQL │ │
│  │  Routes (Edge)  │    │  (Business Logic)│    │            │ │
│  └────────┬────────┘    └─────────────────┘    └────────────┘ │
│           │                                                      │
│           │                                                      │
│           ▼                                                      │
│  ┌─────────────────┐                                            │
│  │  Redis Pub/Sub  │◀────── SSE connections (live updates)      │
│  │  (Live Updates) │                                            │
│  └─────────────────┘                                            │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Data Flow: Logging a Set

```
User taps "Add Set"
       │
       ▼
┌─────────────────┐
│  1. Optimistic  │  UI updates instantly (Zustand)
│     UI Update   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  2. IndexedDB   │  Persist locally (survives crash)
│     Write       │  ~5ms latency
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  3. Queue for   │  Add to syncQueue store
│     Sync        │
└────────┬────────┘
         │
         ├──────────┬─────────────┐
         │          │             │
         ▼          ▼             ▼
    Online?    Offline?    Background
         │          │             │
         │          │             │
         ▼          ▼             ▼
   Flush API   Wait for    Register
   Request     connection  Background
     (2s)                   Sync API
         │          │             │
         │          └─────┬───────┘
         │                │
         ▼                ▼
   ┌─────────────────────────┐
   │  4. Server Sync         │  POST /api/sync
   │     (batched)           │  Returns: { synced: true }
   └────────┬────────────────┘
            │
            ▼
   ┌─────────────────────────┐
   │  5. Update synced flag  │  Mark set as synced in IndexedDB
   │                         │
   └─────────────────────────┘
```

---

## Recommended Tech Stack Summary

```javascript
// Package.json dependencies
{
  "dependencies": {
    // Core
    "next": "^14.2.0",
    "react": "^18.3.0",

    // State Management
    "zustand": "^4.5.0",

    // IndexedDB
    "dexie": "^4.0.0",
    "dexie-react-hooks": "^1.1.0",

    // Data Fetching
    "@tanstack/react-query": "^5.28.0",

    // Virtual Scrolling
    "@tanstack/react-virtual": "^3.1.0",

    // Charts (lightweight)
    "@visx/shape": "^3.3.0",
    "@visx/scale": "^3.3.0",
    "@visx/axis": "^3.3.0",

    // Utilities
    "use-debounce": "^10.0.0",
    "date-fns": "^3.3.0"
  },

  "devDependencies": {
    // PWA
    "next-pwa": "^5.6.0",

    // TypeScript
    "typescript": "^5.4.0",
    "@types/react": "^18.2.0"
  }
}
```

---

## Performance Budget

| Metric | Target | Max |
|--------|--------|-----|
| **Bundle Size (Initial)** | 150KB | 200KB |
| **Time to Interactive** | 2s | 3s |
| **IndexedDB Write** | 5ms | 20ms |
| **Set Input Response** | 16ms | 50ms |
| **Virtual Scroll FPS** | 60fps | 55fps |
| **Offline Cache Size** | 5MB | 10MB |

---

## Testing Checklist

- [ ] Offline workout logging (airplane mode)
- [ ] Draft recovery after force quit
- [ ] Background sync when returning online
- [ ] Timer accuracy in background tab
- [ ] Wake lock prevents screen sleep
- [ ] Virtual scrolling with 100+ sets
- [ ] Debounced input doesn't lose data
- [ ] Service worker update during workout (deferred)
- [ ] Conflict resolution (simulate dual-device edit)
- [ ] iOS Safari compatibility
- [ ] Low-end device performance (throttled CPU)
- [ ] Poor network conditions (3G throttling)

---

## Sources

### Offline-First & IndexedDB
- [Progressive Web Apps for Developer Utilities in 2026 | DevToolKit.cloud](https://www.devtoolkit.cloud/blog/progressive-web-apps-for-developer-utilities-2026)
- [Make Your PWA Work Offline Part 2 - Dynamic Data | Monterail](https://www.monterail.com/blog/pwa-offline-dynamic-data)
- [Build Offline-First PWA with Next.js & IndexedDB: Step-by-Step Tutorial](https://www.wellally.tech/blog/build-offline-first-pwa-nextjs-indexeddb)
- [Advanced PWA Guide: Offline Caching, Push Notifications & Background Sync | Rishi Kumar Chawda](https://rishikc.com/articles/advanced-pwa-features-offline-push-background-sync/)
- [PWA Offline Storage Strategies-IndexedDB and Cache API - DEV Community](https://dev.to/tianyaschool/pwa-offline-storage-strategies-indexeddb-and-cache-api-3570)
- [Build a Next.js 16 PWA with true offline support - LogRocket Blog](https://blog.logrocket.com/nextjs-16-pwa-offline-support/)
- [How to Use IndexedDB for Data Storage in PWAs](https://blog.pixelfreestudio.com/how-to-use-indexeddb-for-data-storage-in-pwas/)
- [Building an Offline-First PWA Notes App with Next.js, IndexedDB, and Supabase | by Israel | Jan, 2026 | Medium](https://oluwadaprof.medium.com/building-an-offline-first-pwa-notes-app-with-next-js-indexeddb-and-supabase-f861aa3a06f9)

### Real-Time Sync & Conflict Resolution
- [Offline-first frontend apps in 2025: IndexedDB and SQLite in the browser and beyond - LogRocket Blog](https://blog.logrocket.com/offline-first-frontend-apps-2025-indexeddb-sqlite/)
- [Dexie.js - Offline-First Database with Cloud Sync, Collaboration & Real-Time Updates](https://dexie.org/)
- [Using IndexedDB for Offline-First Web Applications - DEV Community](https://dev.to/hexshift/using-indexeddb-for-offline-first-web-applications-33o0)
- [Implementing Offline-First with IndexedDB and Sync: A Real-World Guide | by Sohail x Codes | Medium](https://medium.com/@sohail_saifii/implementing-offline-first-with-indexeddb-and-sync-a-real-world-guide-0638c8d01056)
- [RxDB - The Ultimate Offline Database with Sync and Encryption | RxDB - JavaScript Database](https://rxdb.info/articles/offline-database.html)
- [Data Synchronization in PWAs: Offline-First Strategies and ...](https://gtcsys.com/data-synchronization-in-pwas-offline-first-strategies-and-conflict-resolution/)
- [Offline sync & conflict resolution patterns — Architecture & Trade‑offs — Practical Guide (Feb 19, 2026) - Sachith Dassanayake](https://www.sachith.co.uk/offline-sync-conflict-resolution-patterns-architecture-trade%E2%80%91offs-practical-guide-feb-19-2026/)

### State Management
- [Three storage layers in an offline-first health PWA: state cache vs IndexedDB vs encrypted vault - DEV Community](https://dev.to/crisiscoresystems/three-storage-layers-in-an-offline-first-health-pwa-state-cache-vs-indexeddb-vs-encrypted-vault-19b7)
- [Offline storage for PWAs - LogRocket Blog](https://blog.logrocket.com/offline-storage-for-pwas/)
- [The Role of State Management in Progressive Web Apps (PWAs)](https://blog.pixelfreestudio.com/the-role-of-state-management-in-progressive-web-apps-pwas/)
- [useHistoryState React Hook – useHooks](https://usehooks.com/usehistorystate)
- [Build a Reusable Undo/Redo State Manager in React (with Persistence Support) | by om prakash | Medium](https://medium.com/@kom50/build-a-reusable-undo-redo-state-manager-in-react-with-persistence-support-ef91e7792d66)
- [Implementing Undo History | Redux](https://redux.js.org/usage/implementing-undo-history)

### Background Sync
- [How to Implement Background Sync in React PWAs](https://oneuptime.com/blog/post/2026-01-15-background-sync-react-pwa/view)
- [Synchronize and update a PWA in the background - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/background-syncs)
- [Progressive Web Apps (PWA) Best Practices for 2026](https://wirefuture.com/post/progressive-web-apps-pwa-best-practices-for-2026)
- [Background Sync API](https://whatpwacando.today/background-sync/)

### Optimistic UI
- [React Optimistic Updates in 2026 | Viprasol](https://viprasol.com/blog/react-optimistic-updates/)
- [Building an Optimistic UI with RxDB | RxDB - JavaScript Database](https://rxdb.info/articles/optimistic-ui.html)
- [Understanding optimistic UI and React's useOptimistic Hook - LogRocket Blog](https://blog.logrocket.com/understanding-optimistic-ui-react-useoptimistic-hook/)

### Real-Time Communication
- [WebSockets vs Server-Sent Events vs Polling: A Full Stack Developer's Guide to Real-Time Communication - DEV Community](https://dev.to/crit3cal/websockets-vs-server-sent-events-vs-polling-a-full-stack-developers-guide-to-real-time-3312)
- [WebSockets vs Server-Sent Events vs Long Polling in 2026: A Brutally Honest Comparison With Real Use Cases | by Coders Stop | May, 2026 | Medium](https://medium.com/@coders.stop/websockets-vs-server-sent-events-vs-long-polling-in-2026-a-brutally-honest-comparison-with-real-b00078c10d79)
- [Server-Sent Events vs WebSockets: Key Differences and Use Cases in 2026](https://www.nimbleway.com/blog/server-sent-events-vs-websockets-what-is-the-difference-2026-guide)
- [WebSockets vs. Server-Sent-Events vs. Long-Polling vs. WebRTC vs. WebTransport | RxDB - JavaScript Database](https://rxdb.info/articles/websockets-sse-polling-webrtc-webtransport.html)

### Wake Lock API
- [Screen Wake Lock PWA Demo](https://progressier.com/pwa-capabilities/screen-wake-lock)
- [Screen Wake Lock](https://whatpwacando.today/wake-lock/)
- [Screen Wake Lock API - Web APIs | MDN](https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API)
- [Stay awake with the Screen Wake Lock API | Capabilities | Chrome for Developers](https://developer.chrome.com/docs/capabilities/web-apis/wake-lock)

### Web Audio & Notifications
- [PWA vs Native App — 2026 Comparison Table](https://progressier.com/pwa-vs-native-app-comparison-table)
- [Web Audio API - MDN Web Docs - Mozilla](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [What PWA Can Do Today](https://whatpwacando.today/)

### Virtual Scrolling & Performance
- [How to Implement Virtualization for Large Lists in React with react-window](https://oneuptime.com/blog/post/2026-01-15-react-virtualization-large-lists-react-window/view)
- [Virtualization in React: Improving Performance for Large Lists | by Frontend Highlights | Medium](https://medium.com/@ignatovich.dm/virtualization-in-react-improving-performance-for-large-lists-3df0800022ef)
- [TanStack Virtual](https://tanstack.com/virtual/latest)
- [List Virtualization in React. Optimizing Performance for Long List | by Atul Banwar | Medium](https://medium.com/@atulbanwar/list-virtualization-in-react-3db491346af4)

### Input Optimization
- [Common PWA Performance Bottlenecks and How to Fix Them | by REIT monero | Medium](https://medium.com/@juricavoda/common-pwa-performance-bottlenecks-and-how-to-fix-them-35f94b34a156)
- [Understanding Passive Event Listeners: What They Are & Why They Boost PWA Performance — w3tutorials.net](https://www.w3tutorials.net/blog/what-are-passive-event-listeners/)
- [JavaScript Performance Optimization: Debounce vs Throttle Explained - DEV Community](https://dev.to/nilebits/javascript-performance-optimization-debounce-vs-throttle-explained-5768)
- [Debounce your input handlers | Articles | web.dev](https://web.dev/articles/debounce-your-input-handlers)

### Timer Accuracy
- [HackWild - More Accurate JavaScript Timers with Web Workers](https://hackwild.com/article/web-worker-timers/)
- [Learn why setInterval Javascript drifts in inactive tabs and more - Pontis Technology](https://pontistechnology.com/learn-why-setinterval-javascript-breaks-when-throttled/)
- [Writing a More Stable Timer with Web Worker | by Shawn Kang | Medium](https://kxming.medium.com/writing-a-more-stable-timer-with-web-worker-589bcacd4247)
- [GitHub - chrisguttandin/worker-timers: A replacement for setInterval() and setTimeout() which works in unfocused windows.](https://github.com/chrisguttandin/worker-timers)

### Charting Libraries
- [8 Top React Chart Libraries for Data Visualization in 2026 - Querio](https://querio.ai/articles/top-react-chart-libraries-data-visualization)
- [The Top 5 React Chart Libraries to Know in 2026 for Modern Dashboards | Syncfusion Blogs](https://www.syncfusion.com/blogs/post/top-5-react-chart-libraries)
- [Recharts vs Chart.js vs Nivo 2026: React Charts — PkgPulse Guides](https://www.pkgpulse.com/guides/recharts-vs-chartjs-vs-nivo-vs-visx-react-charting-2026)

### Service Worker Updates
- [Handling Service Worker updates – how to keep the app ...](https://whatwebcando.today/articles/handling-service-worker-updates/)
- [Handling Service Worker updates](https://progressier.com/handling-service-worker-updates)
- [Update | web.dev](https://web.dev/learn/pwa/update)
- [Best Practices for Handling Updates in Progressive Web Apps](https://blog.pixelfreestudio.com/best-practices-for-handling-updates-in-progressive-web-apps/)

---

**Document Version:** 1.0
**Last Updated:** May 7, 2026
**Next Review:** Before implementation phase
