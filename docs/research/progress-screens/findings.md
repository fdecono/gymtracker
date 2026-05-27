# Progress/Stats Screens Research — Direct Findings

## Overview
Research on UX patterns for progress and stats screens in leading gym tracking apps (Strong, Hevy, FitNotes, JEFIT).

## Hevy App — Detailed Insights

### Statistics Screen Architecture
Hevy provides a tiered approach to progress visualization:

**Profile Tab > Statistics Button (grey button)**
- Entry point to all performance data
- Organized into Quick Metrics and Advanced Statistics sections

### Quick Metrics (Triage Level)
1. **Last 7 Days Overview**
   - Workout frequency in past week
   - Body heat map showing muscles trained
   - At-a-glance activity snapshot

2. **Set Count Per Muscle Group Graph**
   - Visual representation of volume per muscle
   - Customizable timeframes: 30 days | 3 months | 1 year | All-time
   - Aggregation options: weekly, monthly, yearly
   - Can display multiple muscle groups simultaneously

### Advanced Statistics (Deep Dive)

**1. Muscle Distribution Chart**
- Overview of training volume per muscle group
- Timeframe selector: 30 days | 3 months | 1 year | All-time
- Displays:
  - Training volume (sets × reps × weight)
  - Completed workouts count
  - Session duration
  - Sets completed
  - Visual graph with color-coded segments

**2. Exercise Performance Graphs**
- Individual exercise tracking
- Timeframe options: 3 months | 1 year | All-time
- Metrics tracked:
  - Heaviest weight lifted (max weight)
  - Best set volume (highest single set work)
  - Best session volume (total workout volume)
  - Most reps achieved
  - Most weight lifted at target rep ranges (e.g., 1RM)
  - Best time (for timed exercises)

**3. Main Exercises Overview**
- Lists most-logged exercises
- Helps identify strength focus areas

**4. Strength Level Comparison**
- Positions users within demographic categories
- Categories: Beginner, Intermediate, Advanced, Elite
- Applicable to major lifts: Deadlift, Squat, Bench Press

## FitNotes — Design Approach

### Graph Visualization Library
FitNotes offers extensive graph options depending on exercise type:

**Strength Training Metrics:**
- Estimated 1RM (e1RM) — calculated projection of single rep maximum
- Max Weight — highest weight in any set
- Workout Volume — total work (weight × reps, summed across sets)
- Total Reps — aggregate reps across all sets in workout
- Max Reps — highest rep count in single set
- Weight and Reps — max weight at specific rep targets
- Rep Maxes — progression of PB at different rep ranges (2RM, 3RM, etc.)

**Cardio Metrics:**
- Max Distance, Max Time, Max Speed, Max Pace
- Total Distance, Total Time

### Graph Enhancements
- **Trend Lines**: Overlay showing directional progress patterns
- **Point Toggle**: Show/hide individual data point visibility
- **Y-Axis Scaling**: Customizable axis ranges
- **Sharing**: Snapshot export to social media

### Supporting Views
- **Training History**: Full set details with notes and comments
- **Personal Records Tab**: Both actual and estimated PRs
- **Statistics**: Configurable time period analysis
- **Goals Tab**: Goal tracking and progress toward targets
- **Exercise Overview**: Consolidated view of all analysis tools

## JEFIT — Feature Set

### Progress Tab Structure
**Insights Tab:**
- Body performance breakdown
- Muscle recovery tracking
- Body stats monitoring
- Muscle analysis graphs

**Charts Offered:**
- Workout time visualization
- Muscle recovery rates
- Body stats trends
- 1RM progression
- Weightlifting volume charts
- Workout streak tracking
- Weekly points comparison (social)

### Body Stats Tracking
- Goal setting interface
- Current stats entry
- Progress bar toward goals
- Adjustable time frame examination (weekly, monthly, yearly)
- Color-coded calendar showing progress photos, notes, body logs
- Workout streak counter

## Strong App (Inferred from Research)
While specific Strong interface details are less documented, the research indicates Strong is a primary competitor offering:
- Volume trend analysis
- PR tracking across rep ranges
- Exercise-specific progression charts
- Time-based filtering (weeks, months, years)
- Detailed workout metrics

---

## Common Visualization Patterns Across Apps

### 1. Volume Tracking
**Definition**: Total work calculated as weight × reps × sets
- **Use Case**: Shows overall training load and intensity
- **Timeframe**: Weekly, monthly, yearly aggregations
- **Visualization**: Line graphs with trend lines, bar charts, area charts

### 2. Personal Records (PRs)
**Types Tracked**:
- 1RM (One-Rep Maximum) — strength benchmark
- Rep Maxes (2RM, 3RM, etc.) — PR at specific rep ranges
- Max Weight — heaviest single set
- Max Reps — highest reps at weight X
- Session/Set Volume PRs — workout totals

**Visualization Patterns**:
- Line graphs showing progression over time
- Highlight peaks and milestone dates
- Compare current vs. previous PR
- Show estimated vs. actual PRs

### 3. Exercise Progression
**Tracked Metrics**:
- Weight progression per rep range
- Rep progression at fixed weight
- Volume progression
- Frequency analysis (sets per muscle group)

**Display Method**:
- Individual exercise graphs
- Exercise comparison view
- Muscle group summaries

### 4. Time Range Selection
**Standard Patterns**:
- Preset buttons: 30 days | 3 months | 1 year | All-time
- Some apps offer custom date pickers
- Aggregation toggle: daily, weekly, monthly, yearly

### 5. Muscle Group Analysis
- Body heat maps showing training frequency
- Set count per muscle group
- Volume distribution by muscle
- Color-coded visual representations
- Interactive muscle selection

---

## Key UX Metrics and Engagement Data

### Motivation Through Visibility
- Users return when they see visible progress
- Visual representation of progress creates sense of achievement
- Data visualization critical for building and maintaining habits

### Micro-Interactions
Research indicates specific UX elements boost engagement:
- Progress bars filling post-workout: +30% engagement
- Haptic feedback on set completion
- Badge/achievement unlock animations
- Streak counters with visual emphasis

### Information Architecture Hierarchy
**Primary (Top Priority)**:
1. Last 7 days overview
2. Current major lifts progress
3. Workout frequency

**Secondary (Supporting Data)**:
1. Muscle group breakdown
2. Volume trends
3. Exercise-specific metrics

**Tertiary (Deep Dive)**:
1. Full training history
2. Statistical analysis tools
3. Comparative metrics

---

## Design Principles Identified

1. **Progressive Disclosure**: Start with summary stats, allow drilling into detailed analysis
2. **Customizable Timeframes**: Users need flexibility to see different periods
3. **Multiple Visualization Types**: Different metrics suit different chart types
4. **Social Proof Elements**: Strength level badges, comparison features
5. **Goal-Centric Display**: Show progress toward personal goals
6. **Mobile-First Simplicity**: Minimize clicks to access key metrics
