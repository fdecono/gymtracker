import { Plan, Exercise, Muscle, Equipment, Prescription, PlanExercise } from './database';
import { savePlan, saveExercise, getExercises, getPlans } from './database-operations';

/**
 * Seed exercise library with default exercises
 * Only seeds if library is empty
 */
export function seedExercises() {
  const userId = 'demo-user';
  const now = Date.now();

  // Check if exercises already exist
  const existing = getExercises(userId);
  if (existing.length > 0) {
    console.log('📚 Exercise library already populated, skipping seed');
    return;
  }

  console.log('🌱 Seeding exercise library...');

  // Helper to map user's muscle names to our Muscle type
  const mapMuscle = (muscle: string): Muscle => {
    const muscleMap: Record<string, Muscle> = {
      'Legs': 'Legs',
      'Chest': 'Chest',
      'Shoulders': 'Shoulders',
      'Back': 'Back',
      'Arms': 'Arms',
      'Core': 'Core',
      'Full Body': 'Full body',
    };
    return muscleMap[muscle] || 'Full body';
  };

  // Default equipment - most exercises use barbell or bodyweight
  const getEquipment = (name: string): Equipment => {
    if (name.includes('Medicine Ball')) return 'Med ball';
    if (name.includes('Kettlebell')) return 'Kettlebell';
    if (name.includes('Cable')) return 'Cable';
    if (name.includes('Machine') || name.includes('Soleus Machine')) return 'Machine';
    if (name.includes('Sled') || name.includes('Air Bike') || name.includes('Rowing') || name.includes('Treadmill')) return 'Other';
    if (name.includes('Ring')) return 'Rings';
    if (name.includes('Smith')) return 'Machine';
    if (name.includes('Landmine')) return 'Barbell';
    // Bodyweight exercises
    if (name.includes('Push Up') || name.includes('Pull Up') || name.includes('Chin Up') ||
        name.includes('Dips') || name.includes('Handstand') || name.includes('L-Sit') ||
        name.includes('Plank') || name.includes('Bridge') || name.includes('Split') ||
        name.includes('Stretch') || name.includes('Stance') || name.includes('Nordic') ||
        name.includes('Skipping') || name.includes('Pogo') || name.includes('Jump') ||
        name.includes('Sprint') || name.includes('Hang')) {
      return 'Bodyweight';
    }
    return 'Barbell'; // Default for barbell exercises
  };

  // Exercise seed data
  const exercises: Array<{name: string; muscle: string}> = [
    // Legs
    {name: 'Back Squat', muscle: 'Legs'},
    {name: 'Front Squat', muscle: 'Legs'},
    {name: 'Overhead Squat', muscle: 'Full Body'},
    {name: 'VMO Squat', muscle: 'Legs'},
    {name: 'Sissy Squat', muscle: 'Legs'},
    {name: 'Split Squat', muscle: 'Legs'},
    {name: 'Deadlift RDL', muscle: 'Legs'},
    {name: 'Nordic Curls', muscle: 'Legs'},
    {name: 'Jefferson Curl', muscle: 'Back'},
    {name: 'Good Mornings', muscle: 'Legs'},
    {name: 'Sled Push/Pull', muscle: 'Full Body'},
    {name: 'Sprints', muscle: 'Legs'},
    {name: 'Air Bike Sprints', muscle: 'Full Body'},
    {name: 'Skippings', muscle: 'Legs'},
    {name: 'Pogos', muscle: 'Legs'},
    {name: 'Single Leg Jumps', muscle: 'Legs'},
    {name: 'Triple Jumps', muscle: 'Legs'},
    {name: 'Kneeling Jumps', muscle: 'Legs'},
    {name: 'Powerplus Box Jumps', muscle: 'Full Body'},

    // Chest
    {name: 'Bench Press', muscle: 'Chest'},
    {name: 'Incline Bench Press', muscle: 'Chest'},
    {name: 'Dips', muscle: 'Chest'},
    {name: 'Push Ups', muscle: 'Chest'},
    {name: 'Deep Box Push Ups', muscle: 'Chest'},
    {name: 'Clap Push Ups', muscle: 'Chest'},
    {name: 'Decline Push Ups', muscle: 'Chest'},

    // Shoulders
    {name: 'Military Press', muscle: 'Shoulders'},
    {name: 'Handstand Push Ups', muscle: 'Shoulders'},
    {name: 'Handstands', muscle: 'Shoulders'},
    {name: 'Drop Catch Rebounds', muscle: 'Shoulders'},
    {name: 'Medicine Ball Wall Slams', muscle: 'Shoulders'},
    {name: 'Medicine Ball Floor Slams', muscle: 'Shoulders'},
    {name: 'Snatch', muscle: 'Full Body'},
    {name: 'Kettlebell Swings', muscle: 'Full Body'},
    {name: 'Trap 3 Raises', muscle: 'Shoulders'},
    {name: 'External Rotations', muscle: 'Shoulders'},

    // Back
    {name: 'Pull Ups', muscle: 'Back'},
    {name: 'Ring Pull Ups', muscle: 'Back'},
    {name: 'Chin Ups', muscle: 'Back'},
    {name: 'Rowing Machine', muscle: 'Back'},
    {name: 'Pullover', muscle: 'Back'},
    {name: 'Skin The Cat', muscle: 'Back'},
    {name: 'German Hang', muscle: 'Back'},
    {name: 'Back Bridge', muscle: 'Back'},

    // Arms
    {name: 'Smith Curls', muscle: 'Arms'},

    // Core
    {name: 'L-Sit', muscle: 'Core'},
    {name: 'Copenhagen Plank', muscle: 'Core'},
    {name: 'QL Raises', muscle: 'Core'},
    {name: 'Medicine Ball Side Rotations', muscle: 'Core'},
    {name: 'Decline Sit Ups', muscle: 'Core'},
    {name: 'Medicine Ball Abs', muscle: 'Core'},
    {name: 'Landmine Core Rotations', muscle: 'Core'},

    // Legs (continued)
    {name: 'Horse Stance', muscle: 'Legs'},
    {name: 'Tibialis Raises', muscle: 'Legs'},
    {name: 'Soleus Machine Raises', muscle: 'Legs'},
    {name: 'Cable Hamstring Curls', muscle: 'Legs'},
    {name: 'Grahammer Raises', muscle: 'Core'},
    {name: 'Front Split Stretch', muscle: 'Legs'},
    {name: 'Pigeon Stretch', muscle: 'Legs'},
    {name: 'Butterfly Stretch', muscle: 'Legs'},

    // Cardio
    {name: 'Interval Treadmill Runs', muscle: 'Legs'},
  ];

  // Create exercise objects
  exercises.forEach((ex, index) => {
    const equipment = getEquipment(ex.name);
    const isBodyweight = equipment === 'Bodyweight';

    const exercise: Exercise = {
      id: `seed-ex-${index + 1}`,
      name: ex.name,
      muscle: mapMuscle(ex.muscle),
      equipment,
      isBodyweight,
      defaultRxType: 'sets',
      notes: undefined,
      isCustom: false,
      userId,
      createdAt: now,
    };

    try {
      saveExercise(exercise);
    } catch (error) {
      console.error(`Failed to save exercise: ${ex.name}`, error);
    }
  });

  console.log(`✅ Seeded ${exercises.length} exercises to library`);
}

