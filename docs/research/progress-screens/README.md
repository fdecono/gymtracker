# Progress/Stats Screens UX Research — Complete Documentation

## Overview

Comprehensive research on UX patterns for progress and stats screens in popular gym tracking apps (Strong, Hevy, FitNotes, JEFIT). This research informs GymTracker's progress screen design for Phase 0 MVP and beyond.

**Research Date**: May 27, 2026
**Scope**: 6 parallel research agents investigated volume trends, PR tracking, exercise progression, information hierarchy, and filtering patterns across 50+ sources.

## Files in This Research Package

### 1. **summary.md** — Start Here
Executive summary with key takeaways, competitive benchmarks, and action items.
- Key findings by category
- Competitive feature comparison table
- Information hierarchy best practice
- MVP vs Phase 1 vs Phase 2+ roadmap
- **Read this first (5-10 min)**

### 2. **findings.md** — Detailed App Features
Feature-by-feature breakdown of each competitor app.
- Hevy: Statistics architecture, quick metrics, advanced stats
- FitNotes: Graph visualization library, trend lines, supporting views
- JEFIT: Insights tab, charts, body stats tracking
- Strong: Inferred features from competitive research
- Common patterns: Volume tracking, PRs, exercise progression
- **For understanding competitor implementations (15 min)**

### 3. **patterns.md** — Implementation Templates
Ready-to-use design patterns and component layouts.
- 10 common design patterns with code/mockup sketches
- Layout templates for three screen types
- Card-based structures, progressive disclosure, metric switching
- Mobile-specific considerations (touch targets, responsive breakpoints)
- Performance optimization strategies
- Engagement optimization patterns
- **Reference during design and development (ongoing)**

### 4. **best-practices.md** — Implementation Guide
Best practices organized by functional category.
- Volume trend visualization best practices
- PR tracking and 1RM strategies
- Exercise-specific progression visualization
- Information hierarchy and layout rules
- Metric selection framework (what to prioritize)
- Engagement and motivation patterns
- Performance optimization
- Accessibility guidelines
- **Reference during feature development (ongoing)**

### 5. **sources.md** — Research Citations
Complete list of all sources, search queries, and key findings by source.
- 40+ primary research sources (official docs, case studies, articles)
- Source categorization by topic
- 6 search queries that yielded best results
- Data quality notes
- **For citations and extended research (reference only)**

## Key Findings At A Glance

### The Three Core Metrics
Every competitive app shows these in order of importance:

1. **Volume Trend** (weight × reps × sets, aggregated weekly/monthly)
   - Shows training load progression
   - Line graph with trend line
   - Period-over-period comparison

2. **Personal Records** (1RM for major lifts, rep-specific maxes)
   - Deadlift, Bench, Squat 1RM
   - Estimated vs actual
   - Rep-specific records (2RM, 3RM, etc.)

3. **Muscle Group Distribution** (sets or volume per muscle)
   - Heat map or stacked bar chart
   - Identifies training imbalances
   - Actionable insights for users

### The Standard Architecture
All apps use tiered information disclosure:

```
User Journey:
Progress Tab (summary) → Muscle/Exercise (tap) → Detail View (drill-down)

Visual Structure:
Top 30%:    Headline metric + comparison
Middle 40%: Primary visualization
Bottom 30%: Supporting details + drill-down options
```

### Critical UX Patterns
1. **Time Range Selector**: 30d, 3m, 1y, all-time presets (single filter updates all charts)
2. **Card-Based Layout**: Mobile-first scrolling with clear visual separation
3. **Progressive Disclosure**: Overview → Summary → Detail (matches user needs)
4. **Muscle Visualization**: Heat maps and distribution charts drive highest engagement
5. **Micro-Interactions**: 30%+ engagement boost from haptic, animations, badges

## Quick Reference: MVP Feature Set

### Must-Have (Phase 0)
- [ ] Volume trend line graph with weekly aggregation
  - Time range selector: 30d, 3m, 1y, all-time
  - Trend line overlay
  - Period-over-period comparison
- [ ] Major lift PRs display
  - Deadlift, Bench, Squat 1RM
  - Current + previous + date
- [ ] Muscle group summary card
  - Top 3 muscle groups by volume
  - Percentage breakdown
- [ ] Workout frequency counter
  - Workouts per week
  - Consistency metric

### Phase 1 (Next Sprint)
- [ ] Exercise-specific drill-down
  - Switchable metrics (weight, volume, 1RM, reps)
  - Personal records at each rep range
  - Historical data table
- [ ] Rep-specific PRs
  - 2RM, 3RM, 5RM, 10RM
  - Progression over time
- [ ] Goal progress visualization
  - Progress bar toward user goals
  - Projected completion date
- [ ] Custom date range picker

### Phase 2+ (Future)
- [ ] Body diagram heat map
- [ ] Achievement badges and streaks
- [ ] AI-powered insights
- [ ] Social features and benchmarking
- [ ] Advanced analytics

## How to Use This Research

### For UX/Product Designers
1. Read **summary.md** for overview and competitive benchmarks
2. Review **patterns.md** for layout and component templates
3. Reference **best-practices.md** during design iteration
4. Check **findings.md** for competitor feature details

