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
import { Plan, Section, PlanExercise, Prescription, rxSummary } from '@/lib/database';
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
  prescription: Prescription;
}

const SECTION_KINDS = [
  { kind: 'warmup' as const, label: 'Warmup', name: 'Warmup' },
  { kind: 'power' as const, label: 'Power', name: 'Power' },
  { kind: 'main' as const, label: 'Main', name: 'Main' },
  { kind: 'aux' as const, label: 'Accessory', name: 'Accessory' },
];

export default function PlanBuilderScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    selectedExerciseId?: string;
    selectedExerciseName?: string;
    sectionId?: string;
    prescriptionData?: string;
    exerciseId?: string;
    planId?: string;
    planData?: string;
  }>();

  const [planName, setPlanName] = useState('');
  const [sections, setSections] = useState<BuilderSection[]>([]);
  const [expandedSectionKindId, setExpandedSectionKindId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);

  // Track processed exercises to avoid duplicates
  const processedExerciseRef = useRef<string | null>(null);
  const hasLoadedPlanRef = useRef(false);

  // Load existing plan data when in edit mode
  useEffect(() => {
    if (params.planData && params.planId && !hasLoadedPlanRef.current) {
      hasLoadedPlanRef.current = true;
      try {
        const plan: Plan = JSON.parse(params.planData);

        // Convert Plan sections to BuilderSections
        const builderSections: BuilderSection[] = plan.sections.map((section) => ({
          id: section.id,
          name: section.name,
          kind: section.kind,
          orderIndex: section.orderIndex,
          exercises: section.exercises.map((ex) => ({
            id: ex.id,
            exerciseId: ex.exerciseId,
            exerciseName: ex.exerciseName,
            orderIndex: ex.orderIndex,
            prescription: ex.rx,
          })),
        }));

        setPlanName(plan.name);
        setSections(builderSections);
        setIsEditMode(true);
        setEditingPlanId(params.planId);

        console.log('📝 Loaded plan for editing:', plan.name);
      } catch (error) {
        console.error('Failed to parse plan data:', error);
        Alert.alert('Error', 'Failed to load plan data');
      }
    }
  }, [params.planData, params.planId]);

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

  // Listen for prescription data from prescription-editor
  useEffect(() => {
    if (params.prescriptionData && params.sectionId && params.exerciseId) {
      try {
        const prescription = JSON.parse(params.prescriptionData) as Prescription;

        setSections((prev) =>
          prev.map((section) => {
            if (section.id === params.sectionId) {
              return {
                ...section,
                exercises: section.exercises.map((ex) =>
                  ex.id === params.exerciseId ? { ...ex, prescription } : ex
                ),
              };
            }
            return section;
          })
        );

        // Clear params
        router.setParams({
          prescriptionData: undefined,
          sectionId: undefined,
          exerciseId: undefined,
        });
      } catch (error) {
        console.error('Failed to parse prescription data:', error);
      }
    }
  }, [params.prescriptionData, params.sectionId, params.exerciseId]);

  const handleExerciseSelected = (
    sectionId: string,
    exerciseId: string,
    exerciseName: string
  ) => {
    const newExerciseId = `temp-ex-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setSections((prev) =>
      prev.map((section) => {
        if (section.id === sectionId) {
          return {
            ...section,
            exercises: [
              ...section.exercises,
              {
                id: newExerciseId,
                exerciseId,
                exerciseName,
                orderIndex: section.exercises.length,
                prescription: { type: 'sets', sets: 3, reps: 10, weight: 0, bodyweight: false },
              },
            ],
          };
        }
        return section;
      })
    );

    // Open prescription editor for the new exercise with default prescription
    const defaultPrescription = { type: 'sets', sets: 3, reps: 10, weight: 0, bodyweight: false };
    setTimeout(() => {
      router.push(
        `/prescription-editor?exerciseName=${encodeURIComponent(exerciseName)}&sectionId=${sectionId}&exerciseId=${newExerciseId}&existingRx=${encodeURIComponent(JSON.stringify(defaultPrescription))}`
      );
    }, 100);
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

  const handleEditPrescription = (sectionId: string, exercise: BuilderExercise) => {
    router.push(
      `/prescription-editor?exerciseName=${encodeURIComponent(exercise.exerciseName)}&sectionId=${sectionId}&exerciseId=${exercise.id}&existingRx=${encodeURIComponent(JSON.stringify(exercise.prescription))}`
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
    const planId = isEditMode && editingPlanId
      ? editingPlanId
      : `plan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const now = Date.now();

    const planSections: Section[] = sections.map((section, sectionIdx) => {
      // In edit mode, preserve existing section IDs; otherwise generate new ones
      const sectionId = section.id.startsWith('temp-')
        ? `section-${now}-${sectionIdx}`
        : section.id;

      const sectionExercises: PlanExercise[] = section.exercises.map((ex, exIdx) => ({
        // In edit mode, preserve existing exercise IDs; otherwise generate new ones
        id: ex.id.startsWith('temp-')
          ? `ex-${now}-s${sectionIdx}-e${exIdx}-${Math.random().toString(36).slice(2, 5)}`
          : ex.id,
        sectionId,
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        orderIndex: exIdx,
        rx: ex.prescription,
        notes: undefined,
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
            <Text style={Typography.h2}>{isEditMode ? 'Edit Plan' : 'New Plan'}</Text>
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

                        {/* Prescription Summary */}
                        <Card variant="elevated" style={styles.prescriptionSummary}>
                          <Text style={styles.prescriptionText}>
                            {rxSummary(exercise.prescription)}
                          </Text>
                        </Card>

                        {/* Edit Prescription Button */}
                        <Button
                          title="Edit Prescription"
                          onPress={() => handleEditPrescription(section.id, exercise)}
                          variant="ghost"
                          style={styles.editPrescriptionButton}
                        />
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
            title={isEditMode ? 'Update Plan' : 'Save Plan'}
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
  prescriptionSummary: {
    marginTop: Tokens.spacing.sm,
    padding: Tokens.spacing.md,
    backgroundColor: Tokens.bg.elevated2,
  },
  prescriptionText: {
    ...Typography.body,
    fontFamily: 'monospace',
    color: Tokens.accent.primary,
  },
  editPrescriptionButton: {
    marginTop: Tokens.spacing.sm,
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