/**
 * Sample workout data for testing
 * Based on design spec sample data
 */
export function seedDatabase() {
  const userId = 'demo-user';
  const now = Date.now();

  // Sample Plan 1: Día 22 — Press Militar Max + Rings + Dips
  const plan1: Plan = {
    id: 'plan-1',
    userId,
    name: 'Press Militar Max + Rings + Dips',
    description: null,
    isActive: true, // Today's plan
    createdAt: now - 1000 * 60 * 60 * 24 * 5, // 5 days ago
    updatedAt: now,
    day: 22,
    sections: [
      {
        id: 'section-1-1',
        planId: 'plan-1',
        name: 'Entrada',
        kind: 'warmup',
        rounds: 2,
        orderIndex: 0,
        exercises: [
          {
            id: 'exercise-1-1-1',
            sectionId: 'section-1-1',
            exerciseId: 'shoulder-mobility',
            exerciseName: 'Shoulder Mobility',
            orderIndex: 0,
            targetSets: 2,
            targetReps: '10',
            targetWeight: null,
            notes: null,
          },
        ],
      },
      {
        id: 'section-1-2',
        planId: 'plan-1',
        name: 'Potencia',
        kind: 'power',
        orderIndex: 1,
        exercises: [
          {
            id: 'exercise-1-2-1',
            sectionId: 'section-1-2',
            exerciseId: 'press-militar',
            exerciseName: 'Press Militar',
            orderIndex: 0,
            targetSets: 5,
            targetReps: '3',
            targetWeight: 50,
            notes: 'Max effort',
          },
        ],
      },
      {
        id: 'section-1-3',
        planId: 'plan-1',
        name: 'Principal',
        kind: 'main',
        orderIndex: 2,
        exercises: [
          {
            id: 'exercise-1-3-1',
            sectionId: 'section-1-3',
            exerciseId: 'ring-dips',
            exerciseName: 'Ring Dips',
            orderIndex: 0,
            targetSets: 4,
            targetReps: '8-10',
            targetWeight: null,
            notes: null,
          },
          {
            id: 'exercise-1-3-2',
            sectionId: 'section-1-3',
            exerciseId: 'ring-rows',
            exerciseName: 'Ring Rows',
            orderIndex: 1,
            targetSets: 4,
            targetReps: '10-12',
            targetWeight: null,
            notes: null,
          },
        ],
      },
      {
        id: 'section-1-4',
        planId: 'plan-1',
        name: 'Complementarios',
        kind: 'aux',
        orderIndex: 3,
        exercises: [
          {
            id: 'exercise-1-4-1',
            sectionId: 'section-1-4',
            exerciseId: 'lateral-raises',
            exerciseName: 'Lateral Raises',
            orderIndex: 0,
            targetSets: 3,
            targetReps: '15',
            targetWeight: 8,
            notes: null,
          },
        ],
      },
    ],
  };

  // Sample Plan 2: Día 19 — Sentadilla Heavy + Pull
  const plan2: Plan = {
    id: 'plan-2',
    userId,
    name: 'Sentadilla Heavy + Pull',
    description: null,
    isActive: false,
    createdAt: now - 1000 * 60 * 60 * 24 * 8, // 8 days ago
    updatedAt: now - 1000 * 60 * 60 * 24 * 3, // Last done 3 days ago
    day: 19,
    sections: [
      {
        id: 'section-2-1',
        planId: 'plan-2',
        name: 'Entrada',
        kind: 'warmup',
        rounds: 2,
        orderIndex: 0,
        exercises: [
          {
            id: 'exercise-2-1-1',
            sectionId: 'section-2-1',
            exerciseId: 'leg-swings',
            exerciseName: 'Leg Swings',
            orderIndex: 0,
            targetSets: 2,
            targetReps: '10',
            targetWeight: null,
            notes: null,
          },
        ],
      },
      {
        id: 'section-2-2',
        planId: 'plan-2',
        name: 'Potencia',
        kind: 'power',
        orderIndex: 1,
        exercises: [
          {
            id: 'exercise-2-2-1',
            sectionId: 'section-2-2',
            exerciseId: 'back-squat',
            exerciseName: 'Back Squat',
            orderIndex: 0,
            targetSets: 5,
            targetReps: '5',
            targetWeight: 100,
            notes: 'Heavy singles',
          },
        ],
      },
      {
        id: 'section-2-3',
        planId: 'plan-2',
        name: 'Principal',
        kind: 'main',
        orderIndex: 2,
        exercises: [
          {
            id: 'exercise-2-3-1',
            sectionId: 'section-2-3',
            exerciseId: 'pullups',
            exerciseName: 'Pull-ups',
            orderIndex: 0,
            targetSets: 4,
            targetReps: '8',
            targetWeight: null,
            notes: null,
          },
          {
            id: 'exercise-2-3-2',
            sectionId: 'section-2-3',
            exerciseId: 'romanian-deadlift',
            exerciseName: 'Romanian Deadlift',
            orderIndex: 1,
            targetSets: 3,
            targetReps: '8-10',
            targetWeight: 80,
            notes: null,
          },
        ],
      },
    ],
  };

  // Sample Plan 3: Día 16 — Bench + Row + Carry
  const plan3: Plan = {
    id: 'plan-3',
    userId,
    name: 'Bench + Row + Carry',
    description: null,
    isActive: false,
    createdAt: now - 1000 * 60 * 60 * 24 * 12, // 12 days ago
    updatedAt: now - 1000 * 60 * 60 * 24 * 6, // Last done 6 days ago
    day: 16,
    sections: [
      {
        id: 'section-3-1',
        planId: 'plan-3',
        name: 'Entrada',
        kind: 'warmup',
        rounds: 2,
        orderIndex: 0,
        exercises: [
          {
            id: 'exercise-3-1-1',
            sectionId: 'section-3-1',
            exerciseId: 'push-ups',
            exerciseName: 'Push-ups',
            orderIndex: 0,
            targetSets: 2,
            targetReps: '10',
            targetWeight: null,
            notes: null,
          },
        ],
      },
      {
        id: 'section-3-2',
        planId: 'plan-3',
        name: 'Principal',
        kind: 'main',
        orderIndex: 1,
        exercises: [
          {
            id: 'exercise-3-2-1',
            sectionId: 'section-3-2',
            exerciseId: 'bench-press',
            exerciseName: 'Bench Press',
            orderIndex: 0,
            targetSets: 4,
            targetReps: '8',
            targetWeight: 80,
            notes: null,
          },
          {
            id: 'exercise-3-2-2',
            sectionId: 'section-3-2',
            exerciseId: 'barbell-row',
            exerciseName: 'Barbell Row',
            orderIndex: 1,
            targetSets: 4,
            targetReps: '10',
            targetWeight: 60,
            notes: null,
          },
        ],
      },
      {
        id: 'section-3-3',
        planId: 'plan-3',
        name: 'Complementarios',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          {
            id: 'exercise-3-3-1',
            sectionId: 'section-3-3',
            exerciseId: 'farmers-carry',
            exerciseName: 'Farmer\'s Carry',
            orderIndex: 0,
            targetSets: 3,
            targetReps: '40m',
            targetWeight: 32,
            notes: 'Per hand',
          },
        ],
      },
    ],
  };

  // Save all plans to database
  console.log('🌱 Seeding database with sample plans...');
  savePlan(plan1);
  savePlan(plan2);
  savePlan(plan3);
  console.log('✅ Database seeded successfully!');
}

