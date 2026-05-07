---
title: Technical Architecture Research
type: foundation-research
date: 2026-05-06
---

# Technical Architecture Research

## Stack Overview

The chosen stack combines Next.js 14+ App Router (PWA), Go API, PostgreSQL, and Docker on AWS Lightsail. This combination provides:

- **Mobile-first PWA capabilities**: Next.js 14+ App Router with built-in PWA support for offline functionality and installability
- **High-performance API**: Go's exceptional concurrency model and compilation to native binaries delivers low latency and efficient resource usage
- **Robust data layer**: PostgreSQL's ACID compliance, rich feature set (JSONB, full-text search, triggers), and mature ecosystem
- **Simplified deployment**: Docker containerization with AWS Lightsail for cost-effective hosting with managed services
- **Global reach**: Architecture supports worldwide market with proper timezone handling and i18n capabilities

This stack is particularly well-suited for a workout tracking app because:
- PWA enables mobile-like experience without app store deployment
- Go handles concurrent workout logging sessions efficiently
- PostgreSQL excels at time-series data (workout history) and complex relationships (plans, exercises, sets)
- Lightsail provides predictable costs and easy scaling for a solo developer

---

## Frontend Architecture (Next.js PWA)

### App Router Patterns

**Native PWA Support (2026)**

Next.js now provides PWA support out of the box through official guides published in fall 2024, eliminating the need for third-party packages in simple cases. The built-in support includes:

- **Manifest file**: Create `app/manifest.ts` or `app/manifest.json` for static/dynamic manifests
- **Service worker integration**: Manual setup or libraries like Serwist (next-pwa successor)
- **Configuration**: Direct control over manifest, service worker, caching, and push logic

**Key Manifest Configuration**:
```typescript
// app/manifest.ts
import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'GymTracker',
    short_name: 'GymTracker',
    description: 'Track your workouts and progress',
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#000000',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
```

**When to Use Libraries vs Native**:
- **Native/Manual setup**: For simple apps with basic offline needs (cache-first strategy + push notifications)
- **Serwist/next-pwa**: For complex offline scenarios (background sync, periodic sync, multi-level caching)

### PWA Implementation

**Service Worker Strategy**

For Next.js 16, note that Turbopack is default but Serwist requires Webpack. Three main approaches:

1. **Serwist** (Recommended for complex offline needs):
   - Generates service worker from `app/sw.ts`
   - Production-only by default
   - Built on Workbox with modern patterns
   - Requires Webpack configuration

2. **@ducanh2912/next-pwa**:
   - Built-in App Router support
   - Offline fallback via `/~offline/page.tsx`
   - Simpler configuration

3. **Custom Service Worker**:
   - Manual registration in client component
   - Full control over caching strategies
   - No external dependencies

**Offline Support Architecture**:
```
┌─────────────────────────────────────┐
│   Service Worker (App Shell)       │
│   - Cache static assets             │
│   - NetworkFirst for API routes     │
│   - CacheFirst for static files     │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│   IndexedDB (User Data)             │
│   - Workout plans                   │
│   - Exercise history                │
│   - Pending sync operations         │
└─────────────────────────────────────┘
```

**Caching Strategies (Workbox)**:

- **NetworkFirst**: API calls, workout data (fall back to cache when offline)
- **CacheFirst**: Static assets, images, fonts
- **StaleWhileRevalidate**: Exercise database, user preferences
- **NetworkOnly**: Authentication, critical mutations

**Implementation Example**:
```typescript
// app/sw.ts (Serwist)
import { defaultCache } from '@serwist/next/worker'
import type { PrecacheEntry } from '@serwist/precaching'
import { Serwist } from 'serwist'

declare const self: ServiceWorkerGlobalScope & {
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined
}

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/api\.gymtracker\.com\/workouts/,
      handler: 'NetworkFirst',
      options: {
        cacheName: 'workout-data',
        expiration: {
          maxEntries: 100,
          maxAgeSeconds: 24 * 60 * 60, // 24 hours
        },
      },
    },
    {
      urlPattern: /^https:\/\/api\.gymtracker\.com\/exercises/,
      handler: 'CacheFirst',
      options: {
        cacheName: 'exercise-database',
        expiration: {
          maxEntries: 500,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 days
        },
      },
    },
  ],
})

serwist.addEventListeners()
```

### State Management

**Recommended Approaches for Workout Logging**

1. **Server State**: React Query / TanStack Query
   - Cache API responses
   - Automatic background refetching
   - Optimistic updates
   - Perfect for workout history queries

2. **Local State**: Zustand or React Context
   - Active workout session state
   - Form state during logging
   - UI preferences

3. **Persistent State**: IndexedDB
   - Offline workout data
   - Pending sync queue
   - Exercise database cache

**Real-time Workout Logging Pattern**:
```typescript
// Store active workout in memory + IndexedDB
// Sync to server when online
// Show optimistic UI immediately

// Example with IndexedDB
import { openDB } from 'idb'

const db = await openDB('gymtracker', 1, {
  upgrade(db) {
    db.createObjectStore('workouts', { keyPath: 'id' })
    db.createObjectStore('pending-sync', { keyPath: 'id' })
  },
})

// Save workout locally
await db.put('workouts', workoutData)

// Queue for sync when online
if (!navigator.onLine) {
  await db.put('pending-sync', { id: crypto.randomUUID(), workout: workoutData })
}
```

**State Architecture**:
```
┌──────────────────────────────────────┐
│  React Component (UI)                │
└──────────────┬───────────────────────┘
               ↓
┌──────────────────────────────────────┐
│  Zustand/Context (Active Session)    │
│  - Current exercise                  │
│  - Sets completed                    │
│  - Timer state                       │
└──────────────┬───────────────────────┘
               ↓
┌──────────────────────────────────────┐
│  IndexedDB (Offline Persistence)     │
│  - Completed workouts                │
│  - Sync queue                        │
└──────────────┬───────────────────────┘
               ↓
┌──────────────────────────────────────┐
│  React Query (Server Sync)           │
│  - POST to API when online           │
│  - Background refetch                │
└──────────────────────────────────────┘
```

**Performance Benefits**: Using Next.js PWA + IndexedDB achieves 95% faster repeat load times with 100% data persistence during offline periods.

---

## Backend Architecture (Go)

### Project Structure

**Standard Layout** (based on golang-standards/project-layout):

```
cmd/
  api/
    main.go              # API server entry point (minimal - wire dependencies)
  worker/
    main.go              # Background job processor (optional)

internal/
  domain/
    workout.go           # Core domain models
    exercise.go
    user.go
  handlers/              # HTTP handlers (REST endpoints)
    workout_handler.go
    exercise_handler.go
  services/              # Business logic
    workout_service.go
    exercise_service.go
  repositories/          # Data access layer
    workout_repo.go
    exercise_repo.go
  auth/
    jwt.go
    middleware.go
  storage/
    postgres.go          # Database connection

pkg/                     # Reusable packages (can be imported by external projects)
  logger/
  crypto/

api/
  openapi.yaml           # API specification

config/
  config.yaml

migrations/
  001_initial.sql
  002_add_workouts.sql

scripts/
  build.sh
  deploy.sh
```

