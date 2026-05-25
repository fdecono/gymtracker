import { getDatabase, Plan, Section, PlanExercise, Workout, WorkoutSet, boolToInt, intToBool } from './database';

/**
 * Database operations for plans, workouts, and other entities
 * Handles the conversion between nested objects and normalized SQLite tables
 */

// ==================== PLANS ====================

/**
 * Get all plans for a user with their sections and exercises
 */
export function getPlans(userId: string): Plan[] {
  const db = getDatabase();

  // Get all plans
  const plans = db.getAllSync<any>(
    'SELECT * FROM plans WHERE user_id = ? ORDER BY created_at DESC',
    [userId]
  );

  // For each plan, get sections and exercises
  return plans.map((plan) => {
    const sections = db.getAllSync<any>(
      'SELECT * FROM sections WHERE plan_id = ? ORDER BY order_index ASC',
      [plan.id]
    );

    const sectionsWithExercises = sections.map((section) => {
      const exercises = db.getAllSync<any>(
        'SELECT * FROM plan_exercises WHERE section_id = ? ORDER BY order_index ASC',
        [section.id]
      );

      return {
        id: section.id,
        planId: section.plan_id,
        name: section.name,
        kind: section.kind as Section['kind'],
        rounds: section.rounds,
        time: section.time,
        notes: section.notes,
        orderIndex: section.order_index,
        exercises: exercises.map((ex) => ({
          id: ex.id,
          sectionId: ex.section_id,
          exerciseId: ex.exercise_id,
          exerciseName: ex.exercise_name,
          orderIndex: ex.order_index,
          targetSets: ex.target_sets,
          targetReps: ex.target_reps,
          targetWeight: ex.target_weight,
          notes: ex.notes,
        })),
      };
    });

    return {
      id: plan.id,
      userId: plan.user_id,
      name: plan.name,
      description: plan.description,
      isActive: intToBool(plan.is_active),
      createdAt: plan.created_at,
      updatedAt: plan.updated_at,
      day: plan.day,
      sections: sectionsWithExercises,
    };
  });
}

/**
 * Get a single plan by ID with sections and exercises
 */
export function getPlanById(planId: string): Plan | null {
  const db = getDatabase();

  const plan = db.getFirstSync<any>(
    'SELECT * FROM plans WHERE id = ?',
    [planId]
  );

  if (!plan) {
    return null;
  }

  const sections = db.getAllSync<any>(
    'SELECT * FROM sections WHERE plan_id = ? ORDER BY order_index ASC',
    [plan.id]
  );

  const sectionsWithExercises = sections.map((section) => {
    const exercises = db.getAllSync<any>(
      'SELECT * FROM plan_exercises WHERE section_id = ? ORDER BY order_index ASC',
      [section.id]
    );

    return {
      id: section.id,
      planId: section.plan_id,
      name: section.name,
      kind: section.kind as Section['kind'],
      rounds: section.rounds,
      time: section.time,
      notes: section.notes,
      orderIndex: section.order_index,
      exercises: exercises.map((ex) => ({
        id: ex.id,
        sectionId: ex.section_id,
        exerciseId: ex.exercise_id,
        exerciseName: ex.exercise_name,
        orderIndex: ex.order_index,
        targetSets: ex.target_sets,
        targetReps: ex.target_reps,
        targetWeight: ex.target_weight,
        notes: ex.notes,
      })),
    };
  });

  return {
    id: plan.id,
    userId: plan.user_id,
    name: plan.name,
    description: plan.description,
    isActive: intToBool(plan.is_active),
    createdAt: plan.created_at,
    updatedAt: plan.updated_at,
    day: plan.day,
    sections: sectionsWithExercises,
  };
}

/**
 * Save a plan with all its sections and exercises
 */
