import { SymbolView } from 'expo-symbols';
import { Tabs } from 'expo-router';
import Colors from '@/constants/Colors';

/**
 * Bottom Tab Navigation
 * Design spec: 3 tabs (Workouts, History, Progress)
 */
export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.tabIconSelected,
        tabBarInactiveTintColor: Colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: Colors.background,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
        },
        headerShown: false, // We handle our own headers with SafeAreaView
      }}
    >
      {/* Workouts Tab (Home) */}
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Workouts',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'dumbbell', android: 'fitness_center', web: 'fitness_center' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />

      {/* History Tab */}
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'calendar', android: 'history', web: 'history' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />

      {/* Progress Tab */}
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'chart.bar', android: 'show_chart', web: 'show_chart' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />

      {/* Exercises Tab */}
      <Tabs.Screen
        name="exercises"
        options={{
          title: 'Exercises',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'list.bullet', android: 'list', web: 'list' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />

      {/* Parser Test Tab (temporary) */}
      <Tabs.Screen
        name="parser-test"
        options={{
          title: 'Parser',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{ ios: 'text.bubble', android: 'message', web: 'message' }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />

      {/* Hide template screens */}
      <Tabs.Screen
        name="index"
        options={{
          href: null, // Hide from tabs
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          href: null, // Hide from tabs
        }}
      />
    </Tabs>
  );
}
