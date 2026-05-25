import { Plan } from './database';
import { savePlan } from './database-operations';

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
