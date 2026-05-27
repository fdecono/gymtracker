# Quick Reference Card
## React Native Charting Libraries for GymTracker

---

## TL;DR: Pick One

### If you're shipping THIS WEEK
```
Use: React Native Chart Kit
npm: npx expo install react-native-chart-kit react-native-svg
Time: < 1 hour
Pros: Zero setup, Expo Go, dark theme built-in
```

### If you're shipping NEXT WEEK
```
Use: React Native Gifted Charts
npm: npx expo install react-native-gifted-charts expo-linear-gradient react-native-svg
Time: 1-2 hours
Pros: Rich animations, live updates, Expo Go, very maintained
```

### If you're shipping in 2+ WEEKS (with web plans)
```
Use: Victory Native
npm: npx expo install victory-native react-native-svg react-native-reanimated react-native-gesture-handler @shopify/react-native-skia && npx expo prebuild
Time: 2-3 hours (setup) + 20 min (EAS build)
Pros: Production-ready, web parity, 120 FPS, scales infinitely
```

---

## Your Requirements → Solution

| Requirement | Solution |
|---|---|
| **8-week volume bars** | All three ✓ |
| **E1RM line chart** | All three ✓ |
| **< 100 data points** | All three ✓ |
| **Dark theme** | All three ✓ |
| **Expo Go support** | Chart Kit + Gifted ✓ |
| **Quick MVP** | Chart Kit ✓✓ |
| **Rich animations** | Gifted + Victory ✓ |
| **Web dashboard** | Victory only ✓ |
| **Maximum performance** | Victory only ✓ |

---

## Comparison at a Glance

```
REACT NATIVE CHART KIT
├─ Setup Time: 5 minutes
├─ Bundle: <500KB
├─ Expo Go: Works
├─ Dev Build: Not needed
├─ Dark Theme: Built-in config
├─ Learning: Very easy
├─ Performance: Good
└─ Best For: MVP shipping TODAY

REACT NATIVE GIFTED CHARTS
├─ Setup Time: 15 minutes
├─ Bundle: 2-3MB
├─ Expo Go: Works
├─ Dev Build: Not needed
├─ Dark Theme: Manual setup
├─ Learning: Medium
├─ Performance: Very good
└─ Best For: MVP shipping THIS WEEK

VICTORY NATIVE
├─ Setup Time: 60 minutes
├─ Bundle: +5-10MB
├─ Expo Go: Requires dev build
├─ Dev Build: Required (EAS 20 min)
├─ Dark Theme: Theme system
├─ Learning: Steep
├─ Performance: Excellent (120 FPS)
└─ Best For: Production + web + scaling
```

---

## Installation One-Liners

```bash
# Option 1 (FASTEST)
npx expo install react-native-chart-kit react-native-svg

# Option 2 (BALANCED)
npx expo install react-native-gifted-charts expo-linear-gradient react-native-svg

# Option 3 (PRODUCTION)
npx expo install victory-native react-native-svg react-native-reanimated react-native-gesture-handler @shopify/react-native-skia && npx expo prebuild
```

---

## Minimal Code Example

### Chart Kit
```javascript
import { BarChart } from 'react-native-chart-kit';

<BarChart
  data={{ labels: ['W1','W2','W3','W4','W5','W6','W7','W8'], datasets: [{ data: [1200, 1350, 1480, 1600, 1720, 1850, 1920, 2050] }] }}
  width={350}
  height={300}
  chartConfig={{ backgroundColor: '#121212', color: (op) => `rgba(99,102,241,${op})` }}
/>
```

### Gifted Charts
```javascript
import { BarChart } from 'react-native-gifted-charts';

<BarChart
  data={[
    { value: 1200, label: 'W1', frontColor: '#6366f1' },
    { value: 1350, label: 'W2', frontColor: '#6366f1' },
    // ... 6 more weeks
  ]}
  width={350}
  height={300}
  barWidth={30}
/>
```

### Victory Native
```javascript
import { VictoryBar, VictoryChart } from 'victory-native';

<VictoryChart width={350} height={300}>
  <VictoryBar data={[
    { x: 'W1', y: 1200 },
    { x: 'W2', y: 1350 },
    // ... 6 more weeks
  ]} style={{ data: { fill: '#6366f1' } }} />
</VictoryChart>
```

