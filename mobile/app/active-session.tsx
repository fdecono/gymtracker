import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Plan, Session, SessionExercise, SetRow, Prescription } from '@/lib/database';
import { saveSession, computeSessionMetrics, detectSessionPRs } from '@/lib/database-operations';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';
import { mediumHaptic, successHaptic } from '@/lib/haptics';

/**
 * Active Session Screen
 * Type-aware workout logging with rest timer and progress tracking
 *
 * Design spec: flows.md §4
 */

export default function ActiveSessionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ planId?: string; planData?: string }>();

  // Parse plan data
  const plan: Plan | null = params.planData ? JSON.parse(params.planData) : null;

  if (!plan) {
    Alert.alert('Error', 'No workout plan provided');
    router.back();
    return null;
  }

  // Initialize session state
  const [session, setSession] = useState<Session>(() => initializeSession(plan));
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const startTimeRef = useRef(Date.now());

  // Timer for elapsed time
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Rest timer countdown
  useEffect(() => {
    if (restSecondsLeft > 0) {
      const timeout = setTimeout(() => {
        setRestSecondsLeft((prev) => Math.max(0, prev - 1));
      }, 1000);

      return () => clearTimeout(timeout);
    }
  }, [restSecondsLeft]);

  // Calculate progress
  const totalRows = session.exercises.reduce((sum, ex) => sum + ex.rows.length, 0);
  const doneRows = session.exercises.reduce(
    (sum, ex) => sum + ex.rows.filter((r) => r.done).length,
    0
  );
  const progress = totalRows > 0 ? doneRows / totalRows : 0;
  const allDone = doneRows === totalRows && totalRows > 0;

  const handleToggleRow = (exerciseIdx: number, rowIdx: number) => {
    setSession((prev) => {
      const updated = { ...prev };
      updated.exercises = [...prev.exercises];
      updated.exercises[exerciseIdx] = { ...prev.exercises[exerciseIdx] };
      updated.exercises[exerciseIdx].rows = [...prev.exercises[exerciseIdx].rows];
      updated.exercises[exerciseIdx].rows[rowIdx] = {
        ...prev.exercises[exerciseIdx].rows[rowIdx],
        done: !prev.exercises[exerciseIdx].rows[rowIdx].done,
      };

      // Start rest timer if marking as done
      if (!prev.exercises[exerciseIdx].rows[rowIdx].done) {
        setRestSecondsLeft(90); // Default 90s rest
        mediumHaptic(); // Haptic feedback for completing a set
      }

      return updated;
    });
  };

  const handleUpdateRow = (
    exerciseIdx: number,
    rowIdx: number,
    field: 'weight' | 'reps' | 'sec',
    value: number
  ) => {
    setSession((prev) => {
      const updated = { ...prev };
      updated.exercises = [...prev.exercises];
      updated.exercises[exerciseIdx] = { ...prev.exercises[exerciseIdx] };
      updated.exercises[exerciseIdx].rows = [...prev.exercises[exerciseIdx].rows];
      updated.exercises[exerciseIdx].rows[rowIdx] = {
        ...prev.exercises[exerciseIdx].rows[rowIdx],
        [field]: value,
      };
      return updated;
    });
  };

  const handleFinish = () => {
    console.log('🔘 Finish button pressed');
    console.log('📊 Progress:', doneRows, '/', totalRows);
    console.log('✅ All done?', allDone);

    if (!allDone) {
      console.log('⚠️ Showing incomplete workout alert');
      Alert.alert(
        'Incomplete Workout',
        'Some sets are not marked as done. Finish anyway?',
        [
          { text: 'Keep Going', style: 'cancel' },
          { text: 'Finish Anyway', style: 'destructive', onPress: finishSession },
        ]
      );
    } else {
      console.log('✅ All sets done, finishing session');
      finishSession();
    }
  };

  const finishSession = () => {
    // Mark session as finished
    const completedSession: Session = {
      ...session,
      finishedAt: Date.now(),
    };

    // Compute metrics
    const metrics = computeSessionMetrics(completedSession);

    // Detect PRs
    const prExerciseIds = detectSessionPRs(completedSession, 'demo-user');

    // Update session with computed data
    completedSession.durationMin = metrics.durationMin;
    completedSession.volume = metrics.volume;
    completedSession.prExIds = prExerciseIds;

    // Save to database
    try {
      saveSession(completedSession);
      console.log('✅ Session saved:', completedSession.id);
    } catch (error) {
      console.error('Failed to save session:', error);
      Alert.alert('Error', 'Failed to save workout session');
      return;
    }

    // Prepare summary data
    const summaryData = {
      workoutName: plan.name,
      durationMin: metrics.durationMin,
      volume: metrics.volume,
      totalSets: metrics.totalSets,
      prCount: prExerciseIds.length,
      prExercises: prExerciseIds.map((exId) => {
        const exercise = completedSession.exercises.find((e) => e.exerciseId === exId);
        return {
          name: exercise?.exerciseName || 'Unknown',
          value: 'New PR!',
          delta: '+New record',
        };
      }),
    };

    // Haptic feedback for workout completion
    if (prExerciseIds.length > 0) {
      successHaptic(); // Success pattern if PRs achieved
    } else {
      mediumHaptic(); // Medium feedback for regular completion
    }

    // Navigate to summary
    router.push(`/session-summary?metricsData=${encodeURIComponent(JSON.stringify(summaryData))}`);
  };

  const handleCancel = () => {
    Alert.alert('Exit Workout', 'Your progress will be lost. Exit anyway?', [
      { text: 'Keep Going', style: 'cancel' },
      { text: 'Exit', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Sticky Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel}>
          <Text style={styles.backButton}>‹</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerEyebrow}>Day {new Date().getDate()}</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {plan.name}
          </Text>
        </View>

        {/* Timer Pill */}
        <View
          style={[
            styles.timerPill,
            restSecondsLeft > 0 && styles.timerPillRest,
          ]}
        >
          <Text style={[styles.timerText, restSecondsLeft > 0 && styles.timerTextRest]}>
            {restSecondsLeft > 0 ? `${restSecondsLeft}s` : formatTime(elapsedSeconds)}
          </Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]} />
      </View>

      {/* Exercise Cards */}
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {session.exercises.map((exercise, exerciseIdx) => {
          const exerciseDone = exercise.rows.every((r) => r.done);
          const exerciseProgress = exercise.rows.filter((r) => r.done).length;

          return (
            <Card
              key={exercise.id}
              style={[
                styles.exerciseCard,
                exerciseProgress > 0 && !exerciseDone && styles.exerciseCardPartial,
                exerciseDone && styles.exerciseCardDone,
              ] as any}
            >
              {/* Exercise Header */}
              <View style={styles.exerciseHeader}>
                <View>
                  <Text style={styles.exerciseEyebrow}>
                    Section · {exerciseProgress}/{exercise.rows.length}
                  </Text>
                  <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
                </View>
                <View style={styles.typeChip}>
                  <Text style={styles.typeChipText}>{getRxTypeLabel(exercise.rx)}</Text>
                </View>
              </View>

              <Text style={styles.targetText}>Target: {getRxSummary(exercise.rx)}</Text>

              {/* Type-Aware Logger */}
              {renderLogger(exercise, exerciseIdx, handleToggleRow, handleUpdateRow)}
            </Card>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Finish CTA */}
      <View style={styles.finishContainer}>
        <Button
          title={allDone ? 'Finish workout' : `Finish · ${doneRows}/${totalRows} sets`}
          onPress={handleFinish}
          variant={allDone ? 'primary' : 'secondary'}
          style={[styles.finishButton, allDone && styles.finishButtonDone] as any}
        />
      </View>
    </SafeAreaView>
  );
}

// Initialize session from plan
function initializeSession(plan: Plan): Session {
  const sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const exercises: SessionExercise[] = [];

  plan.sections.forEach((section) => {
    section.exercises.forEach((planExercise, exIdx) => {
      const rows = initializeRows(planExercise.rx, sessionId, exIdx);
      exercises.push({
        id: `session-ex-${exercises.length}`,
        sessionId,
        itemId: planExercise.id,
        exerciseId: planExercise.exerciseId,
        exerciseName: planExercise.exerciseName,
        orderIndex: exercises.length,
        rx: planExercise.rx,
        rows,
      });
    });
  });

  return {
    id: sessionId,
    workoutId: plan.id,
    userId: 'demo-user',
    startedAt: Date.now(),
    date: new Date().toISOString().split('T')[0],
    synced: false,
    exercises,
  };
}

// Initialize rows based on prescription type
function initializeRows(rx: Prescription, sessionId: string, exIdx: number): SetRow[] {
  const rows: SetRow[] = [];

  switch (rx.type) {
    case 'sets':
      for (let i = 0; i < rx.sets; i++) {
        rows.push({
          id: `row-${sessionId}-${exIdx}-${i}`,
          sessionExerciseId: '',
          i,
          weight: rx.bodyweight ? 0 : rx.weight,
          reps: rx.reps,
          done: false,
        });
      }
      break;

    case 'duration':
      for (let i = 0; i < rx.sets; i++) {
        rows.push({
          id: `row-${sessionId}-${exIdx}-${i}`,
          sessionExerciseId: '',
          i,
          weight: rx.bodyweight ? 0 : (rx.weight || 0),
          reps: 0,
          sec: rx.holdSec,
          done: false,
        });
      }
      break;

    case 'emom':
      for (let i = 0; i < rx.minutes; i++) {
        rows.push({
          id: `row-${sessionId}-${exIdx}-${i}`,
          sessionExerciseId: '',
          i,
          weight: rx.weight || 0,
          reps: rx.repsPerMin,
          done: false,
        });
      }
      break;

    case 'amrap':
      // Single row for AMRAP
      rows.push({
        id: `row-${sessionId}-${exIdx}-0`,
        sessionExerciseId: '',
        i: 0,
        weight: 0,
        reps: 0,
        done: false,
      });
      break;
  }

  return rows;
}

// Render type-aware logger
function renderLogger(
  exercise: SessionExercise,
  exerciseIdx: number,
  onToggleRow: (exIdx: number, rowIdx: number) => void,
  onUpdateRow: (exIdx: number, rowIdx: number, field: 'weight' | 'reps' | 'sec', value: number) => void
) {
  switch (exercise.rx.type) {
    case 'sets':
      return (
        <SetsLogger
          rows={exercise.rows}
          exerciseIdx={exerciseIdx}
          onToggleRow={onToggleRow}
          onUpdateRow={onUpdateRow}
        />
      );

    case 'duration':
      return (
        <DurationLogger
          rows={exercise.rows}
          exerciseIdx={exerciseIdx}
          onToggleRow={onToggleRow}
          onUpdateRow={onUpdateRow}
        />
      );

    case 'emom':
      return (
        <EmomLogger
          rows={exercise.rows}
          exerciseIdx={exerciseIdx}
          onToggleRow={onToggleRow}
          onUpdateRow={onUpdateRow}
        />
      );

    case 'amrap':
      return (
        <AmrapLogger
          row={exercise.rows[0]}
          exerciseIdx={exerciseIdx}
          onToggleRow={onToggleRow}
          onUpdateRow={onUpdateRow}
        />
      );
  }
}

// Helper to get rx type label
function getRxTypeLabel(rx: Prescription): string {
  switch (rx.type) {
    case 'sets':
      return 'Sets × Reps';
    case 'emom':
      return 'Interval';
    case 'duration':
      return 'Duration';
    case 'amrap':
      return 'AMRAP';
  }
}

// Helper to get rx summary
function getRxSummary(rx: Prescription): string {
  switch (rx.type) {
    case 'sets':
      return `${rx.sets}×${rx.reps}${rx.bodyweight ? ' BW' : ` @ ${rx.weight}kg`}`;
    case 'emom':
      return `${rx.minutes} min EMOM: ${rx.repsPerMin} reps/min${rx.weight ? ` @ ${rx.weight}kg` : ''}`;
    case 'duration':
      return `${rx.sets}×${rx.holdSec}s${rx.bodyweight ? ' BW' : rx.weight ? ` @ ${rx.weight}kg` : ''}`;
    case 'amrap':
      return `${rx.capMin} min${rx.target ? `: ${rx.target}` : ''}`;
  }
}

// Sets Logger Component
interface LoggerProps {
  rows: SetRow[];
  exerciseIdx: number;
  onToggleRow: (exIdx: number, rowIdx: number) => void;
  onUpdateRow: (exIdx: number, rowIdx: number, field: 'weight' | 'reps' | 'sec', value: number) => void;
}

function SetsLogger({ rows, exerciseIdx, onToggleRow, onUpdateRow }: LoggerProps) {
  return (
    <View style={styles.logger}>
      {/* Header Row */}
      <View style={styles.loggerHeaderRow}>
        <Text style={[styles.loggerHeaderText, { width: 40 }]}>#</Text>
        <Text style={[styles.loggerHeaderText, { flex: 1 }]}>Weight</Text>
        <Text style={[styles.loggerHeaderText, { flex: 1 }]}>Reps</Text>
        <View style={{ width: 48 }} />
      </View>

      {/* Data Rows */}
      {rows.map((row, rowIdx) => (
        <View
          key={row.id}
          style={[styles.loggerRow, row.done && styles.loggerRowDone]}
        >
          <Text style={[styles.loggerCellText, { width: 40 }]}>{rowIdx + 1}</Text>

          <TextInput
            style={[styles.loggerInput, { flex: 1 }]}
            value={String(row.weight)}
            onChangeText={(text) => {
              if (text === '' || text === '0') {
                onUpdateRow(exerciseIdx, rowIdx, 'weight', 0);
              } else {
                const val = parseFloat(text);
                if (!isNaN(val)) onUpdateRow(exerciseIdx, rowIdx, 'weight', val);
              }
            }}
            keyboardType="decimal-pad"
            editable={!row.done}
            selectTextOnFocus
          />

          <TextInput
            style={[styles.loggerInput, { flex: 1 }]}
            value={String(row.reps)}
            onChangeText={(text) => {
              if (text === '' || text === '0') {
                onUpdateRow(exerciseIdx, rowIdx, 'reps', 0);
              } else {
                const val = parseInt(text);
                if (!isNaN(val)) onUpdateRow(exerciseIdx, rowIdx, 'reps', val);
              }
            }}
            keyboardType="numeric"
            editable={!row.done}
            selectTextOnFocus
          />

          <TouchableOpacity
            style={[styles.checkbox, row.done && styles.checkboxDone]}
            onPress={() => onToggleRow(exerciseIdx, rowIdx)}
          >
            <Text style={styles.checkboxText}></Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

// Duration Logger Component (weight/time instead of weight/reps)
function DurationLogger({ rows, exerciseIdx, onToggleRow, onUpdateRow }: LoggerProps) {
  return (
    <View style={styles.logger}>
      {/* Header Row */}
      <View style={styles.loggerHeaderRow}>
        <Text style={[styles.loggerHeaderText, { width: 40 }]}>#</Text>
        <Text style={[styles.loggerHeaderText, { flex: 1 }]}>Weight</Text>
        <Text style={[styles.loggerHeaderText, { flex: 1 }]}>Time (s)</Text>
        <View style={{ width: 48 }} />
      </View>

      {/* Data Rows */}
      {rows.map((row, rowIdx) => (
        <View
          key={row.id}
          style={[styles.loggerRow, row.done && styles.loggerRowDone]}
        >
          <Text style={[styles.loggerCellText, { width: 40 }]}>{rowIdx + 1}</Text>

          <TextInput
            style={[styles.loggerInput, { flex: 1 }]}
            value={String(row.weight)}
            onChangeText={(text) => {
              if (text === '' || text === '0') {
                onUpdateRow(exerciseIdx, rowIdx, 'weight', 0);
              } else {
                const val = parseFloat(text);
                if (!isNaN(val)) onUpdateRow(exerciseIdx, rowIdx, 'weight', val);
              }
            }}
            keyboardType="decimal-pad"
            editable={!row.done}
            selectTextOnFocus
          />

          <TextInput
            style={[styles.loggerInput, { flex: 1 }]}
            value={String(row.sec || 0)}
            onChangeText={(text) => {
              if (text === '' || text === '0') {
                onUpdateRow(exerciseIdx, rowIdx, 'sec', 0);
              } else {
                const val = parseInt(text);
                if (!isNaN(val)) onUpdateRow(exerciseIdx, rowIdx, 'sec', val);
              }
            }}
            keyboardType="numeric"
            editable={!row.done}
            selectTextOnFocus
          />

          <TouchableOpacity
            style={[styles.checkbox, row.done && styles.checkboxDone]}
            onPress={() => onToggleRow(exerciseIdx, rowIdx)}
          >
            <Text style={styles.checkboxText}></Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

// EMOM Logger Component (per-minute chips)
function EmomLogger({ rows, exerciseIdx, onToggleRow, onUpdateRow }: LoggerProps) {
  return (
    <View style={styles.logger}>
      <View style={styles.emomGrid}>
        {rows.map((row, rowIdx) => (
          <TouchableOpacity
            key={row.id}
            style={[styles.emomChip, row.done && styles.emomChipDone]}
            onPress={() => onToggleRow(exerciseIdx, rowIdx)}
          >
            <Text style={styles.emomChipLabel}>Min {rowIdx + 1}</Text>
            <Text style={styles.emomChipReps}>{row.reps}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// AMRAP Logger Component (single reps field)
interface AmrapLoggerProps {
  row: SetRow;
  exerciseIdx: number;
  onToggleRow: (exIdx: number, rowIdx: number) => void;
  onUpdateRow: (exIdx: number, rowIdx: number, field: 'weight' | 'reps' | 'sec', value: number) => void;
}

function AmrapLogger({ row, exerciseIdx, onToggleRow, onUpdateRow }: AmrapLoggerProps) {
  return (
    <View style={styles.logger}>
      <View style={styles.amrapContainer}>
        <Text style={styles.amrapLabel}>Reps / Rounds Completed</Text>
        <View style={styles.amrapInputRow}>
          <TextInput
            style={styles.amrapInput}
            value={row.reps > 0 ? String(row.reps) : ''}
            onChangeText={(text) => {
              if (text === '') {
                onUpdateRow(exerciseIdx, 0, 'reps', 0);
              } else {
                const val = parseInt(text);
                if (!isNaN(val)) onUpdateRow(exerciseIdx, 0, 'reps', val);
              }
            }}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor={Tokens.text.disabled}
            selectTextOnFocus
          />
          <TouchableOpacity
            style={[styles.amrapCheckbox, row.done && styles.amrapCheckboxDone]}
            onPress={() => onToggleRow(exerciseIdx, 0)}
          >
            <Text style={styles.amrapCheckboxText}></Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Tokens.bg.base,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.spacing.lg,
    paddingBottom: Tokens.spacing.md,
  },
  backButton: {
    fontSize: 28,
    color: Tokens.accent.primary,
    width: 32,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerEyebrow: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerTitle: {
    ...Typography.h3,
    marginTop: 2,
  },
  timerPill: {
    backgroundColor: Tokens.bg.elevated2,
    paddingHorizontal: Tokens.spacing.md,
    paddingVertical: Tokens.spacing.sm,
    borderRadius: Tokens.radius.pill,
  },
  timerPillRest: {
    backgroundColor: Tokens.accent.primary,
  },
  timerText: {
    fontFamily: 'monospace',
    fontSize: 14,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.primary,
  },
  timerTextRest: {
    color: '#FFFFFF',
  },

  // Progress Bar
  progressBarContainer: {
    height: 4,
    backgroundColor: Tokens.bg.elevated2,
    marginHorizontal: Tokens.layout.pageHorizontal,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Tokens.accent.primary,
  },

  // Scroll View
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingTop: Tokens.spacing.lg,
    paddingBottom: Tokens.layout.safeBottom + 100,
  },

  // Exercise Card
  exerciseCard: {
    marginBottom: Tokens.spacing.lg,
  },
  exerciseCardPartial: {
    borderWidth: 2,
    borderColor: Tokens.accent.primary,
  },
  exerciseCardDone: {
    opacity: 0.6,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Tokens.spacing.sm,
  },
  exerciseEyebrow: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  exerciseName: {
    ...Typography.h3,
  },
  typeChip: {
    backgroundColor: Tokens.bg.elevated3,
    borderRadius: Tokens.radius.pill,
    paddingHorizontal: Tokens.spacing.md,
    paddingVertical: 6,
  },
  typeChipText: {
    ...Typography.caption,
    color: Tokens.text.secondary,
    fontWeight: Tokens.fontWeight.semibold,
  },
  targetText: {
    ...Typography.bodySmall,
    fontFamily: 'monospace',
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.md,
  },

  // Logger
  logger: {
    marginTop: Tokens.spacing.sm,
  },
  loggerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.sm,
    marginBottom: Tokens.spacing.sm,
  },
  loggerHeaderText: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    fontWeight: Tokens.fontWeight.semibold,
    textTransform: 'uppercase',
  },
  loggerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.sm,
    marginBottom: Tokens.spacing.sm,
  },
  loggerRowDone: {
    opacity: 0.5,
  },
  loggerCellText: {
    ...Typography.body,
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  loggerInput: {
    ...Typography.body,
    fontFamily: 'monospace',
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.sm,
    paddingVertical: Tokens.spacing.sm,
    textAlign: 'center',
    color: Tokens.text.primary,
  },
  checkbox: {
    width: 48,
    height: 48,
    backgroundColor: Tokens.bg.elevated2,
    borderRadius: Tokens.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
  },
  checkboxText: {
    fontSize: 24,
    color: Tokens.accent.primary,
  },
  checkboxDone: {
    backgroundColor: Tokens.accent.primary,
    borderColor: Tokens.accent.primary,
  },

  // EMOM Grid
  emomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.md,
  },
  emomChip: {
    width: '18%',
    aspectRatio: 1,
    backgroundColor: Tokens.bg.elevated2,
    borderRadius: Tokens.radius.md,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Tokens.spacing.sm,
  },
  emomChipDone: {
    backgroundColor: Tokens.accent.soft,
    borderColor: Tokens.accent.primary,
  },
  emomChipLabel: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    fontSize: 10,
    textAlign: 'center',
  },
  emomChipReps: {
    ...Typography.body,
    fontFamily: 'monospace',
    fontWeight: Tokens.fontWeight.semibold,
    marginTop: 2,
  },

  // AMRAP
  amrapContainer: {
    padding: Tokens.spacing.lg,
    backgroundColor: Tokens.bg.elevated2,
    borderRadius: Tokens.radius.md,
  },
  amrapLabel: {
    ...Typography.bodySmall,
    color: Tokens.text.secondary,
    marginBottom: Tokens.spacing.md,
    textAlign: 'center',
  },
  amrapInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.md,
  },
  amrapInput: {
    ...Typography.h1,
    fontFamily: 'monospace',
    flex: 1,
    backgroundColor: Tokens.bg.base,
    borderWidth: 2,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.md,
    padding: Tokens.spacing.lg,
    textAlign: 'center',
    color: Tokens.text.primary,
  },
  amrapCheckbox: {
    width: 64,
    height: 64,
    backgroundColor: Tokens.accent.soft,
    borderRadius: Tokens.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Tokens.accent.primary,
  },
  amrapCheckboxDone: {
    backgroundColor: Tokens.accent.primary,
  },
  amrapCheckboxText: {
    fontSize: 32,
    color: Tokens.accent.primary,
  },

  // Finish CTA
  finishContainer: {
    position: 'absolute',
    bottom: Tokens.layout.safeBottom,
    left: Tokens.layout.pageHorizontal,
    right: Tokens.layout.pageHorizontal,
    backgroundColor: Tokens.bg.base,
    paddingTop: Tokens.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Tokens.border.separator,
    pointerEvents: 'box-none', // Allow touches to pass through to children
  },
  finishButton: {
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  finishButtonDone: {
    elevation: 8,
    shadowOpacity: 0.2,
  },
});
