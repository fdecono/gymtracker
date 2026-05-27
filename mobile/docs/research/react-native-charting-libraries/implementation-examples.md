# Implementation Examples — React Native Charting Libraries

Code samples for your specific use case: Weekly volume bars + E1RM line chart

---

## Option 1: React Native Chart Kit

### Installation
```bash
npx expo install react-native-chart-kit react-native-svg
```

### Dark Theme Configuration

```javascript
// theme.js
export const chartTheme = {
  dark: {
    backgroundColor: "#121212",
    backgroundGradientFrom: "#1e1e1e",
    backgroundGradientTo: "#2d2d2d",
    color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(200, 200, 200, ${opacity})`,
    borderColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.7,
  },
  light: {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#f5f5f5",
    backgroundGradientTo: "#fafafa",
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
    borderColor: (opacity = 1) => `rgba(200, 200, 200, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.7,
  },
};
```

### Weekly Volume Bar Chart

```javascript
// WeeklyVolumeChart.js
import React from 'react';
import { View, useColorScheme, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { chartTheme } from './theme';

export const WeeklyVolumeChart = ({ volumeData }) => {
  const colorScheme = useColorScheme();
  const theme = chartTheme[colorScheme || 'light'];
  const screenWidth = Dimensions.get('window').width;

  // Format data for BarChart (last 8 weeks)
  const data = {
    labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
    datasets: [
      {
        data: volumeData, // Array of 8 numbers (total volume per week)
        color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`, // Indigo
        strokeWidth: 2,
      },
    ],
  };

  return (
    <View style={{ marginVertical: 16 }}>
      <BarChart
        data={data}
        width={screenWidth - 32}
        height={300}
        chartConfig={theme}
        bezier
        style={{ marginLeft: -20 }}
        withVerticalLabels
        withHorizontalLabels
        withInnerLines
        showBarBackgroundPattern={false}
        fromZero
      />
    </View>
  );
};
```

### E1RM Progression Line Chart

```javascript
// E1RMChart.js
import React from 'react';
import { View, useColorScheme, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { chartTheme } from './theme';

export const E1RMChart = ({ e1rmData }) => {
  const colorScheme = useColorScheme();
  const theme = chartTheme[colorScheme || 'light'];
  const screenWidth = Dimensions.get('window').width;

  // Format data for LineChart
  const data = {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
    datasets: [
      {
        data: e1rmData, // Array of 8 numbers (estimated 1RM progression)
        color: (opacity = 1) => `rgba(6, 182, 212, ${opacity})`, // Cyan
        strokeWidth: 2,
      },
    ],
  };

  return (
    <View style={{ marginVertical: 16 }}>
      <LineChart
        data={data}
        width={screenWidth - 32}
        height={300}
        chartConfig={theme}
        bezier
        style={{ marginLeft: -20 }}
        withVerticalLabels
        withHorizontalLabels
        withInnerLines
        fromZero
      />
    </View>
  );
};
```

### Usage

```javascript
import React, { useState, useEffect } from 'react';
import { ScrollView, View } from 'react-native';
import { WeeklyVolumeChart } from './WeeklyVolumeChart';
import { E1RMChart } from './E1RMChart';

export const ProgressScreen = () => {
  const [volumeData, setVolumeData] = useState([1200, 1350, 1480, 1600, 1720, 1850, 1920, 2050]);
  const [e1rmData, setE1RMData] = useState([185, 187, 190, 193, 196, 200, 203, 207]);

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}>
      <WeeklyVolumeChart volumeData={volumeData} />
      <E1RMChart e1rmData={e1rmData} />
    </ScrollView>
  );
};
```

---

## Option 2: React Native Gifted Charts

### Installation
```bash
npx expo install react-native-gifted-charts expo-linear-gradient react-native-svg
```

### Weekly Volume Bar Chart

```javascript
// WeeklyVolumeChart.js
import React from 'react';
import { View, useColorScheme, Dimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';
import { LinearGradient } from 'expo-linear-gradient';

export const WeeklyVolumeChart = ({ volumeData }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Transform data to Gifted Charts format
  const data = volumeData.map((value, index) => ({
    value,
    label: `W${index + 1}`,
    frontColor: isDark ? '#6366f1' : '#4f46e5',
  }));

  return (
    <View style={{ marginVertical: 16, alignItems: 'center' }}>
      <BarChart
        data={data}
        width={Dimensions.get('window').width - 32}
        height={300}
        barWidth={30}
        spacing={20}
        yAxisThickness={0}
        xAxisThickness={0}
        xAxisColor="transparent"
        barRadius={8}
        showGradient={true}
        gradientColor={isDark ? '#4c1d95' : '#ddd6fe'}
        frontColor={isDark ? '#6366f1' : '#4f46e5'}
        yAxisTextStyle={{
          color: isDark ? '#a0a0a0' : '#666666',
          fontSize: 12,
        }}
        xAxisLabelTextStyle={{
          color: isDark ? '#a0a0a0' : '#666666',
          fontSize: 12,
        }}
        backgroundColor={isDark ? '#121212' : '#ffffff'}
        showLine
        line={{
          strokeWidth: 1,
          color: isDark ? '#2d2d2d' : '#e5e5e5',
        }}
      />
    </View>
  );
};
```

### E1RM Progression Line Chart

```javascript
// E1RMChart.js
import React from 'react';
import { View, useColorScheme, Dimensions } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

export const E1RMChart = ({ e1rmData }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Transform data to Gifted Charts format
  const data = e1rmData.map((value, index) => ({
    value,
    label: `W${index + 1}`,
  }));

  return (
    <View style={{ marginVertical: 16, alignItems: 'center' }}>
      <LineChart
        data={data}
        width={Dimensions.get('window').width - 32}
        height={300}
        color={isDark ? '#06b6d4' : '#0891b2'}
        color1={isDark ? '#06b6d4' : '#0891b2'}
        color2={isDark ? '#6366f1' : '#4f46e5'}
        startFillColor={isDark ? 'rgba(6, 182, 212, 0.3)' : 'rgba(6, 182, 212, 0.1)'}
        startFillColor2={isDark ? 'rgba(99, 102, 241, 0.3)' : 'rgba(99, 102, 241, 0.1)'}
        endFillColor={isDark ? 'rgba(6, 182, 212, 0)' : 'rgba(6, 182, 212, 0)'}
        endFillColor2={isDark ? 'rgba(99, 102, 241, 0)' : 'rgba(99, 102, 241, 0)'}
        isAnimated
        animationDuration={800}
        xAxisColor={isDark ? '#2d2d2d' : '#e5e5e5'}
        yAxisColor={isDark ? '#2d2d2d' : '#e5e5e5'}
        xAxisLabelTextStyle={{
          color: isDark ? '#a0a0a0' : '#666666',
          fontSize: 12,
        }}
        yAxisTextStyle={{
          color: isDark ? '#a0a0a0' : '#666666',
          fontSize: 12,
        }}
        backgroundColor={isDark ? '#121212' : '#ffffff'}
        noOfSections={4}
        showVerticalLines
        verticalLinesColor={isDark ? '#2d2d2d' : '#e5e5e5'}
        verticalLinesOpacity={0.5}
        yAxisLabelWidth={40}
        xAxisLabelWidth={45}
      />
    </View>
  );
};
```

### Usage

```javascript
import React from 'react';
import { ScrollView } from 'react-native';
import { WeeklyVolumeChart } from './WeeklyVolumeChart';
import { E1RMChart } from './E1RMChart';

export const ProgressScreen = () => {
  const volumeData = [1200, 1350, 1480, 1600, 1720, 1850, 1920, 2050];
  const e1rmData = [185, 187, 190, 193, 196, 200, 203, 207];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}>
      <WeeklyVolumeChart volumeData={volumeData} />
      <E1RMChart e1rmData={e1rmData} />
    </ScrollView>
  );
};
```

---

## Option 3: Victory Native

### Installation
```bash
npx expo install victory-native react-native-svg react-native-reanimated react-native-gesture-handler @shopify/react-native-skia
npx expo prebuild
```

### Babel Configuration (`babel.config.js`)

```javascript
module.exports = {
  presets: ['babel-preset-expo'],
  plugins: [
    'react-native-reanimated/plugin', // MUST be last
  ],
};
```

### Weekly Volume Bar Chart

```javascript
// WeeklyVolumeChart.js
import React from 'react';
import { View, useColorScheme, Dimensions } from 'react-native';
import {
  VictoryBar,
  VictoryChart,
  VictoryAxis,
  VictoryTheme,
} from 'victory-native';

