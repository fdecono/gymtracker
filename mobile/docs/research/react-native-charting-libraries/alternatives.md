# Alternative Charting Libraries — Comparison

Comparison of lesser-known alternatives and why the top 3 are recommended.

---

## Libraries NOT Recommended

### 1. React Native SVG Charts

**Why Not**:
- Requires manual D3.js integration
- Steeper learning curve than alternatives
- Less intuitive API
- Smaller community
- More maintenance overhead

**Verdict**: ✗ Skip for MVP

---

### 2. React Native Charts Wrapper

**Why Not**:
- Requires EAS dev build (like Victory Native)
- More complex setup than Victory
- Wraps native libraries (MPAndroidChart, iOS Charts)
- Less documentation
- Harder to customize

**Verdict**: ✗ Choose Victory Native instead

---

### 3. Recharts (for React Native)

**Critical Issue**: Recharts is web-only
- Does NOT work optimally on React Native
- Designed for React DOM/SVG environments
- Performance issues on mobile
- Not officially supported on React Native

**Verdict**: ✗ Not suitable for native mobile apps

---

### 4. React Native E-Charts Wrapper

**Why Not**:
- Renders charts in WebView
- Slower than native rendering
- Network latency for data updates
- Limited gesture support
- Bundle size > 10MB

**Verdict**: ✗ Avoid for real-time data

---

### 5. CLChart (Alibaba GCanvas)

**Why Not**:
- Requires native module
- Needs EAS dev build
- Primarily for real-time data (overkill for MVP)
- Less documentation
- Smaller community than Victory Native

**Verdict**: ✗ Overkill for your dataset

---

### 6. React Native Pie Chart (Simple)

**Why Not**:
- Only supports pie charts
- No bar chart support
- No line chart support
- Too limited for your use case

**Verdict**: ✗ Missing required chart types

---

### 7. React Native Wagmi Charts

**Status**: Specialized financial app library
- Designed for stock/crypto tickers
- Includes interactive cursors, tooltips
- Excellent for real-time financial data
- **But**: Overkill for workout tracking

**Verdict**: ◐ Interesting but unnecessary complexity

---

### 8. React Native Graph (by Margelo)

**Why Not** (for MVP):
- Line charts only (no bar charts)
- Requires Skia setup
- Requires EAS dev build
- Amazing performance but feature-limited
- Better as a Phase 2 upgrade for specific use cases

**Pros**:
- ✓ 120 FPS animations
- ✓ Excellent for real-time data streaming
- ✓ Pan/zoom gestures built-in
- ✓ Minimal overhead

**Best For**: If you implement real-time live workout tracking in Phase 2

**Verdict**: ◐ Consider for Phase 2, not MVP

---

## Why Top 3 Win

### React Native Chart Kit
```
Score: 9/10 for MVP
├─ Simplicity: 10/10 (No setup, pure JS)
├─ Performance: 9/10 (Overkill for 16 data points)
├─ Features: 8/10 (Has everything you need)
├─ Bundle: 10/10 (<500KB)
├─ Maintenance: 9/10 (Very active)
└─ Learning Curve: 10/10 (Shallow)
```

### React Native Gifted Charts
```
Score: 8/10 for MVP
├─ Simplicity: 8/10 (Slightly more config)
├─ Performance: 9/10 (Optimized for large datasets)
├─ Features: 10/10 (All chart types + more)
├─ Bundle: 6/10 (2-3MB)
├─ Maintenance: 10/10 (Very active)
└─ Learning Curve: 8/10 (Medium)
```

### Victory Native
```
Score: 9/10 for Production
├─ Simplicity: 5/10 (Complex setup)
├─ Performance: 10/10 (120 FPS with Skia)
├─ Features: 10/10 (All chart types)
├─ Bundle: 5/10 (5-10MB extra)
├─ Maintenance: 10/10 (Very active, large community)
└─ Learning Curve: 6/10 (Steep but worth it)
```

---

## Feature Comparison Table

| Feature | Chart Kit | Gifted | Victory | SVG Charts | E-Charts | Wagmi |
|---------|-----------|--------|---------|-----------|----------|-------|
| **Bar Charts** | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ |
| **Line Charts** | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| **Animations** | ◐ Basic | ✓ Rich | ✓ Rich | ◐ Basic | ✓ Rich | ✓ Rich |
| **Dark Theme** | ✓ Built-in | ◐ Manual | ✓ Theme System | ◐ Manual | ? | ✓ |
| **Expo Go** | ✓ Yes | ✓ Yes | ✗ Dev Build | ✓ Yes | ◐ WebView | ✗ Native |
| **Bundle Size** | ✓ <500KB | ◐ 2-3MB | ✗ 5-10MB | ◐ 1-2MB | ✗ >10MB | ✓ Minimal |
| **Performance** | ✓ Good | ✓ Good | ✓ Excellent | ◐ OK | ✗ Slow | ✓ Excellent |
| **Setup Time** | ✓ <5 min | ✓ 10 min | ✗ 30-60 min | ◐ 10 min | ◐ 10 min | ✗ 30 min |
| **Learning Curve** | ✓ Shallow | ◐ Medium | ✗ Steep | ◐ Medium | ◐ Medium | ✓ Shallow |
| **Community** | ✓ Very Large | ✓ Growing | ✓ Very Large | ◐ Small | ◐ Medium | ◐ Niche |
| **Customization** | ✓ Good | ✓ Excellent | ✓ Excellent | ◐ Good | ◐ Limited | ✓ Excellent |
| **Active Maintenance** | ✓ Yes | ✓ Yes | ✓ Yes | ◐ Sporadic | ◐ Yes | ✓ Yes |

