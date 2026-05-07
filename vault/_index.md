---
title: GymTracker
type: index
last-updated: 2026-05-06
---

# GymTracker

## Quick Context
- **What**: Gym tracker app for managing workout plans, logging sets/weights, and tracking progress
- **Who**: Solo gymrats who want to digitize coach-provided workout plans
- **Stack**: Next.js 14+ PWA, Go API, PostgreSQL, Docker, AWS Lightsail
- **Phase**: Phase 0 — MVP (Plan management + workout logging + history)

## Departments
- [[architecture/_index|Architecture]] — Tech stack, schema, patterns, decisions
- [[product/_index|Product]] — Features, roadmap, specifications
- [[business/_index|Business]] — Market, competitors, pricing
- [[design/_index|Design]] — UX patterns, design system
- [[operations/_index|Operations]] — Execution plan, handoffs, session logs

## Key Insights

### Market Validation
- **Market gap confirmed**: No mainstream app offers coach-provided plan import
- **Target workflow validated**: Coaches → WhatsApp/messaging → athletes manually digitize (30-60 min/week pain)
- **Market size**: USD 14-22 billion (2026), 13-26% CAGR
- **Key stat**: 70% of gym-goers who track report better progress
- **Challenge**: 27.2% retention at 30 days industry average, 41% subscription fatigue

### Technical Decisions Validated
- **PWA justified**: Core functionality doesn't require sensor access, 50%+ users multi-device
- **Offline-first critical**: Basement gyms have poor connectivity
- **Stack confirmed**: Next.js PWA + Go + PostgreSQL + Docker/Lightsail
- **Auth pattern**: JWT with HTTPOnly cookies (XSS protection), 15min access + 7day refresh
- **Database**: Application-level multi-tenancy, BRIN indexes for time-series, pgx/v5 driver

### UX Critical Findings
- **Speed > features**: 1-3 tap per set logging ideal (Strong pattern)
- **Bottom nav**: 65% better engagement vs hamburger menu
- **Dark mode**: #121212 background, #A78BFA purple (desaturated)
- **Touch targets**: 48dp minimum for in-workout actions
- **Auto rest timer**: Must auto-start after set logging

### Competitive Positioning
- **Strong**: $4.99/month (speed/simplicity focus)
- **Hevy**: $23.99/year (social/community focus)
- **Fitbod**: $12.99/month (AI generation focus)
- **Our edge**: Coach plan import + bulk import + free tier + WhatsApp-first workflow
- **Pricing strategy**: Free at launch → $5-7/month premium (vs $12.99 Fitbod)

## Recent Research

### 2026-05-07: Design System Creation
- **Type**: Design pattern extraction + system specification
- **Source**: Apple design research (dark mode, typography, spacing, interactions)
- **Output**: `docs/design-system.md` (12,000+ word specification)
- **Key adaptations**: Purple primary (vs Apple blue), #121212 base (vs #000), mobile-first scale, 48dp in-workout targets
- **Components defined**: Buttons, inputs, cards, bottom nav, set logging controls, modals, badges
- **Deliverables**: Color system, typography scale, spacing grid, accessibility guidelines, implementation guide

### 2026-05-06: `/blueprint foundation`
- **Type**: Foundation research (4 parallel agents)
- **Domains**: Competitors, Technical Architecture, UX Patterns, Market Analysis
- **Output**: `docs/foundation/PROJECT.md` + 4 detailed research documents
- **Key validation**: Coach plan import gap, PWA justified, offline-first critical, target workflow confirmed
- **Next steps**: Database schema design, Go API setup, Next.js PWA setup (all unblocked)
