import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { savePlan } from '@/lib/database-operations';
import { Plan, Section, PlanExercise } from '@/lib/database';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

// Builder-specific types (temporary structure while building)
interface BuilderSection {
  id: string;
  name: string;
  kind: 'warmup' | 'power' | 'main' | 'aux';
  orderIndex: number;
  exercises: BuilderExercise[];
}

interface BuilderExercise {
  id: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  targetSets: number | '';  // Allow empty string for better UX
  targetReps: string;
  targetWeight: number | null | '';  // Allow empty string for better UX
}

const SECTION_KINDS = [
  { kind: 'warmup' as const, label: '🔥 Warmup', name: 'Warmup' },
  { kind: 'power' as const, label: '⚡ Power', name: 'Power' },
  { kind: 'main' as const, label: '🏋️ Main', name: 'Main' },
  { kind: 'aux' as const, label: '➕ Accessory', name: 'Accessory' },
];

export default function PlanBuilderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    selectedExerciseId?: string;
    selectedExerciseName?: string;
    sectionId?: string;
  }>();

  const [planName, setPlanName] = useState('');
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [expandedSectionKindId, setExpandedSectionKindId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Track processed exercises to avoid duplicates
  const processedExerciseRef = useRef<string | null>(null);

  // Listen for exercise selection from exercise-picker
  useEffect(() => {
    if (params.selectedExerciseId && params.sectionId) {
      // Create stable key (without timestamp to avoid re-processing)
      const selectionKey = `${params.sectionId}-${params.selectedExerciseId}`;

      // Only process if we haven't seen this exact selection
      if (processedExerciseRef.current !== selectionKey) {
        processedExerciseRef.current = selectionKey;

        console.log('📝 Adding exercise to section:', selectionKey);

        handleExerciseSelected(
          params.sectionId,
          params.selectedExerciseId,
          params.selectedExerciseName || 'Unknown Exercise'
        );

        // Clear params to prevent re-processing
        router.setParams({
          selectedExerciseId: undefined,
          selectedExerciseName: undefined,
          sectionId: undefined,
        });
      }
    }
  }, [params.selectedExerciseId, params.sectionId, params.selectedExerciseName]);

  const handleExerciseSelected = (
    sectionId: string,
    exerciseId: string,
    exerciseName: string
  ) => {
    setSections((prev) =>
      prev.map((section) => {
        if (section.id === sectionId) {
          return {
            ...section,
            exercises: [
              ...section.exercises,
              {
                id: `temp-ex-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                exerciseId,
                exerciseName,
                orderIndex: section.exercises.length,
                targetSets: 3,
                targetReps: '10',
                targetWeight: null,
              },
            ],
          };
        }
        return section;
      })
    );
  };

  const handleAddSection = () => {
    const newSection: BuilderSection = {
      id: `temp-section-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: `Section ${sections.length + 1}`,
      kind: 'main',
      orderIndex: sections.length,
      exercises: [],
    };
    setSections([...sections, newSection]);
  };

  const handleDeleteSection = (sectionId: string) => {
    Alert.alert('Delete Section', 'Are you sure you want to delete this section?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setSections((prev) => prev.filter((s) => s.id !== sectionId));
        },
      },
    ]);
  };

  const handleUpdateSectionName = (sectionId: string, name: string) => {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, name } : s)));
  };

  const handleUpdateSectionKind = (sectionId: string, kind: BuilderSection['kind']) => {
    setSections((prev) => prev.map((s) => (s.id === sectionId ? { ...s, kind } : s)));
    setExpandedSectionKindId(null);
  };

  const handleAddExercise = (sectionId: string) => {
    router.push(`/exercise-picker?returnTo=plan-builder&sectionId=${sectionId}`);
  };

  const handleDeleteExercise = (sectionId: string, exerciseId: string) => {
    setSections((prev) =>
      prev.map((section) => {
        if (section.id === sectionId) {
          return {
            ...section,
            exercises: section.exercises.filter((ex) => ex.id !== exerciseId),
          };
        }
        return section;
      })
    );
  };

  const handleUpdateExercise = (
    sectionId: string,
    exerciseId: string,
    field: keyof BuilderExercise,
    value: any
  ) => {
    setSections((prev) =>
      prev.map((section) => {
        if (section.id === sectionId) {
          return {
            ...section,
            exercises: section.exercises.map((ex) =>
              ex.id === exerciseId ? { ...ex, [field]: value } : ex
            ),
          };
        }
        return section;
      })
    );
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!planName.trim()) {
      newErrors.planName = 'Plan name is required';
    } else if (planName.trim().length < 2) {
      newErrors.planName = 'Plan name must be at least 2 characters';
    } else if (planName.trim().length > 100) {
      newErrors.planName = 'Plan name must be less than 100 characters';
    }

    if (sections.length === 0) {
      newErrors.sections = 'Add at least one section to your plan';
    }

    sections.forEach((section) => {
      if (section.exercises.length === 0) {
        newErrors[`section-${section.id}`] = 'Add at least one exercise to this section';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const convertToPlan = (): Plan => {
    const planId = `plan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const now = Date.now();

    const planSections: Section[] = sections.map((section, sectionIdx) => {
      const sectionId = `section-${now}-${sectionIdx}`;

      const sectionExercises: PlanExercise[] = section.exercises.map((ex, exIdx) => ({
        // Make ID truly unique by including section and exercise indices
        id: `ex-${now}-s${sectionIdx}-e${exIdx}-${Math.random().toString(36).slice(2, 5)}`,
        sectionId,
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        orderIndex: exIdx,
        targetSets: ex.targetSets === '' ? 3 : ex.targetSets,  // Default to 3 if empty
        targetReps: ex.targetReps || '10',  // Default to '10' if empty
        targetWeight: ex.targetWeight === '' ? null : ex.targetWeight,  // Convert empty to null
        notes: null,
      }));

      return {
        id: sectionId,
        planId,
        name: section.name,
        kind: section.kind,
        rounds: undefined,
        time: undefined,
        notes: undefined,
        orderIndex: sectionIdx,
        exercises: sectionExercises,
      };
    });

    return {
      id: planId,
      userId: 'demo-user',
      name: planName.trim(),
      description: null,
      isActive: false,
      createdAt: now,
      updatedAt: now,
      sections: planSections,
    };
  };

  const handleSave = () => {
    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const plan = convertToPlan();
      savePlan(plan);
      router.back();
    } catch (error) {
      console.error('Failed to save plan:', error);
      Alert.alert('Error', 'Failed to save plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (planName.trim() || sections.length > 0) {
      Alert.alert(
        'Discard Changes',
        'Are you sure you want to discard this plan?',
        [
          { text: 'Keep Editing', style: 'cancel' },
          { text: 'Discard', style: 'destructive', onPress: () => router.back() },
        ]
      );
    } else {
      router.back();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleCancel}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={Typography.h2}>New Plan</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Plan Name */}
          <Input
            label="Plan Name *"
            value={planName}
            onChangeText={setPlanName}
            placeholder="e.g., Upper Body Day"
            error={errors.planName}
            autoCapitalize="words"
            style={styles.planNameInput}
          />

          {errors.sections && (
            <Text style={styles.errorText}>{errors.sections}</Text>
          )}

          {/* Sections */}
          {sections.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={[Typography.body, { textAlign: 'center' }]}>
                Your plan is empty. Add a section to get started.
              </Text>
            </Card>
          ) : (
            sections.map((section) => (
              <Card key={section.id} style={styles.sectionCard}>
                {/* Section Header */}
                <View style={styles.sectionHeader}>
                  <View style={{ flex: 1 }}>
                    <TextInput
                      style={styles.sectionNameInput}
                      value={section.name}
                      onChangeText={(text) => handleUpdateSectionName(section.id, text)}
                      placeholder="Section name"
                      placeholderTextColor={Tokens.text.disabled}
                    />
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDeleteSection(section.id)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteButtonText}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* Section Kind Picker */}
                <TouchableOpacity
                  style={styles.kindPickerButton}
                  onPress={() =>
                    setExpandedSectionKindId(
                      expandedSectionKindId === section.id ? null : section.id
                    )
                  }
                >
                  <Text style={styles.kindPickerButtonText}>
                    {SECTION_KINDS.find((k) => k.kind === section.kind)?.label}
                  </Text>
                  <Text style={styles.kindPickerIcon}>
                    {expandedSectionKindId === section.id ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>

                {expandedSectionKindId === section.id && (
                  <View style={styles.kindPickerOptions}>
                    {SECTION_KINDS.map((kindOption) => (
                      <TouchableOpacity
                        key={kindOption.kind}
                        style={[
                          styles.kindPickerOption,
                          section.kind === kindOption.kind && styles.kindPickerOptionActive,
                        ]}
                        onPress={() => handleUpdateSectionKind(section.id, kindOption.kind)}
                      >
                        <Text
                          style={[
                            styles.kindPickerOptionText,
                            section.kind === kindOption.kind && styles.kindPickerOptionTextActive,
                          ]}
                        >
                          {kindOption.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}

                {/* Exercises */}
                <View style={styles.exercisesContainer}>
                  {section.exercises.length === 0 ? (
                    <Text style={[Typography.bodySmall, { color: Tokens.text.tertiary }]}>
                      No exercises yet. Tap below to add one.
                    </Text>
                  ) : (
                    section.exercises.map((exercise) => (
                      <View key={exercise.id} style={styles.exerciseRow}>
                        <View style={styles.exerciseHeader}>
                          <Text style={styles.exerciseName}>{exercise.exerciseName}</Text>
                          <TouchableOpacity
                            onPress={() => handleDeleteExercise(section.id, exercise.id)}
                          >
                            <Text style={styles.exerciseDeleteText}>✕</Text>
                          </TouchableOpacity>
                        </View>

                        <View style={styles.exerciseInputs}>
                          {/* Sets */}
                          <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Sets</Text>
                            <TextInput
                              style={styles.numberInput}
                              value={exercise.targetSets === '' ? '' : String(exercise.targetSets)}
                              onChangeText={(text) => {
                                // Allow empty or valid number
                                if (text === '') {
                                  handleUpdateExercise(section.id, exercise.id, 'targetSets', '');
                                } else {
                                  const num = parseInt(text);
                                  if (!isNaN(num) && num > 0) {
                                    handleUpdateExercise(section.id, exercise.id, 'targetSets', num);
                                  }
                                }
                              }}
                              onBlur={() => {
                                // Set default if empty on blur
                                if (exercise.targetSets === '') {
                                  handleUpdateExercise(section.id, exercise.id, 'targetSets', 3);
                                }
                              }}
                              keyboardType="numeric"
                              placeholder="3"
                              placeholderTextColor={Tokens.text.disabled}
                            />
                          </View>

                          {/* Reps */}
                          <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Reps</Text>
                            <TextInput
                              style={styles.textInput}
                              value={exercise.targetReps}
                              onChangeText={(text) =>
                                handleUpdateExercise(
                                  section.id,
                                  exercise.id,
                                  'targetReps',
                                  text
                                )
                              }
                              placeholder="10"
                              placeholderTextColor={Tokens.text.disabled}
                            />
                          </View>

                          {/* Weight */}
                          <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Weight (kg)</Text>
                            <TextInput
                              style={styles.numberInput}
                              value={
                                exercise.targetWeight === ''
                                  ? ''
                                  : exercise.targetWeight
                                    ? String(exercise.targetWeight)
                                    : ''
                              }
                              onChangeText={(text) => {
                                // Allow empty, partial decimals, or valid numbers
                                if (text === '' || text === '.') {
                                  handleUpdateExercise(section.id, exercise.id, 'targetWeight', '');
                                } else {
                                  const num = parseFloat(text);
                                  if (!isNaN(num)) {
                                    handleUpdateExercise(section.id, exercise.id, 'targetWeight', num);
                                  }
                                }
                              }}
                              onBlur={() => {
                                // Set null if empty on blur
                                if (exercise.targetWeight === '') {
                                  handleUpdateExercise(section.id, exercise.id, 'targetWeight', null);
                                }
                              }}
                              keyboardType="decimal-pad"
                              placeholder="—"
                              placeholderTextColor={Tokens.text.disabled}
                            />
                          </View>
                        </View>
                      </View>
                    ))
                  )}
                </View>

                {errors[`section-${section.id}`] && (
                  <Text style={styles.errorText}>{errors[`section-${section.id}`]}</Text>
                )}

                {/* Add Exercise Button */}
                <Button
                  title="+ Add Exercise"
                  onPress={() => handleAddExercise(section.id)}
                  variant="ghost"
                  style={styles.addExerciseButton}
                />
              </Card>
            ))
          )}

          {/* Add Section Button */}
          <Button
            title="+ Add Section"
            onPress={handleAddSection}
            variant="secondary"
            style={styles.addSectionButton}
          />

          {/* Save Button */}
          <Button
            title="Save Plan"
            onPress={handleSave}
            variant="primary"
            loading={loading}
            style={styles.saveButton}
          />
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
    paddingTop: Tokens.spacing.lg,
    paddingBottom: Tokens.layout.safeBottom + 60,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.xl,
  },
  cancelButton: {
    ...Typography.body,
    color: Tokens.accent.primary,
  },

  // Plan Name
  planNameInput: {
    marginBottom: Tokens.spacing.lg,
  },

  // Empty State
  emptyCard: {
    marginTop: Tokens.spacing.lg,
    marginBottom: Tokens.spacing.lg,
  },

  // Section Card
  sectionCard: {
    marginBottom: Tokens.spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.md,
  },
  sectionNameInput: {
    ...Typography.h3,
    color: Tokens.text.primary,
    padding: 0,
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Tokens.bg.elevated3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: 16,
    color: Tokens.text.tertiary,
  },

  // Section Kind Picker
  kindPickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Tokens.bg.elevated2,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.lg,
    paddingVertical: Tokens.spacing.md,
    marginBottom: Tokens.spacing.md,
  },
  kindPickerButtonText: {
    ...Typography.body,
    color: Tokens.text.primary,
  },
  kindPickerIcon: {
    fontSize: 12,
    color: Tokens.text.tertiary,
  },
  kindPickerOptions: {
    marginBottom: Tokens.spacing.md,
    backgroundColor: Tokens.bg.elevated3,
    borderRadius: Tokens.radius.sm,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    overflow: 'hidden',
  },
  kindPickerOption: {
    paddingHorizontal: Tokens.spacing.lg,
    paddingVertical: Tokens.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Tokens.border.separator,
  },
  kindPickerOptionActive: {
    backgroundColor: Tokens.accent.soft,
  },
  kindPickerOptionText: {
    ...Typography.body,
    color: Tokens.text.primary,
  },
  kindPickerOptionTextActive: {
    color: Tokens.accent.primary,
    fontWeight: Tokens.fontWeight.semibold,
  },

  // Exercises
  exercisesContainer: {
    marginTop: Tokens.spacing.sm,
    marginBottom: Tokens.spacing.md,
  },
  exerciseRow: {
    marginBottom: Tokens.spacing.lg,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.sm,
  },
  exerciseName: {
    ...Typography.bodyLarge,
    fontWeight: Tokens.fontWeight.semibold,
  },
  exerciseDeleteText: {
    fontSize: 20,
    color: Tokens.text.tertiary,
  },
  exerciseInputs: {
    flexDirection: 'row',
    gap: Tokens.spacing.md,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
    marginBottom: 4,
  },
  numberInput: {
    ...Typography.body,
    backgroundColor: Tokens.bg.elevated3,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.md,
    paddingVertical: Tokens.spacing.sm,
    color: Tokens.text.primary,
    textAlign: 'center',
  },
  textInput: {
    ...Typography.body,
    backgroundColor: Tokens.bg.elevated3,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.md,
    paddingVertical: Tokens.spacing.sm,
    color: Tokens.text.primary,
    textAlign: 'center',
  },

  // Buttons
  addExerciseButton: {
    marginTop: Tokens.spacing.sm,
  },
  addSectionButton: {
    marginBottom: Tokens.spacing.lg,
  },
  saveButton: {
    marginBottom: Tokens.spacing.lg,
  },

  // Error
  errorText: {
    ...Typography.bodySmall,
    color: Tokens.status.error,
    marginTop: Tokens.spacing.sm,
  },
});
