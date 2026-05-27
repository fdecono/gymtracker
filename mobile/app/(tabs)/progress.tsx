import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { BarChart } from 'react-native-chart-kit';
import {
  getWeeklyVolume,
  getPersonalRecords,
  getSessions,
} from '@/lib/database-operations';
import { Card } from '@/components/Card';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Progress Screen
 * Displays volume trends, PRs, and exercise history
 *
 * Design spec: flows.md §6
 */

type TimeRange = '8w' | '12w' | '6m' | '1y';

const TIME_RANGES: Array<{ key: TimeRange; label: string; weeks: number }> = [
  { key: '8w', label: '8 weeks', weeks: 8 },
  { key: '12w', label: '12 weeks', weeks: 12 },
  { key: '6m', label: '6 months', weeks: 26 },
  { key: '1y', label: '1 year', weeks: 52 },
];

const MAJOR_LIFTS = ['Deadlift', 'Bench Press', 'Squat', 'Overhead Press'];

export default function ProgressScreen() {
  const router = useRouter();
  const [timeRange, setTimeRange] = useState<TimeRange>('8w');
  const [volumeData, setVolumeData] = useState<Array<{ week: string; volume: number }>>([]);
  const [allPRs, setAllPRs] = useState<
    Array<{
      exerciseId: string;
      exerciseName: string;
      records: Array<{
        repRange: string;
        value: number;
        sessionId: string;
        date: string;
      }>;
    }>
  >([]);
  const [loading, setLoading] = useState(true);

  // Reload data when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadProgressData();
    }, [timeRange])
  );

  const loadProgressData = () => {
    try {
      const weeks = TIME_RANGES.find((r) => r.key === timeRange)?.weeks || 8;
      const volume = getWeeklyVolume('demo-user', weeks);
      const prs = getPersonalRecords('demo-user');

      setVolumeData(volume);
      setAllPRs(prs);
    } catch (error) {
      console.error('Failed to load progress data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get major lifts PRs
  const majorLiftPRs = allPRs.filter((pr) =>
    MAJOR_LIFTS.some((lift) => pr.exerciseName.toLowerCase().includes(lift.toLowerCase()))
  );

  // Get best e1RM for each major lift
  const getMajorLiftBest = (exerciseName: string) => {
    const lift = majorLiftPRs.find((pr) =>
      pr.exerciseName.toLowerCase().includes(exerciseName.toLowerCase())
    );
    if (!lift) return null;

    // Get best 1RM or 3RM or 5RM (prioritize lower rep ranges)
    const oneRM = lift.records.find((r) => r.repRange === '1RM');
    if (oneRM) return { value: oneRM.value, range: '1RM', date: oneRM.date };

    const threeRM = lift.records.find((r) => r.repRange === '3RM');
    if (threeRM) return { value: threeRM.value, range: '3RM', date: threeRM.date };

    const fiveRM = lift.records.find((r) => r.repRange === '5RM');
    if (fiveRM) return { value: fiveRM.value, range: '5RM', date: fiveRM.date };

    return null;
  };

  // Prepare chart data
  const chartData = {
    labels: volumeData.map((d) => d.week),
    datasets: [
      {
        data: volumeData.length > 0 ? volumeData.map((d) => d.volume) : [0],
      },
    ],
  };

  const screenWidth = Dimensions.get('window').width;

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={Typography.body}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <Text style={Typography.h1}>Progress</Text>

        {/* Time Range Selector */}
        <View style={styles.timeRangeContainer}>
          {TIME_RANGES.map((range) => (
            <TouchableOpacity
              key={range.key}
              style={[
                styles.timeRangeButton,
                timeRange === range.key && styles.timeRangeButtonActive,
              ]}
              onPress={() => setTimeRange(range.key)}
            >
              <Text
                style={[
                  styles.timeRangeText,
                  timeRange === range.key && styles.timeRangeTextActive,
                ]}
              >
                {range.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Volume Trend Chart */}
        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Volume Trend</Text>
          <Text style={styles.chartSubtitle}>Total kg lifted per week</Text>

          {volumeData.length > 0 && volumeData.some((d) => d.volume > 0) ? (
            <BarChart
              data={chartData}
              width={screenWidth - Tokens.layout.pageHorizontal * 2 - 32}
              height={220}
              yAxisLabel=""
              yAxisSuffix="kg"
              chartConfig={{
                backgroundColor: Tokens.bg.elevated2,
                backgroundGradientFrom: Tokens.bg.elevated2,
                backgroundGradientTo: Tokens.bg.elevated2,
                decimalPlaces: 0,
                color: (opacity = 1) => `rgba(167, 139, 250, ${opacity})`,
                labelColor: (opacity = 1) => `rgba(224, 224, 224, ${opacity})`,
                style: {
                  borderRadius: Tokens.radius.lg,
                },
                propsForBackgroundLines: {
                  strokeDasharray: '',
                  stroke: Tokens.border.separator,
                  strokeWidth: 1,
                },
                propsForLabels: {
                  fontSize: 11,
                },
              }}
              style={styles.chart}
              showValuesOnTopOfBars
              fromZero
            />
          ) : (
            <View style={styles.emptyChart}>
              <Text style={styles.emptyChartText}>No workout data yet</Text>
              <Text style={styles.emptyChartSubtext}>Complete some workouts to see your progress</Text>
            </View>
          )}
        </Card>

        {/* Major Lifts PRs */}
        {majorLiftPRs.length > 0 && (
          <View style={styles.majorLiftsSection}>
            <Text style={styles.sectionTitle}>Major Lifts</Text>
            <View style={styles.majorLiftsGrid}>
              {MAJOR_LIFTS.map((lift) => {
                const best = getMajorLiftBest(lift);
                if (!best) return null;

                return (
                  <Card key={lift} style={styles.majorLiftCard}>
                    <Text style={styles.majorLiftName}>{lift}</Text>
                    <Text style={styles.majorLiftValue}>{best.value} kg</Text>
                    <Text style={styles.majorLiftMeta}>
                      {best.range} · {new Date(best.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </Text>
                  </Card>
                );
              })}
            </View>
          </View>
        )}

        {/* All Personal Records */}
        <View style={styles.allPRsSection}>
          <Text style={styles.sectionTitle}>Personal Records</Text>

          {allPRs.length > 0 ? (
            allPRs.map((pr) => (
              <Card
                key={pr.exerciseId}
                style={styles.prCard}
                onPress={() => router.push(`/exercise-detail?exerciseId=${pr.exerciseId}`)}
              >
                <View style={styles.prHeader}>
                  <Text style={styles.prExerciseName}>{pr.exerciseName}</Text>
                  <Text style={styles.prRecordCount}>{pr.records.length} records</Text>
                </View>

                <View style={styles.prRecords}>
                  {pr.records.slice(0, 3).map((record) => (
                    <View key={record.repRange} style={styles.prRecordChip}>
                      <Text style={styles.prRecordRange}>{record.repRange}</Text>
                      <Text style={styles.prRecordValue}>{record.value} kg</Text>
                    </View>
                  ))}
                  {pr.records.length > 3 && (
                    <View style={styles.prRecordChip}>
                      <Text style={styles.prRecordMore}>+{pr.records.length - 3} more</Text>
                    </View>
                  )}
                </View>
              </Card>
            ))
          ) : (
            <Card style={styles.emptyCard}>
              <Text style={[Typography.body, { textAlign: 'center' }]}>No personal records yet</Text>
              <Text
                style={[
                  Typography.bodySmall,
                  { textAlign: 'center', marginTop: Tokens.spacing.sm, color: Tokens.text.tertiary },
                ]}
              >
                Complete workouts to track your PRs
              </Text>
            </Card>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Tokens.bg.base,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.layout.safeTop,
    paddingBottom: Tokens.layout.safeBottom + Tokens.layout.bottomNavHeight,
  },

  // Time Range Selector
  timeRangeContainer: {
    flexDirection: 'row',
    gap: Tokens.spacing.sm,
    marginTop: Tokens.spacing.lg,
    marginBottom: Tokens.spacing.lg,
  },
  timeRangeButton: {
    flex: 1,
    paddingVertical: Tokens.spacing.sm,
    paddingHorizontal: Tokens.spacing.md,
    borderRadius: Tokens.radius.md,
    backgroundColor: Tokens.bg.elevated2,
    alignItems: 'center',
  },
  timeRangeButtonActive: {
    backgroundColor: Tokens.accent.primary,
  },
  timeRangeText: {
    ...Typography.bodySmall,
    color: Tokens.text.secondary,
    fontWeight: Tokens.fontWeight.medium,
  },
  timeRangeTextActive: {
    color: '#FFFFFF',
    fontWeight: Tokens.fontWeight.semibold,
  },

  // Chart
  chartCard: {
    marginBottom: Tokens.spacing.xl,
  },
  chartTitle: {
    ...Typography.h3,
    marginBottom: 4,
  },
  chartSubtitle: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.lg,
  },
  chart: {
    marginVertical: Tokens.spacing.sm,
    borderRadius: Tokens.radius.lg,
  },
  emptyChart: {
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Tokens.bg.elevated2,
    borderRadius: Tokens.radius.lg,
    marginVertical: Tokens.spacing.sm,
  },
  emptyChartText: {
    ...Typography.bodyLarge,
    color: Tokens.text.secondary,
    marginBottom: 4,
  },
  emptyChartSubtext: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
  },

  // Major Lifts
  majorLiftsSection: {
    marginBottom: Tokens.spacing.xl,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Tokens.spacing.md,
  },
  majorLiftsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.md,
  },
  majorLiftCard: {
    width: 'calc(50% - 8px)' as any,
    padding: Tokens.spacing.md,
    alignItems: 'center',
  },
  majorLiftName: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
    textAlign: 'center',
    marginBottom: Tokens.spacing.sm,
  },
  majorLiftValue: {
    fontSize: 24,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.primary,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  majorLiftMeta: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
  },

  // All PRs
  allPRsSection: {
    marginBottom: Tokens.spacing.xl,
  },
  prCard: {
    marginBottom: Tokens.spacing.md,
  },
  prHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.md,
  },
  prExerciseName: {
    ...Typography.h3,
    flex: 1,
  },
  prRecordCount: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
  },
  prRecords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.sm,
  },
  prRecordChip: {
    backgroundColor: Tokens.bg.elevated3,
    borderRadius: Tokens.radius.pill,
    paddingHorizontal: Tokens.spacing.md,
    paddingVertical: Tokens.spacing.sm,
    flexDirection: 'row',
    gap: Tokens.spacing.xs,
    alignItems: 'center',
  },
  prRecordRange: {
    fontSize: 11,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.accent.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  prRecordValue: {
    fontSize: 13,
    fontWeight: Tokens.fontWeight.medium,
    color: Tokens.text.primary,
    fontFamily: 'monospace',
  },
  prRecordMore: {
    fontSize: 11,
    color: Tokens.text.tertiary,
    fontWeight: Tokens.fontWeight.medium,
  },

  // Empty State
  emptyCard: {
    marginTop: Tokens.spacing.lg,
  },

  // Content (for loading state)
  content: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.layout.safeTop,
  },
});