---

## Use Case Mapping

### Your MVP (8-week progress tracking)

**Minimum Requirements**:
- Bar charts for weekly volume
- Line charts for e1RM progression
- Dark theme support
- < 100 data points
- Responsive design

**All three recommended libraries exceed these requirements.**

### If You Add Real-Time Live Workouts (Phase 1+)

**New Requirements**:
- High-frequency data updates (1-10 Hz)
- Smooth animations
- Interactive gestures

**Then Consider**:
- Victory Native with Skia (60-120 FPS)
- React Native Graph (120 FPS, but line-only)

### If You Build a Web Dashboard (Phase 2)

**New Requirements**:
- Shared charting code across web + mobile
- React/React DOM compatibility

**Then Choose**:
- Victory Native (identical API on web & mobile)

### If You Need Financial/Real-Time Charting (Unlikely for GymTracker)

**Then Consider**:
- React Native Wagmi Charts (stock tickers)
- React Native E-Charts Wrapper (complex analytics)

---

## Migration Path

### Most Likely MVP → Production Path

```
Week 1: MVP
└─ React Native Chart Kit
   └─ Fast launch
   └─ Expo Go works
   └─ 16 data points render instantly

Week 2-3: Testing & Feedback
└─ Validate charts with real users
└─ Confirm design matches intentions
└─ Test dark theme

Week 4+: Scale or Upgrade
├─ If simple/lightweight needed
│  └─ Stay with Chart Kit
│
├─ If want richer animations
│  └─ Migrate to Gifted Charts (easy migration)
│
└─ If building web dashboard
   └─ Migrate to Victory Native (must rebuild slightly)
```

---

## Decision Flowchart

```
START: Pick Your Charting Library

1. Do you need Expo Go compatibility?
   ├─ YES → Can't use Victory Native
   │        (requires dev build)
   │        ├─ Choose Chart Kit or Gifted Charts
   │        │
   │        └─ Fast ship? → Chart Kit ✓
   │        └─ Want animations? → Gifted Charts ✓
   │
   └─ NO → Can use Victory Native
           ├─ Can you wait 1-2 weeks for setup?
           │  ├─ YES → Victory Native (production-ready) ✓
           │  └─ NO → Chart Kit or Gifted Charts
           │
           └─ Need web parity?
              ├─ YES → Victory Native (shared API) ✓
              └─ NO → Any of the three

2. Performance requirements?
   ├─ MVP (< 100 points) → All three are fine
   ├─ Real-time (> 100 Hz) → Victory Native + Skia
   └─ Max performance → React Native Graph + Skia

3. Bundle size critical?
   ├─ YES → Chart Kit (<500KB) ✓
   ├─ NO → Gifted Charts or Victory Native
   └─ Don't care → Victory Native

END: Pick library based on answers above
```

---

## Maintenance & Support Status (May 2026)

| Library | Last Commit | Issues | PRs | Status |
|---------|-------------|--------|-----|--------|
| Chart Kit | 2 months ago | 150+ | 20+ | Maintained |
| Gifted Charts | 1 week ago | 50+ | 15+ | Very Active |
| Victory Native | Dec 2025 | 200+ | 30+ | Actively Maintained |
| SVG Charts | 4 months ago | 80+ | 5+ | Sporadic |
| E-Charts Wrapper | 1 month ago | 40+ | 8+ | Maintained |
| React Native Graph | Recent | 30+ | 12+ | Active |

**All top 3 are safe bets for production.**

---

## Final Recommendation Matrix

| Your Situation | Recommendation | Confidence |
|---|---|---|
| **MVP, any timeline** | React Native Chart Kit | ★★★★★ |
| **MVP, want animations** | React Native Gifted Charts | ★★★★★ |
| **MVP + Web plans** | Victory Native | ★★★★★ |
| **Real-time streaming** | Victory Native (Skia) | ★★★★★ |
| **Maximum performance** | React Native Graph | ★★★★★ |
| **Financial/Crypto data** | React Native Wagmi | ★★★★☆ |
| **Complex analytics** | React Native E-Charts | ★★★☆☆ |

---

## Conclusion

For GymTracker in May 2026:

1. **Start with React Native Chart Kit** (MVP)
   - Ship in days
   - Zero complexity
   - Perfect for 8-week tracking

2. **Upgrade to Victory Native** (if/when)
   - Scaling the product
   - Building web dashboard
   - Adding interactive features
   - Ready for millions of users

3. **Consider React Native Graph** (Phase 2+)
   - Only if adding real-time workouts
   - Live rep tracking
   - Sub-second data updates

All paths are clear, reversible, and supported by large communities.

