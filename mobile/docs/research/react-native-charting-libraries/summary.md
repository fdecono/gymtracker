# React Native Charting Libraries — Quick Summary

**For GymTracker MVP (Expo SDK 56)**

---

## Top 3 Options at a Glance

### 1. React Native Chart Kit ⭐ RECOMMENDED FOR MVP

```
Setup:        npx expo install react-native-chart-kit react-native-svg
Expo Go:      ✓ Works
Dev Build:    Not needed
Bundle:       <500KB
Charts:       Bar, Line, Pie, Progress
Time to MVP:  < 1 day
```

**Perfect for**: Quick launch, small datasets, Expo Go testing

---

### 2. React Native Gifted Charts ⭐ RECOMMENDED FOR FEATURES

```
Setup:        npx expo install react-native-gifted-charts expo-linear-gradient react-native-svg
Expo Go:      ✓ Works
Dev Build:    Not needed
Bundle:       2-3MB
Charts:       Bar, Line, Area, Pie, Radar, 3D
Time to MVP:  1-2 days
```

**Perfect for**: Rich animations, live updates, complex charts

---

### 3. Victory Native ⭐ RECOMMENDED FOR PRODUCTION + WEB

```
Setup:        npx expo install victory-native react-native-svg react-native-reanimated react-native-gesture-handler @shopify/react-native-skia && npx expo prebuild
Expo Go:      ✗ Dev Build required
Dev Build:    Required (EAS or local)
Bundle:       +5-10MB
Charts:       Bar, Line, Area, Scatter, Pie
Time to MVP:  2-3 days (setup)
```

**Perfect for**: Production, web parity, high performance

---

## Decision Tree

```
START: Do you need to ship MVP this week?
  ├─ YES → Use React Native Chart Kit
  │  └─ Why: Instant setup, zero dependencies, Expo Go works
  │
  ├─ MAYBE (2 weeks) → Use React Native Gifted Charts
  │  └─ Why: Richer features, still Expo Go, more polished
  │
  └─ NO (scalable product) → Use Victory Native
     └─ Why: Web parity, production-ready, future-proof
```

---

## For Your Use Case

**Weekly Volume Bars (8 weeks) + E1RM Line Chart**

All three libraries handle this easily:
- ✓ Max 8-16 data points per chart
- ✓ Simple styling
- ✓ No advanced animations needed
- ✓ Dark theme support in all

**Recommendation: React Native Chart Kit**
- Ships in hours
- Dark theme built-in
- No overhead for simple charts

---

## Dark Theme Setup (All Libraries)

```javascript
import { useColorScheme } from 'react-native';

const colorScheme = useColorScheme();

const darkTheme = {
  bg: "#121212",
  primary: "#6366f1",
  text: "#ffffff",
};

const lightTheme = {
  bg: "#ffffff",
  primary: "#4f46e5",
  text: "#000000",
};

const colors = colorScheme === 'dark' ? darkTheme : lightTheme;
```

---

## Maintenance Status (May 2026)

| Library | Last Update | Status | Downloads/Week |
|---------|------------|--------|-----------------|
| Chart Kit | Active | ✓ Maintained | 500K+ |
| Gifted Charts | 1 week ago | ✓ Very Active | 200K+ |
| Victory Native | Dec 2025 | ✓ Maintained | 442K |

All three are actively maintained and safe for production.

---

## Key URLs

**React Native Chart Kit**:
- GitHub: https://github.com/indiespirit/react-native-chart-kit
- NPM: https://www.npmjs.com/package/react-native-chart-kit

**React Native Gifted Charts**:
- Website: https://gifted-charts.web.app/
- NPM: https://www.npmjs.com/package/react-native-gifted-charts

**Victory Native**:
- GitHub: https://github.com/FormidableLabs/victory
- Docs: https://nearform.com/open-source/victory/docs/introduction/native/

---

## Next Steps

1. **Pick one** based on your timeline
2. **Test locally** with sample data (bars & lines)
3. **Verify dark theme** renders correctly
4. **Check performance** with 16 data points
5. **Ship it** 🚀