export const WeeklyVolumeChart = ({ volumeData }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Transform data for Victory
  const data = volumeData.map((value, index) => ({
    x: `W${index + 1}`,
    y: value,
  }));

  const colors = {
    dark: {
      primary: '#6366f1',
      background: '#121212',
      text: '#ffffff',
    },
    light: {
      primary: '#4f46e5',
      background: '#ffffff',
      text: '#000000',
    },
  };

  const theme = colors[colorScheme || 'light'];

  return (
    <View style={{ marginVertical: 16, alignItems: 'center' }}>
      <VictoryChart
        width={Dimensions.get('window').width - 32}
        height={300}
        theme={VictoryTheme.material}
        domainPadding={{ x: 50, y: 50 }}
      >
        <VictoryAxis
          style={{
            axis: { stroke: isDark ? '#2d2d2d' : '#e5e5e5' },
            tickLabels: { fill: theme.text, fontSize: 12 },
            grid: { stroke: isDark ? '#2d2d2d' : '#e5e5e5', opacity: 0.3 },
          }}
        />
        <VictoryAxis
          dependentAxis
          style={{
            axis: { stroke: isDark ? '#2d2d2d' : '#e5e5e5' },
            tickLabels: { fill: theme.text, fontSize: 12 },
            grid: { stroke: isDark ? '#2d2d2d' : '#e5e5e5', opacity: 0.3 },
          }}
        />
        <VictoryBar
          data={data}
          style={{
            data: { fill: theme.primary, width: 20 },
          }}
          cornerRadius={8}
        />
      </VictoryChart>
    </View>
  );
};
```

### E1RM Progression Line Chart

```javascript
// E1RMChart.js
import React from 'react';
import { View, useColorScheme, Dimensions } from 'react-native';
import {
  VictoryLine,
  VictoryChart,
  VictoryAxis,
  VictoryTheme,
  VictoryScatter,
} from 'victory-native';