export function savePlan(plan: Plan): void {
  const db = getDatabase();

  db.withTransactionSync(() => {
    // Insert plan
    db.runSync(
      `INSERT OR REPLACE INTO plans (id, user_id, name, description, is_active, created_at, updated_at, day)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        plan.id,
        plan.userId,
        plan.name,
        plan.description ?? null,
        boolToInt(plan.isActive),
        plan.createdAt,
        plan.updatedAt,
        plan.day ?? null,
      ]
    );

    // Delete existing sections and exercises (cascade will handle exercises)
    db.runSync('DELETE FROM sections WHERE plan_id = ?', [plan.id]);

    // Insert sections and exercises
    plan.sections.forEach((section) => {
      db.runSync(
        `INSERT INTO sections (id, plan_id, name, kind, rounds, time, notes, order_index)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          section.id,
          plan.id,
          section.name,
          section.kind,
          section.rounds ?? null,
          section.time ?? null,
          section.notes ?? null,
          section.orderIndex,
        ]
      );

      section.exercises.forEach((exercise) => {
        db.runSync(
          `INSERT INTO plan_exercises (id, section_id, exercise_id, exercise_name, order_index, target_sets, target_reps, target_weight, notes)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            exercise.id,
            section.id,
            exercise.exerciseId,
            exercise.exerciseName,
            exercise.orderIndex,
            exercise.targetSets,
            exercise.targetReps,
            exercise.targetWeight ?? null,
            exercise.notes ?? null,
          ]
        );
      });
    });
  });
}

/**
 * Delete a plan (cascade will delete sections and exercises)
 */
export function deletePlan(planId: string): void {
  const db = getDatabase();
  db.runSync('DELETE FROM plans WHERE id = ?', [planId]);
}

/**
 * Set a plan as active (and deactivate all others for the user)
 */
export function setActivePlan(userId: string, planId: string): void {
  const db = getDatabase();

  db.withTransactionSync(() => {
    // Deactivate all plans for user
    db.runSync('UPDATE plans SET is_active = 0 WHERE user_id = ?', [userId]);
    // Activate the selected plan
    db.runSync('UPDATE plans SET is_active = 1 WHERE id = ?', [planId]);
  });
}

// ==================== WORKOUTS ====================

/**
 * Get all workouts for a user with their sets
 */
export function getWorkouts(userId: string, limit?: number): Workout[] {
  const db = getDatabase();

  const query = limit
    ? 'SELECT * FROM workouts WHERE user_id = ? ORDER BY started_at DESC LIMIT ?'
    : 'SELECT * FROM workouts WHERE user_id = ? ORDER BY started_at DESC';

  const params = limit ? [userId, limit] : [userId];

  const workouts = db.getAllSync<any>(query, params);

  return workouts.map((workout) => {
    const sets = db.getAllSync<any>(
      'SELECT * FROM workout_sets WHERE workout_id = ? ORDER BY order_index ASC',
      [workout.id]
    );

    return {
      id: workout.id,
      userId: workout.user_id,
      planId: workout.plan_id,
      planName: workout.plan_name,
      startedAt: workout.started_at,
      completedAt: workout.completed_at,
      durationSeconds: workout.duration_seconds,
      notes: workout.notes,
      synced: intToBool(workout.synced),
      sets: sets.map((set) => ({
        id: set.id,
        workoutId: set.workout_id,
        exerciseId: set.exercise_id,
        exerciseName: set.exercise_name,
        orderIndex: set.order_index,
        reps: set.reps,
        weight: set.weight,
        rpe: set.rpe,
        isWarmup: intToBool(set.is_warmup),
        notes: set.notes,
      })),
    };
  });
}

/**
 * Get a single workout by ID with sets
 */
export function getWorkoutById(workoutId: string): Workout | null {
  const db = getDatabase();

  const workout = db.getFirstSync<any>(
    'SELECT * FROM workouts WHERE id = ?',
    [workoutId]
  );

  if (!workout) {
    return null;
  }

  const sets = db.getAllSync<any>(
    'SELECT * FROM workout_sets WHERE workout_id = ? ORDER BY order_index ASC',
    [workout.id]
  );

  return {
    id: workout.id,
    userId: workout.user_id,
    planId: workout.plan_id,
    planName: workout.plan_name,
    startedAt: workout.started_at,
    completedAt: workout.completed_at,
    durationSeconds: workout.duration_seconds,
    notes: workout.notes,
    synced: intToBool(workout.synced),
    sets: sets.map((set) => ({
      id: set.id,
      workoutId: set.workout_id,
      exerciseId: set.exercise_id,
      exerciseName: set.exercise_name,
      orderIndex: set.order_index,
      reps: set.reps,
      weight: set.weight,
      rpe: set.rpe,
      isWarmup: intToBool(set.is_warmup),
      notes: set.notes,
    })),
  };
}

/**
 * Save a workout with all its sets
 */
export function saveWorkout(workout: Workout): void {
  const db = getDatabase();

  db.withTransactionSync(() => {
    // Insert workout
    db.runSync(
      `INSERT OR REPLACE INTO workouts (id, user_id, plan_id, plan_name, started_at, completed_at, duration_seconds, notes, synced)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        workout.id,
        workout.userId,
        workout.planId,
        workout.planName,
        workout.startedAt,
        workout.completedAt,
        workout.durationSeconds,
        workout.notes,
        boolToInt(workout.synced),
      ]
    );

    // Delete existing sets
    db.runSync('DELETE FROM workout_sets WHERE workout_id = ?', [workout.id]);

    // Insert sets
    workout.sets.forEach((set) => {
      db.runSync(
        `INSERT INTO workout_sets (id, workout_id, exercise_id, exercise_name, order_index, reps, weight, rpe, is_warmup, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          set.id,
          workout.id,
          set.exerciseId,
          set.exerciseName,
          set.orderIndex,
          set.reps,
          set.weight,
          set.rpe,
          boolToInt(set.isWarmup),
          set.notes,
        ]
      );
    });
  });
}

/**
 * Delete a workout (cascade will delete sets)
 */
export function deleteWorkout(workoutId: string): void {
  const db = getDatabase();
  db.runSync('DELETE FROM workouts WHERE id = ?', [workoutId]);
}

/**
 * Get workouts for a specific date range
 */
export function getWorkoutsByDateRange(
  userId: string,
  startDate: number,
  endDate: number
): Workout[] {
  const db = getDatabase();

  const workouts = db.getAllSync<any>(
    'SELECT * FROM workouts WHERE user_id = ? AND started_at >= ? AND started_at <= ? ORDER BY started_at DESC',
    [userId, startDate, endDate]
  );

  return workouts.map((workout) => {
    const sets = db.getAllSync<any>(
      'SELECT * FROM workout_sets WHERE workout_id = ? ORDER BY order_index ASC',
      [workout.id]
    );

    return {
      id: workout.id,
      userId: workout.user_id,
      planId: workout.plan_id,
      planName: workout.plan_name,
      startedAt: workout.started_at,
      completedAt: workout.completed_at,
      durationSeconds: workout.duration_seconds,
      notes: workout.notes,
      synced: intToBool(workout.synced),
      sets: sets.map((set) => ({
        id: set.id,
        workoutId: set.workout_id,
        exerciseId: set.exercise_id,
        exerciseName: set.exercise_name,
        orderIndex: set.order_index,
        reps: set.reps,
        weight: set.weight,
        rpe: set.rpe,
        isWarmup: intToBool(set.is_warmup),
        notes: set.notes,
      })),
    };
  });
}
