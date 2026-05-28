import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Session } from '@/lib/database';
import { getSessions } from '@/lib/database-operations';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * History Screen
 * Shows completed workout sessions with "This week" summary
 *
 * Design spec: flows.md §9
 */
export default function HistoryScreen() {
  const router = useRouter();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Reload sessions when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [])
  );

  const loadSessions = () => {
    try {
      const allSessions = getSessions('demo-user');
      setSessions(allSessions);
      console.log('📜 Loaded sessions:', allSessions.length);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadSessions();
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  // Calculate "This week" summary
  const getThisWeekSummary = () => {
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;

    const thisWeekSessions = sessions.filter((s) => s.startedAt >= weekAgo);

    const totalTime = thisWeekSessions.reduce((sum, s) => sum + (s.durationMin || 0), 0);
    const totalPRs = thisWeekSessions.reduce(
      (sum, s) => sum + (s.prExIds?.length || 0),
      0
    );

    return {
      sessions: thisWeekSessions.length,
      time: totalTime,
      prs: totalPRs,
    };
  };

  const thisWeek = getThisWeekSummary();

  // Format date for session row (Mon/DD)
  const formatSessionDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const day = date.getDate();
    return { dayName, day };
  };

  // Get workout name from session (placeholder - would come from workout/plan)
  const getWorkoutName = (session: Session) => {
    // For now, use first exercise's name or generic title
    return session.exercises[0]?.exerciseName
      ? `${session.exercises[0].exerciseName} Workout`
      : 'Workout';
  };

  const handleSessionPress = (session: Session) => {
    router.push(
      `/session-detail?sessionId=${session.id}&sessionData=${encodeURIComponent(JSON.stringify(session))}`
    );
  };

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
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Tokens.accent.primary}
          />
        }
      >
        <View style={styles.content}>
          {/* Header */}
          <Text style={Typography.h1}>History</Text>
          <Text style={styles.count}>{sessions.length} sessions</Text>

          {/* This Week Summary Card */}
          {sessions.length > 0 && (
            <Card style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>This Week</Text>
              <View style={styles.summaryStats}>
                <View style={styles.summaryStatItem}>
                  <Text style={styles.summaryStatValue}>{thisWeek.sessions}</Text>
                  <Text style={styles.summaryStatLabel}>Sessions</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryStatItem}>
                  <Text style={styles.summaryStatValue}>{thisWeek.time} min</Text>
                  <Text style={styles.summaryStatLabel}>Time</Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryStatItem}>
                  <Text style={styles.summaryStatValue}>{thisWeek.prs}</Text>
                  <Text style={styles.summaryStatLabel}>PRs</Text>
                </View>
              </View>
            </Card>
          )}

          {/* Session List */}
          {sessions.length === 0 ? (
            <EmptyState
              title="No workouts yet"
              message="Complete your first workout to start tracking your fitness journey."
              actionLabel="Start Workout"
              onAction={() => router.push('/(tabs)/workouts')}
              style={styles.emptyCard}
            />
          ) : (
            sessions.map((session) => {
              const { dayName, day } = formatSessionDate(session.startedAt);
              const workoutName = getWorkoutName(session);
              const hasPRs = (session.prExIds?.length || 0) > 0;

              return (
                <TouchableOpacity
                  key={session.id}
                  onPress={() => handleSessionPress(session)}
                  activeOpacity={0.7}
                >
                  <Card style={styles.sessionCard}>
                    <View style={styles.sessionRow}>
                      {/* Date Glyph */}
                      <View style={styles.dateGlyph}>
                        <Text style={styles.dateGlyphDay}>{dayName}</Text>
                        <Text style={styles.dateGlyphNum}>{day}</Text>
                      </View>

                      {/* Session Info */}
                      <View style={styles.sessionInfo}>
                        <Text style={styles.sessionTitle}>{workoutName}</Text>
                        <Text style={styles.sessionMeta}>
                          {session.durationMin || 0} min ·{' '}
                          {(session.volume || 0).toLocaleString()} kg
                        </Text>
                      </View>

                      {/* PR Badge */}
                      {hasPRs && (
                        <View style={styles.prBadge}>
                          <Text style={styles.prBadgeText}>PR</Text>
                        </View>
                      )}

                      {/* Chevron */}
                      <Text style={styles.chevron}>›</Text>
                    </View>
                  </Card>
                </TouchableOpacity>
              );
            })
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
  content: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.layout.safeTop,
    paddingBottom: Tokens.layout.safeBottom + Tokens.layout.bottomNavHeight,
  },

  // Header
  count: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
    marginTop: Tokens.spacing.xs,
    marginBottom: Tokens.spacing.xl,
  },

  // Summary Card
  summaryCard: {
    marginBottom: Tokens.spacing.xl,
    padding: Tokens.spacing.lg,
  },
  summaryTitle: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Tokens.spacing.md,
  },
  summaryStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryStatValue: {
    ...Typography.h2,
    fontFamily: 'monospace',
    marginBottom: Tokens.spacing.xs,
  },
  summaryStatLabel: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
  },
  summaryDivider: {
    width: 1,
    height: 40,
    backgroundColor: Tokens.border.separator,
  },

  // Empty State
  emptyCard: {
    marginTop: Tokens.spacing.xl,
    padding: Tokens.spacing.xl,
  },

  // Session Card
  sessionCard: {
    marginBottom: Tokens.spacing.md,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.md,
  },

  // Date Glyph
  dateGlyph: {
    width: 48,
    height: 48,
    borderRadius: Tokens.radius.md,
    backgroundColor: Tokens.bg.elevated2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateGlyphDay: {
    ...Typography.caption,
    fontSize: 10,
    color: Tokens.text.tertiary,
    textTransform: 'uppercase',
  },
  dateGlyphNum: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
    marginTop: -2,
  },

  // Session Info
  sessionInfo: {
    flex: 1,
  },
  sessionTitle: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
    marginBottom: 2,
  },
  sessionMeta: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
    fontFamily: 'monospace',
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

  // Chevron
  chevron: {
    fontSize: 20,
    color: Tokens.text.tertiary,
  },
});
