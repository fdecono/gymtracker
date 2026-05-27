---
title: Progress/Stats Screen Design
type: feature-design
category: design
status: researched
last-updated: 2026-05-27
related:
  - vault/product/_index.md
  - vault/architecture/_index.md
  - docs/research/progress-screens/summary.md
---

# Progress/Stats Screen Design

## Overview

Research on UX patterns for progress and stats screens in leading gym tracking apps (Strong, Hevy, FitNotes, JEFIT). This document synthesizes findings and provides design patterns for GymTracker's progress screens.

**Research Date**: May 27, 2026
**Scope**: Volume trends, PR tracking, exercise progression, information hierarchy, filtering patterns

## Key Findings

### 1. Standard Architecture: Tiered Information Disclosure

All competitive apps use this pattern:
- **Quick View (7-day snapshot)**: Workouts, major muscles, key milestones
- **Summary View (customizable timeframe)**: Volume trends, PRs, muscle distribution
- **Detail View (exercise-specific)**: Individual progression, historical data

**Why**: Matches user intent—casual users stop at overview, serious lifters drill down.

### 2. Core Metrics That Matter

Every app tracks the same three metrics (in order of importance):

1. **Volume Trend** (weight × reps × sets, aggregated)
   - Shows training load and intensity progression
   - Line graph with weekly/monthly aggregation
   - Period-over-period comparison (e.g., ↑ 8% vs last month)

2. **Personal Records** (PRs)
   - 1RM for major lifts (Deadlift, Bench, Squat)
   - Estimated vs actual
   - Rep-specific maxes (2RM, 3RM, 5RM, etc.)

3. **Muscle Group Distribution**
   - Sets or volume per muscle group
   - Heat map or distribution chart
   - Identifies imbalances

These three metrics provide 80% of user needs for progress tracking.

### 3. Time Range Selection is Critical UX

- **Default**: 30 days (most users analyze monthly)
- **Presets**: 30d | 3m | 1y | all-time (preset buttons reduce decision fatigue)
- **Single filter updates all charts** (critical interaction pattern)
- **Custom date picker** optional (power user feature)

**Why Presets Work**:
- Reduces decision fatigue
- Appropriate data aggregation (weekly for 30d, monthly for 1yr)
- Responsive to both casual and power users

### 4. Muscle Group Visualization Drives Engagement

- Body heat maps, distribution charts, and diagrams consistently show highest engagement
- Users immediately see training balance
- Actionable (identify neglected muscle groups)
- Visually engaging vs raw metrics

### 5. Micro-Interactions Boost Engagement 30%+

Research shows these elements significantly increase user retention:
- Progress bars filling on new PRs
- Haptic feedback on achievements
- Achievement badges/celebration animations
- Streak counters with visual emphasis

## Design Patterns

### Pattern 1: Card-Based Layout (Mobile-First)

Each metric in its own "card" section:

```
┌─ Volume This Month ─────────────────┐
│ [12,450 lbs] ↑ 8% vs last month   │
│ [Line graph with trend line]        │
│ Focus: Legs 35% | Chest 25%        │
└─────────────────────────────────────┘

┌─ My Personal Records ───────────────┐
│ Deadlift 1RM: 315 lbs              │
│ Bench Press 1RM: 185 lbs           │
│ Squat 1RM: 265 lbs                 │
│ [View All →]                       │
└─────────────────────────────────────┘

┌─ Muscle Distribution ───────────────┐
│ [Stacked bar chart]                │
│ Legs 35% | Chest 25% | Back 20%   │
└─────────────────────────────────────┘
```

**Why Cards**:
- Natural mobile scroll pattern
- Clear visual separation
- Easy to reorder per preference
- Supports both summary and detail views

### Pattern 2: Progressive Disclosure

Screen layout priority:

- **Top 30%**: Headline metric + status (e.g., "Volume: 12,450 lbs ↑ 8%")
- **Middle 40%**: Primary visualization (graph)
- **Bottom 30%**: Supporting details and drill-down options

### Pattern 3: Multi-Metric Exercise View

Allow users to switch between visualization types for individual exercises:

```
SQUAT (Last 3 Months)

[Weight | Volume | 1RM | Reps] ← Metric toggle

[Line graph showing selected metric]

Personal Records:
├─ 1x285 lbs
├─ 3x265 lbs
├─ 5x255 lbs
└─ 10x235 lbs

Recent Sets (last 5 workouts)
[Tap to expand full history]
```

### Pattern 4: Time Range as Primary Filter

```
[30 days] [3 months] [1 year] [All-time] [Custom ▼]
```

- Prominent, always visible
- Single tap updates all visible charts
- Remembers last selection per tab
- Optional custom date picker for power users

### Pattern 5: Body Diagram Heat Map

Interactive SVG/canvas visualization:
- Heat map color intensity = training frequency/volume
- Tap muscle groups to drill down
- See sets/volume per muscle
- Compare to other muscles

**Mobile Optimization**: Simplified diagram, large tap targets, pinch-to-zoom

### Pattern 6: Comparison Context

Always show progress in context:

```
Volume This Month: 12,450 lbs
├─ vs Last Month: ↑ 8%
├─ vs 3-Month Avg: ↑ 5%
├─ Best Month: 15,200 lbs
└─ Workout Count: 16 (4/week)
```

## Information Architecture

### Screen Section Order (MVP)

1. **Time Range Selector** (top, fixed)
   - 30d | 3m | 1y | all-time buttons
   - Optional custom date picker

2. **Quick Stats Card**
   - Headline metric (e.g., total volume)
   - Period-over-period change
   - Workout frequency

3. **Volume Trend Graph**
   - Line graph with area fill
   - Trend line overlay
   - Week/month aggregation

