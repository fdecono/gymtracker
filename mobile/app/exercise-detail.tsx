import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LineChart } from 'react-native-chart-kit';
import {
  getExerciseHistory,
  getPersonalRecords,
  getExerciseById,
} from '@/lib/database-operations';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Exercise Detail Screen
 * Shows progression history, e1RM trend, and all PRs for a specific exercise
 */

export default function ExerciseDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ exerciseId?: string }>();
  const [exercise, setExercise] = useState<any>(null);
  const [history, setHistory] = useState<
    Array<{
      sessionId: string;
      date: string;
      timestamp: number;
      sets: Array<{ weight: number; reps: number; e1rm: number }>;
    }>
  >([]);
  const [prs, setPrs] = useState<
    Array<{
      repRange: string;
      value: number;
      sessionId: string;
      date: string;
    }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.exerciseId) {
      loadExerciseData();
    }
  }, [params.exerciseId]);

  const loadExerciseData = () => {
    try {
      const exerciseId = params.exerciseId!;
      const exerciseData = getExerciseById(exerciseId);
      const historyData = getExerciseHistory('demo-user', exerciseId);
      const allPRs = getPersonalRecords('demo-user', exerciseId);

      setExercise(exerciseData);
      setHistory(historyData);
      setPrs(allPRs.length > 0 ? allPRs[0].records : []);
    } catch (error) {
      console.error('Failed to load exercise data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Prepare e1RM trend chart data (last 10 sessions)
  const trendData = history.slice(-10).map((session) => {
    const maxE1RM = Math.max(...session.sets.map((s) => s.e1rm));
    return { date: session.date, e1rm: maxE1RM };
  });

  const chartData = {
    labels: trendData.map((d) => {
      const date = new Date(d.date);
      return `${date.getMonth() + 1}/${date.getDate()}`;
    }),
    datasets: [
      {
        data: trendData.length > 0 ? trendData.map((d) => d.e1rm) : [0],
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

  if (!exercise) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={Typography.body}>Exercise not found</Text>
          <Button title="Go back" onPress={() => router.back()} variant="secondary" style={{ marginTop: Tokens.spacing.lg }} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← Back</Text>
          </TouchableOpacity>
        </View>

        <Text style={Typography.h1}>{exercise.name}</Text>
        <Text style={[Typography.body, { color: Tokens.text.secondary, marginTop: Tokens.spacing.xs }]}>
          {exercise.muscle} • {exercise.equipment}
        </Text>

        {/* Personal Records */}
        {prs.length > 0 && (
          <Card style={styles.prsCard}>
            <Text style={styles.cardTitle}>Personal Records</Text>
            <View style={styles.prsGrid}>
              {prs.map((pr) => (
                <View key={pr.repRange} style={styles.prItem}>
                  <Text style={styles.prRange}>{pr.repRange}</Text>
                  <Text style={styles.prValue}>{pr.value} kg</Text>
                  <Text style={styles.prDate}>
                    {new Date(pr.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                </View>
              ))}
            </View>
          </Card>
        )}

        {/* e1RM Trend Chart */}
        {trendData.length > 0 && (
          <Card style={styles.chartCard}>
            <Text style={styles.cardTitle}>Estimated 1RM Trend</Text>
            <Text style={styles.cardSubtitle}>Last 10 sessions</Text>

            <LineChart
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
                color: (opacity = 1) => `rgba(48, 209, 88, ${opacity})`,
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
              bezier
              withDots
              withInnerLines
              withOuterLines
              withVerticalLabels
              withHorizontalLabels
            />
          </Card>
        )}

        {/* Session History */}
        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>History</Text>

          {history.length > 0 ? (
            history
              .slice()
              .reverse()
              .map((session) => {
                const maxE1RM = Math.max(...session.sets.map((s) => s.e1rm));
                const totalVolume = session.sets.reduce((sum, s) => sum + s.weight * s.reps, 0);

                return (
                  <Card
                    key={session.sessionId}
                    style={styles.sessionCard}
                    onPress={() => router.push(`/session-detail?sessionId=${session.sessionId}`)}
                  >
                    <View style={styles.sessionHeader}>
                      <Text style={styles.sessionDate}>
                        {new Date(session.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                      <View style={styles.sessionMeta}>
                        <Text style={styles.sessionMetaText}>
                          {session.sets.length} sets · {totalVolume} kg
                        </Text>
                      </View>
                    </View>

                    <View style={styles.sessionSets}>
                      {session.sets.map((set, idx) => (
                        <View key={idx} style={styles.setChip}>
                          <Text style={styles.setChipText}>
                            {set.weight}kg × {set.reps}
                          </Text>
                          <Text style={styles.setChipE1RM}>e1RM: {set.e1rm}kg</Text>
                        </View>
                      ))}
                    </View>

                    <Text style={styles.sessionMaxE1RM}>Max e1RM: {maxE1RM} kg</Text>
                  </Card>
                );
              })
          ) : (
            <Card style={styles.emptyCard}>
              <Text style={[Typography.body, { textAlign: 'center' }]}>
                No history for this exercise yet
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
    paddingTop: Tokens.spacing.lg,
    paddingBottom: Tokens.layout.safeBottom + Tokens.layout.bottomNavHeight,
  },

  // Header
  header: {
    marginBottom: Tokens.spacing.lg,
  },
  backButton: {
    ...Typography.body,
    color: Tokens.accent.primary,
  },

  // PRs Card
  prsCard: {
    marginTop: Tokens.spacing.xl,
    marginBottom: Tokens.spacing.lg,
  },
  cardTitle: {
    ...Typography.h3,
    marginBottom: Tokens.spacing.md,
  },
  cardSubtitle: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.lg,
  },
  prsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.md,
  },
  prItem: {
    flex: 1,
    minWidth: '45%',
    padding: Tokens.spacing.md,
    backgroundColor: Tokens.bg.elevated3,
    borderRadius: Tokens.radius.md,
    alignItems: 'center',
  },
  prRange: {
    fontSize: 11,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.accent.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  prValue: {
    fontSize: 24,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.primary,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  prDate: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
  },

  // Chart
  chartCard: {
    marginBottom: Tokens.spacing.xl,
  },
  chart: {
    marginVertical: Tokens.spacing.sm,
    borderRadius: Tokens.radius.lg,
  },

  // History
  historySection: {
    marginBottom: Tokens.spacing.xl,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: Tokens.spacing.md,
  },
  sessionCard: {
    marginBottom: Tokens.spacing.md,
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.md,
  },
  sessionDate: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
  },
  sessionMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sessionMetaText: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
  },
  sessionSets: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.sm,
    marginBottom: Tokens.spacing.md,
  },
  setChip: {
    backgroundColor: Tokens.bg.elevated3,
    borderRadius: Tokens.radius.md,
    paddingHorizontal: Tokens.spacing.md,
    paddingVertical: Tokens.spacing.sm,
  },
  setChipText: {
    fontSize: 13,
    fontWeight: Tokens.fontWeight.medium,
    color: Tokens.text.primary,
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  setChipE1RM: {
    fontSize: 10,
    color: Tokens.text.tertiary,
    fontFamily: 'monospace',
  },
  sessionMaxE1RM: {
    ...Typography.bodySmall,
    color: Tokens.status.success,
    fontWeight: Tokens.fontWeight.semibold,
    fontFamily: 'monospace',
  },

  // Empty State
  emptyCard: {
    marginTop: Tokens.spacing.lg,
  },
  content: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.layout.safeTop,
  },
});
