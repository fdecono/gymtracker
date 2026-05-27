import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Session } from '@/lib/database';
import { Card } from '@/components/Card';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Session Detail Screen
 * Shows full workout details with exercise-level data and PR highlighting
 *
 * Design spec: flows.md §9
 */

export default function SessionDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    sessionId?: string;
    sessionData?: string;
    highlightExId?: string;
  }>();

  const session: Session | null = params.sessionData
    ? JSON.parse(params.sessionData)
    : null;

  if (!session) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={Typography.body}>Session not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const sessionDate = new Date(session.startedAt).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const workoutName = session.exercises[0]?.exerciseName
    ? `${session.exercises[0].exerciseName} Workout`
    : 'Workout';

  const prExercises = new Set(session.prExIds || []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Back Button */}
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>‹ History</Text>
        </TouchableOpacity>

        {/* Header */}
        <Text style={styles.dateEyebrow}>{sessionDate}</Text>
        <Text style={Typography.h1}>{workoutName}</Text>

        {/* Metrics Strip */}
        <View style={styles.metricsStrip}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{session.durationMin || 0} min</Text>
            <Text style={styles.metricLabel}>Duration</Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>
              {(session.volume || 0).toLocaleString()} kg
            </Text>
            <Text style={styles.metricLabel}>Volume</Text>
          </View>

          <View style={styles.metricDivider} />

          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{session.prExIds?.length || 0}</Text>
            <Text style={styles.metricLabel}>PRs</Text>
          </View>
        </View>

        {/* Exercises (grouped by section - simplified for MVP) */}
        {session.exercises.map((exercise) => {
          const isPR = prExercises.has(exercise.exerciseId);
          const isHighlighted =
            params.highlightExId && params.highlightExId === exercise.exerciseId;

          const CardComponent = isPR ? LinearGradient : Card;
          const cardProps = isPR
            ? {
                colors: ['rgba(48, 209, 88, 0.15)', 'rgba(48, 209, 88, 0.05)'],
                start: { x: 0, y: 0 },
                end: { x: 1, y: 1 },
                style: [styles.exerciseCard, styles.exerciseCardPR],
              }
            : { style: styles.exerciseCard };

          return (
            <CardComponent key={exercise.id} {...cardProps}>
              {/* Exercise Name */}
              <View style={styles.exerciseHeader}>
                <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
                {isPR && (
                  <View style={styles.prBadge}>
                    <Text style={styles.prBadgeText}>PR</Text>
                  </View>
                )}
              </View>

              {/* Set Chips */}
              <View style={styles.setChips}>
                {exercise.rows
                  .filter((row) => row.done)
                  .map((row, idx) => (
                    <View key={row.id} style={styles.setChip}>
                      <Text style={styles.setChipText}>
                        {renderSetChip(exercise.rx.type, row, idx)}
                      </Text>
                    </View>
                  ))}

                {exercise.rows.filter((row) => row.done).length === 0 && (
                  <Text style={styles.noSetsText}>No sets completed</Text>
                )}
              </View>
            </CardComponent>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

// Render set chip based on prescription type
function renderSetChip(
  type: string,
  row: { weight: number; reps: number; sec?: number; i: number },
  idx: number
): string {
  switch (type) {
    case 'sets':
      return `${idx + 1} · ${row.weight}kg × ${row.reps}`;
    case 'duration':
      return `${idx + 1} · ${row.sec}s @ ${row.weight}kg`;
    case 'emom':
      return `m${row.i + 1} · ${row.reps}`;
    case 'amrap':
      return `done · ${row.reps} reps`;
    default:
      return `${idx + 1}`;
  }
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
    paddingBottom: Tokens.layout.safeBottom + 60,
  },

  // Back Button
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: Tokens.spacing.lg,
  },
  backButtonText: {
    ...Typography.body,
    color: Tokens.accent.primary,
  },

  // Header
  dateEyebrow: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Tokens.spacing.xs,
  },

  // Metrics Strip
  metricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Tokens.bg.elevated1,
    borderRadius: Tokens.radius.md,
    padding: Tokens.spacing.lg,
    marginTop: Tokens.spacing.lg,
    marginBottom: Tokens.spacing.xl,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    ...Typography.h3,
    fontFamily: 'monospace',
    marginBottom: Tokens.spacing.xs,
  },
  metricLabel: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
  },
  metricDivider: {
    width: 1,
    height: 40,
    backgroundColor: Tokens.border.separator,
  },

  // Exercise Card
  exerciseCard: {
    marginBottom: Tokens.spacing.lg,
    padding: Tokens.spacing.lg,
  },
  exerciseCardPR: {
    borderWidth: 1,
    borderColor: Tokens.status.success,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.md,
  },
  exerciseName: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
  },

  // PR Badge
  prBadge: {
    backgroundColor: 'rgba(48, 209, 88, 0.2)',
    borderWidth: 1,
    borderColor: Tokens.status.success,
    borderRadius: Tokens.radius.pill,
    paddingHorizontal: Tokens.spacing.sm,
    paddingVertical: 4,
  },
  prBadgeText: {
    ...Typography.caption,
    fontSize: 11,
    color: Tokens.status.success,
    fontWeight: Tokens.fontWeight.semibold,
  },

  // Set Chips
  setChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.sm,
  },
  setChip: {
    backgroundColor: Tokens.bg.elevated2,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.md,
    paddingVertical: Tokens.spacing.sm,
  },
  setChipText: {
    ...Typography.bodySmall,
    fontFamily: 'monospace',
    color: Tokens.text.secondary,
  },
  noSetsText: {
    ...Typography.bodySmall,
    color: Tokens.text.disabled,
    fontStyle: 'italic',
  },
});
