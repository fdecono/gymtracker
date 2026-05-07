---
title: GymTracker - Project Blueprint
type: project-foundation
date: 2026-05-06
last-updated: 2026-05-06
---

# GymTracker - Project Blueprint

## Vision

**GymTracker** is a mobile-first workout tracking app built for solo gymrats who follow coach-provided workout plans. Our mission is to eliminate the friction between receiving plans via WhatsApp/messaging apps and logging workouts, making plan digitization effortless and compliance tracking transparent.

## Target User

### Primary: "Solo Gymrat with Online Coach"

- **Age**: 22-40
- **Location**: Worldwide (focus: Latin America, Southeast Asia, Southern Europe where WhatsApp dominates)
- **Behavior**: Receives workout plan from coach via WhatsApp/Instagram DMs every week
- **Pain**: Spends 30-60 minutes manually entering plans into Strong/Hevy or uses pen/paper
- **Willingness to Pay**: $5-10/month for time savings

### Secondary: "Self-Coached Lifter Following Program"

- **Age**: 25-45
- **Location**: US/EU/Developed markets
- **Behavior**: Follows established programs (5/3/1, PPL, etc.) from PDFs/websites
- **Pain**: Manual entry of program structure, wants simple progressive overload
- **Willingness to Pay**: Free → $5-7/month for analytics

### Tertiary: "Coach with 5-20 Clients"

- **Age**: 28-50
- **Location**: Worldwide
- **Behavior**: Creates plans in Sheets/Excel, sends via WhatsApp, gets feedback manually
- **Pain**: No visibility into client performance without expensive platforms
- **Willingness to Pay**: $0 (athlete pays) → $15-30/month if genuine ROI

## Key Insights

### Market Opportunity

**Market Size** (2026):
- Fitness app market: USD 14-22 billion (13-26% CAGR)
- Workout tracking segment growing fastest due to wearable integration
- North America leads, Asia Pacific highest growth

**Critical Challenge**:
- User retention: 27.2% at 30 days industry average
- Subscription fatigue: 41% of consumers
- 44% of cancellations within first 90 days

**Key Validation**:
- 70% of gym-goers who track workouts report better progress
- 98% WhatsApp open rate confirms coaches use messaging apps for delivery
- Manual digitization is major pain point (30-60 min/week)

### Competitive Positioning

**Market Segmentation**:
- **Strong**: Speed/simplicity for self-directed lifters ($4.99/month)
- **Hevy**: Social features and community ($23.99/year)
- **Fitbod**: AI workout generation ($12.99/month)
- **Coaching Platforms**: TrueCoach, Trainerize, Hevy Coach ($20-50/month)

**GymTracker Differentiation**:
1. **Coach Plan Import**: Seamless digitization of externally-provided plans (not addressed by competitors)
2. **Bulk Import**: Support for 25-40+ existing plans with flexible formatting (MacroFactor requires exact formatting; most apps lack this entirely)
3. **Free/Low-Cost**: Combat subscription fatigue; athletes already pay coaches
4. **Coach Visibility**: Lightweight compliance tracking without expensive platforms
5. **WhatsApp-First**: Bridge from messaging app delivery to tracking

**Positioning Statement**:
> "GymTracker is the workout tracker built for athletes following coach-provided plans. Digitize plans in seconds, log workouts effortlessly, and share progress with your coach—all for free."

## Technical Decisions

### Stack

**Frontend**: Next.js 14+ App Router (PWA)
- Native PWA support (Serwist for complex offline scenarios)
- IndexedDB for offline data persistence
- Zustand/React Context for local state
- React Query for server state
- Service worker caching (NetworkFirst for APIs, CacheFirst for assets)

**Backend**: Go API
- Clean layered architecture (handlers → services → repositories)
- pgx/v5 for PostgreSQL (faster than lib/pq, better than GORM)
- chi/v5 router (lightweight, composable)
- JWT authentication (15min access + 7day refresh with rotation)
- HTTPOnly cookies for token storage
- Structured logging with slog

**Database**: PostgreSQL
- Normalized schema (3NF) with strategic indexes
- Application-level multi-tenancy (WHERE user_id = $1)
- BRIN indexes for time-series data (workouts)
- B-tree indexes for user lookups
- Connection pooling: (CPU cores × 2) + 1

**Deployment**: Docker + AWS Lightsail
- Multi-stage builds for minimal image sizes
- Lightsail Managed PostgreSQL (not containerized)
- GitHub Actions CI/CD pipeline
- Migration path to ECS when auto-scaling needed

**Why PWA over Native**:
- Core functionality (logging sets/reps) doesn't require sensor access
- 50%+ users on multiple devices → cross-platform crucial
- Faster iteration without app store approval
- Lower friction (instant URL access)
- Cost-effective (single codebase)
- Can add native app later if wearable integration becomes priority

### Architecture Decisions

**Authentication**:
- JWT with HTTPOnly cookies (XSS protection)
- Refresh token rotation pattern
- 15min access token + 7day refresh token

