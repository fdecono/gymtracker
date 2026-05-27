import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

const screenWidth = Dimensions.get('window').width;

/**
 * Session Summary Screen
 * Displays workout completion metrics and PR callouts
 *
 * Design spec: flows.md §5
 */

interface SessionMetrics {
  workoutName: string;
  durationMin: number;
  volume: number;
  totalSets: number;
  prCount: number;
  prExercises?: Array<{ name: string; value: string; delta: string }>;
}

export default function SessionSummaryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ metricsData?: string }>();

  const metrics: SessionMetrics = params.metricsData
    ? JSON.parse(params.metricsData)
    : {
        workoutName: 'Workout',
        durationMin: 0,
        volume: 0,
        totalSets: 0,
        prCount: 0,
      };

  const handleSaveAndClose = () => {
    // Navigate back to workouts
    router.push('/(tabs)/workouts');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Success Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.checkCircle}>
            <View style={styles.checkIconInner} />
          </View>
        </View>

        {/* Title */}
        <Text style={styles.title}>Workout complete</Text>
        <Text style={styles.subtitle}>{metrics.workoutName}</Text>

        {/* 2×2 Metrics Grid */}
        <View style={styles.metricsGrid}>
          {/* Duration */}
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>Duration</Text>
            <Text style={styles.metricValue}>{metrics.durationMin} min</Text>
          </Card>

          {/* Volume */}
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>Volume</Text>
            <Text style={styles.metricValue}>
              {metrics.volume.toLocaleString()} kg
            </Text>
          </Card>

          {/* Sets */}
          <Card style={styles.metricCard}>
            <Text style={styles.metricLabel}>Sets</Text>
            <Text style={styles.metricValue}>{metrics.totalSets}</Text>
          </Card>

          {/* PRs */}
          {metrics.prCount > 0 ? (
            <LinearGradient
              colors={['rgba(48, 209, 88, 0.2)', 'rgba(48, 209, 88, 0.05)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.metricCard, styles.prCard]}
            >
              <Text style={[styles.metricLabel, styles.prLabel]}>PRs</Text>
              <Text style={[styles.metricValue, styles.prValue]}>
                {metrics.prCount}
              </Text>
            </LinearGradient>
          ) : (
            <Card style={styles.metricCard}>
              <Text style={styles.metricLabel}>PRs</Text>
              <Text style={styles.metricValue}>0</Text>
            </Card>
          )}
        </View>

        {/* PR Callouts */}
        {metrics.prCount > 0 && metrics.prExercises && (
          <View style={styles.prCalloutContainer}>
            {metrics.prExercises.map((pr, idx) => (
              <Card key={idx} style={styles.prCallout}>
                <View style={styles.prCalloutHeader}>
                  <View style={styles.prBadge}>
                    <Text style={styles.prBadgeText}>PR</Text>
                  </View>
                  <View style={styles.prCalloutText}>
                    <Text style={styles.prExerciseName}>{pr.name}</Text>
                    <Text style={styles.prDetails}>
                      {pr.value} · <Text style={styles.prDelta}>{pr.delta}</Text>
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Save & Close Button */}
      <View style={styles.footer}>
        <Button
          title="Save & close"
          onPress={handleSaveAndClose}
          variant="primary"
          fullWidth
        />
      </View>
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
    paddingTop: Tokens.spacing.xl,
    paddingBottom: Tokens.layout.safeBottom + 100,
  },

  // Success Icon
  iconContainer: {
    alignItems: 'center',
    marginBottom: Tokens.spacing.lg,
  },
  checkCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Tokens.accent.soft,
    borderWidth: 3,
    borderColor: Tokens.accent.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    fontSize: 40,
    color: Tokens.accent.primary,
    fontWeight: '600' as any,
  },
  checkIconInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Tokens.accent.primary,
  },

  // Title
  title: {
    ...Typography.h1,
    textAlign: 'center',
    marginBottom: Tokens.spacing.xs,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Tokens.text.secondary,
    textAlign: 'center',
    marginBottom: Tokens.spacing.xl,
  },

  // Metrics Grid
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.md,
    marginBottom: Tokens.spacing.xl,
  },
  metricCard: {
    width: (screenWidth - Tokens.layout.pageHorizontal * 2 - Tokens.spacing.md) / 2,
    padding: Tokens.spacing.lg,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: Tokens.spacing.sm,
  },
  metricValue: {
    fontSize: 32,
    fontWeight: Tokens.fontWeight.bold,
    color: Tokens.text.primary,
    fontFamily: 'monospace',
    letterSpacing: -0.5,
  },

  // PR Card
  prCard: {
    borderWidth: 1,
    borderColor: Tokens.status.success,
  },
  prLabel: {
    color: Tokens.status.success,
    fontWeight: Tokens.fontWeight.semibold,
  },
  prValue: {
    color: Tokens.status.success,
  },

  // PR Callouts
  prCalloutContainer: {
    gap: Tokens.spacing.md,
    marginBottom: Tokens.spacing.xl,
  },
  prCallout: {
    backgroundColor: 'rgba(48, 209, 88, 0.1)',
    borderWidth: 1,
    borderColor: Tokens.status.success,
  },
  prCalloutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.md,
  },
  prBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Tokens.status.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prBadgeText: {
    fontSize: 12,
    fontWeight: Tokens.fontWeight.bold,
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  prCalloutText: {
    flex: 1,
  },
  prExerciseName: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.primary,
    marginBottom: 2,
  },
  prDetails: {
    ...Typography.body,
    color: Tokens.text.secondary,
    fontFamily: 'monospace',
  },
  prDelta: {
    color: Tokens.status.success,
    fontWeight: Tokens.fontWeight.semibold,
  },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingBottom: Tokens.layout.safeBottom,
    paddingTop: Tokens.spacing.lg,
    backgroundColor: Tokens.bg.base,
    borderTopWidth: 1,
    borderTopColor: Tokens.border.separator,
    pointerEvents: 'box-none', // Allow touches to pass through to children
  },
});