**Key Principles**:
- **Keep `main.go` minimal**: Only wire dependencies, load config, start server
- **Use `internal/` for private code**: Go compiler prevents external imports
- **Separation of concerns**: handlers → services → repositories
- **Flat hierarchies**: Limit nesting to 1-2 levels

### API Design

**REST Patterns for Workout CRUD**:

```
# Workout Plans
GET    /api/v1/plans                    # List user's plans
POST   /api/v1/plans                    # Create plan
GET    /api/v1/plans/:id                # Get plan details
PUT    /api/v1/plans/:id                # Update plan
DELETE /api/v1/plans/:id                # Delete plan

# Workouts
GET    /api/v1/workouts                 # List workouts (with pagination, filters)
POST   /api/v1/workouts                 # Start new workout
GET    /api/v1/workouts/:id             # Get workout details
PUT    /api/v1/workouts/:id             # Update workout
DELETE /api/v1/workouts/:id             # Delete workout

# Sets (nested under workouts for bulk operations)
POST   /api/v1/workouts/:id/sets        # Log multiple sets
PUT    /api/v1/workouts/:id/sets/:setId # Update single set
DELETE /api/v1/workouts/:id/sets/:setId # Delete set

# History & Analytics
GET    /api/v1/exercises/:id/history    # Exercise progress over time
GET    /api/v1/analytics/progress       # User progress stats
GET    /api/v1/analytics/volume         # Training volume trends
```

**Bulk Operations Pattern**:
```go
// POST /api/v1/workouts/:id/sets
{
  "sets": [
    { "exercise_id": 1, "reps": 10, "weight": 100, "order": 1 },
    { "exercise_id": 1, "reps": 8, "weight": 105, "order": 2 },
    { "exercise_id": 2, "reps": 12, "weight": 50, "order": 3 }
  ]
}
```

**Pagination & Filtering**:
```
GET /api/v1/workouts?page=2&limit=20&from=2026-01-01&to=2026-01-31&plan_id=5
```

**API Versioning**:
- Use `/api/v1/` prefix
- Maintain backward compatibility within major version
- Introduce `/api/v2/` for breaking changes

### Database Layer

**Connection Pooling with pgx**:

```go
// internal/storage/postgres.go
package storage

import (
    "context"
    "github.com/jackc/pgx/v5/pgxpool"
)

func NewPool(ctx context.Context, connString string) (*pgxpool.Pool, error) {
    config, err := pgxpool.ParseConfig(connString)
    if err != nil {
        return nil, err
    }

    // Pool configuration
    config.MaxConns = int32(runtime.NumCPU() * 2 + 1) // (CPU cores * 2) + 1
    config.MinConns = 2                                // Keep 2 connections ready
    config.MaxConnLifetime = 1 * time.Hour            // Rotate connections hourly
    config.MaxConnIdleTime = 30 * time.Minute         // Close idle after 30min
    config.HealthCheckPeriod = 1 * time.Minute        // Check health every minute

    return pgxpool.NewWithConfig(ctx, config)
}
```

**Why pgx over lib/pq**:
- Faster (native PostgreSQL protocol)
- Better maintained
- More control (COPY, LISTEN/NOTIFY support)
- Concurrent-safe with pgxpool

**Repository Pattern**:
```go
// internal/repositories/workout_repo.go
package repositories

type WorkoutRepository interface {
    Create(ctx context.Context, workout *domain.Workout) error
    GetByID(ctx context.Context, id int64) (*domain.Workout, error)
    List(ctx context.Context, userID int64, filters Filters) ([]*domain.Workout, error)
    Update(ctx context.Context, workout *domain.Workout) error
    Delete(ctx context.Context, id int64) error
}

type pgWorkoutRepo struct {
    pool *pgxpool.Pool
}

func NewWorkoutRepository(pool *pgxpool.Pool) WorkoutRepository {
    return &pgWorkoutRepo{pool: pool}
}

func (r *pgWorkoutRepo) Create(ctx context.Context, workout *domain.Workout) error {
    query := `
        INSERT INTO workouts (user_id, plan_id, started_at, notes)
        VALUES ($1, $2, $3, $4)
        RETURNING id, created_at
    `
    return r.pool.QueryRow(ctx, query,
        workout.UserID, workout.PlanID, workout.StartedAt, workout.Notes,
    ).Scan(&workout.ID, &workout.CreatedAt)
}
```

**ORM vs Raw SQL**:
- **Use raw SQL with pgx** for performance-critical queries
- **Consider GORM** only if rapid prototyping matters more than performance
- For this project: **Raw SQL recommended** (better control, no magic)

---

## Database Design (PostgreSQL)

### Schema Patterns

**Multi-Tenancy Approach: Row-Level Security (RLS)**

For a gym tracker app, **shared schema with Row-Level Security** is the recommended approach:

**Why RLS over schema-per-tenant**:
- ✅ Simple to implement (single schema migration for all tenants)
- ✅ Efficient resource usage (shared tables, indexes)
- ✅ Easy horizontal scaling (shard by `user_id`)
- ✅ Low operational overhead (one migration affects all users)
- ✅ Excellent for B2C SaaS with many individual users
- ❌ Requires careful query design (always filter by tenant_id)
- ❌ Indexes must include tenant column

**Implementation**:
```sql
-- Enable RLS on workouts table
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own workouts
CREATE POLICY workout_isolation ON workouts
    FOR ALL
    TO authenticated_user
    USING (user_id = current_setting('app.user_id')::bigint);

-- Set user context (in Go, before each query)
-- SET LOCAL app.user_id = 123;
```

**Alternative: Application-level isolation** (simpler for MVP):
```sql
-- Every query includes WHERE user_id = $1
SELECT * FROM workouts WHERE user_id = $1 AND id = $2;
```

**Recommendation**: Start with application-level isolation (simpler), add RLS later if needed for extra security.

### Core Data Models

**Normalized Schema** (3NF - recommended for workout tracking):