/**
 * Seed 10 curated workout routines
 * Idempotent: only seeds if workouts don't already exist
 */
export function seedWorkoutRoutines() {
  const userId = 'demo-user';
  const now = Date.now();

  // Check if workout routines already exist
  const existing = getPlans(userId);
  const workoutNames = [
    'DAY 1 — Back Squat Max',
    'DAY 2 — Bench Press Max',
    'DAY 3 — Overhead Squat',
    'DAY 4 — Dips Volume',
    'DAY 5 — Sprint Power',
    'DAY 6 — Back Squat EMOM',
    'DAY 7 — Bench Press EMOM',
    'DAY 8 — Overhead Squat Volume',
    'DAY 9 — Dips Volume Heavy',
    'DAY 10 — Snatch Power',
  ];

  const alreadySeeded = existing.some(p => workoutNames.includes(p.name));
  if (alreadySeeded) {
    console.log('🏋️ Workout routines already seeded, skipping');
    return;
  }

  console.log('🌱 Seeding 10 workout routines...');

  // Helper to find exercise ID by name (normalized matching)
  const exercises = getExercises(userId);
  const findExercise = (name: string): { id: string; name: string } | undefined => {
    const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const match = exercises.find(ex =>
      ex.name.toLowerCase().replace(/[^a-z0-9]/g, '').includes(normalized) ||
      normalized.includes(ex.name.toLowerCase().replace(/[^a-z0-9]/g, ''))
    );
    return match ? { id: `ex-${match.id}`, name: match.name } : undefined;
  };

  // Helper to create exercise with prescription
  const createExercise = (
    sectionId: string,
    orderIndex: number,
    exerciseName: string,
    rx: Prescription,
    notes?: string
  ): PlanExercise => {
    const exercise = findExercise(exerciseName);
    if (!exercise) {
      console.warn(`⚠️  Exercise not found: ${exerciseName}`);
    }
    return {
      id: `${sectionId}-ex-${orderIndex}`,
      sectionId,
      exerciseId: exercise?.id || `unknown-${orderIndex}`,
      exerciseName: exercise?.name || exerciseName,
      orderIndex,
      rx,
      notes,
    };
  };

  // DAY 1 — Back Squat Max
  const day1: Plan = {
    id: 'workout-day1',
    userId,
    name: 'DAY 1 — Back Squat Max',
    description: null,
    isActive: false,
    createdAt: now,
    updatedAt: now,
    sections: [
      {
        id: 'day1-warmup',
        planId: 'workout-day1',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day1-warmup', 0, 'Sled Push/Pull',
            { type: 'sets', sets: 4, reps: 20, weight: 0 }, '20m distance'),
          createExercise('day1-warmup', 1, 'Air Bike Sprints',
            { type: 'sets', sets: 1, reps: 30, weight: 0 }),
          createExercise('day1-warmup', 2, 'Skippings',
            { type: 'sets', sets: 1, reps: 20, weight: 0 }),
          createExercise('day1-warmup', 3, 'Handstands',
            { type: 'sets', sets: 3, reps: 5, weight: 0 }),
        ],
      },
      {
        id: 'day1-main',
        planId: 'workout-day1',
        name: 'Main',
        kind: 'main',
        orderIndex: 1,
        exercises: [
          createExercise('day1-main', 0, 'Back Squat',
            { type: 'sets', sets: 10, reps: 3, weight: 100 }),
        ],
      },
      {
        id: 'day1-accessory',
        planId: 'workout-day1',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day1-accessory', 0, 'Nordic Curls',
            { type: 'amrap', capMin: 20, target: '20 total reps' }),
          createExercise('day1-accessory', 1, 'Grahammer Raises',
            { type: 'amrap', capMin: 20, target: '20 total reps' }),
          createExercise('day1-accessory', 2, 'Interval Treadmill Runs',
            { type: 'duration', sets: 1, holdSec: 600, weight: 0 }, '5s work / 55s rest'),
        ],
      },
    ],
  };

  // DAY 2 — Bench Press Max
  const day2: Plan = {
    id: 'workout-day2',
    userId,
    name: 'DAY 2 — Bench Press Max',
    description: null,
    isActive: false,
    createdAt: now + 1,
    updatedAt: now + 1,
    sections: [
      {
        id: 'day2-warmup',
        planId: 'workout-day2',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day2-warmup', 0, 'Sled Push/Pull',
            { type: 'duration', sets: 1, holdSec: 300, weight: 0 }, '5 min'),
          createExercise('day2-warmup', 1, 'Drop Catch Rebounds',
            { type: 'sets', sets: 3, reps: 10, weight: 0 }),
          createExercise('day2-warmup', 2, 'Medicine Ball Wall Slams',
            { type: 'sets', sets: 3, reps: 4, weight: 0 }, 'per side'),
          createExercise('day2-warmup', 3, 'Deep Box Push Ups',
            { type: 'sets', sets: 3, reps: 4, weight: 0 }),
        ],
      },
      {
        id: 'day2-main',
        planId: 'workout-day2',
        name: 'Main',
        kind: 'main',
        orderIndex: 1,
        exercises: [
          createExercise('day2-main', 0, 'Bench Press',
            { type: 'sets', sets: 10, reps: 3, weight: 80 }),
        ],
      },
      {
        id: 'day2-accessory',
        planId: 'workout-day2',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day2-accessory', 0, 'Pull Ups',
            { type: 'amrap', capMin: 25, target: '25 total reps' }),
          createExercise('day2-accessory', 1, 'Skin The Cat',
            { type: 'sets', sets: 2, reps: 4, weight: 0 }),
          createExercise('day2-accessory', 2, 'Pullover',
            { type: 'sets', sets: 2, reps: 5, weight: 0 }),
        ],
      },
    ],
  };

  // DAY 3 — Overhead Squat
  const day3: Plan = {
    id: 'workout-day3',
    userId,
    name: 'DAY 3 — Overhead Squat',
    description: null,
    isActive: false,
    createdAt: now + 2,
    updatedAt: now + 2,
    sections: [
      {
        id: 'day3-warmup',
        planId: 'workout-day3',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day3-warmup', 0, 'Handstands',
            { type: 'duration', sets: 5, holdSec: 10, weight: 0 }, '10s hold'),
          createExercise('day3-warmup', 1, 'Sled Push/Pull',
            { type: 'duration', sets: 1, holdSec: 180, weight: 0 }, '3 min'),
        ],
      },
      {
        id: 'day3-main',
        planId: 'workout-day3',
        name: 'Main',
        kind: 'main',
        orderIndex: 1,
        exercises: [
          createExercise('day3-main', 0, 'Overhead Squat',
            { type: 'sets', sets: 10, reps: 5, weight: 60 }),
        ],
      },
      {
        id: 'day3-accessory',
        planId: 'workout-day3',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day3-accessory', 0, 'Jefferson Curl',
            { type: 'amrap', capMin: 25, target: '25 total reps' }),
          createExercise('day3-accessory', 1, 'Interval Treadmill Runs',
            { type: 'duration', sets: 1, holdSec: 720, weight: 0 }, '10s work / 20s rest'),
        ],
      },
    ],
  };

  // DAY 4 — Dips Volume
  const day4: Plan = {
    id: 'workout-day4',
    userId,
    name: 'DAY 4 — Dips Volume',
    description: null,
    isActive: false,
    createdAt: now + 3,
    updatedAt: now + 3,
    sections: [
      {
        id: 'day4-warmup',
        planId: 'workout-day4',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day4-warmup', 0, 'Rowing Machine',
            { type: 'sets', sets: 1, reps: 1200, weight: 0 }, '1200m'),
          createExercise('day4-warmup', 1, 'Push Ups',
            { type: 'sets', sets: 5, reps: 5, weight: 0 }),
          createExercise('day4-warmup', 2, 'Handstand Push Ups',
            { type: 'duration', sets: 1, holdSec: 300, weight: 0 }, '5 min practice'),
        ],
      },
      {
        id: 'day4-main',
        planId: 'workout-day4',
        name: 'Main',
        kind: 'main',
        orderIndex: 1,
        exercises: [
          createExercise('day4-main', 0, 'Dips',
            { type: 'sets', sets: 10, reps: 10, weight: 0 }),
        ],
      },
      {
        id: 'day4-accessory',
        planId: 'workout-day4',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day4-accessory', 0, 'Pull Ups',
            { type: 'amrap', capMin: 50, target: '50 total reps' }),
          createExercise('day4-accessory', 1, 'German Hang',
            { type: 'sets', sets: 3, reps: 4, weight: 0 }),
          createExercise('day4-accessory', 2, 'L-Sit',
            { type: 'duration', sets: 3, holdSec: 20, weight: 0 }, '20s hold'),
          createExercise('day4-accessory', 3, 'Back Bridge',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
        ],
      },
    ],
  };

  // DAY 5 — Sprint Power
  const day5: Plan = {
    id: 'workout-day5',
    userId,
    name: 'DAY 5 — Sprint Power',
    description: null,
    isActive: false,
    createdAt: now + 4,
    updatedAt: now + 4,
    sections: [
      {
        id: 'day5-warmup',
        planId: 'workout-day5',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day5-warmup', 0, 'Sled Push/Pull',
            { type: 'duration', sets: 1, holdSec: 300, weight: 0 }, '5 min'),
        ],
      },
      {
        id: 'day5-power',
        planId: 'workout-day5',
        name: 'Power',
        kind: 'power',
        orderIndex: 1,
        exercises: [
          createExercise('day5-power', 0, 'Air Bike Sprints',
            { type: 'sets', sets: 2, reps: 1, weight: 0 }, '10s work / 20s rest rounds'),
          createExercise('day5-power', 1, 'Skippings',
            { type: 'sets', sets: 2, reps: 30, weight: 0 }),
          createExercise('day5-power', 2, 'Sprints',
            { type: 'sets', sets: 3, reps: 1, weight: 0 }, 'rounds'),
        ],
      },
      {
        id: 'day5-accessory',
        planId: 'workout-day5',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day5-accessory', 0, 'Sled Push/Pull',
            { type: 'sets', sets: 10, reps: 10, weight: 0 }, '10m distance'),
          createExercise('day5-accessory', 1, 'Copenhagen Plank',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
          createExercise('day5-accessory', 2, 'QL Raises',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
          createExercise('day5-accessory', 3, 'Cable Hamstring Curls',
            { type: 'sets', sets: 2, reps: 20, weight: 0 }),
        ],
      },
    ],
  };

  // DAY 6 — Back Squat EMOM
  const day6: Plan = {
    id: 'workout-day6',
    userId,
    name: 'DAY 6 — Back Squat EMOM',
    description: null,
    isActive: false,
    createdAt: now + 5,
    updatedAt: now + 5,
    sections: [
      {
        id: 'day6-warmup',
        planId: 'workout-day6',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day6-warmup', 0, 'Sled Push/Pull',
            { type: 'duration', sets: 1, holdSec: 300, weight: 0 }, '5 min'),
        ],
      },
      {
        id: 'day6-power',
        planId: 'workout-day6',
        name: 'Power',
        kind: 'power',
        orderIndex: 1,
        exercises: [
          createExercise('day6-power', 0, 'Single Leg Jumps',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }, 'per leg'),
          createExercise('day6-power', 1, 'Powerplus Box Jumps',
            { type: 'sets', sets: 3, reps: 10, weight: 0 }),
        ],
      },
      {
        id: 'day6-main',
        planId: 'workout-day6',
        name: 'Main',
        kind: 'main',
        orderIndex: 2,
        exercises: [
          createExercise('day6-main', 0, 'Back Squat',
            { type: 'emom', minutes: 10, repsPerMin: 1, weight: 100 }),
        ],
      },
      {
        id: 'day6-accessory',
        planId: 'workout-day6',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 3,
        exercises: [
          createExercise('day6-accessory', 0, 'Nordic Curls',
            { type: 'amrap', capMin: 20, target: '20 total reps' }),
          createExercise('day6-accessory', 1, 'Front Split Stretch',
            { type: 'duration', sets: 3, holdSec: 45, weight: 0 }, '45s hold'),
          createExercise('day6-accessory', 2, 'Interval Treadmill Runs',
            { type: 'duration', sets: 1, holdSec: 720, weight: 0 }, '15s work / 20s rest'),
        ],
      },
    ],
  };

  // DAY 7 — Bench Press EMOM
  const day7: Plan = {
    id: 'workout-day7',
    userId,
    name: 'DAY 7 — Bench Press EMOM',
    description: null,
    isActive: false,
    createdAt: now + 6,
    updatedAt: now + 6,
    sections: [
      {
        id: 'day7-warmup',
        planId: 'workout-day7',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day7-warmup', 0, 'Sled Push/Pull',
            { type: 'duration', sets: 1, holdSec: 300, weight: 0 }, '5 min'),
        ],
      },
      {
        id: 'day7-power',
        planId: 'workout-day7',
        name: 'Power',
        kind: 'power',
        orderIndex: 1,
        exercises: [
          createExercise('day7-power', 0, 'Clap Push Ups',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
          createExercise('day7-power', 1, 'Drop Catch Rebounds',
            { type: 'sets', sets: 3, reps: 12, weight: 0 }),
          createExercise('day7-power', 2, 'Medicine Ball Floor Slams',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
          createExercise('day7-power', 3, 'Handstand Push Ups',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
        ],
      },
      {
        id: 'day7-main',
        planId: 'workout-day7',
        name: 'Main',
        kind: 'main',
        orderIndex: 2,
        exercises: [
          createExercise('day7-main', 0, 'Bench Press',
            { type: 'emom', minutes: 10, repsPerMin: 1, weight: 80 }),
        ],
      },
      {
        id: 'day7-accessory',
        planId: 'workout-day7',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 3,
        exercises: [
          createExercise('day7-accessory', 0, 'Pull Ups',
            { type: 'amrap', capMin: 30, target: '30 total reps' }),
          createExercise('day7-accessory', 1, 'Smith Curls',
            { type: 'sets', sets: 3, reps: 15, weight: 0 }),
          createExercise('day7-accessory', 2, 'External Rotations',
            { type: 'sets', sets: 3, reps: 5, weight: 0 }),
          createExercise('day7-accessory', 3, 'Back Bridge',
            { type: 'duration', sets: 3, holdSec: 10, weight: 0 }, '10s hold'),
        ],
      },
    ],
  };

  // DAY 8 — Overhead Squat Volume
  const day8: Plan = {
    id: 'workout-day8',
    userId,
    name: 'DAY 8 — Overhead Squat Volume',
    description: null,
    isActive: false,
    createdAt: now + 7,
    updatedAt: now + 7,
    sections: [
      {
        id: 'day8-warmup',
        planId: 'workout-day8',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day8-warmup', 0, 'Handstands',
            { type: 'duration', sets: 5, holdSec: 20, weight: 0 }, '20s hold'),
        ],
      },
      {
        id: 'day8-main',
        planId: 'workout-day8',
        name: 'Main',
        kind: 'main',
        orderIndex: 1,
        exercises: [
          createExercise('day8-main', 0, 'Overhead Squat',
            { type: 'sets', sets: 10, reps: 8, weight: 60 }),
        ],
      },
      {
        id: 'day8-accessory',
        planId: 'workout-day8',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day8-accessory', 0, 'Jefferson Curl',
            { type: 'amrap', capMin: 25, target: '25 total reps' }),
          createExercise('day8-accessory', 1, 'Good Mornings',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
          createExercise('day8-accessory', 2, 'Copenhagen Plank',
            { type: 'duration', sets: 2, holdSec: 60, weight: 0 }, '60s per side'),
          createExercise('day8-accessory', 3, 'Grahammer Raises',
            { type: 'sets', sets: 2, reps: 12, weight: 0 }),
        ],
      },
    ],
  };

  // DAY 9 — Dips Volume Heavy
  const day9: Plan = {
    id: 'workout-day9',
    userId,
    name: 'DAY 9 — Dips Volume Heavy',
    description: null,
    isActive: false,
    createdAt: now + 8,
    updatedAt: now + 8,
    sections: [
      {
        id: 'day9-warmup',
        planId: 'workout-day9',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day9-warmup', 0, 'Sled Push/Pull',
            { type: 'sets', sets: 4, reps: 20, weight: 0 }, '20m distance'),
          createExercise('day9-warmup', 1, 'Air Bike Sprints',
            { type: 'sets', sets: 1, reps: 25, weight: 0 }),
          createExercise('day9-warmup', 2, 'Clap Push Ups',
            { type: 'sets', sets: 1, reps: 10, weight: 0 }),
          createExercise('day9-warmup', 3, 'Rowing Machine',
            { type: 'sets', sets: 1, reps: 100, weight: 0 }, '100m'),
        ],
      },
      {
        id: 'day9-main',
        planId: 'workout-day9',
        name: 'Main',
        kind: 'main',
        orderIndex: 1,
        exercises: [
          createExercise('day9-main', 0, 'Dips',
            { type: 'sets', sets: 10, reps: 8, weight: 0 }),
        ],
      },
      {
        id: 'day9-accessory',
        planId: 'workout-day9',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day9-accessory', 0, 'Pull Ups',
            { type: 'amrap', capMin: 50, target: '50 total reps' }),
          createExercise('day9-accessory', 1, 'Back Bridge',
            { type: 'duration', sets: 3, holdSec: 15, weight: 0 }, '15s hold'),
          createExercise('day9-accessory', 2, 'Incline Bench Press',
            { type: 'sets', sets: 2, reps: 12, weight: 0 }),
        ],
      },
    ],
  };

  // DAY 10 — Snatch Power
  const day10: Plan = {
    id: 'workout-day10',
    userId,
    name: 'DAY 10 — Snatch Power',
    description: null,
    isActive: false,
    createdAt: now + 9,
    updatedAt: now + 9,
    sections: [
      {
        id: 'day10-warmup',
        planId: 'workout-day10',
        name: 'Warmup',
        kind: 'warmup',
        orderIndex: 0,
        exercises: [
          createExercise('day10-warmup', 0, 'Sled Push/Pull',
            { type: 'duration', sets: 1, holdSec: 300, weight: 0 }, '5 min'),
        ],
      },
      {
        id: 'day10-power',
        planId: 'workout-day10',
        name: 'Power',
        kind: 'power',
        orderIndex: 1,
        exercises: [
          createExercise('day10-power', 0, 'Snatch',
            { type: 'sets', sets: 6, reps: 3, weight: 60 }),
          createExercise('day10-power', 1, 'Sprints',
            { type: 'sets', sets: 3, reps: 1, weight: 0 }, 'rounds'),
          createExercise('day10-power', 2, 'Skippings',
            { type: 'sets', sets: 2, reps: 30, weight: 0 }),
          createExercise('day10-power', 3, 'Air Bike Sprints',
            { type: 'sets', sets: 2, reps: 1, weight: 0 }, '10s work / 20s rest rounds'),
        ],
      },
      {
        id: 'day10-accessory',
        planId: 'workout-day10',
        name: 'Accessory',
        kind: 'aux',
        orderIndex: 2,
        exercises: [
          createExercise('day10-accessory', 0, 'Sled Push/Pull',
            { type: 'sets', sets: 10, reps: 10, weight: 0 }, '10m distance'),
          createExercise('day10-accessory', 1, 'Copenhagen Plank',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
          createExercise('day10-accessory', 2, 'QL Raises',
            { type: 'sets', sets: 3, reps: 8, weight: 0 }),
          createExercise('day10-accessory', 3, 'Cable Hamstring Curls',
            { type: 'sets', sets: 2, reps: 20, weight: 0 }),
        ],
      },
    ],
  };

  // Save all workout routines
  const workouts = [day1, day2, day3, day4, day5, day6, day7, day8, day9, day10];
  workouts.forEach(workout => {
    try {
      savePlan(workout);
      console.log(`✅ Seeded: ${workout.name}`);
    } catch (error) {
      console.error(`❌ Failed to seed ${workout.name}:`, error);
    }
  });

  console.log('🏋️ Workout routines seeded successfully!');
}
