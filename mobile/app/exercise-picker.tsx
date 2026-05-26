import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  SectionList,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { getExercises, searchExercises } from '@/lib/database-operations';
import { Exercise } from '@/lib/database';
import { MUSCLE_GROUPS, MUSCLE_GROUP_EMOJI, MuscleGroup } from '@/constants/MuscleGroups';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Button } from '@/components/Button';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

export default function ExercisePickerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ returnTo?: string; sectionId?: string }>();
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = () => {
    const allExercises = getExercises('demo-user');
    setExercises(allExercises);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length > 0) {
      const results = searchExercises('demo-user', query);
      setExercises(results);
    } else {
      loadExercises();
    }
  };

  const handleSelectExercise = (exercise: Exercise) => {
    setSelectedExercise(exercise);
  };

  const handleConfirm = () => {
    if (selectedExercise) {
      const sectionId = params.sectionId;

      if (sectionId) {
        console.log('✅ Exercise selected:', selectedExercise.name, 'for section:', sectionId);

        // Navigate back and pass params
        router.back();
        // Use a small delay to ensure navigation completes before setting params
        setTimeout(() => {
          router.setParams({
            selectedExerciseId: selectedExercise.id,
            selectedExerciseName: selectedExercise.name,
            sectionId: sectionId,
          });
        }, 100);
      } else {
        console.log('Selected exercise:', selectedExercise);
        router.back();
      }
    }
  };

  // Group exercises by muscle group
  const groupedExercises = MUSCLE_GROUPS.map((group) => ({
    title: group,
    data: exercises.filter((ex) => ex.muscle === group),
  })).filter((section) => section.data.length > 0);

  const renderExerciseCard = (exercise: Exercise) => (
    <Card
      key={exercise.id}
      variant="default"
      onPress={() => handleSelectExercise(exercise)}
      active={selectedExercise?.id === exercise.id}
      style={styles.exerciseCard}
    >
      <Text style={styles.exerciseName}>{exercise.name}</Text>
      <View style={styles.exerciseMeta}>
        <View style={styles.muscleBadge}>
          <Text style={styles.muscleBadgeText}>
            {MUSCLE_GROUP_EMOJI[exercise.muscle as MuscleGroup]} {exercise.muscle}
          </Text>
        </View>
        <Text style={styles.equipment}>• {exercise.equipment}</Text>
      </View>
    </Card>
  );

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>
        {MUSCLE_GROUP_EMOJI[section.title as MuscleGroup]} {section.title}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={Typography.h2}>Select Exercise</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* Search */}
        <Input
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder="Search exercises..."
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
        />

        {/* Exercise List */}
        <SectionList
          sections={groupedExercises}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => renderExerciseCard(item)}
          renderSectionHeader={renderSectionHeader}
          stickySectionHeadersEnabled={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Card style={styles.emptyCard}>
              <Text style={[Typography.body, { textAlign: 'center' }]}>
                {searchQuery ? 'No exercises found' : 'No exercises yet'}
              </Text>
            </Card>
          }
        />

        {/* Confirm Button */}
        {selectedExercise && (
          <View style={styles.confirmContainer}>
            <Button title="Add Exercise" onPress={handleConfirm} variant="primary" fullWidth />
          </View>
        )}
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
    paddingHorizontal: Tokens.layout.pageHorizontal,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Tokens.spacing.lg,
    marginBottom: Tokens.spacing.lg,
  },
  cancelButton: {
    ...Typography.body,
    color: Tokens.accent.primary,
  },

  // Search
  searchInput: {
    marginBottom: Tokens.spacing.lg,
  },

  // List
  listContent: {
    paddingBottom: Tokens.layout.safeBottom + 100,
  },
  sectionHeader: {
    paddingVertical: Tokens.spacing.md,
    backgroundColor: Tokens.bg.base,
  },
  sectionHeaderText: {
    ...Typography.bodySmall,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.text.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Exercise Card
  exerciseCard: {
    marginBottom: Tokens.spacing.md,
  },
  exerciseName: {
    ...Typography.h3,
    marginBottom: Tokens.spacing.sm,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.sm,
  },
  muscleBadge: {
    backgroundColor: Tokens.bg.elevated3,
    borderRadius: Tokens.radius.pill,
    paddingHorizontal: Tokens.spacing.sm,
    paddingVertical: 4,
  },
  muscleBadgeText: {
    fontSize: 12,
    color: Tokens.text.tertiary,
  },
  equipment: {
    ...Typography.caption,
    color: Tokens.text.tertiary,
  },

  // Empty State
  emptyCard: {
    marginTop: Tokens.spacing.xl,
  },

  // Confirm Button
  confirmContainer: {
    position: 'absolute',
    bottom: Tokens.layout.safeBottom,
    left: Tokens.layout.pageHorizontal,
    right: Tokens.layout.pageHorizontal,
    backgroundColor: Tokens.bg.base,
    paddingTop: Tokens.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Tokens.border.separator,
  },
});
