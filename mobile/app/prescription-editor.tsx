import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Prescription, RxType, rxSummary } from '@/lib/database';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

/**
 * Prescription Editor Modal
 * Allows user to select one of 4 prescription types and configure it
 *
 * Design spec: flows.md §3.2
 */

interface PrescriptionTypeOption {
  type: RxType;
  icon: string;
  label: string;
}

const PRESCRIPTION_TYPES: PrescriptionTypeOption[] = [
  { type: 'sets', icon: '', label: 'Sets × Reps' },
  { type: 'emom', icon: '', label: 'Interval' },
  { type: 'duration', icon: '', label: 'Duration' },
  { type: 'amrap', icon: '', label: 'AMRAP' },
];

export default function PrescriptionEditorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    exerciseName?: string;
    sectionId?: string;
    exerciseId?: string;
    // For editing existing prescription
    existingRx?: string; // JSON stringified Prescription
  }>();

  // Parse existing prescription if editing
  const existingPrescription = params.existingRx
    ? (JSON.parse(params.existingRx) as Prescription)
    : null;

  // State for prescription type
  const [rxType, setRxType] = useState<RxType>(existingPrescription?.type || 'sets');

  // State for Sets type
  const [sets, setSets] = useState(
    existingPrescription?.type === 'sets' && typeof existingPrescription.sets === 'number'
      ? existingPrescription.sets
      : 3
  );
  const [reps, setReps] = useState(
    existingPrescription?.type === 'sets' && typeof existingPrescription.reps === 'number'
      ? existingPrescription.reps
      : 10
  );
  const [weight, setWeight] = useState(
    existingPrescription?.type === 'sets' && typeof existingPrescription.weight === 'number'
      ? existingPrescription.weight
      : 0
  );
  const [bodyweight, setBodyweight] = useState(
    existingPrescription?.type === 'sets' ? existingPrescription.bodyweight || false : false
  );

  // State for EMOM type
  const [minutes, setMinutes] = useState(
    existingPrescription?.type === 'emom' && typeof existingPrescription.minutes === 'number'
      ? existingPrescription.minutes
      : 10
  );
  const [repsPerMin, setRepsPerMin] = useState(
    existingPrescription?.type === 'emom' && typeof existingPrescription.repsPerMin === 'number'
      ? existingPrescription.repsPerMin
      : 5
  );
  const [emomWeight, setEmomWeight] = useState(
    existingPrescription?.type === 'emom' && typeof existingPrescription.weight === 'number'
      ? existingPrescription.weight
      : 0
  );

  // State for Duration type
  const [durationSets, setDurationSets] = useState(
    existingPrescription?.type === 'duration' && typeof existingPrescription.sets === 'number'
      ? existingPrescription.sets
      : 3
  );
  const [holdSec, setHoldSec] = useState(
    existingPrescription?.type === 'duration' && typeof existingPrescription.holdSec === 'number'
      ? existingPrescription.holdSec
      : 30
  );
  const [durationWeight, setDurationWeight] = useState(
    existingPrescription?.type === 'duration' && typeof existingPrescription.weight === 'number'
      ? existingPrescription.weight
      : 0
  );
  const [durationBodyweight, setDurationBodyweight] = useState(
    existingPrescription?.type === 'duration' ? existingPrescription.bodyweight || false : false
  );

  // State for AMRAP type
  const [capMin, setCapMin] = useState(
    existingPrescription?.type === 'amrap' && typeof existingPrescription.capMin === 'number'
      ? existingPrescription.capMin
      : 10
  );
  const [target, setTarget] = useState(
    existingPrescription?.type === 'amrap' ? existingPrescription.target || '' : ''
  );

  // Build current prescription object for preview
  const getCurrentPrescription = (): Prescription => {
    switch (rxType) {
      case 'sets':
        return { type: 'sets', sets, reps, weight, bodyweight };
      case 'emom':
        return { type: 'emom', minutes, repsPerMin, weight: emomWeight || undefined };
      case 'duration':
        return {
          type: 'duration',
          sets: durationSets,
          holdSec,
          weight: durationWeight || undefined,
          bodyweight: durationBodyweight,
        };
      case 'amrap':
        return { type: 'amrap', capMin, target: target || undefined };
    }
  };

  const handleSave = () => {
    const prescription = getCurrentPrescription();

    // Navigate back with prescription data
    router.back();
    setTimeout(() => {
      router.setParams({
        prescriptionData: JSON.stringify(prescription),
        sectionId: params.sectionId,
        exerciseId: params.exerciseId,
      });
    }, 100);
  };

  const handleTypeSelect = (type: RxType) => {
    setRxType(type);
  };

  // Number stepper component
  const NumStep = ({
    label,
    value,
    onChange,
    step = 1,
    min = 0,
  }: {
    label: string;
    value: number;
    onChange: (val: number) => void;
    step?: number;
    min?: number;
  }) => {
    // Ensure value is always a valid number
    const safeValue = typeof value === 'number' && !isNaN(value) ? value : min;

    return (
      <View style={styles.numStepContainer}>
        <Text style={styles.numStepLabel}>{label}</Text>
        <View style={styles.numStepControls}>
          <TouchableOpacity
            style={styles.numStepButton}
            onPress={() => {
              const newValue = Math.max(min, safeValue - step);
              onChange(newValue);
            }}
          >
            <Text style={styles.numStepButtonText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.numStepValue}>{safeValue}</Text>
          <TouchableOpacity
            style={styles.numStepButton}
            onPress={() => {
              const newValue = safeValue + step;
              onChange(newValue);
            }}
          >
            <Text style={styles.numStepButtonText}>+</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.numStepStep}>±{step}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={Typography.h2} numberOfLines={1}>
            {params.exerciseName || 'Exercise'}
          </Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Type Selector - 2x2 Grid */}
          <Text style={styles.sectionTitle}>Prescription Type</Text>
          <View style={styles.typeGrid}>
            {PRESCRIPTION_TYPES.map((option) => (
              <TouchableOpacity
                key={option.type}
                style={[
                  styles.typeButton,
                  rxType === option.type && styles.typeButtonActive,
                ]}
                onPress={() => handleTypeSelect(option.type)}
              >
                <Text style={styles.typeIcon}>{option.icon}</Text>
                <Text
                  style={[
                    styles.typeLabel,
                    rxType === option.type && styles.typeLabelActive,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Live Preview */}
          <Card style={styles.previewCard}>
            <Text style={styles.previewLabel}>Preview:</Text>
            <Text style={styles.previewText}>{rxSummary(getCurrentPrescription())}</Text>
          </Card>

          {/* Type-Specific Fields */}
          <Text style={styles.sectionTitle}>Configuration</Text>

          {rxType === 'sets' && (
            <Card style={styles.fieldsCard}>
              <NumStep label="Sets" value={sets} onChange={setSets} step={1} />
              <NumStep label="Reps" value={reps} onChange={setReps} step={1} />
              <NumStep label="Weight (kg)" value={weight} onChange={setWeight} step={2.5} />

              {/* Bodyweight Toggle */}
              <TouchableOpacity
                style={styles.toggleRow}
                onPress={() => setBodyweight(!bodyweight)}
              >
                <Text style={styles.toggleLabel}>Bodyweight</Text>
                <View style={[styles.toggle, bodyweight && styles.toggleActive]}>
                  {bodyweight && <View style={styles.toggleDot} />}
                </View>
              </TouchableOpacity>
              {bodyweight && (
                <Text style={styles.toggleHint}>Weight field will be ignored</Text>
              )}
            </Card>
          )}

          {rxType === 'emom' && (
            <Card style={styles.fieldsCard}>
              <NumStep label="Minutes" value={minutes} onChange={setMinutes} step={1} />
              <NumStep
                label="Reps / min"
                value={repsPerMin}
                onChange={setRepsPerMin}
                step={1}
              />
              <NumStep
                label="Load (optional)"
                value={emomWeight}
                onChange={setEmomWeight}
                step={1}
              />
            </Card>
          )}

          {rxType === 'duration' && (
            <Card style={styles.fieldsCard}>
              <NumStep label="Sets" value={durationSets} onChange={setDurationSets} step={1} />
              <NumStep label="Hold (seconds)" value={holdSec} onChange={setHoldSec} step={5} />
              <NumStep
                label="Load (optional)"
                value={durationWeight}
                onChange={setDurationWeight}
                step={2.5}
              />

              {/* Bodyweight Toggle */}
              <TouchableOpacity
                style={styles.toggleRow}
                onPress={() => setDurationBodyweight(!durationBodyweight)}
              >
                <Text style={styles.toggleLabel}>Bodyweight</Text>
                <View style={[styles.toggle, durationBodyweight && styles.toggleActive]}>
                  {durationBodyweight && <View style={styles.toggleDot} />}
                </View>
              </TouchableOpacity>
              {durationBodyweight && (
                <Text style={styles.toggleHint}>Load will be ignored</Text>
              )}
            </Card>
          )}

          {rxType === 'amrap' && (
            <Card style={styles.fieldsCard}>
              <NumStep label="Time Cap (min)" value={capMin} onChange={setCapMin} step={1} />

              {/* Target Text Input */}
              <View style={styles.textInputContainer}>
                <Text style={styles.textInputLabel}>Target (optional)</Text>
                <TextInput
                  style={styles.textInput}
                  value={target}
                  onChangeText={setTarget}
                  placeholder='e.g., "3×12", "100 reps"'
                  placeholderTextColor={Tokens.text.disabled}
                />
                <Text style={styles.textInputHint}>
                  Describe the goal, e.g., "3 rounds of 12 reps"
                </Text>
              </View>
            </Card>
          )}

          <View style={{ height: Tokens.spacing.xl }} />
        </ScrollView>

        {/* Footer CTA */}
        <View style={styles.footer}>
          <Button title="Add to Workout" onPress={handleSave} variant="primary" fullWidth />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Tokens.bg.base,
  },
  content: {
    flex: 1,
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
  cancelButton: {
    ...Typography.body,
    color: Tokens.accent.primary,
  },

  // Scroll View
  scrollView: {
    flex: 1,
    paddingHorizontal: Tokens.layout.pageHorizontal,
  },

  // Section Title
  sectionTitle: {
    ...Typography.bodySmall,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: Tokens.spacing.lg,
    marginBottom: Tokens.spacing.md,
  },

  // Type Grid (2x2)
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Tokens.spacing.md,
  },
  typeButton: {
    width: '48%',
    backgroundColor: Tokens.bg.elevated1,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.md,
    padding: Tokens.spacing.lg,
    alignItems: 'center',
    gap: Tokens.spacing.sm,
  },
  typeButtonActive: {
    backgroundColor: Tokens.accent.soft,
    borderColor: Tokens.accent.primary,
  },
  typeIcon: {
    fontSize: 32,
  },
  typeLabel: {
    ...Typography.bodySmall,
    color: Tokens.text.secondary,
    textAlign: 'center',
  },
  typeLabelActive: {
    color: Tokens.accent.primary,
    fontWeight: Tokens.fontWeight.semibold,
  },

  // Preview Card
  previewCard: {
    marginTop: Tokens.spacing.lg,
    padding: Tokens.spacing.lg,
    backgroundColor: Tokens.bg.elevated2,
  },
  previewLabel: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    marginBottom: Tokens.spacing.xs,
  },
  previewText: {
    ...Typography.h3,
    fontFamily: 'monospace',
    color: Tokens.accent.primary,
  },

  // Fields Card
  fieldsCard: {
    padding: Tokens.spacing.lg,
    gap: Tokens.spacing.lg,
  },

  // NumStep Stepper
  numStepContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  numStepLabel: {
    ...Typography.body,
    color: Tokens.text.primary,
    flex: 1,
  },
  numStepControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.md,
  },
  numStepButton: {
    width: 44,
    height: 44,
    backgroundColor: Tokens.bg.elevated2,
    borderRadius: Tokens.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numStepButtonText: {
    fontSize: 24,
    color: Tokens.accent.primary,
    fontWeight: Tokens.fontWeight.semibold,
  },
  numStepValue: {
    ...Typography.h3,
    fontFamily: 'monospace',
    minWidth: 50,
    textAlign: 'center',
  },
  numStepStep: {
    ...Typography.caption,
    color: Tokens.text.disabled,
    width: 40,
    textAlign: 'right',
  },

  // Toggle
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Tokens.spacing.sm,
  },
  toggleLabel: {
    ...Typography.body,
    color: Tokens.text.primary,
  },
  toggle: {
    width: 51,
    height: 31,
    borderRadius: 16,
    backgroundColor: Tokens.bg.elevated3,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: Tokens.accent.primary,
    alignItems: 'flex-end',
  },
  toggleDot: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
  },
  toggleHint: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    fontStyle: 'italic',
    marginTop: -Tokens.spacing.sm,
  },

  // Text Input (for AMRAP target)
  textInputContainer: {
    gap: Tokens.spacing.sm,
  },
  textInputLabel: {
    ...Typography.body,
    color: Tokens.text.primary,
  },
  textInput: {
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    padding: Tokens.spacing.md,
    color: Tokens.text.primary,
    ...Typography.body,
  },
  textInputHint: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    fontStyle: 'italic',
  },

  // Footer
  footer: {
    paddingHorizontal: Tokens.layout.pageHorizontal,
    paddingBottom: Tokens.layout.safeBottom,
    paddingTop: Tokens.spacing.lg,
    backgroundColor: Tokens.bg.base,
    borderTopWidth: 1,
    borderTopColor: Tokens.border.separator,
  },
});
