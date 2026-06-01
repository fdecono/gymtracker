import {
  getDatabase,
  Plan,
  Section,
  PlanExercise,
  WorkoutItem,
  Workout,
  WorkoutSet,
  ExerciseLibraryItem,
  Exercise,
  Prescription,
  Session,
  SessionExercise,
  SetRow,
  boolToInt,
  intToBool,
  rxSummary,
  rxSetCount,
} from './database';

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
        exercises: exercises.map((ex) => {
          // V2: Reconstruct prescription from rx_* columns
          const prescription: Prescription = {
            type: ex.rx_type || 'sets',
            sets: ex.rx_sets || 3,
            reps: ex.rx_reps || 10,
            weight: ex.rx_weight || 0,
          };

          return {
            id: ex.id,
            sectionId: ex.section_id,
            exerciseId: ex.exercise_id,
            exerciseName: ex.exercise_name,
            orderIndex: ex.order_index,
            rx: prescription,
            notes: ex.notes,
            // Legacy fields (for backwards compatibility)
            targetSets: ex.rx_sets,
            targetReps: String(ex.rx_reps || 10),
            targetWeight: ex.rx_weight,
          } as any; // Cast to any for backwards compat
        }),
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
      exercises: exercises.map((ex) => {
        // V2: Reconstruct prescription from rx_* columns
        const prescription: Prescription = {
          type: ex.rx_type || 'sets',
          sets: ex.rx_sets || 3,
          reps: ex.rx_reps || 10,
          weight: ex.rx_weight || 0,
        };

        return {
          id: ex.id,
          sectionId: ex.section_id,
          exerciseId: ex.exercise_id,
          exerciseName: ex.exercise_name,
          orderIndex: ex.order_index,
          rx: prescription,
          notes: ex.notes,
          // Legacy fields (for backwards compatibility)
          targetSets: ex.rx_sets,
          targetReps: String(ex.rx_reps || 10),
          targetWeight: ex.rx_weight,
        } as any; // Cast to any for backwards compat
      }),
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
        // V2 schema: Store prescription based on type
        const rxType = 'rx' in exercise ? exercise.rx.type : 'sets';
        const rx = 'rx' in exercise ? exercise.rx : null;

        // Extract prescription fields based on type
        let rxSets = null, rxReps = null, rxWeight = null, rxBodyweight = 0, rxRamping = 0;
        let rxMinutes = null, rxRepsPerMin = null, rxEmomWeight = null;
        let rxDurationSets = null, rxHoldSec = null, rxDurationWeight = null, rxDurationBodyweight = 0;
        let rxCapMin = null, rxTarget = null;

        if (rx) {
          switch (rx.type) {
            case 'sets':
              rxSets = rx.sets;
              rxReps = rx.reps;
              rxWeight = rx.weight || null;
              rxBodyweight = boolToInt(rx.bodyweight || false);
              rxRamping = boolToInt(rx.ramping || false);
              break;
            case 'emom':
              rxMinutes = rx.minutes;
              rxRepsPerMin = rx.repsPerMin;
              rxEmomWeight = rx.weight || null;
              break;
            case 'duration':
              rxDurationSets = rx.sets;
              rxHoldSec = rx.holdSec;
              rxDurationWeight = rx.weight || null;
              rxDurationBodyweight = boolToInt(rx.bodyweight || false);
              break;
            case 'amrap':
              rxCapMin = rx.capMin;
              rxTarget = rx.target || null;
              break;
          }
        } else {
          // Legacy support: convert targetSets/targetReps/targetWeight
          rxSets = 'targetSets' in exercise ? exercise.targetSets : 3;
          rxReps = 'targetReps' in exercise ? parseInt(exercise.targetReps as string) || 10 : 10;
          rxWeight = 'targetWeight' in exercise ? exercise.targetWeight : 0;
        }

        db.runSync(
          `INSERT INTO plan_exercises (
            id, section_id, exercise_id, exercise_name, order_index,
            rx_type, rx_sets, rx_reps, rx_weight, rx_bodyweight, rx_ramping,
            rx_minutes, rx_reps_per_min, rx_emom_weight,
            rx_duration_sets, rx_hold_sec, rx_duration_weight, rx_duration_bodyweight,
            rx_cap_min, rx_target, notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            exercise.id,
            section.id,
            exercise.exerciseId,
            exercise.exerciseName,
            exercise.orderIndex,
            rxType,
            rxSets, rxReps, rxWeight, rxBodyweight, rxRamping,
            rxMinutes, rxRepsPerMin, rxEmomWeight,
            rxDurationSets, rxHoldSec, rxDurationWeight, rxDurationBodyweight,
            rxCapMin, rxTarget,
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

// ==================== EXERCISES ====================

/**
 * Get all exercises (built-in + custom for user)
 */
export function getExercises(userId: string): Exercise[] {
  const db = getDatabase();

  const exercises = db.getAllSync<any>(
    'SELECT * FROM exercise_library WHERE user_id IS NULL OR user_id = ? ORDER BY name ASC',
    [userId]
  );

  return exercises.map((ex) => ({
    id: ex.id,
    name: ex.name,
    muscle: ex.muscle,
    equipment: ex.equipment,
    isBodyweight: intToBool(ex.is_bodyweight),
    defaultRxType: ex.default_rx_type,
    notes: ex.notes,
    isCustom: intToBool(ex.is_custom),
    userId: ex.user_id,
    createdAt: ex.created_at,
  }));
}

/**
 * Get exercises filtered by muscle group
 */
export function getExercisesByMuscleGroup(
  userId: string,
  muscle: string
): Exercise[] {
  const db = getDatabase();

  const exercises = db.getAllSync<any>(
    'SELECT * FROM exercise_library WHERE (user_id IS NULL OR user_id = ?) AND muscle = ? ORDER BY name ASC',
    [userId, muscle]
  );

  return exercises.map((ex) => ({
    id: ex.id,
    name: ex.name,
    muscle: ex.muscle,
    equipment: ex.equipment,
    isBodyweight: intToBool(ex.is_bodyweight),
    defaultRxType: ex.default_rx_type,
    notes: ex.notes,
    isCustom: intToBool(ex.is_custom),
    userId: ex.user_id,
    createdAt: ex.created_at,
  }));
}

/**
 * Search exercises by name (case-insensitive)
 */
export function searchExercises(
  userId: string,
  query: string
): Exercise[] {
  const db = getDatabase();

  const exercises = db.getAllSync<any>(
    'SELECT * FROM exercise_library WHERE (user_id IS NULL OR user_id = ?) AND name LIKE ? ORDER BY name ASC',
    [userId, `%${query}%`]
  );

  return exercises.map((ex) => ({
    id: ex.id,
    name: ex.name,
    muscle: ex.muscle,
    equipment: ex.equipment,
    isBodyweight: intToBool(ex.is_bodyweight),
    defaultRxType: ex.default_rx_type,
    notes: ex.notes,
    isCustom: intToBool(ex.is_custom),
    userId: ex.user_id,
    createdAt: ex.created_at,
  }));
}

/**
 * Get a single exercise by ID
 */
export function getExerciseById(exerciseId: string): Exercise | null {
  const db = getDatabase();

  const exercise = db.getFirstSync<any>(
    'SELECT * FROM exercise_library WHERE id = ?',
    [exerciseId]
  );

  if (!exercise) {
    return null;
  }

  return {
    id: exercise.id,
    name: exercise.name,
    muscle: exercise.muscle,
    equipment: exercise.equipment,
    isBodyweight: intToBool(exercise.is_bodyweight),
    defaultRxType: exercise.default_rx_type,
    notes: exercise.notes,
    isCustom: intToBool(exercise.is_custom),
    userId: exercise.user_id,
    createdAt: exercise.created_at,
  };
}

/**
 * Save an exercise (create or update)
 */
export function saveExercise(exercise: Exercise): void {
  const db = getDatabase();

  try {
    db.runSync(
      `INSERT OR REPLACE INTO exercise_library (id, name, muscle, equipment, is_bodyweight, default_rx_type, notes, is_custom, user_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        exercise.id,
        exercise.name,
        exercise.muscle,
        exercise.equipment,
        boolToInt(exercise.isBodyweight),
        exercise.defaultRxType,
        exercise.notes ?? null,
        boolToInt(exercise.isCustom),
        exercise.userId ?? null,
        exercise.createdAt,
      ]
    );
  } catch (error) {
    console.error('Failed to save exercise:', error);
    console.error('Exercise data:', JSON.stringify(exercise, null, 2));
    throw error;
  }
}