**Security**:
- CORS with explicit origin whitelist (no wildcards)
- Security headers: CSP, HSTS, X-Frame-Options
- Rate limiting: 10 req/sec general, 3 req/sec auth
- GDPR compliance from day 1 (worldwide market)

**Performance**:
- Offline-first architecture (full functionality without internet)
- Service worker + IndexedDB (95% faster repeat loads)
- BRIN indexes for time-series (99% space savings vs B-tree)
- Virtual scrolling for long exercise lists

**Real-Time**:
- Defer for MVP (standard REST sufficient)
- Future: SSE for notifications, WebSockets only if bidirectional needed

## UX Principles

### Core Principles

1. **Speed over features**: Fewer taps = higher retention
2. **Offline-first**: Gym environments often have poor connectivity
3. **One-handed operation**: Users hold weights while logging
4. **Smart defaults**: Auto-populate previous weights/reps (1-3 tap max per set)
5. **Dark mode only**: Battery savings, reduced eye strain
6. **Progressive disclosure**: Show what's needed now, hide complexity

### Interaction Patterns

**Workout Logging** (The "Strong Pattern"):
- Tap checkbox → mark set complete (1 tap)
- Auto-populate next set with same weight/reps
- +/- buttons for adjustments (48dp touch targets)
- Rest timer auto-starts after logging set

**Navigation**:
- Bottom tab bar (3-5 tabs): Workouts / History / Plans / Progress / Settings
- 65% increase in engagement vs hamburger menu
- Touch targets: 48dp (Android) / 44pt (iOS) minimum

**Dark Mode Design System**:
- Background: #121212 (not pure black - reduces eye strain)
- Surface elevated: #1E1E1E, #232323 (Material elevation)
- Purple primary: #A78BFA (desaturated for dark mode)
- Text primary: #E0E0E0 (87% white)
- Contrast ratios: WCAG AA minimum (4.5:1 for text)

**Must-Have Features (MVP)**:
- Offline-first architecture (IndexedDB)
- Fast logging (1-3 taps per set)
- Auto-starting rest timer with background notifications
- Calendar view workout history
- Dark mode with purple accents

## Product Roadmap Summary

### Phase 0 — MVP (Current)

**Goal**: Plan management + workout logging + history

**Features**:
- Import coach-provided workout plans (CSV, Google Sheets, paste text)
- Log workouts offline (sets, reps, weight, notes)
- Workout history with calendar view
- Rest timer with background notifications
- Basic PR tracking

**Success Metrics**:
- 40%+ retention at 30 days (beat 27.2% industry average)
- 60%+ of signups complete first plan import
- Time to first logged workout <10 minutes

### Phase 1 — Progress & Analytics

**Goal**: Visual progress tracking and advanced analytics

**Features**:
- Exercise progression charts (line graphs)
- Workout frequency heatmaps (consistency tracking)
- Volume tracking trends
- PR notifications and history
- Body composition tracking

**Success Metrics**:
- 50%+ WAU/MAU ratio
- Average 3+ workouts logged per week per user

### Future Phases

**High Priority**:
- Bulk import with flexible formatting (serve 25-40+ plan use case)
- Wearable integration (Apple Watch, smartwatch)
- Social features (workout sharing, progress comparison)
- Nutrition tracking integration
- AI-powered suggestions (auto-adjust weights, recovery tracking)

**Medium Priority**:
- Exercise library with video demonstrations
- Gamification (streaks, achievements)
- Mental wellness integration

**Lower Priority**:
- Coaching marketplace
- Program templates (may conflict with core value prop)

## Feature Index

### MVP Features (Phase 0)

| Feature | Status | Spec Location | Implementation Notes |
|---------|--------|---------------|----------------------|
| Plan Import (CSV/Sheets) | not-started | TBD | Flexible formatting, validation preview |
| Workout Logging | not-started | TBD | 1-3 tap per set, offline-first |
| Workout History | not-started | TBD | Calendar view, expandable cards |
| Rest Timer | not-started | TBD | Auto-start, background notifications |
| PR Tracking | not-started | TBD | Basic PRs (max weight per exercise) |

### Phase 1 Features

| Feature | Status | Spec Location | Implementation Notes |
|---------|--------|---------------|----------------------|
| Exercise Progression Charts | not-started | TBD | Line graphs, tap for detail |
| Workout Frequency Heatmap | not-started | TBD | GitHub contribution style |
| Volume Tracking | not-started | TBD | Total volume over time |
| Body Composition | not-started | TBD | Weight, measurements |

### Future Features

| Feature | Status | Spec Location | Implementation Notes |
|---------|--------|---------------|----------------------|
| Bulk Import (25-40+ plans) | not-started | TBD | Text parsing, OCR, AI-assisted |
| Wearable Integration | not-started | TBD | Apple Watch, heart rate |
| Social Features | not-started | TBD | Workout sharing, comparisons |
| Nutrition Tracking | not-started | TBD | Macros, calories, integration |
| AI Suggestions | not-started | TBD | Auto-adjust weights, recovery |

## Cross-Cutting Concerns

### Data Model (Core)

**Normalized Schema (3NF)**:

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

### Authentication & Security