### For Frontend Developers
1. Review **patterns.md** for component structure and layouts
2. Use **best-practices.md** for performance and mobile optimization
3. Reference graph rendering and data fetching strategies
4. Check accessibility guidelines in **best-practices.md**

### For Backend/Data Engineers
1. Review metric calculation requirements in **findings.md**
2. Check volume aggregation strategies in **best-practices.md**
3. Note timeframe logic (30d, 90d, 1yr, all-time with different aggregations)
4. Plan caching strategy for 6+ hour periods

### For Product Managers
1. Read **summary.md** for competitive analysis and differentiation opportunities
2. Review MVP feature set for Phase 0 scope
3. Check engagement optimization patterns for retention strategy
4. Note accessibility and mobile-first considerations

## Information Architecture Snapshot

### Progress Tab Layout (MVP)
```
┌─────────────────────────────────────┐
│ Time Range: [30d] [3m] [1y] [All]  │ ← Fixed
├─────────────────────────────────────┤
│ Volume This Month                    │
│ 12,450 lbs                          │
│ ↑ 8% vs last month                  │
│ [Line graph + trend line]           │
│                                     │
│ My Personal Records                 │
│ Deadlift 1RM: 315 lbs              │
│ Bench 1RM: 185 lbs                 │
│ Squat 1RM: 265 lbs                 │
│ [View All →]                       │
│                                     │
│ Muscle Distribution                 │
│ [Stacked bar chart]                │
│ Legs 35% | Chest 25% | Back 20%   │
│                                     │
│ Workout Frequency                   │
│ 4 workouts this week                │
│ 2,950 lbs average per workout       │
└─────────────────────────────────────┘
```

## Key Metrics to Track

### Volume Calculation
```
Volume = Weight × Reps × Sets

Example:
Squat: 3 sets × 10 reps × 275 lbs = 8,250 lbs volume per exercise
Total Workout Volume = Sum of all exercises
```

### Aggregation Strategies
- **30-day view**: Weekly buckets (4 data points)
- **90-day view**: Weekly buckets (13 data points)
- **1-year view**: Monthly buckets (12 data points)
- **All-time view**: Quarterly buckets (variable)

### Graph Metrics
- **X-axis**: Time (week or month)
- **Y-axis**: Total volume (lbs)
- **Trend line**: Simple linear regression
- **Overlay**: Period-over-period comparison

## Design System Alignment

### Colors (From vault/design/_index.md)
- **Primary**: Purple `#A78BFA` (new PRs, important metrics)
- **Success**: Green `#30D158` (positive trends, achieved goals)
- **Text**: Secondary `#E0E0E0`, Tertiary `#A1A1A6`
- **Backgrounds**: Elevated `#1E1E1E` for cards

### Typography
- **Headline**: 24px/600 weight (section headers)
- **Body Large**: 18px/400 (key metrics like "12,450 lbs")
- **Body**: 16px/400 (supporting text)
- **Small**: 14px/400 (metadata, dates)

### Spacing (8px grid)
- Card padding: 16px
- Section gap: 24px
- Top/bottom margin: 32px

## Mobile Optimization Checklist

- [ ] Touch targets: 48pt minimum
- [ ] Time range buttons: 48pt height
- [ ] Graph interactions: Large hover zones
- [ ] Single column layout (mobile)
- [ ] Two-column layout (tablet 768px+)
- [ ] Lazy-load graphs outside viewport
- [ ] Cache graphs 6+ hours
- [ ] Virtual list for history tables
- [ ] Respect prefers-reduced-motion
- [ ] High contrast text (WCAG AAA)

## Engagement Optimization Checklist

- [ ] Progress bar fills on new PRs (animation)
- [ ] Haptic feedback on achievements
- [ ] Achievement badges unlocked
- [ ] Streak counter prominent
- [ ] Positive messaging for improvements
- [ ] Goal progress visualization
- [ ] Recent workout highlights
- [ ] Comparison context (vs last month)

## Common Pitfalls to Avoid

❌ **Too much data**: Show summary first, let users drill down
❌ **Unclear time range**: Always label which period is displayed
❌ **Disconnected filters**: One time range should update all charts
❌ **Missing context**: Always compare to something (previous month, average)
❌ **Poor mobile optimization**: Touch targets too small, unresponsive
❌ **No trend indicators**: Raw numbers are less motivating than "↑ 8%"
❌ **Unrelated metrics**: Don't show everything at once
❌ **Static visualizations**: Use micro-interactions to engage users

## Next Steps

1. **Product Review**: Validate MVP feature set with team
2. **Design Mockups**: Create high-fidelity designs for MVP screens
3. **Component Specs**: Break down reusable components
4. **Backend Planning**: Define volume aggregation queries
5. **Frontend Implementation**: Build graphs and data visualization
6. **Mobile Testing**: Verify touch targets and responsiveness
7. **User Testing**: Validate with real users
8. **Metrics Setup**: Track engagement on progress screens

## Questions?

For detailed information on any topic:
- **Competitor features**: See `findings.md`
- **Design patterns**: See `patterns.md`
- **Implementation details**: See `best-practices.md`
- **Source citations**: See `sources.md`
- **Vault context**: See `vault/design/progress-screens.md`

---

**Status**: Research Complete ✅
**Last Updated**: May 27, 2026
**Next Review**: After Phase 0 MVP launch (user engagement data)