```sql
-- Users
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Exercise library (pre-populated + user-custom)
CREATE TABLE exercises (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    muscle_group VARCHAR(50),
    equipment VARCHAR(50),
    is_custom BOOLEAN DEFAULT FALSE,
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE, -- NULL for built-in exercises
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workout plans
CREATE TABLE plans (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Plan exercises (template)
CREATE TABLE plan_exercises (
    id BIGSERIAL PRIMARY KEY,
    plan_id BIGINT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
    exercise_id BIGINT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    order_index INT NOT NULL, -- Exercise order in plan
    target_sets INT,
    target_reps INT,
    target_weight DECIMAL(6,2),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Actual workouts (logged)
CREATE TABLE workouts (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id BIGINT REFERENCES plans(id) ON DELETE SET NULL, -- NULL if free workout
    started_at TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    duration_seconds INT, -- Calculated on completion
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sets logged during workout
CREATE TABLE sets (
    id BIGSERIAL PRIMARY KEY,
    workout_id BIGINT NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id BIGINT NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
    order_index INT NOT NULL, -- Set order within workout
    reps INT NOT NULL,
    weight DECIMAL(6,2) NOT NULL,
    rpe DECIMAL(3,1), -- Rate of Perceived Exertion (1-10)
    is_warmup BOOLEAN DEFAULT FALSE,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_workouts_user_started ON workouts(user_id, started_at DESC);
CREATE INDEX idx_sets_workout ON sets(workout_id);
CREATE INDEX idx_sets_exercise ON sets(exercise_id, created_at DESC);
CREATE INDEX idx_plan_exercises_plan ON plan_exercises(plan_id, order_index);
CREATE INDEX idx_exercises_user ON exercises(user_id) WHERE is_custom = TRUE;
```

**Key Design Decisions**:
- **Normalization**: Fully normalized (3NF) for data integrity
- **No denormalization yet**: Add only when performance demands it
- **Soft deletes**: Not included (use `deleted_at` if needed for audit trail)
- **TIMESTAMPTZ**: Always use timestamptz for proper timezone handling
- **ON DELETE CASCADE**: Automatic cleanup of child records
- **Composite indexes**: For common multi-column queries

### Performance Considerations

**Indexing Strategy for Time-Series Data**:

1. **BRIN Indexes** (for large historical data):
```sql
-- BRIN for workout history (excellent for time-series)
CREATE INDEX idx_workouts_started_brin ON workouts
    USING BRIN(started_at)
    WITH (pages_per_range = 128);

-- Saves 99% space vs B-tree, fast range queries
-- Perfect for "workouts from last 30 days" queries
```

**When to use BRIN**:
- ✅ Large tables (>100k rows)
- ✅ Sequential data (timestamps, IDs)
- ✅ Range queries (`WHERE started_at BETWEEN ...`)
- ❌ Small tables (<10k rows) - use B-tree
- ❌ Random access patterns

2. **B-tree Indexes** (for most queries):
```sql
-- Composite index for common query pattern
CREATE INDEX idx_workouts_user_started_btree ON workouts(user_id, started_at DESC);

-- Supports queries like:
-- WHERE user_id = 123 ORDER BY started_at DESC
-- WHERE user_id = 123 AND started_at > '2026-01-01'
```

3. **Partial Indexes** (for specific conditions):
```sql
-- Index only active plans
CREATE INDEX idx_plans_user_active ON plans(user_id)
    WHERE is_active = TRUE;

-- Index only custom exercises
CREATE INDEX idx_exercises_user_custom ON exercises(user_id)
    WHERE is_custom = TRUE;
```

**Query Optimization Patterns**:

```sql
-- ❌ Avoid: Fetching all data then filtering in app
SELECT * FROM workouts WHERE user_id = 123;

-- ✅ Good: Pagination + filtering at DB level
SELECT id, started_at, duration_seconds
FROM workouts
WHERE user_id = 123
  AND started_at >= NOW() - INTERVAL '30 days'
ORDER BY started_at DESC
LIMIT 20 OFFSET 0;

-- ✅ Better: Use window functions for rankings
SELECT
    e.name,
    s.weight,
    s.reps,
    ROW_NUMBER() OVER (PARTITION BY s.exercise_id ORDER BY s.weight DESC) as pr_rank
FROM sets s
JOIN exercises e ON e.id = s.exercise_id
WHERE s.workout_id IN (SELECT id FROM workouts WHERE user_id = 123);
```

**Materialized Views for Analytics** (future optimization):

```sql
-- Pre-calculate user progress stats (refresh daily)
CREATE MATERIALIZED VIEW user_progress_stats AS
SELECT
    u.id as user_id,
    COUNT(DISTINCT w.id) as total_workouts,
    COUNT(DISTINCT DATE(w.started_at)) as training_days,
    SUM(s.weight * s.reps) as total_volume,
    MAX(w.started_at) as last_workout
FROM users u
LEFT JOIN workouts w ON w.user_id = u.id
LEFT JOIN sets s ON s.workout_id = w.id
GROUP BY u.id;

-- Create index on materialized view
CREATE INDEX idx_user_progress_user ON user_progress_stats(user_id);

-- Refresh periodically (cron job or trigger)
REFRESH MATERIALIZED VIEW CONCURRENTLY user_progress_stats;
```

**Denormalization Considerations**:

Only denormalize when:
- ✅ Real performance bottleneck identified (via `EXPLAIN ANALYZE`)
- ✅ Read-heavy workload (analytics, dashboards)
- ✅ Data rarely changes

**Example**: Denormalize exercise name into sets table for faster history queries:
```sql
-- Before: Need JOIN to get exercise name
SELECT s.*, e.name FROM sets s JOIN exercises e ON e.id = s.exercise_id;

-- After denormalization: Direct access
ALTER TABLE sets ADD COLUMN exercise_name VARCHAR(100);
CREATE INDEX idx_sets_exercise_name ON sets(exercise_name);

-- Update via trigger
CREATE TRIGGER update_exercise_name
BEFORE INSERT OR UPDATE ON sets
FOR EACH ROW EXECUTE FUNCTION sync_exercise_name();
```

**Trade-offs**:
- ❌ Storage overhead
- ❌ Update complexity
- ✅ Faster reads (no JOINs)

**Recommendation**: Start normalized, denormalize only proven bottlenecks.

**Table Partitioning** (for very large datasets):

```sql
-- Partition workouts by month (for multi-year history)
CREATE TABLE workouts (
    id BIGSERIAL,
    user_id BIGINT NOT NULL,
    started_at TIMESTAMPTZ NOT NULL,
    ...
) PARTITION BY RANGE (started_at);

-- Create partitions
CREATE TABLE workouts_2026_01 PARTITION OF workouts
    FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');

CREATE TABLE workouts_2026_02 PARTITION OF workouts
    FOR VALUES FROM ('2026-02-01') TO ('2026-03-01');
```

**When to partition**:
- ✅ Tables > 10M rows
- ✅ Time-series data with clear ranges
- ✅ Need to archive old data efficiently

**Recommendation**: Defer partitioning until data volume demands it (not needed for MVP).

---

## Authentication & Security

### JWT Authentication

**Token Strategy**:

```go
// internal/auth/jwt.go
package auth

import (
    "time"
    "github.com/golang-jwt/jwt/v5"
)

type Claims struct {
    UserID int64  `json:"user_id"`
    Email  string `json:"email"`
    jwt.RegisteredClaims
}

func GenerateToken(userID int64, email string, secret []byte) (string, error) {
    claims := Claims{
        UserID: userID,
        Email:  email,
        RegisteredClaims: jwt.RegisteredClaims{
            ExpiresAt: jwt.NewNumericDate(time.Now().Add(15 * time.Minute)), // Short-lived
            IssuedAt:  jwt.NewNumericDate(time.Now()),
            Issuer:    "gymtracker-api",
        },
    }

    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString(secret)
}

func GenerateRefreshToken(userID int64, secret []byte) (string, error) {
    claims := jwt.RegisteredClaims{
        Subject:   fmt.Sprintf("%d", userID),
        ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)), // 7 days
        IssuedAt:  jwt.NewNumericDate(time.Now()),
    }

    token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
    return token.SignedString(secret)
}
```

**Token Lifetime Pattern**:
- **Access Token**: 15-60 minutes (short-lived)
- **Refresh Token**: 7 days (longer-lived)
- **Token Rotation**: Invalidate refresh token after use

**Why JWT for this stack**:
- ✅ Stateless (perfect for serverless/edge deployment)
- ✅ No database lookup per request
- ✅ Works well with Go's concurrency model
- ✅ Easy to scale horizontally
- ❌ Cannot revoke before expiry (use short TTL + refresh pattern)

### Session Management (Next.js)

**Secure Token Storage in PWA**:

1. **HTTPOnly Cookies** (Recommended):
```typescript
// Go API sets cookie
http.SetCookie(w, &http.Cookie{
    Name:     "access_token",
    Value:    token,
    Path:     "/",
    MaxAge:   900, // 15 minutes
    HttpOnly: true,
    Secure:   true, // HTTPS only
    SameSite: http.SameSiteStrictMode,
})

// Next.js automatically sends cookie with requests
// No client-side JS access (XSS protection)
```

2. **Alternative: Memory + Refresh Token in Cookie**:
```typescript
// Store access token in memory (React state)
const [accessToken, setAccessToken] = useState<string | null>(null)

// Store refresh token in HTTPOnly cookie
// On page load, use refresh token to get new access token

// Pros: Access token never in localStorage
// Cons: Lost on page refresh (need refresh flow)
```

**Implementation in Next.js App Router**:

```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { jwtVerify } from 'jose'

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('access_token')?.value

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET)
    const { payload } = await jwtVerify(token, secret)

    // Add user info to request headers
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', payload.user_id as string)

    return NextResponse.next({
      request: { headers: requestHeaders },
    })
  } catch (error) {
    return NextResponse.redirect(new URL('/login', request.url))
  }
}

export const config = {
  matcher: ['/dashboard/:path*', '/workouts/:path*', '/plans/:path*'],
}
```

### Security Headers & CORS

**Go API Security Headers**:

```go
// internal/middleware/security.go
package middleware

func SecurityHeaders(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        // CORS headers
        w.Header().Set("Access-Control-Allow-Origin", "https://gymtracker.com")
        w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
        w.Header().Set("Access-Control-Allow-Credentials", "true")
        w.Header().Set("Access-Control-Max-Age", "86400")

        // Security headers
        w.Header().Set("X-Content-Type-Options", "nosniff")
        w.Header().Set("X-Frame-Options", "DENY")
        w.Header().Set("X-XSS-Protection", "1; mode=block")
        w.Header().Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
        w.Header().Set("Content-Security-Policy", "default-src 'self'")

        // Handle preflight
        if r.Method == "OPTIONS" {
            w.WriteHeader(http.StatusOK)
            return
        }

        next.ServeHTTP(w, r)
    })
}
```

**CORS Best Practices**:
- ❌ **Never** use `Access-Control-Allow-Origin: *` with `AllowCredentials: true`
- ✅ Specify exact origins (whitelist)
- ✅ Use `rs/cors` package for production (better validation)
- ✅ Different configurations for dev vs prod

**Production CORS Setup** (using rs/cors):

```go
import (
    "github.com/rs/cors"
)

func main() {
    c := cors.New(cors.Options{
        AllowedOrigins:   []string{"https://gymtracker.com"},
        AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE"},
        AllowedHeaders:   []string{"Content-Type", "Authorization"},
        AllowCredentials: true,
        MaxAge:           86400,
    })

    handler := c.Handler(router)
    http.ListenAndServe(":8080", handler)
}
```

### Authentication Middleware

```go
// internal/middleware/auth.go
package middleware

import (
    "context"
    "net/http"
    "strings"
    "github.com/golang-jwt/jwt/v5"
)

type contextKey string

const UserIDKey contextKey = "user_id"

func AuthMiddleware(secret []byte) func(http.Handler) http.Handler {
    return func(next http.Handler) http.Handler {
        return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
            // Check cookie first
            cookie, err := r.Cookie("access_token")
            var tokenString string

            if err == nil {
                tokenString = cookie.Value
            } else {
                // Fallback: Check Authorization header
                auth := r.Header.Get("Authorization")
                if !strings.HasPrefix(auth, "Bearer ") {
                    http.Error(w, "Unauthorized", http.StatusUnauthorized)
                    return
                }
                tokenString = strings.TrimPrefix(auth, "Bearer ")
            }

            // Verify token
            token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
                return secret, nil
            })

            if err != nil || !token.Valid {
                http.Error(w, "Invalid token", http.StatusUnauthorized)
                return
            }

            claims, ok := token.Claims.(jwt.MapClaims)
            if !ok {
                http.Error(w, "Invalid claims", http.StatusUnauthorized)
                return
            }

            userID := int64(claims["user_id"].(float64))

            // Add user_id to context
            ctx := context.WithValue(r.Context(), UserIDKey, userID)
            next.ServeHTTP(w, r.WithContext(ctx))
        })
    }
}

// Helper to extract user ID from context
func GetUserID(ctx context.Context) (int64, bool) {
    userID, ok := ctx.Value(UserIDKey).(int64)
    return userID, ok
}
```

---

## Real-Time Features

### Approach Comparison: WebSocket vs SSE vs Polling

**WebSocket**:
- ✅ Bidirectional communication
- ✅ Lowest latency (2 bytes per frame after connection)
- ✅ Best for interactive features (live workout session with coach)
- ❌ More complex setup
- ❌ Requires manual reconnection logic
- ❌ Overhead for simple updates

**Server-Sent Events (SSE)**:
- ✅ Unidirectional (server → client)
- ✅ Built into browsers (EventSource API)
- ✅ Automatic reconnection
- ✅ Simple implementation
- ❌ Only UTF-8 (no binary)
- ❌ Limited browser connection pool (6 per domain)