---

## Dark Theme Setup (Copy-Paste)

```javascript
import { useColorScheme } from 'react-native';

const colorScheme = useColorScheme();

const isDark = colorScheme === 'dark';

const theme = {
  bg: isDark ? '#121212' : '#ffffff',
  surface: isDark ? '#1e1e1e' : '#f5f5f5',
  primary: isDark ? '#6366f1' : '#4f46e5',    // Indigo
  secondary: isDark ? '#06b6d4' : '#0891b2',  // Cyan
  text: isDark ? '#ffffff' : '#000000',
  textSecondary: isDark ? '#a0a0a0' : '#6b7280',
};
```

---

## Common Issues & Fixes

| Issue | Solution |
|-------|----------|
| **SVG not rendering** | Ensure `react-native-svg` is installed |
| **Dark colors not applied** | Check `useColorScheme()` is returning correct value |
| **Chart too small** | Use `Dimensions.get('window').width` for responsive width |
| **Dev build fails (Victory)** | Run `npx expo prebuild --clean` and rebuild |
| **Reanimated plugin error** | Ensure it's LAST in babel.config.js plugins |
| **Performance jank** | Consider moving chart data to memo/useMemo |

---

## Performance Notes

| Dataset Size | Chart Kit | Gifted Charts | Victory |
|---|---|---|---|
| **8-16 points** | Instant | Instant | Instant |
| **50 points** | <100ms | <150ms | <120ms |
| **100 points** | 100-200ms | 150-200ms | 80-120ms |
| **1000+ points** | Degradation | Optimized | Excellent |

**Your case (8-16 points)**: All three are imperceptible — pick based on features/setup time.

---

## What to Check After Installation

```javascript
// 1. Chart renders
const chartData = [100, 120, 140, 160, 180, 200, 220, 240];

// 2. Dark theme applies
const colors = theme[colorScheme];

// 3. Responsive width works
const screenWidth = Dimensions.get('window').width - 32;

// 4. No console errors
// ✓ Should see chart render, no red screen errors
```

---

## Phased Rollout Strategy

### Phase 0 (Week 1) — MVP
- Chart Kit (fastest)
- 8-week volume + e1RM charts
- Dark theme
- Ship to TestFlight

### Phase 1 (Weeks 2-4) — Feedback Loop
- Gather user feedback
- Validate design
- Test performance on real devices

### Phase 2 (Weeks 5+) — Enhancement
- If animations needed → Upgrade to Gifted Charts
- If web dashboard → Migrate to Victory Native
- If real-time tracking → Add React Native Graph

---

## Decision Flowchart (One-Question Version)

```
How much time do you have?

├─ < 1 week
│  └─ Chart Kit ✓
│
├─ 1-2 weeks
│  └─ Gifted Charts ✓
│
└─ 2+ weeks + web plans
   └─ Victory Native ✓
```

---

## Resources

**Official Docs**:
- [React Native Chart Kit](https://github.com/indiespirit/react-native-chart-kit)
- [Gifted Charts](https://gifted-charts.web.app/)
- [Victory Native](https://nearform.com/open-source/victory/docs/introduction/native/)

**Full Research**:
- `findings.md` — Detailed comparison
- `implementation-examples.md` — Copy-paste code
- `alternatives.md` — Why others weren't chosen
- `sources.md` — All research sources

---

## Recommendation Summary

| Metric | Winner |
|--------|--------|
| **Fastest MVP** | Chart Kit 🥇 |
| **Most Features** | Gifted Charts 🥇 |
| **Production Ready** | Victory Native 🥇 |
| **Best Value** | Chart Kit 🥇 |
| **Community Size** | Victory Native 🥇 |
| **Ease of Use** | Chart Kit 🥇 |

**Overall MVP Champion**: **React Native Chart Kit**

**Overall Production Champion**: **Victory Native**

---

## Next Steps

1. **Pick one** using the decision tree above
2. **Install** using the one-liner command
3. **Implement** using code example from implementation-examples.md
4. **Test** dark theme with `useColorScheme()`
5. **Ship** 🚀

**Estimated time to working charts: 1-3 hours**

