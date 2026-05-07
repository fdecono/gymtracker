---
title: Decisions Log
type: decisions-log
last-updated: 2026-05-06
---

# Decisions Log

| # | Date | Decision | Choice | Rationale | Vault Note |
|----|------|----------|--------|-----------|------------|
| 1 | 2026-05-06 | Frontend framework | Next.js 14+ App Router (PWA) | Excellent PWA support, App Router for modern patterns, works well for mobile-first gym tracking | [[architecture/_index]] |
| 2 | 2026-05-06 | Backend language | Go | Developer preference, excellent performance for API, good PostgreSQL support | [[architecture/_index]] |
| 3 | 2026-05-06 | Database | PostgreSQL | Robust relational DB, good for workout data structure with relationships | [[architecture/_index]] |
| 4 | 2026-05-06 | Deployment | AWS Lightsail (Docker) | Developer has existing instance, cost-effective, full control | [[architecture/_index]] |
| 5 | 2026-05-06 | Design system | Dark mode only, mobile-first, purple theme | User at gym needs dark mode, primarily phone usage, purple aesthetic preference | [[design/_index]] |
| 6 | 2026-05-06 | MVP scope | Plan management + workout logging + history | Minimum needed to replace WhatsApp workflow, focus on core tracking | [[product/_index]] |
| 7 | 2026-05-06 | Phase 1 scope | Progress charts & analytics | Natural next step after logging data, motivating for user | [[product/roadmap]] |
| 8 | 2026-05-06 | Special feature | Bulk text import for 25-40 existing plans | Critical for onboarding user's existing coach-provided plans from WhatsApp | [[product/_index]] |
| 9 | 2026-05-06 | PWA over Native | Progressive Web App | Core functionality doesn't need sensor access, 50%+ users on multiple devices, faster iteration, lower friction, cost-effective single codebase | [[architecture/_index]] |
| 10 | 2026-05-06 | Service worker library | Serwist for complex offline | Complex offline scenarios need robust service worker management; Serwist provides better tooling than native | [[architecture/_index]] |
| 11 | 2026-05-06 | State management | Zustand/React Context + React Query | Zustand for local state (lightweight), React Query for server state (built-in caching, refetching) | [[architecture/_index]] |
| 12 | 2026-05-06 | Database driver | pgx/v5 | Faster than lib/pq, better type safety than GORM, maintains SQL visibility | [[architecture/_index]] |
| 13 | 2026-05-06 | Go router | chi/v5 | Lightweight, composable, idiomatic Go middleware pattern | [[architecture/_index]] |
| 14 | 2026-05-06 | Authentication | JWT with HTTPOnly cookies | Access token 15min + refresh 7day with rotation; HTTPOnly cookies for XSS protection | [[architecture/_index]] |
| 15 | 2026-05-06 | Database schema | Normalized (3NF) with strategic indexes | BRIN indexes for time-series data (workouts), B-tree for user lookups; 99% space savings on time-series | [[architecture/_index]] |
| 16 | 2026-05-06 | Multi-tenancy | Application-level (WHERE user_id = $1) | Simpler for MVP than RLS, adequate security, easier to debug | [[architecture/_index]] |
| 17 | 2026-05-06 | Offline strategy | IndexedDB + Service Worker | NetworkFirst for APIs, CacheFirst for assets; 95% faster repeat loads | [[architecture/_index]] |
| 18 | 2026-05-06 | Security | CORS explicit whitelist, CSP, HSTS, rate limiting | GDPR compliance from day 1 (worldwide market); 10 req/sec general, 3 req/sec auth | [[architecture/_index]] |
| 19 | 2026-05-06 | Real-time | Defer for MVP (REST sufficient) | Standard REST adequate for MVP; SSE for notifications in future, WebSockets only if bidirectional needed | [[architecture/_index]] |
| 20 | 2026-05-06 | Dark mode colors | #121212 background, #A78BFA purple | Not pure black (reduces eye strain); desaturated purple for dark mode legibility; WCAG AA contrast | [[design/_index]] |
| 21 | 2026-05-06 | Navigation | Bottom tab bar (3-5 tabs) | 65% increase in engagement vs hamburger menu; better for one-handed gym use | [[design/_index]] |
| 22 | 2026-05-06 | Touch targets | 48dp minimum for in-workout | Large thumb-friendly targets for workout logging; follows Android/iOS guidelines | [[design/_index]] |
| 23 | 2026-05-06 | Progressive overload | Simple rule-based (not AI) | Transparent progression: +5lbs if all sets hit, repeat if missed; no black box AI | [[architecture/_index]] |
| 24 | 2026-05-06 | Monetization launch | Fully free | Build user base and validate product-market fit before introducing paid tiers; combat subscription fatigue | [[business/_index]] |