**Token Strategy**:
- Access token: 15 minutes (HTTPOnly cookie)
- Refresh token: 7 days (rotation on use)
- No localStorage (XSS protection)

**Security Headers**:
- CORS: Explicit origin whitelist
- CSP, HSTS, X-Frame-Options
- Rate limiting per IP

**Compliance**:
- GDPR: Opt-in consent, data export, account deletion
- FTC breach notification (<60 days)
- Privacy-first: No third-party data selling

### Offline Support

**Service Worker Strategy**:
- NetworkFirst: API calls, workout data
- CacheFirst: Static assets, images, fonts
- Background sync: Pending operations when online

**IndexedDB**:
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

### Monetization Strategy

**Launch**: Fully free to build user base and validate product-market fit

**Future Tiers**:

**Free Tier**:
- Unlimited workout logging
- Basic plan management (5 active plans)
- Workout history (30 days)
- Basic PR tracking

**Premium Tier** ($5-7/month or $40-60/year):
- Unlimited active plans
- Full workout history
- Advanced analytics and charts
- Bulk import functionality
- Export functionality
- Wearable integration

**Coach Tier** ($10-15/month):
- All Premium features
- Client management
- Compliance tracking across clients
- Program template library
- Client progress visibility

**Why This Works**:
- Free tier combats 41% subscription fatigue
- Premium priced competitively ($5-7 vs Fitbod's $12.99)
- Coach tier undercuts platforms ($10-15 vs $20-50)
- Consider lifetime option ($50-75) for subscription-fatigued users

## Open Questions

### Technical

1. **Database migration tool**: Use golang-migrate or goose?
2. **Service worker library**: Native implementation or Serwist for complex offline?
3. **Chart library**: Recharts, Victory, or custom D3.js?
4. **File upload**: Direct to S3 or via API proxy?

### Product

1. **Free tier limits**: 5 active plans vs unlimited plans but 30-day history?
2. **Coach tier pricing**: $10 or $15/month? Bundle with athlete premium?
3. **Bulk import priority**: MVP or post-MVP? (Research shows poorly served, but complex feature)
4. **Wearable integration timeline**: Phase 1 or Phase 2?

### UX

1. **Onboarding flow**: Immediate plan import or guided tour first?
2. **Empty states**: Create sample plan or prompt user to import?
3. **Superset UI**: Vertical line + lettering or horizontal grouping?
4. **Plate calculator**: Inline during weight input or separate tool?

### Business

1. **Launch markets priority**: Latin America first or US/EU?
2. **Coach acquisition strategy**: Direct outreach or athlete-driven referrals?
3. **Launch timing**: Fully free at launch or freemium from day 1?
4. **Partnerships**: Approach coaches/influencers for beta testing?

---

## Research Foundation Documents

This project blueprint is synthesized from comprehensive foundation research:

### Competitors (`docs/foundation/competitors.md`)

**Key Findings**:
- 12 major competitors analyzed (Strong, Hevy, JEFIT, Fitbod, etc.)
- Market gap: Coach-provided plan import (no mainstream app offers this)
- Bulk import poorly served (MacroFactor requires exact formatting)
- Pricing: $2.99-49/month (Hevy cheapest at $23.99/year)
- Differentiation: Focus on coach plan workflow, not AI generation or social

### Technical Architecture (`docs/foundation/tech-architecture.md`)

**Key Decisions**:
- Next.js PWA + Go + PostgreSQL + Docker/Lightsail
- Offline-first with IndexedDB + Service Workers
- JWT auth with HTTPOnly cookies
- Application-level multi-tenancy (not RLS for MVP)
- pgx/v5 for database (not lib/pq or GORM)
- 20 common pitfalls documented with fixes

### UX Patterns (`docs/foundation/ux-patterns.md`)

**Key Insights**:
- Speed > features (1-3 tap per set ideal)
- Offline-first critical (basement gyms have no WiFi)
- Bottom navigation 65% better engagement vs hamburger menu
- Dark mode: #121212 background, #A78BFA purple (desaturated)
- Touch targets: 48dp minimum for in-workout actions
- User pain points: Connectivity issues, subscription paywalls, missing offline mode

### Market Analysis (`docs/foundation/market-analysis.md`)

**Key Validation**:
- Market size: USD 14-22 billion (2026)
- 70% of gym-goers who track report better progress
- 98% WhatsApp open rate (coaches use messaging)
- 41% subscription fatigue (free tier essential)
- Retention challenge: 27.2% at 30 days average
- PWA validated: Core functionality doesn't need sensor access
- GDPR compliance required (worldwide market)

---

## Change Log

**2026-05-06 - Foundation Research Complete**:
- Completed 4-agent parallel research (competitors, tech, UX, market)
- Created PROJECT.md synthesizing all foundation insights
- Established technical stack decisions
- Validated product-market fit for coach plan import use case
- Documented UX principles and design system
- Defined roadmap through Phase 1

**Next Steps**:
- Update CHANGELOG.md with research summary
- Spawn Vault Sync agent to update vault with foundation insights
- Begin feature specifications starting with bulk import
