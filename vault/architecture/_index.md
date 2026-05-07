---
title: Architecture Overview
type: index
category: architecture
status: researched
last-updated: 2026-05-06
---

# Architecture Overview

## Tech Stack Summary

### Frontend
- **Framework**: Next.js 14+ App Router
- **Type**: Progressive Web App (PWA)
- **UI Focus**: Mobile-first, dark mode only, purple color scheme
- **Service Worker**: Serwist for complex offline scenarios
- **State Management**: Zustand/React Context for local state, React Query for server state
- **Data Persistence**: IndexedDB for offline data (workout plans, history, sync queue)
- **Caching Strategy**: NetworkFirst for APIs, CacheFirst for assets

**Why PWA over Native**:
- Core functionality doesn't require sensor access
- 50%+ users on multiple devices - cross-platform crucial
- Faster iteration without app store approval
- Lower friction (instant URL access)
- Cost-effective single codebase
- Can add native app later if wearable integration becomes priority

### Backend
- **Language**: Go
- **Architecture**: Clean layered architecture (handlers → services → repositories)
- **Database**: PostgreSQL
- **Database Driver**: pgx/v5 (faster than lib/pq, better than GORM)
- **Router**: chi/v5 (lightweight, composable)
- **Authentication**: JWT (15min access + 7day refresh with rotation)
- **Token Storage**: HTTPOnly cookies (XSS protection)
- **Logging**: Structured logging with slog
- **API Style**: REST

### Database
- **Schema**: Normalized (3NF) with strategic indexes
- **Multi-tenancy**: Application-level (WHERE user_id = $1)
- **Indexes**:
  - BRIN for time-series data (workouts)
  - B-tree for user lookups
- **Connection Pooling**: (CPU cores × 2) + 1

### Infrastructure
- **Deployment**: Docker + AWS Lightsail
- **Build**: Multi-stage builds for minimal image sizes
- **Database**: Lightsail Managed PostgreSQL (not containerized)
- **CI/CD**: GitHub Actions pipeline
- **Scaling Path**: Migrate to ECS when auto-scaling needed

## Key Decisions

### Authentication & Security
- **JWT with HTTPOnly cookies** (XSS protection)
- **Refresh token rotation pattern**
- **Token lifetimes**: 15min access + 7day refresh
- **CORS**: Explicit origin whitelist (no wildcards)
- **Security headers**: CSP, HSTS, X-Frame-Options
- **Rate limiting**: 10 req/sec general, 3 req/sec auth
- **Compliance**: GDPR from day 1 (worldwide market)

### Performance
- **Offline-first architecture** (full functionality without internet)
- **Service worker + IndexedDB** (95% faster repeat loads)
- **BRIN indexes** for time-series (99% space savings vs B-tree)
- **Virtual scrolling** for long exercise lists

### Real-Time
- **MVP**: Standard REST sufficient
- **Future**: SSE for notifications, WebSockets only if bidirectional needed

## Data Model (Core Entities)

```sql
users
  id, email, password_hash, name, created_at

exercises
  id, name, description, muscle_group, equipment, is_custom, user_id

plans
  id, user_id, name, description, is_active, created_at

plan_exercises
  id, plan_id, exercise_id, order_index, target_sets, target_reps, target_weight, notes

workouts
  id, user_id, plan_id, started_at, completed_at, duration_seconds, notes

sets
  id, workout_id, exercise_id, order_index, reps, weight, rpe, is_warmup, notes
```

**Key Indexes**:
- `idx_workouts_user_started` (BRIN on started_at for time-series)
- `idx_sets_workout` (B-tree for workout detail queries)
- `idx_sets_exercise` (B-tree for exercise history)

## Patterns & Conventions

### Service Worker Strategy
- **NetworkFirst**: API calls, workout data
- **CacheFirst**: Static assets, images, fonts
- **Background sync**: Pending operations when online

### IndexedDB Storage
- Workout plans (cached)
- Exercise history (last 90 days)
- Pending sync queue
- Exercise database

### Progressive Overload Logic
**Core Principle**: Gradual increase of stress via heavier loads, higher volume, or more frequency

**Auto-Progression Rules** (Simple, not AI):
1. If all sets completed at target reps → suggest +5lbs next session
2. If sets missed → repeat weight next session
3. After 3 successful sessions at same weight → suggest +10lbs or +1 rep

**Positioning**: "Transparent progression, no black box AI"

## Open Questions

### Technical
1. **Database migration tool**: Use golang-migrate or goose?
2. **Service worker library**: Native implementation or Serwist for complex offline?
3. **Chart library**: Recharts, Victory, or custom D3.js?
4. **File upload**: Direct to S3 or via API proxy?

## Reference Documents
- Deep dive: [[../docs/foundation/tech-architecture.md]]
- Decisions log: [[../operations/decisions-log]]
