import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import {
  getExerciseById,
  saveExercise,
  deleteExercise,
  checkExerciseNameExists,
} from '@/lib/database-operations';
import { Exercise, Equipment, RxType } from '@/lib/database';
import { MUSCLE_GROUPS, MuscleGroup } from '@/constants/MuscleGroups';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Card } from '@/components/Card';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

export default function ExerciseFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();

  const [name, setName] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup>('Shoulders');
  const [equipment, setEquipment] = useState<Equipment>('Barbell');
  const [notes, setNotes] = useState('');
  const [isBodyweight, setIsBodyweight] = useState(false);
  const [defaultRxType, setDefaultRxType] = useState<RxType>('sets');
  const [showMusclePicker, setShowMusclePicker] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const isEdit = !!id;

  useEffect(() => {
    if (id) {
      loadExercise(id as string);
    }
  }, [id]);

  const loadExercise = (exerciseId: string) => {
    const exercise = getExerciseById(exerciseId);
    if (exercise) {
      setName(exercise.name);
      setMuscle(exercise.muscle as MuscleGroup);
      setEquipment(exercise.equipment);
      setNotes(exercise.notes || '');
      setIsBodyweight(exercise.isBodyweight);
      setDefaultRxType(exercise.defaultRxType);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = 'Exercise name is required';
    } else if (name.trim().length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    } else if (name.trim().length > 100) {
      newErrors.name = 'Name must be less than 100 characters';
    }

    if (notes.length > 500) {
      newErrors.notes = 'Notes must be less than 500 characters';
    }

    setErrors(newErrors);

    // Check for duplicate name (warning only)
    if (
      Object.keys(newErrors).length === 0 &&
      name.trim() &&
      checkExerciseNameExists('demo-user', name.trim(), id as string)
    ) {
      Alert.alert(
        'Similar Exercise Exists',
        'An exercise with a similar name already exists. Continue anyway?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Continue', onPress: () => handleSaveConfirmed() },
        ]
      );
      return false;
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validate()) {
      handleSaveConfirmed();
    }
  };

  const handleSaveConfirmed = () => {
    setLoading(true);

    try {
      const exercise: Exercise = {
        id: (id as string) || `exercise-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        name: name.trim(),
        muscle,
        equipment,
        isBodyweight,
        defaultRxType,
        notes: notes.trim() || undefined,
        isCustom: true,
        userId: 'demo-user',
        createdAt: Date.now(),
      };

      saveExercise(exercise);
      console.log('✅ Exercise saved successfully:', exercise.name);
      router.back();
    } catch (error) {
      console.error('Failed to save exercise:', error);
      Alert.alert('Error', 'Failed to save exercise. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Exercise',
      'Are you sure you want to delete this exercise? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            try {
              deleteExercise(id as string);
              router.back();
            } catch (error) {
              console.error('Failed to delete exercise:', error);
              Alert.alert('Error', 'Failed to delete exercise. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={Typography.h2}>{isEdit ? 'Edit Exercise' : 'New Exercise'}</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Form */}
          <Card style={styles.formCard}>
            <Input
              label="Exercise Name *"
              value={name}
              onChangeText={setName}
              placeholder="e.g., Bench Press"
              error={errors.name}
              autoCapitalize="words"
            />

            <View style={styles.fieldSpacing} />

            {/* Muscle Picker */}
            <Text style={styles.label}>Primary Muscle *</Text>
            <TouchableOpacity
              style={styles.pickerButton}
              onPress={() => setShowMusclePicker(!showMusclePicker)}
            >
              <Text style={styles.pickerButtonText}>{muscle}</Text>
              <Text style={styles.pickerButtonIcon}>{showMusclePicker ? '▲' : '▼'}</Text>
            </TouchableOpacity>

            {showMusclePicker && (
              <View style={styles.pickerOptions}>
                {MUSCLE_GROUPS.map((group) => (
                  <TouchableOpacity
                    key={group}
                    style={[
                      styles.pickerOption,
                      muscle === group && styles.pickerOptionActive,
                    ]}
                    onPress={() => {
                      setMuscle(group);
                      setShowMusclePicker(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerOptionText,
                        muscle === group && styles.pickerOptionTextActive,
                      ]}
                    >
                      {group}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.fieldSpacing} />

            <Input
              label="Notes (Optional)"
              value={notes}
              onChangeText={setNotes}
              placeholder="Add form cues or setup notes..."
              error={errors.notes}
              multiline
              numberOfLines={4}
            />
          </Card>

          {/* Actions */}
          <Button
            title={isEdit ? 'Save Changes' : 'Create Exercise'}
            onPress={handleSave}
            variant="primary"
            loading={loading}
            style={styles.saveButton}
          />

          {isEdit && (
            <Button
              title="Delete Exercise"
              onPress={handleDelete}
              variant="destructive"
              style={styles.deleteButton}
            />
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
    paddingTop: Tokens.spacing.lg,
    paddingBottom: Tokens.layout.safeBottom,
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

  // Form
  formCard: {
    marginBottom: Tokens.spacing.xl,
  },
  fieldSpacing: {
    height: Tokens.spacing.lg,
  },
  label: {
    ...Typography.label,
    marginBottom: Tokens.spacing.sm,
  },

  // Muscle Group Picker
  pickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Tokens.bg.elevated1,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.lg,
    paddingVertical: Tokens.spacing.md,
    minHeight: Tokens.layout.touchTargetGeneral,
  },
  pickerButtonText: {
    ...Typography.body,
    color: Tokens.text.primary,
  },
  pickerButtonIcon: {
    fontSize: 12,
    color: Tokens.text.tertiary,
  },
  pickerOptions: {
    marginTop: Tokens.spacing.sm,
    backgroundColor: Tokens.bg.elevated2,
    borderRadius: Tokens.radius.sm,
    borderWidth: 1,
    borderColor: Tokens.border.subtle,
    overflow: 'hidden',
  },
  pickerOption: {
    paddingHorizontal: Tokens.spacing.lg,
    paddingVertical: Tokens.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Tokens.border.separator,
  },
  pickerOptionActive: {
    backgroundColor: Tokens.accent.soft,
  },
  pickerOptionText: {
    ...Typography.body,
    color: Tokens.text.primary,
  },
  pickerOptionTextActive: {
    color: Tokens.accent.primary,
    fontWeight: Tokens.fontWeight.semibold,
  },

  // Buttons
  saveButton: {
    marginBottom: Tokens.spacing.md,
  },
  deleteButton: {
    marginTop: Tokens.spacing.md,
  },
});