**Long Polling**:
- ✅ Universal compatibility
- ✅ Works through proxies/firewalls
- ❌ High overhead (full HTTP headers each request)
- ❌ Higher latency
- ❌ Largely outdated

**Recommendation for Gym Tracker**:

**Phase 0 (MVP)**: No real-time needed
- Workouts are individual activities
- Polling on demand (when user refreshes) is sufficient

**Future (Social Features)**: SSE for notifications
```go
// Server-Sent Events for workout completion notifications
GET /api/v1/stream/notifications
```

**Future (Live Coaching)**: WebSockets for bidirectional communication
```go
// WebSocket for real-time workout coaching
WS /api/v1/ws/session/:id
```

**Current Decision**: Defer real-time features. Use standard REST + client-side polling if needed.

---

## Deployment (Docker + AWS Lightsail)

### Container Architecture

**Multi-stage Dockerfile (Next.js)**:

```dockerfile
# Stage 1: Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

# Stage 2: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT 3000

CMD ["node", "server.js"]
```

**Enable standalone output** (next.config.js):
```javascript
module.exports = {
  output: 'standalone', // Only copies necessary files
}
```

**Multi-stage Dockerfile (Go API)**:

```dockerfile
# Stage 1: Build
FROM golang:1.23-alpine AS builder
WORKDIR /app

# Install dependencies
RUN apk add --no-cache git

# Copy go mod files
COPY go.mod go.sum ./
RUN go mod download

# Copy source
COPY . .

# Build binary
RUN CGO_ENABLED=0 GOOS=linux go build -a -installsuffix cgo -o api ./cmd/api

# Stage 2: Runtime
FROM alpine:latest
RUN apk --no-cache add ca-certificates

WORKDIR /root/

# Copy binary from builder
COPY --from=builder /app/api .
COPY --from=builder /app/config ./config
COPY --from=builder /app/migrations ./migrations

EXPOSE 8080

CMD ["./api"]
```

**Docker Compose** (local development):

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: gymtracker
      POSTGRES_PASSWORD: devpassword
      POSTGRES_DB: gymtracker
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./migrations:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U gymtracker"]
      interval: 10s
      timeout: 5s
      retries: 5

  api:
    build:
      context: ./api
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: postgres://gymtracker:devpassword@postgres:5432/gymtracker?sslmode=disable
      JWT_SECRET: dev-secret-change-in-production
      PORT: 8080
    ports:
      - "8080:8080"
    depends_on:
      postgres:
        condition: service_healthy
    volumes:
      - ./api:/app
    command: go run cmd/api/main.go

  web:
    build:
      context: ./web
      dockerfile: Dockerfile.dev
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8080
    ports:
      - "3000:3000"
    volumes:
      - ./web:/app
      - /app/node_modules
      - /app/.next
    depends_on:
      - api

volumes:
  postgres_data:
```

### AWS Lightsail Deployment

**Architecture**:

```
┌─────────────────────────────────────────┐
│   Lightsail Container Service          │
│   ┌─────────────────────────────────┐   │
│   │  Next.js Container (Public)     │   │
│   │  Port: 443 (HTTPS)              │   │
│   └─────────────────────────────────┘   │
│   ┌─────────────────────────────────┐   │
│   │  Go API Container (Private)     │   │
│   │  Port: 8080                     │   │
│   └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
            ↓
┌─────────────────────────────────────────┐
│   Lightsail Managed PostgreSQL          │
│   (Separate Service)                    │
└─────────────────────────────────────────┘
```

**Key Considerations**:

1. **Database**: Use Lightsail Managed PostgreSQL (not containerized)
   - ✅ AWS handles backups, patching, scaling
   - ✅ Persistent storage guaranteed
   - ✅ Connection string via environment variable
   - ❌ Container storage is ephemeral (not suitable for database)

2. **Container Service Limitations**:
   - ❌ No persistent volumes (use managed DB or S3)
   - ❌ No auto-scaling (manually change plan)
   - ✅ Built-in load balancing
   - ✅ HTTPS certificates included
   - ✅ Simple deployment via CLI or GitHub Actions

3. **Environment Variables**:
```json
{
  "containers": {
    "web": {
      "environment": {
        "NEXT_PUBLIC_API_URL": "https://api.gymtracker.com",
        "NODE_ENV": "production"
      }
    },
    "api": {
      "environment": {
        "DATABASE_URL": "postgres://user:pass@lightsail-db.region.amazonaws.com:5432/gymtracker",
        "JWT_SECRET": "{{secrets.JWT_SECRET}}",
        "CORS_ORIGIN": "https://gymtracker.com"
      }
    }
  }
}
```

4. **Networking**:
   - Next.js container: **Public** (exposed to internet)
   - Go API container: **Private** (accessible only within service)
   - Communication: `http://api:8080` (internal DNS)

**Deployment Script**:

```bash
#!/bin/bash
# scripts/deploy.sh

# Build and push containers
docker build -t gymtracker-web:latest ./web
docker build -t gymtracker-api:latest ./api

# Push to Lightsail Container Service
aws lightsail push-container-image \
  --service-name gymtracker \
  --label web \
  --image gymtracker-web:latest

aws lightsail push-container-image \
  --service-name gymtracker \
  --label api \
  --image gymtracker-api:latest

# Deploy
aws lightsail create-container-service-deployment \
  --service-name gymtracker \
  --containers file://containers.json \
  --public-endpoint file://public-endpoint.json
```

**containers.json**:
```json
{
  "web": {
    "image": ":gymtracker.web.latest",
    "ports": {
      "3000": "HTTP"
    },
    "environment": {
      "NEXT_PUBLIC_API_URL": "https://api.gymtracker.com"
    }
  },
  "api": {
    "image": ":gymtracker.api.latest",
    "ports": {
      "8080": "HTTP"
    },
    "environment": {
      "DATABASE_URL": "{{secrets.DATABASE_URL}}",
      "JWT_SECRET": "{{secrets.JWT_SECRET}}"
    }
  }
}
```

**When to Migrate to ECS**:
- ✅ Need auto-scaling
- ✅ Need persistent volumes
- ✅ Need private networking between services
- ✅ Need deep observability

For MVP: **Lightsail is sufficient and cost-effective**.

### CI/CD Considerations

**GitHub Actions Workflow**:

```yaml
# .github/workflows/deploy.yml
name: Deploy to Lightsail

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Build and push Next.js
        run: |
          docker build -t gymtracker-web ./web
          aws lightsail push-container-image \
            --service-name gymtracker \
            --label web \
            --image gymtracker-web

      - name: Build and push Go API
        run: |
          docker build -t gymtracker-api ./api
          aws lightsail push-container-image \
            --service-name gymtracker \
            --label api \
            --image gymtracker-api

      - name: Deploy to Lightsail
        run: |
          aws lightsail create-container-service-deployment \
            --service-name gymtracker \
            --cli-input-json file://lightsail-deployment.json
```