export const E1RMChart = ({ e1rmData }) => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  // Transform data for Victory
  const data = e1rmData.map((value, index) => ({
    x: `W${index + 1}`,
    y: value,
  }));

  const colors = {
    dark: {
      primary: '#06b6d4',
      background: '#121212',
      text: '#ffffff',
    },
    light: {
      primary: '#0891b2',
      background: '#ffffff',
      text: '#000000',
    },
  };

  const theme = colors[colorScheme || 'light'];

  return (
    <View style={{ marginVertical: 16, alignItems: 'center' }}>
      <VictoryChart
        width={Dimensions.get('window').width - 32}
        height={300}
        theme={VictoryTheme.material}
        domainPadding={{ x: 50, y: 50 }}
      >
        <VictoryAxis
          style={{
            axis: { stroke: isDark ? '#2d2d2d' : '#e5e5e5' },
            tickLabels: { fill: theme.text, fontSize: 12 },
            grid: { stroke: isDark ? '#2d2d2d' : '#e5e5e5', opacity: 0.3 },
          }}
        />
        <VictoryAxis
          dependentAxis
          style={{
            axis: { stroke: isDark ? '#2d2d2d' : '#e5e5e5' },
            tickLabels: { fill: theme.text, fontSize: 12 },
            grid: { stroke: isDark ? '#2d2d2d' : '#e5e5e5', opacity: 0.3 },
          }}
        />
        <VictoryLine
          data={data}
          style={{
            data: { stroke: theme.primary, strokeWidth: 2 },
          }}
          interpolation="natural"
        />
        <VictoryScatter
          data={data}
          size={6}
          style={{
            data: { fill: theme.primary },
          }}
        />
      </VictoryChart>
    </View>
  );
};
```

### Usage

```javascript
import React from 'react';
import { ScrollView } from 'react-native';
import { WeeklyVolumeChart } from './WeeklyVolumeChart';
import { E1RMChart } from './E1RMChart';

export const ProgressScreen = () => {
  const volumeData = [1200, 1350, 1480, 1600, 1720, 1850, 1920, 2050];
  const e1rmData = [185, 187, 190, 193, 196, 200, 203, 207];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingVertical: 16 }}>
      <WeeklyVolumeChart volumeData={volumeData} />
      <E1RMChart e1rmData={e1rmData} />
    </ScrollView>
  );
};
```

---

## Performance Testing Code

Use this to benchmark chart performance:

```javascript
import { performance } from 'react-native';

export const measureChartRender = (label, fn) => {
  const start = performance.now();
  const result = fn();
  const end = performance.now();

  console.log(`${label}: ${(end - start).toFixed(2)}ms`);
  return result;
};

// Usage
measureChartRender('Chart Kit Render', () => {
  // Render chart
});
```

---

## Common Data Transformations

### From API to Chart Format

```javascript
// Transform API data to chart-ready format
export const formatWorkoutData = (workouts) => {
  const volumeByWeek = Array(8).fill(0);
  const e1rmByWeek = Array(8).fill(0);

  workouts.forEach(({ week, volume, e1rm }) => {
    if (week >= 1 && week <= 8) {
      volumeByWeek[week - 1] = volume;
      e1rmByWeek[week - 1] = e1rm;
    }
  });

  return { volumeByWeek, e1rmByWeek };
};
```

---

## Conclusion

- **Chart Kit**: Simplest, ships fastest
- **Gifted Charts**: More features, still simple
- **Victory Native**: Production-grade, requires dev build

All handle your use case perfectly.