/**
 * Delete a custom exercise
 */
export function deleteExercise(exerciseId: string): void {
  const db = getDatabase();
  db.runSync('DELETE FROM exercise_library WHERE id = ? AND is_custom = 1', [exerciseId]);
}

/**
 * Check if exercise name exists (for duplicate detection)
 */
export function checkExerciseNameExists(
  userId: string,
  name: string,
  excludeId?: string
): boolean {
  const db = getDatabase();

  const query = excludeId
    ? 'SELECT COUNT(*) as count FROM exercise_library WHERE (user_id IS NULL OR user_id = ?) AND LOWER(name) = LOWER(?) AND id != ?'
    : 'SELECT COUNT(*) as count FROM exercise_library WHERE (user_id IS NULL OR user_id = ?) AND LOWER(name) = LOWER(?)';

  const params = excludeId ? [userId, name, excludeId] : [userId, name];
  const result = db.getFirstSync<{ count: number }>(query, params);

  return (result?.count ?? 0) > 0;
}

// ==================== SESSIONS ====================

/**
 * Save a completed session to database
 */
export function saveSession(session: Session): void {
  const db = getDatabase();

  db.runSync(
    `INSERT OR REPLACE INTO sessions
     (id, workout_id, user_id, started_at, finished_at, date, duration_min, volume, pr_ex_ids, notes, synced)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      session.id,
      session.workoutId,
      session.userId,
      session.startedAt,
      session.finishedAt || null,
      session.date,
      session.durationMin || null,
      session.volume || null,
      session.prExIds ? JSON.stringify(session.prExIds) : null,
      session.notes || null,
      boolToInt(session.synced),
    ]
  );

  // Save session exercises
  session.exercises.forEach((exercise: SessionExercise) => {
    db.runSync(
      `INSERT OR REPLACE INTO session_exercises
       (id, session_id, item_id, exercise_id, exercise_name, order_index, rx_type, rx_data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        exercise.id,
        exercise.sessionId,
        exercise.itemId,
        exercise.exerciseId,
        exercise.exerciseName,
        exercise.orderIndex,
        exercise.rx.type,
        JSON.stringify(exercise.rx),
      ]
    );

    // Save set rows
    exercise.rows.forEach((row: SetRow) => {
      db.runSync(
        `INSERT OR REPLACE INTO set_rows
         (id, session_exercise_id, row_index, weight, reps, sec, done)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          row.id,
          exercise.id,
          row.i,
          row.weight,
          row.reps,
          row.sec || null,
          boolToInt(row.done),
        ]
      );
    });
  });
}

/**
 * Get all sessions for a user
 */
export function getSessions(userId: string): Session[] {
  const db = getDatabase();

  const sessions = db.getAllSync<any>(
    'SELECT * FROM sessions WHERE user_id = ? ORDER BY started_at DESC',
    [userId]
  );

  return sessions.map((sessionRow) => {
    const exercises = db.getAllSync<any>(
      'SELECT * FROM session_exercises WHERE session_id = ? ORDER BY order_index ASC',
      [sessionRow.id]
    );

    return {
      id: sessionRow.id,
      workoutId: sessionRow.workout_id,
      userId: sessionRow.user_id,
      startedAt: sessionRow.started_at,
      finishedAt: sessionRow.finished_at,
      date: sessionRow.date,
      durationMin: sessionRow.duration_min,
      volume: sessionRow.volume,
      prExIds: sessionRow.pr_ex_ids ? JSON.parse(sessionRow.pr_ex_ids) : undefined,
      notes: sessionRow.notes,
      synced: intToBool(sessionRow.synced),
      exercises: exercises.map((exRow) => {
        const rows = db.getAllSync<any>(
          'SELECT * FROM set_rows WHERE session_exercise_id = ? ORDER BY row_index ASC',
          [exRow.id]
        );

        // Parse prescription from JSON
        const rx: Prescription = JSON.parse(exRow.rx_data);

        return {
          id: exRow.id,
          sessionId: exRow.session_id,
          itemId: exRow.item_id,
          exerciseId: exRow.exercise_id,
          exerciseName: exRow.exercise_name,
          orderIndex: exRow.order_index,
          rx,
          rows: rows.map((rowData) => ({
            id: rowData.id,
            sessionExerciseId: rowData.session_exercise_id,
            i: rowData.row_index,
            weight: rowData.weight,
            reps: rowData.reps,
            sec: rowData.sec,
            done: intToBool(rowData.done),
          })),
        };
      }),
    };
  });
}

/**
 * Compute session metrics (volume, duration, PRs)
 */
export function computeSessionMetrics(session: Session): {
  durationMin: number;
  volume: number;
  totalSets: number;
  prCount: number;
} {
  // Duration in minutes
  const durationMs = (session.finishedAt || Date.now()) - session.startedAt;
  const durationMin = Math.round(durationMs / 1000 / 60);

  // Volume = Σ(weight × reps) for all completed rows
  let volume = 0;
  let totalSets = 0;

  session.exercises.forEach((exercise) => {
    exercise.rows.forEach((row) => {
      if (row.done) {
        volume += row.weight * row.reps;
        totalSets++;
      }
    });
  });

  // PR detection (simplified for MVP - just check if any new PRs)
  const prCount = 0; // TODO: Implement proper PR detection

  return {
    durationMin,
    volume: Math.round(volume),
    totalSets,
    prCount,
  };
}

/**
 * Detect PRs in a session (simplified MVP version)
 * Returns array of exercise IDs that set new PRs
 */
export function detectSessionPRs(session: Session, userId: string): string[] {
  const prExercises: string[] = [];

  // Get all previous sessions for comparison
  const previousSessions = getSessions(userId).filter((s) => s.id !== session.id);

  session.exercises.forEach((exercise) => {
    // Find best previous performance for this exercise
    let bestPrevious = 0;

    previousSessions.forEach((prevSession) => {
      const prevExercise = prevSession.exercises.find(
        (ex) => ex.exerciseId === exercise.exerciseId
      );

      if (prevExercise) {
        // Calculate max weight or total reps depending on type
        prevExercise.rows.forEach((row) => {
          if (row.done) {
            if (exercise.rx.type === 'sets' || exercise.rx.type === 'duration') {
              // For weighted exercises, compare max weight
              bestPrevious = Math.max(bestPrevious, row.weight);
            } else {
              // For EMOM/AMRAP, compare total reps
              bestPrevious = Math.max(bestPrevious, row.reps);
            }
          }
        });
      }
    });

    // Check if current session beats previous best
    let currentBest = 0;
    exercise.rows.forEach((row) => {
      if (row.done) {
        if (exercise.rx.type === 'sets' || exercise.rx.type === 'duration') {
          currentBest = Math.max(currentBest, row.weight);
        } else {
          currentBest = Math.max(currentBest, row.reps);
        }
      }
    });

    if (currentBest > bestPrevious && bestPrevious > 0) {
      prExercises.push(exercise.exerciseId);
    }
  });

  return prExercises;
}

// ==================== PROGRESS & ANALYTICS ====================

/**
 * Calculate estimated 1RM using Epley formula
 * e1RM = weight × (1 + reps/30)
 */
export function calculateE1RM(weight: number, reps: number): number {
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30));
}

/**
 * Get weekly volume data for chart (last N weeks)
 */
export function getWeeklyVolume(
  userId: string,
  weeks: number = 8
): Array<{ week: string; volume: number; weekStart: number }> {
  const sessions = getSessions(userId);
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;

  // Create week buckets
  const weekBuckets: Array<{ week: string; volume: number; weekStart: number }> = [];
  for (let i = weeks - 1; i >= 0; i--) {
    const weekStart = now - i * weekMs;
    const weekEnd = weekStart + weekMs;
    const weekLabel = `W${weeks - i}`;

    const weekSessions = sessions.filter(
      (s) => s.startedAt >= weekStart && s.startedAt < weekEnd
    );

    const totalVolume = weekSessions.reduce((sum, session) => {
      return sum + (session.volume || 0);
    }, 0);

    weekBuckets.push({
      week: weekLabel,
      volume: totalVolume,
      weekStart,
    });
  }

  return weekBuckets;
}

/**
 * Get exercise history with e1RM calculations
 */
export function getExerciseHistory(
  userId: string,
  exerciseId: string
): Array<{
  sessionId: string;
  date: string;
  timestamp: number;
  sets: Array<{ weight: number; reps: number; e1rm: number }>;
}> {
  const sessions = getSessions(userId);
  const history: Array<{
    sessionId: string;
    date: string;
    timestamp: number;
    sets: Array<{ weight: number; reps: number; e1rm: number }>;
  }> = [];

  sessions.forEach((session) => {
    const exercise = session.exercises.find((ex) => ex.exerciseId === exerciseId);
    if (exercise) {
      const sets = exercise.rows
        .filter((row) => row.done)
        .map((row) => ({
          weight: row.weight,
          reps: row.reps,
          e1rm: calculateE1RM(row.weight, row.reps),
        }));

      if (sets.length > 0) {
        history.push({
          sessionId: session.id,
          date: session.date,
          timestamp: session.startedAt,
          sets,
        });
      }
    }
  });

  return history.sort((a, b) => a.timestamp - b.timestamp);
}

/**
 * Get personal records for all exercises or specific exercise
 * Returns best performances by rep range (1RM, 3RM, 5RM, etc.)
 */
export function getPersonalRecords(
  userId: string,
  exerciseId?: string
): Array<{
  exerciseId: string;
  exerciseName: string;
  records: Array<{
    repRange: string; // '1RM', '3RM', '5RM', 'Volume'
    value: number;
    sessionId: string;
    date: string;
  }>;
}> {
  const db = getDatabase();
  const sessions = getSessions(userId);

  // Track best by exercise and rep range
  const prMap = new Map<
    string,
    {
      exerciseName: string;
      records: Map<
        string,
        { value: number; sessionId: string; date: string }
      >;
    }
  >();

  sessions.forEach((session) => {
    session.exercises.forEach((exercise) => {
      if (exerciseId && exercise.exerciseId !== exerciseId) return;

      if (!prMap.has(exercise.exerciseId)) {
        prMap.set(exercise.exerciseId, {
          exerciseName: exercise.exerciseName,
          records: new Map(),
        });
      }

      const exData = prMap.get(exercise.exerciseId)!;

      exercise.rows.forEach((row) => {
        if (!row.done) return;

        // Calculate e1RM for this set
        const e1rm = calculateE1RM(row.weight, row.reps);

        // Determine rep range
        let repRange: string;
        if (row.reps === 1) repRange = '1RM';
        else if (row.reps >= 2 && row.reps <= 3) repRange = '3RM';
        else if (row.reps >= 4 && row.reps <= 5) repRange = '5RM';
        else if (row.reps >= 6 && row.reps <= 8) repRange = '8RM';
        else repRange = '10RM+';

        // Update if this is a new PR
        const current = exData.records.get(repRange);
        if (!current || e1rm > current.value) {
          exData.records.set(repRange, {
            value: e1rm,
            sessionId: session.id,
            date: session.date,
          });
        }
      });

      // Track volume PR (total weight × reps in one session)
      const sessionVolume = exercise.rows
        .filter((r) => r.done)
        .reduce((sum, r) => sum + r.weight * r.reps, 0);

      const volumePR = exData.records.get('Volume');
      if (!volumePR || sessionVolume > volumePR.value) {
        exData.records.set('Volume', {
          value: sessionVolume,
          sessionId: session.id,
          date: session.date,
        });
      }
    });
  });

  // Convert map to array
  const result: Array<{
    exerciseId: string;
    exerciseName: string;
    records: Array<{
      repRange: string;
      value: number;
      sessionId: string;
      date: string;
    }>;
  }> = [];

  prMap.forEach((data, exId) => {
    const records: Array<{
      repRange: string;
      value: number;
      sessionId: string;
      date: string;
    }> = [];

    data.records.forEach((record, repRange) => {
      records.push({
        repRange,
        value: record.value,
        sessionId: record.sessionId,
        date: record.date,
      });
    });

    // Sort by rep range order
    const rangeOrder = ['1RM', '3RM', '5RM', '8RM', '10RM+', 'Volume'];
    records.sort((a, b) => {
      return rangeOrder.indexOf(a.repRange) - rangeOrder.indexOf(b.repRange);
    });

    result.push({
      exerciseId: exId,
      exerciseName: data.exerciseName,
      records,
    });
  });

  return result;
}
