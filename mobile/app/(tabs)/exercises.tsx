import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  SectionList,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { getExercises, searchExercises } from '@/lib/database-operations';
import { Exercise } from '@/lib/database';
import { MUSCLE_GROUPS, MUSCLE_GROUP_EMOJI, MuscleGroup } from '@/constants/MuscleGroups';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { Tokens } from '@/constants/Tokens';
import { Typography } from '@/constants/Typography';

export default function ExercisesScreen() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Reload exercises when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadExercises();
    }, [])
  );

  const loadExercises = () => {
    try {
      const allExercises = getExercises('demo-user');
      console.log('📋 Loaded exercises:', allExercises.length);
      console.log('First exercise:', allExercises[0]);
      setExercises(allExercises);
    } catch (error) {
      console.error('Failed to load exercises:', error);
    } finally {
      setLoading(false);
    }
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

  const handleAddExercise = () => {
    router.push('/exercise-form');
  };

  const handleExercisePress = (exercise: Exercise) => {
    router.push(`/exercise-form?id=${exercise.id}`);
  };

  // Group exercises by muscle group for section list
  const groupedExercises = MUSCLE_GROUPS.map((group) => ({
    title: group,
    data: exercises.filter((ex) => ex.muscle === group),
  })).filter((section) => section.data.length > 0);

  console.log('📊 Grouped exercises:', groupedExercises.map(g => `${g.title}: ${g.data.length}`).join(', '));

  const renderExerciseCard = (exercise: Exercise) => (
    <Card
      key={exercise.id}
      variant="default"
      onPress={() => handleExercisePress(exercise)}
      style={styles.exerciseCard}
    >
      <View style={styles.exerciseHeader}>
        <Text style={styles.exerciseName}>{exercise.name}</Text>
        {exercise.isCustom && (
          <View style={styles.customBadge}>
            <Text style={styles.customBadgeText}>CUSTOM</Text>
          </View>
        )}
      </View>

      <View style={styles.exerciseMeta}>
        <View style={styles.muscleBadge}>
          <Text style={styles.muscleBadgeText}>
            {MUSCLE_GROUP_EMOJI[exercise.muscle as MuscleGroup]} {exercise.muscle}
          </Text>
        </View>
        <Text style={styles.equipment}>• {exercise.equipment}</Text>
      </View>

      {exercise.notes && (
        <Text style={styles.description} numberOfLines={2}>
          {exercise.notes}
        </Text>
      )}
    </Card>
  );

  const renderSectionHeader = ({ section }: { section: { title: string } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionHeaderText}>
        {MUSCLE_GROUP_EMOJI[section.title as MuscleGroup]} {section.title}
      </Text>
    </View>
  );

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
      <View style={styles.content}>
        {/* Header */}
        <Text style={Typography.h1}>Exercises</Text>

        {/* Search Bar */}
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
              {!searchQuery && (
                <Text
                  style={[
                    Typography.bodySmall,
                    { textAlign: 'center', marginTop: Tokens.spacing.sm },
                  ]}
                >
                  Add your first exercise to get started
                </Text>
              )}
            </Card>
          }
        />

        {/* Floating Add Button */}
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={handleAddExercise}
          activeOpacity={0.8}
        >
          <Text style={styles.floatingButtonText}>+ Add Exercise</Text>
        </TouchableOpacity>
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
    paddingTop: Tokens.layout.safeTop,
  },
  searchInput: {
    marginTop: Tokens.spacing.lg,
    marginBottom: Tokens.spacing.lg,
  },
  listContent: {
    paddingBottom: Tokens.layout.safeBottom + Tokens.layout.bottomNavHeight + 60,
  },

  // Section Header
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
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Tokens.spacing.sm,
  },
  exerciseName: {
    ...Typography.h3,
    flex: 1,
  },
  customBadge: {
    backgroundColor: Tokens.accent.soft,
    borderRadius: Tokens.radius.sm,
    paddingHorizontal: Tokens.spacing.sm,
    paddingVertical: 2,
  },
  customBadgeText: {
    fontSize: 10,
    fontWeight: Tokens.fontWeight.semibold,
    color: Tokens.accent.primary,
    letterSpacing: 0.5,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Tokens.spacing.sm,
    marginBottom: Tokens.spacing.sm,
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
  description: {
    ...Typography.bodySmall,
    color: Tokens.text.tertiary,
  },

  // Empty State
  emptyCard: {
    marginTop: Tokens.spacing.xl,
  },

  // Floating Button
  floatingButton: {
    position: 'absolute',
    bottom: Tokens.layout.safeBottom + Tokens.layout.bottomNavHeight + 16,
    right: 16,
    backgroundColor: Tokens.accent.primary,
    borderRadius: Tokens.radius.pill,
    paddingHorizontal: Tokens.spacing.xl,
    paddingVertical: Tokens.spacing.md,
    ...Tokens.shadow.modal,
  },
  floatingButtonText: {
    ...Typography.button,
    color: Tokens.text.primary,
  },
});
