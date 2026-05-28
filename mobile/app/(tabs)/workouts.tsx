import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useFocusEffect } from 'expo-router';
import { Plan } from '@/lib/database';
import { getPlans, deletePlan, setActivePlan, savePlan } from '@/lib/database-operations';
import { seedDatabase } from '@/lib/seed-data';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SectionPill } from '@/components/SectionPill';
import { FAB } from '@/components/FAB';
import { EmptyState } from '@/components/EmptyState';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';
import { errorHaptic, lightHaptic } from '@/lib/haptics';

/**
 * Home / Workouts Screen
 * Shows today's active plan + list of saved plans
 *
 * Design spec: 01-home (README.md §1)
 */
export default function WorkoutsScreen() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  // Reload plans when screen comes into focus (after creating a plan)
  useFocusEffect(
    useCallback(() => {
      loadPlans();
    }, [])
  );

  const loadPlans = () => {
    try {
      let allPlans = getPlans('demo-user');

      // TODO: Re-enable seed data after updating to v2 schema
      // Seed database if empty
      // if (allPlans.length === 0) {
      //   seedDatabase();
      //   allPlans = getPlans('demo-user');
      // }

      setPlans(allPlans);
      console.log('📋 Loaded plans:', allPlans.length);
    } catch (error) {
      console.error('Failed to load plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPlans();
    setTimeout(() => setRefreshing(false), 500); // Brief delay for UX
  }, []);

  const todaysPlan = plans.find((p) => p.isActive);
  const savedPlans = plans.filter((p) => !p.isActive);

  // Format date (iOS style: "Mon, May 25")
  const today = new Date();
  const dateLabel = today.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  // Calculate plan metadata
  const getPlanMeta = (plan: Plan) => {
    const exerciseCount = plan.sections.reduce(
      (sum, section) => sum + section.exercises.length,
      0
    );
    // TODO: Update to use rxSetCount helper for v2 prescription types
    const setCount = plan.sections.reduce(
      (sum, section) =>
        sum +
        section.exercises.reduce((s, ex) => {
          // Legacy support for targetSets (v1)
          if ('targetSets' in ex && typeof ex.targetSets === 'number') {
            return s + ex.targetSets;
          }
          // V2: use prescription
          return s + 3; // Default to 3 for now
        }, 0),
      0
    );
    // Rough estimate: 3 min per set + 5 min warmup per section
    const estMin = Math.round(setCount * 3 + plan.sections.length * 5);

    return { exerciseCount, setCount, estMin };
  };

  // Calculate "last done" (mock for now)
  const getLastDone = (plan: Plan) => {
    const daysSinceCreated = Math.floor(
      (Date.now() - plan.updatedAt) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceCreated === 0) return 'Today';
    if (daysSinceCreated === 1) return 'Yesterday';
    return `${daysSinceCreated}d ago`;
  };

  // Plan management handlers
  const handleEditPlan = (plan: Plan) => {
    router.push(`/plan-builder?planId=${plan.id}&planData=${encodeURIComponent(JSON.stringify(plan))}`);
  };

  const handleDeletePlan = (plan: Plan) => {
    errorHaptic(); // Warning haptic for destructive action
    Alert.alert(
      'Delete Plan',
      `Are you sure you want to delete "${plan.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            try {
              deletePlan(plan.id);
              console.log('🗑️ Plan deleted:', plan.name);
              loadPlans(); // Refresh list
            } catch (error) {
              console.error('Failed to delete plan:', error);
              Alert.alert('Error', 'Failed to delete plan');
            }
          },
        },
      ]
    );
  };

  const handleDuplicatePlan = (plan: Plan) => {
    try {
      lightHaptic(); // Light feedback for action
      const duplicatedPlan: Plan = {
        ...plan,
        id: `plan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        name: `${plan.name} (Copy)`,
        isActive: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        sections: plan.sections.map((section, sIdx) => ({
          ...section,
          id: `section-${Date.now()}-${sIdx}`,
          planId: '',
          exercises: section.exercises.map((ex, exIdx) => ({
            ...ex,
            id: `ex-${Date.now()}-${sIdx}-${exIdx}`,
            sectionId: '',
          })),
        })),
      };

      savePlan(duplicatedPlan);
      console.log('📋 Plan duplicated:', duplicatedPlan.name);
      loadPlans(); // Refresh list
    } catch (error) {
      console.error('Failed to duplicate plan:', error);
      Alert.alert('Error', 'Failed to duplicate plan');
    }
  };

  const handleSetActivePlan = (plan: Plan) => {
    try {
      lightHaptic(); // Light feedback for action
      setActivePlan('demo-user', plan.id);
      console.log('⭐ Active plan set:', plan.name);
      loadPlans(); // Refresh list
    } catch (error) {
      console.error('Failed to set active plan:', error);
      Alert.alert('Error', 'Failed to set active plan');
    }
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
          <Text style={styles.dateLabel}>{dateLabel}</Text>
          <Text style={Typography.h1}>Workouts</Text>

          {/* Today's Plan Card */}
          {todaysPlan && (
            <LinearGradient
              colors={['rgba(167, 139, 250, 0.15)', '#1E1E1E']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.todayCard}
            >
              <Text style={styles.todayEyebrow}>TODAY'S PLAN</Text>
              <Text style={styles.todayTitle}>{todaysPlan.name}</Text>
              <View style={styles.todayActions}>
                <Button
                  title="Start workout"
                  onPress={() =>
                    router.push(
                      `/active-session?planId=${todaysPlan.id}&planData=${encodeURIComponent(JSON.stringify(todaysPlan))}`
                    )
                  }
                  variant="primary"
                  style={{ flex: 1 }}
                />
                <Button
                  title="Preview"
                  onPress={() =>
                    router.push(
                      `/plan-preview?planId=${todaysPlan.id}&planData=${encodeURIComponent(JSON.stringify(todaysPlan))}`
                    )
                  }
                  variant="secondary"
                  style={{ minWidth: 100 }}
                />
              </View>
            </LinearGradient>
          )}

          {/* Saved Plans Header */}
          <View style={styles.savedHeader}>
            <Text style={styles.savedHeaderText}>
              Saved plans · {savedPlans.length}
            </Text>
          </View>

          {/* Saved Plans List */}
          {savedPlans.map((plan) => {
            const meta = getPlanMeta(plan);
            const lastDone = getLastDone(plan);

            return (
              <Card
                key={plan.id}
                variant="default"
                style={styles.planCard}
              >
                {/* Eyebrow: Day + Last Done */}
                <View style={styles.planEyebrow}>
                  <Text style={styles.planDay}>Día {plan.day}</Text>
                  <Text style={styles.planDot}> · </Text>
                  <Text style={styles.planLastDone}>{lastDone}</Text>
                </View>

                {/* Title */}
                <Text style={styles.planTitle}>{plan.name}</Text>

                {/* Meta */}
                <Text style={styles.planMeta}>
                  {meta.exerciseCount} exercises · {meta.setCount} sets · ~
                  {meta.estMin}min
                </Text>

                {/* Section Pills */}
                <View style={styles.sectionPills}>
                  {plan.sections.map((section) => (
                    <SectionPill
                      key={section.id}
                      kind={section.kind}
                      name={section.name}
                    />
                  ))}
                </View>

                {/* Action Buttons */}
                <View style={styles.planActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditPlan(plan)}
                  >
                    <Text style={styles.actionButtonText}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDuplicatePlan(plan)}
                  >
                    <Text style={styles.actionButtonText}>Duplicate</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleSetActivePlan(plan)}
                  >
                    <Text style={styles.actionButtonText}>Set Active</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.actionButtonDanger]}
                    onPress={() => handleDeletePlan(plan)}
                  >
                    <Text style={[styles.actionButtonText, styles.actionButtonTextDanger]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Start Button */}
                <Button
                  title="Start Workout"
                  onPress={() =>
                    router.push(
                      `/active-session?planId=${plan.id}&planData=${encodeURIComponent(JSON.stringify(plan))}`
                    )
                  }
                  variant="primary"
                  style={{ marginTop: Tokens.spacing.md }}
                />
              </Card>
            );
          })}

          {/* Empty State */}
          {plans.length === 0 && (
            <EmptyState
              title="No workout plans yet"
              message="Create your first plan to start tracking your workouts and progress."
              actionLabel="Create Plan"
              onAction={() => router.push('/plan-builder')}
              style={{ marginTop: Tokens.spacing.xl }}
            />
          )}
        </View>
      </ScrollView>

      {/* FAB for creating new plans */}
      <FAB icon="+" onPress={() => router.push('/plan-builder')} />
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
  dateLabel: {
    fontSize: Tokens.fontSize.captionIOS,
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.xs,
  },

  // Today's Plan Card
  todayCard: {
    marginTop: Tokens.spacing.xl,
    padding: Tokens.spacing.lg,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
  },
  todayEyebrow: {
    fontSize: 11,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.accent.primary,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    marginBottom: Tokens.spacing.sm,
  },
  todayTitle: {
    fontSize: 20,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.primary,
    letterSpacing: -0.3,
    marginBottom: Tokens.spacing.lg,
  },
  todayActions: {
    flexDirection: 'row',
    gap: Tokens.spacing.md,
  },

  // Saved Plans Header
  savedHeader: {
    marginTop: Tokens.spacing.xl,
    marginBottom: Tokens.spacing.lg,
  },
  savedHeaderText: {
    fontSize: Tokens.fontSize.bodySmall,
    fontWeight: Tokens.fontWeight.medium,
    color: Tokens.text.secondary,
    letterSpacing: 0.2,
    textTransform: 'uppercase',
  },

  // Plan Card
  planCard: {
    marginBottom: Tokens.spacing.md,
  },
  planEyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Tokens.spacing.xs,
  },
  planDay: {
    fontSize: Tokens.fontSize.bodySmall,
    fontWeight: Tokens.fontWeight.medium,
    color: Tokens.accent.primary,
  },
  planDot: {
    fontSize: Tokens.fontSize.bodySmall,
    color: Tokens.text.tertiary,
  },
  planLastDone: {
    fontSize: Tokens.fontSize.bodySmall,
    color: Tokens.text.disabled,
  },
  planTitle: {
    fontSize: 17,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.primary,
    letterSpacing: -0.3,
    marginBottom: Tokens.spacing.xs,
  },
  planMeta: {
    fontSize: Tokens.fontSize.caption,
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.md,
  },
  sectionPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.sm,
    marginBottom: Tokens.spacing.md,
  },

  // Action Buttons
  planActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.sm,
    marginTop: Tokens.spacing.md,
  },
  actionButton: {
    paddingVertical: Tokens.spacing.sm,
    paddingHorizontal: Tokens.spacing.md,
    borderRadius: 8,
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
  },
  actionButtonDanger: {
    borderColor: Tokens.status.error,
  },
  actionButtonText: {
    fontSize: Tokens.fontSize.bodySmall,
    fontWeight: Tokens.fontWeight.medium,
    color: Tokens.text.secondary,
  },
  actionButtonTextDanger: {
    color: Tokens.status.error,
  },
});
