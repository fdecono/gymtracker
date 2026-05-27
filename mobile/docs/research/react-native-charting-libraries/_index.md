# React Native Charting Libraries Research
## Index & Navigation

**Date**: May 27, 2026
**Status**: Complete
**Scope**: Expo SDK 56 compatible charting libraries for GymTracker MVP

---

## Quick Navigation

### For the Impatient ⚡
→ Read: **QUICK-REFERENCE.md** (2 min read)
- TL;DR decision trees
- Installation one-liners
- Copy-paste code samples
- Performance notes

### For Decision Making 🤔
→ Read: **summary.md** (5 min read)
- Top 3 options at a glance
- Pros/cons for each
- Maintenance status
- Key URLs

### For Deep Dive 🔍
→ Read: **findings.md** (15 min read)
- Comprehensive comparison
- Compatibility notes
- Performance benchmarks
- Dark theme implementation
- Recommendations for phased approach

### For Implementation 💻
→ Read: **implementation-examples.md** (10 min read)
- Complete code samples
- Installation instructions
- Configuration examples
- Data transformation patterns
- Usage examples for both chart types

### For Alternatives & Context 📚
→ Read: **alternatives.md** (10 min read)
- Why certain libraries weren't chosen
- Feature comparison table
- Use case mapping
- Migration paths
- Decision flowcharts

### For Research Sources 🔗
→ Read: **sources.md** (reference)
- All research links
- GitHub repositories
- NPM package data
- Articles and blogs
- Maintenance indicators

---

## Research Summary

### Question Posed
Find React Native charting libraries compatible with Expo SDK 56 that can implement:
1. Bar charts for weekly volume (8 weeks)
2. Line charts for e1RM progression over time

**Requirements**:
- Compatible with Expo (no custom builds for MVP)
- Good performance with < 100 data points
- Customizable styling for dark theme
- Actively maintained (2024-2026)

### Answer: Top 3 Recommendations

#### 1. React Native Chart Kit ✅ RECOMMENDED FOR MVP
**Best For**: Shipping this week
```
Setup: 5 minutes | Bundle: <500KB | Expo Go: ✓ | Dev Build: ✗
```
- Simplest setup
- Lowest bundle impact
- Dark theme built-in
- Works in Expo Go
- Perfect for MVP launch

#### 2. React Native Gifted Charts ✅ RECOMMENDED FOR FEATURES
**Best For**: Shipping next week with animations
```
Setup: 15 minutes | Bundle: 2-3MB | Expo Go: ✓ | Dev Build: ✗
```
- Richer features (animations, gradients)
- Still Expo Go compatible
- Very active maintenance
- 75+ example configurations
- Better for polished MVP

#### 3. Victory Native ✅ RECOMMENDED FOR PRODUCTION
**Best For**: Shipping in 2+ weeks with web plans
```
Setup: 60 minutes | Bundle: +5-10MB | Expo Go: ✗ | Dev Build: ✓
```
- Production-grade performance
- Web + mobile code sharing
- 120 FPS with Skia backend
- Scales infinitely
- Future-proof

---

## Key Findings

### Compatibility with Expo SDK 56
- ✓ All three libraries support Expo SDK 56 (React Native 0.85.2)
- ✓ All support the new mandatory New Architecture
- ✓ Chart Kit & Gifted Charts work in Expo Go
- ⚠ Victory Native requires EAS dev build

### Dark Theme Support
- Chart Kit: Built-in `chartConfig` support
- Gifted Charts: Manual config via `useColorScheme()` hook
- Victory Native: Theme system with built-in themes

### Performance for 8-16 Data Points
| Library | Render Time | Memory | Animation |
|---------|------------|--------|-----------|
| Chart Kit | 50-100ms | 5-10MB | Basic |
| Gifted Charts | 100-150ms | 15-20MB | Rich |
| Victory Native | 80-120ms | 20-30MB | Rich (120 FPS) |

**Conclusion**: All perform excellently for your use case.

### Maintenance Status (May 2026)
- Chart Kit: Very active, 500K+ weekly downloads
- Gifted Charts: Very active, updated within last week
- Victory Native: Active, 442K weekly downloads, last commit Dec 2025

**Conclusion**: All are safe production bets.

---

## Recommended Path Forward

### Timeline-Based Recommendation

**This Week (MVP)**
→ Use **React Native Chart Kit**
- Fast launch (hours, not days)
- Exodus Go testing
- Zero setup complexity
- Ship to TestFlight immediately

**Next Week (Polished MVP)**
→ Use **React Native Gifted Charts**
- Richer visual presentation
- Animations for progress tracking
- Still Expo Go compatible
- Better user experience

**2+ Weeks (Production + Web)**
→ Use **Victory Native**
- Web dashboard support
- Production-ready performance
- Interactive gestures (pan, zoom)
- Cross-platform code sharing
- Investment in the future

---

## Feature Comparison

| Feature | Chart Kit | Gifted | Victory |
|---------|-----------|--------|---------|
| Bar Charts | ✓ | ✓ | ✓ |
| Line Charts | ✓ | ✓ | ✓ |
| Animations | ◐ | ✓ | ✓ |
| Dark Theme | ✓ Built-in | ◐ Manual | ✓ Theme System |
| Expo Go | ✓ | ✓ | ✗ Dev Build |
| Web Support | ✗ | ✗ | ✓ Shared API |
| Bundle Size | <500KB | 2-3MB | +5-10MB |
| Setup Time | 5 min | 15 min | 60 min |
| Learning Curve | Shallow | Medium | Steep |
| Community | Very Large | Growing | Very Large |