**Pipeline Stages**:
1. Run tests (Go + Next.js)
2. Build Docker images
3. Push to Lightsail container registry
4. Deploy new version
5. Run smoke tests

---

## Middleware Patterns (Go)

### Essential Middleware Chain

```go
// cmd/api/main.go
package main

import (
    "net/http"
    "github.com/go-chi/chi/v5"
    "github.com/go-chi/chi/v5/middleware"
    "myapp/internal/middleware"
)

func main() {
    r := chi.NewRouter()

    // Global middleware (order matters!)
    r.Use(middleware.RequestID)        // 1. Generate request ID
    r.Use(middleware.RealIP)           // 2. Get real client IP
    r.Use(middleware.Logger)           // 3. Log requests
    r.Use(middleware.Recoverer)        // 4. Recover from panics
    r.Use(middleware.Compress(5))      // 5. Compress responses
    r.Use(SecurityHeaders)             // 6. Security headers + CORS
    r.Use(RateLimiter)                 // 7. Rate limiting

    // Public routes
    r.Post("/api/v1/auth/login", handlers.Login)
    r.Post("/api/v1/auth/register", handlers.Register)

    // Protected routes
    r.Group(func(r chi.Router) {
        r.Use(AuthMiddleware(jwtSecret))

        r.Get("/api/v1/workouts", handlers.ListWorkouts)
        r.Post("/api/v1/workouts", handlers.CreateWorkout)
        r.Get("/api/v1/workouts/{id}", handlers.GetWorkout)
    })

    http.ListenAndServe(":8080", r)
}
```

### Logging Middleware

```go
// internal/middleware/logging.go
package middleware

import (
    "log/slog"
    "net/http"
    "time"
)

func Logging(logger *slog.Logger) func(next http.Handler) http.Handler {
    return func(next http.Handler) http.Handler {
        return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
            start := time.Now()

            // Wrap ResponseWriter to capture status code
            ww := &responseWriter{ResponseWriter: w, statusCode: http.StatusOK}

            next.ServeHTTP(ww, r)

            logger.Info("request completed",
                slog.String("method", r.Method),
                slog.String("path", r.URL.Path),
                slog.Int("status", ww.statusCode),
                slog.Duration("duration", time.Since(start)),
                slog.String("remote", r.RemoteAddr),
            )
        })
    }
}

type responseWriter struct {
    http.ResponseWriter
    statusCode int
}

func (rw *responseWriter) WriteHeader(code int) {
    rw.statusCode = code
    rw.ResponseWriter.WriteHeader(code)
}
```

**Use structured logging** (slog in Go 1.21+) for better observability.

### Rate Limiting Middleware

```go
// internal/middleware/ratelimit.go
package middleware

import (
    "net/http"
    "golang.org/x/time/rate"
    "sync"
)

type visitor struct {
    limiter  *rate.Limiter
    lastSeen time.Time
}

var (
    visitors = make(map[string]*visitor)
    mu       sync.Mutex
)

func RateLimiter(next http.Handler) http.Handler {
    // Cleanup old visitors every minute
    go cleanupVisitors()

    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        ip := r.RemoteAddr

        mu.Lock()
        v, exists := visitors[ip]
        if !exists {
            // 10 requests per second, burst of 20
            limiter := rate.NewLimiter(10, 20)
            visitors[ip] = &visitor{limiter, time.Now()}
            v = visitors[ip]
        }
        v.lastSeen = time.Now()
        mu.Unlock()

        if !v.limiter.Allow() {
            http.Error(w, "Rate limit exceeded", http.StatusTooManyRequests)
            return
        }

        next.ServeHTTP(w, r)
    })
}

func cleanupVisitors() {
    for {
        time.Sleep(1 * time.Minute)

        mu.Lock()
        for ip, v := range visitors {
            if time.Since(v.lastSeen) > 3*time.Minute {
                delete(visitors, ip)
            }
        }
        mu.Unlock()
    }
}
```

**Per-endpoint rate limiting**:
```go
// Different limits for auth endpoints
r.Group(func(r chi.Router) {
    r.Use(StrictRateLimiter(3, 5)) // 3 req/sec, burst 5
    r.Post("/api/v1/auth/login", handlers.Login)
})
```

---

## Key Decisions & Recommendations

### Architecture Patterns

1. **Multi-tenancy**: Row-level isolation at application layer (defer RLS until security audit)
2. **API architecture**: Clean layered architecture (handlers → services → repositories)
3. **State management**: Zustand + React Query + IndexedDB
4. **Authentication**: JWT with HTTPOnly cookies + refresh token rotation
5. **Real-time**: Defer until social features needed; use SSE when ready

### Technology Choices

1. **Database driver**: pgx/v5 (not lib/pq or GORM)
2. **PWA library**: Serwist for complex offline, native for simple cases
3. **Logging**: slog (Go 1.21+)
4. **Router**: chi/v5 (lightweight, composable)
5. **CORS**: rs/cors (production-grade validation)

### Performance Optimizations

1. **Indexes**: BRIN for timestamps, B-tree for user lookups, partial for filters
2. **Connection pooling**: (CPU cores × 2) + 1 max connections
3. **Caching**: Service worker (app shell) + IndexedDB (user data)
4. **Denormalization**: Only after proven bottleneck with EXPLAIN ANALYZE
5. **Materialized views**: For analytics dashboards (refresh daily)

### Security Hardening

1. **Tokens**: 15min access + 7day refresh with rotation
2. **Cookies**: HTTPOnly, Secure, SameSite=Strict
3. **CORS**: Explicit origin whitelist, no wildcards
4. **Headers**: CSP, HSTS, X-Frame-Options
5. **Rate limiting**: 10 req/sec general, 3 req/sec auth

### Deployment Strategy

1. **Containers**: Multi-stage builds for minimal image size
2. **Database**: Lightsail Managed PostgreSQL (not containerized)
3. **Networking**: Public Next.js, private Go API
4. **CI/CD**: GitHub Actions → Lightsail Container Service
5. **Migration path**: Lightsail → ECS when auto-scaling needed

---

## Common Pitfalls

### Next.js PWA

1. **HTTPS Required**: PWAs only work over HTTPS (localhost exception)
   - Fix: Use Vercel/Netlify for automatic HTTPS

2. **Service Worker Caching During Dev**: Old cache causes confusion
   - Fix: Disable service worker in development mode
   ```javascript
   // next.config.js
   const withPWA = require('@ducanh2912/next-pwa').default({
     dest: 'public',
     disable: process.env.NODE_ENV === 'development',
   })
   ```

3. **Middleware Blocking PWA Files**: Next.js middleware may intercept `/sw.js`
   - Fix: Exclude from middleware matcher
   ```typescript
   // middleware.ts
   export const config = {
     matcher: ['/((?!sw.js|workbox-.*|_next|api|static).*)'],
   }
   ```

