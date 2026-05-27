import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Plan, rxSummary } from '@/lib/database';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { SectionPill } from '@/components/SectionPill';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Plan Preview Screen
 * Shows a read-only view of a workout plan
 *
 * Design spec: flows.md §2
 */

export default function PlanPreviewScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    planId?: string;
    planData?: string;
  }>();

  if (!params.planData || !params.planId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={Typography.body}>No plan data available</Text>
        </View>
      </SafeAreaView>
    );
  }

  const plan: Plan = JSON.parse(params.planData);

  // Calculate plan metadata
  const exerciseCount = plan.sections.reduce(
    (sum, section) => sum + section.exercises.length,
    0
  );
  const setCount = plan.sections.reduce(
    (sum, section) =>
      sum +
      section.exercises.reduce((s, ex) => {
        if (ex.rx.type === 'sets') {
          return s + ex.rx.sets;
        }
        return s + 3; // Default estimate for other types
      }, 0),
    0
  );
  const estMin = Math.round(setCount * 3 + plan.sections.length * 5);

  const handleStartWorkout = () => {
    router.push(
      `/active-session?planId=${plan.id}&planData=${encodeURIComponent(JSON.stringify(plan))}`
    );
  };

  const handleClose = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose}>
              <Text style={styles.closeButton}>Close</Text>
            </TouchableOpacity>
            <Text style={Typography.h2}>Preview</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Plan Name */}
          <Text style={styles.planName}>{plan.name}</Text>

          {/* Plan Meta */}
          <Text style={styles.planMeta}>
            {exerciseCount} exercises · {setCount} sets · ~{estMin}min
          </Text>

          {/* Sections */}
          {plan.sections.map((section) => (
            <Card key={section.id} style={styles.sectionCard}>
              {/* Section Header */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionName}>{section.name}</Text>
                <SectionPill kind={section.kind} name={section.name} />
              </View>

              {/* Exercises */}
              <View style={styles.exercisesContainer}>
                {section.exercises.map((exercise, idx) => (
                  <View key={exercise.id} style={styles.exerciseRow}>
                    <View style={styles.exerciseHeader}>
                      <Text style={styles.exerciseNumber}>{idx + 1}</Text>
                      <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
                    </View>

                    {/* Prescription */}
                    <Card variant="elevated" style={styles.prescriptionCard}>
                      <Text style={styles.prescriptionText}>
                        {rxSummary(exercise.rx)}
                      </Text>
                    </Card>
                  </View>
                ))}
              </View>
            </Card>
          ))}
        </View>
      </ScrollView>

      {/* Start Workout Button */}
      <View style={styles.footer}>
        <Button
          title="Start Workout"
          onPress={handleStartWorkout}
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
  content: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.spacing.lg,
    paddingBottom: Tokens.layout.safeBottom + 100,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.xl,
  },
  closeButton: {
    ...Typography.body,
    color: Tokens.accent.primary,
  },

  // Plan Info
  planName: {
    ...Typography.h1,
    marginBottom: Tokens.spacing.xs,
  },
  planMeta: {
    fontSize: Tokens.fontSize.caption,
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.xl,
  },

  // Section Card
  sectionCard: {
    marginBottom: Tokens.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.lg,
  },
  sectionName: {
    ...Typography.h3,
    flex: 1,
  },

  // Exercises
  exercisesContainer: {
    gap: Tokens.spacing.lg,
  },
  exerciseRow: {
    gap: Tokens.spacing.sm,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.md,
  },
  exerciseNumber: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.bold,
    color: Tokens.text.tertiary,
    fontFamily: 'monospace',
    width: 24,
  },
  exerciseName: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
    flex: 1,
  },
  prescriptionCard: {
    padding: Tokens.spacing.md,
    backgroundColor: Tokens.bg.elevated2,
    marginLeft: 24 + Tokens.spacing.md,
  },
  prescriptionText: {
    ...Typography.body,
    fontFamily: 'monospace',
    color: Tokens.accent.primary,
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
    pointerEvents: 'box-none',
  },
});