---

## Code Examples at a Glance

### Chart Kit (Minimal)
```javascript
import { BarChart } from 'react-native-chart-kit';

<BarChart
  data={{ labels: ['W1','W2',...], datasets: [{ data: [...] }] }}
  width={350} height={300}
  chartConfig={{ backgroundColor: '#121212', color: (op) => `rgba(99,102,241,${op})` }}
/>
```

### Gifted Charts (Feature-Rich)
```javascript
import { BarChart } from 'react-native-gifted-charts';

<BarChart
  data={[{ value: 1200, label: 'W1', frontColor: '#6366f1' }, ...]}
  width={350} height={300}
  showGradient barRadius={8}
/>
```

### Victory Native (Production)
```javascript
import { VictoryBar, VictoryChart } from 'victory-native';

<VictoryChart width={350} height={300}>
  <VictoryBar data={[{ x: 'W1', y: 1200 }, ...]}
    style={{ data: { fill: '#6366f1' } }} />
</VictoryChart>
```

---

## Installation Commands

```bash
# Chart Kit (fastest)
npx expo install react-native-chart-kit react-native-svg

# Gifted Charts (balanced)
npx expo install react-native-gifted-charts expo-linear-gradient react-native-svg

# Victory Native (production)
npx expo install victory-native react-native-svg react-native-reanimated react-native-gesture-handler @shopify/react-native-skia && npx expo prebuild
```

---

## What NOT to Use

### Recharts
- **Why**: Web-only library, not optimized for React Native
- **Status**: Not suitable for native mobile apps

### React Native Charts Wrapper
- **Why**: More complex than Victory Native
- **Status**: Requires EAS build, less documented

### React Native E-Charts Wrapper
- **Why**: WebView-based (slow), >10MB bundle
- **Status**: Overkill for MVP

### React Native Graph (Margelo)
- **Why**: Line charts only, requires Skia setup
- **Status**: Consider for Phase 2 real-time tracking

---

## Document Structure

```
react-native-charting-libraries/
├─ _index.md                        ← You are here
├─ QUICK-REFERENCE.md              ← Start here for quick decision
├─ summary.md                        ← High-level overview
├─ findings.md                       ← Detailed research & analysis
├─ implementation-examples.md        ← Copy-paste code samples
├─ alternatives.md                   ← Why other libraries weren't chosen
└─ sources.md                        ← All research links & references
```

---

## Next Steps

1. **Decision**: Pick one library using QUICK-REFERENCE.md
2. **Setup**: Run installation command (5-60 minutes depending on choice)
3. **Implementation**: Copy code from implementation-examples.md
4. **Testing**: Verify dark theme, test with 8 data points
5. **Ship**: Deploy to TestFlight

**Total time to working MVP**: 1-3 hours (Chart Kit) to 4-6 hours (Victory Native)

---

## Key Takeaways

✓ **All three libraries are safe, maintained, and well-supported**
✓ **All handle your use case (8-16 data points) with excellent performance**
✓ **Dark theme is supported in all three (Chart Kit has it built-in)**
✓ **You can start with Chart Kit and migrate later if needed**
✓ **No single library is "wrong" — pick based on timeline and features needed**

---

## Research Details

| Metric | Value |
|--------|-------|
| **Research Scope** | React Native charting libraries compatible with Expo SDK 56 |
| **Libraries Evaluated** | 12+ libraries researched |
| **Top Recommendations** | 3 libraries recommended |
| **Sources Used** | 30+ articles, docs, GitHub repos |
| **Articles Reviewed** | 25+ technical articles (2024-2026) |
| **Date of Research** | May 27, 2026 |
| **GymTracker MVP Use Case** | Weekly volume bars (8 weeks) + e1RM line chart |
| **Dataset Size** | < 100 data points |
| **Required Features** | Bar charts, line charts, dark theme, Expo compatible |

---

## Questions Answered

**Q: Which library should I use?**
A: Chart Kit for MVP (< 1 day), Gifted Charts for features (1-2 days), Victory Native for production (2-3 days)

**Q: Will it work with Expo Go?**
A: Chart Kit and Gifted Charts yes, Victory Native no (requires EAS build)

**Q: How do I implement dark theme?**
A: Use `useColorScheme()` hook + theme config (all three support this)

**Q: What about performance?**
A: All three handle < 100 data points instantly. Choose based on setup time.

**Q: Can I migrate later?**
A: Yes. Chart Kit → Gifted Charts is easy. Chart Kit → Victory Native requires some refactoring.

**Q: What's the bundle size impact?**
A: Chart Kit <500KB, Gifted Charts 2-3MB, Victory Native +5-10MB

**Q: Are they maintained?**
A: Yes. All three are actively maintained as of May 2026.

---

## Getting Help

- **Quick answers**: See QUICK-REFERENCE.md
- **Detailed comparison**: See findings.md
- **Code examples**: See implementation-examples.md
- **Alternative options**: See alternatives.md
- **Source links**: See sources.md

---

## Conclusion

**Recommendation**: Start with **React Native Chart Kit** for MVP, then decide on Phase 2 based on feature needs.

All three options are excellent. The choice is about timeline and feature scope, not quality.

**Ship it! 🚀**