4. **Install Prompt Not Showing**: Usually manifest validation errors
   - Fix: Use Chrome DevTools → Application → Manifest to debug
   - Check: Icon sizes exact, no missing commas, valid URLs

5. **Stale Content After Deploy**: Service worker caches old version
   - Fix: Implement `skipWaiting` and cache versioning
   ```javascript
   // sw.js
   self.addEventListener('install', (event) => {
     self.skipWaiting()
   })
   ```

6. **IndexedDB Not Syncing**: Forgetting to handle online/offline events
   - Fix: Listen to `online` event and sync pending queue
   ```typescript
   window.addEventListener('online', async () => {
     await syncPendingWorkouts()
   })
   ```

### Go API

7. **Connection Pool Exhaustion**: Setting MaxConns too low
   - Fix: Monitor pool stats, adjust based on load
   ```go
   stats := pool.Stat()
   log.Printf("Idle: %d, Total: %d", stats.IdleConns(), stats.TotalConns())
   ```

8. **Context Cancellation Not Respected**: Long-running queries ignore ctx
   - Fix: Always pass context to database queries
   ```go
   // ❌ Bad
   rows, err := pool.Query("SELECT * FROM workouts")

   // ✅ Good
   rows, err := pool.Query(ctx, "SELECT * FROM workouts")
   ```

9. **JWT Secret in Code**: Hardcoded secrets in repository
   - Fix: Use environment variables + secrets manager
   ```go
   secret := []byte(os.Getenv("JWT_SECRET"))
   if len(secret) == 0 {
       log.Fatal("JWT_SECRET not set")
   }
   ```

10. **CORS Misconfiguration**: Using `*` with credentials
    - Fix: Explicit origin list
    ```go
    // ❌ Bad
    AllowedOrigins: []string{"*"}
    AllowCredentials: true

    // ✅ Good
    AllowedOrigins: []string{"https://gymtracker.com"}
    AllowCredentials: true
    ```

11. **Missing Error Wrapping**: Lost error context
    - Fix: Use `fmt.Errorf` with `%w` for error chains
    ```go
    if err != nil {
        return fmt.Errorf("failed to create workout: %w", err)
    }
    ```

### PostgreSQL

12. **Missing Indexes on Foreign Keys**: Slow JOIN queries
    - Fix: Index all foreign keys
    ```sql
    CREATE INDEX idx_workouts_user_id ON workouts(user_id);
    CREATE INDEX idx_sets_workout_id ON sets(workout_id);
    ```

13. **N+1 Query Problem**: Fetching relations in loops
    - Fix: Use JOINs or batch queries
    ```sql
    -- ❌ Bad: N queries
    SELECT * FROM workouts WHERE user_id = 123;
    -- Then for each workout:
    SELECT * FROM sets WHERE workout_id = ?;

    -- ✅ Good: 1 query
    SELECT w.*, s.*
    FROM workouts w
    LEFT JOIN sets s ON s.workout_id = w.id
    WHERE w.user_id = 123;
    ```

14. **Timestamp Without Timezone**: Broken timezone handling
    - Fix: Always use `TIMESTAMPTZ`
    ```sql
    -- ❌ Bad
    started_at TIMESTAMP

    -- ✅ Good
    started_at TIMESTAMPTZ
    ```

15. **No Connection String Validation**: Silent connection failures
    - Fix: Test connection on startup
    ```go
    if err := pool.Ping(ctx); err != nil {
        log.Fatalf("Cannot connect to database: %v", err)
    }
    ```

### Docker / Deployment

16. **Large Image Sizes**: Including dev dependencies
    - Fix: Multi-stage builds, .dockerignore
    ```dockerfile
    # .dockerignore
    node_modules
    .next
    .git
    ```

17. **Container Restarts Lose Data**: Using container filesystem
    - Fix: Use managed database, not containerized PostgreSQL
    - Lightsail: Use Lightsail Managed PostgreSQL

18. **Environment Variables in Image**: Secrets baked into layers
    - Fix: Pass at runtime, use secrets manager
    ```bash
    # ❌ Bad (in Dockerfile)
    ENV JWT_SECRET=hardcoded

    # ✅ Good (at runtime)
    docker run -e JWT_SECRET=$JWT_SECRET ...
    ```

19. **No Health Checks**: Deploying broken containers
    - Fix: Add health check endpoints
    ```go
    r.Get("/health", func(w http.ResponseWriter, r *http.Request) {
        if err := pool.Ping(r.Context()); err != nil {
            w.WriteHeader(http.StatusServiceUnavailable)
            return
        }
        w.WriteHeader(http.StatusOK)
    })
    ```

20. **Ignoring Database Migrations**: Manual schema updates
    - Fix: Use migration tool (golang-migrate, goose)
    ```bash
    # Run migrations on deployment
    migrate -path migrations -database $DATABASE_URL up
    ```

---

## References