4. **Personal Records Card**
   - Major lifts (Deadlift, Bench, Squat)
   - Current PR + date
   - [View All →] link for extended PRs

5. **Muscle Distribution**
   - Stacked bar chart or pie chart
   - Percentage breakdown
   - Interactive drill-down option

6. **Top Exercises** (optional, Phase 1)
   - List of most-logged exercises
   - Recent volume/weight
   - Tap to drill down

### Drill-Down Navigation

```
Progress Tab
  ├─ Muscle Group (tap Legs)
  │   └─ Exercise (tap Squat)
  │       └─ Detail View (graphs, history)
  │
  ├─ Personal Records
  │   └─ Extended PRs (2RM, 3RM, etc.)
  │
  └─ Time Period Controls
      └─ Custom Date Range
```

## Visual Hierarchy (Design System Alignment)

### Typography Scale (Per design/_index.md)

- **H2 (24px/600)**: Section headers (Volume Trends, Personal Records)
- **Body Large (18px/400)**: Key metrics (12,450 lbs)
- **Body (16px/400)**: Supporting text (vs last month)
- **Body Small (14px/400)**: Metadata (sets, reps, dates)

### Color System (Per design/_index.md)

- **Primary Action**: Purple `#A78BFA` (selected filter, important metrics)
- **Success**: Green `#30D158` (PR achieved, positive trend)
- **Secondary Text**: `#E0E0E0` (supporting metrics)
- **Tertiary Text**: `#A1A1A6` (dates, secondary info)

### Spacing (8px Grid)

- Card padding: 16px (space-4)
- Section gap: 24px (space-6)
- Top/bottom margin: 32px (space-8) between major sections

## Engagement Optimization

### Micro-Interactions

- **PR Achievement**: Progress bar highlights + brief glow animation
- **App Return**: Show "45 consecutive days!" with emphasis
- **Goal Progress**: Smooth progress bar animation when data updates
- **Haptic Feedback**: Pulse on achievement unlock

### Motivation Messaging

**Positive Progress**:
- "You've increased volume 12% this month!"
- "Breaking through: ↑ 8% volume, ↑ 2 new PRs"

**Consistency**:
- "45 consecutive days of training! 🎯"
- "Your best training month yet!"

**Nudges**:
- "You haven't trained shoulders in 2 weeks"
- "Time to test your new deadlift PR?"

## MVP Scope (Phase 0)

### Must-Have
- [x] Volume trend line graph (30d, 90d, 1y, all-time)
- [x] Major lift PRs display (Deadlift, Bench, Squat)
- [x] Time range selector (presets)
- [x] Muscle group summary card

### Nice-to-Have (defer to Phase 1)
- [ ] Exercise drill-down view
- [ ] Rep range records (2RM, 3RM, 5RM)
- [ ] Goal progress visualization
- [ ] Custom date range picker
- [ ] Body diagram heat map

### Phase 2+
- [ ] Achievement badges and streaks
- [ ] AI-powered insights
- [ ] Social features/benchmarking
- [ ] Advanced analytics

## Mobile-Specific Considerations

### Touch Targets
- Time range buttons: 48pt minimum height
- Graph interactions: Large hover zones
- Filter options: 48pt targets

### Responsive Breakpoints
- **Mobile (375-428px)**: Single column, simplified diagrams
- **Tablet (768px+)**: Two-column dashboard, full details

### Performance
- Lazy-load graphs outside viewport
- Cache graph data for 6+ hours
- Use virtualization for long history lists
- Target 60fps animations

## Accessibility

### Color
- Colorblind-friendly palette (use blue/orange, not red/green)
- High contrast ratio: 4.5:1 minimum for all text

### Data Access
- Text alternative for all graphs (numeric summary)
- Keyboard navigation for all interactive elements
- Screen reader friendly labels

### Motion
- Respect `prefers-reduced-motion` setting
- Keep animations brief (< 500ms)
- Ensure functionality without animations

## Competitive Differentiation Opportunities

### Possible Unique Features

1. **AI-Powered Insights**
   - Automated trend detection and alerts
   - Predictive 1RM projections based on recent data

2. **Simplified UX**
   - Cleaner, faster progress view vs Hevy's complexity
   - Focus on essential 3 metrics for MVP

3. **Body Composition Tracking**
   - Integration with scales or manual entry
   - Photo comparison over time

4. **Periodization Visualization**
   - Show planned vs actual progression
   - Training phase indicators

5. **Recovery Monitoring**
   - RPE trends + fatigue indicators
   - Workload management suggestions

## References & Sources

### Detailed Research
- `docs/research/progress-screens/findings.md` — Competitor feature breakdown
- `docs/research/progress-screens/patterns.md` — Full pattern library
- `docs/research/progress-screens/best-practices.md` — Implementation guide

### Related Vault Notes
- [[design/_index.md]] — Design system and color/typography specs
- [[product/_index.md]] — Product roadmap and feature specs
- [[architecture/_index.md]] — Technical architecture decisions

### Sources
- **Hevy**: gym-performance features, statistics screen, muscle heat map
- **FitNotes**: progress tracking, multi-graph visualization, trend lines
- **JEFIT**: goal progress, insights tab, body stats tracking
- **Strong**: volume trends, PR progression
- **UX Research**: Progress indicator design, engagement optimization, mobile patterns

## Next Steps

1. **Read** detailed findings in `docs/research/progress-screens/summary.md`
2. **Prototype** MVP layout with volume trend + PR cards
3. **Design** component specs for graphs and cards
4. **Implement** backend volume aggregation queries
5. **Test** with users to validate metric importance
6. **Iterate** based on engagement metrics