### Next.js PWA
- [How to Implement PWA in Next.js App Router 2026](https://medium.com/@amirjld/how-to-implement-pwa-progressive-web-app-in-next-js-app-router-2026-f25a6797d5e6)
- [Next.js Official PWA Guide](https://nextjs.org/docs/app/guides/progressive-web-apps)
- [How to build a Next.js PWA in 2025](https://medium.com/@jakobwgnr/how-to-build-a-next-js-pwa-in-2025-f334cd9755df)
- [Building a PWA with Serwist (Next-PWA Successor)](https://javascript.plainenglish.io/building-a-progressive-web-app-pwa-in-next-js-with-serwist-next-pwa-successor-94e05cb418d7)
- [Build Offline-First PWA with Next.js & IndexedDB](https://www.wellally.tech/blog/build-offline-first-pwa-nextjs-indexeddb)
- [Build a Next.js 16 PWA with True Offline Support](https://blog.logrocket.com/nextjs-16-pwa-offline-support/)
- [Workbox Official Guide](https://web.dev/learn/pwa/workbox)

### Go API Structure
- [Go Project Structure: Practices & Patterns](https://dev.to/rosgluk/go-project-structure-practices-patterns-22l5)
- [REST API Development in Go: Using Gin, PostgreSQL, and Best Practices](https://medium.com/@smart_byte_labs/rest-api-development-in-go-using-gin-postgresql-and-best-practices-bcbb90313ac3)
- [Building a RESTful API with Go and Postgres Guide](https://medium.com/@akgol97_/building-a-restful-api-with-go-and-postgres-guide-64ccd3da6bc)
- [Modern REST API with Go and PostgreSQL](https://betterprogramming.pub/modern-rest-api-with-go-and-postgresql-c765d571b9e7)

### PostgreSQL Multi-Tenancy
- [Approaches to Tenancy in Postgres](https://planetscale.com/blog/approaches-to-tenancy-in-postgres)
- [Multi-Tenant Databases with Postgres Row-Level Security](https://www.midnytecity.com.au/blogs/multi-tenant-databases-with-postgres-row-level-security)
- [Multi-tenant Data Isolation with PostgreSQL Row Level Security (AWS)](https://aws.amazon.com/blogs/database/multi-tenant-data-isolation-with-postgresql-row-level-security/)
- [Shipping Multi-tenant SaaS using Postgres Row-Level Security](https://www.thenile.dev/blog/multi-tenant-rls)
- [Multi-Tenancy Implementation with PostgreSQL](https://blog.logto.io/implement-multi-tenancy)

### Database Schema Design
- [How to Design a Scalable Data Model for a Workout Tracking App](https://www.dittofi.com/learn/how-to-design-a-data-model-for-a-workout-tracking-app)
- [How to Design a Database for Health and Fitness Tracking Applications](https://www.geeksforgeeks.org/dbms/how-to-design-a-database-for-health-and-fitness-tracking-applications/)
- [FitTrack: Fitness Database Design and Implementation](https://www.codersarts.com/post/fittrack-fitness-database-design-and-implementation)
- [Designing a Data Structure to Track Workouts](https://1df.co/designing-data-structure-to-track-workouts/)
- [PostgreSQL Indexing Best Practices Guide](https://www.mydbops.com/blog/postgresql-indexing-best-practices-guide)
- [PostgreSQL BRIN Indexes for Big Data](https://www.crunchydata.com/blog/postgresql-brin-indexes-big-data-performance-with-minimal-storage)

### Authentication & Security
- [Securing Your Go REST APIs with JWTs](https://tutorialedge.net/golang/authenticating-golang-rest-api-with-jwts/)
- [Building Authentication in Go Applications: The Complete Guide for 2026](https://workos.com/blog/go-authentication-guide)
- [How to Handle JWT Authentication Securely in Go](https://oneuptime.com/blog/post/2026-01-07-go-jwt-authentication/view)
- [Next.js App Router Authentication Guide 2026](https://workos.com/blog/nextjs-app-router-authentication-guide-2026)
- [Next.js JWT Authentication: Complete Guide 2026](https://dev.to/sizan_mahmud0_e7c3fd0cb68/nextjs-jwt-authentication-complete-guide-to-secure-your-app-in-2026-15jc)
- [Solving Golang CORS Issues](https://www.stackhawk.com/blog/golang-cors-guide-what-it-is-and-how-to-enable-it/)
- [rs/cors GitHub Repository](https://github.com/rs/cors)

### Database Connection Pooling
- [How to Implement Connection Pooling in Go for PostgreSQL](https://oneuptime.com/blog/post/2026-01-07-go-postgresql-connection-pooling/view)
- [Understanding Database Connection Pools and the PGX Library in Go](https://medium.com/@neelkanthsingh.jr/understanding-database-connection-pools-and-the-pgx-library-in-go-3087f3c5a0c)
- [PostgreSQL Client-side Connection Pooling in Golang using pgxpool](https://hexacluster.ai/blog/postgresql-client-side-connection-pooling-in-golang-using-pgxpool)
- [Getting Started with PostgreSQL in Go using PGX](https://betterstack.com/community/guides/scaling-go/postgresql-pgx-golang/)
- [Go with PostgreSQL: Best Practices for Performance and Safety](https://dev.to/mx_tech/go-with-postgresql-best-practices-for-performance-and-safety-47d7)

### State Management & Real-time
- [Build a Next.js 16 PWA with True Offline Support](https://blog.logrocket.com/nextjs-16-pwa-offline-support/)
- [Fitness App Template | Build Workout Tracker with Next.js & Capacitor](https://nextnative.dev/use-cases/fitness-app)
- [WebSockets vs Server-Sent Events vs Polling Comparison](https://rxdb.info/articles/websockets-sse-polling-webrtc-webtransport.html)
- [WebSockets vs SSE vs Long Polling Guide](https://dev.to/crit3cal/websockets-vs-server-sent-events-vs-polling-a-full-stack-developers-guide-to-real-time-3312)
- [WebSockets vs Server-Sent Events: Key Differences (2024)](https://ably.com/blog/websockets-vs-sse)

### Docker & Deployment
- [Next.js + Docker Compose Production-Ready Starter Kit](https://github.com/maxproske/nextjs-docker-production-kit)
- [Dockerizing a Next.js and Node.js App with PostgreSQL and Prisma](https://medium.com/@abhijariwala/dockerizing-a-next-js-and-node-js-app-with-postgresql-and-prisma-a-complete-guide-000527023e99)
- [Docker Compose for Full-Stack Development: Next.js, Postgres, Redis](https://dev.to/whoffagents/docker-compose-for-full-stack-development-nextjs-postgres-redis-and-production-builds-57m8)
- [Deploy and Manage Containers on Amazon Lightsail](https://docs.aws.amazon.com/lightsail/latest/userguide/amazon-lightsail-container-services.html)
- [Why AWS Lightsail Container Service is the Secret Weapon for Your Micro-SaaS](https://dev.to/karaniph/why-aws-lightsail-container-service-is-the-secret-weapon-for-your-micro-saas-2g27)
- [Running Containers Without the Complexity: Lightsail Container Services](https://timdietrich.me/blog/lightsail-containers/)

### Middleware & Performance
- [Go Middleware Patterns for API Development](https://dasroot.net/posts/2026/03/go-middleware-patterns-api-development/)
- [How to Implement Middleware in Go Web Applications](https://oneuptime.com/blog/post/2026-01-26-go-middleware/view)
- [Adding API Rate Limiting to Your Go API](https://dev.to/neelp03/adding-api-rate-limiting-to-your-go-api-3fo8)
- [PostgreSQL Normalization vs Denormalization Guide](https://www.elysiate.com/blog/postgresql-normalization-vs-denormalization-guide)
- [Denormalization Techniques in PostgreSQL for Performance Optimization](https://www.educative.io/courses/the-art-of-postgresql/denormalization-with-postgresql)

### Clean Architecture
- [Building RESTful API with Hexagonal Architecture in Go](https://dev.to/bagashiz/building-restful-api-with-hexagonal-architecture-in-go-1mij)
- [Clean Architecture & Hexagonal Architecture in Go: A Practical Guide](https://medium.com/@kemaltf_/clean-architecture-hexagonal-architecture-in-go-a-practical-guide-aca2593b7223)
- [How to Implement Clean Architecture in Go](https://threedots.tech/post/introducing-clean-architecture/)
- [Hexagonal Architecture/Ports and Adapters: Clarifying Key Concepts Using Go](https://dev.to/buarki/hexagonal-architectureports-and-adapters-clarifying-key-concepts-using-go-14oo)
