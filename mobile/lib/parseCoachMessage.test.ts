/**
 * Tests for Coach Message Parser
 * Run with: npx jest parseCoachMessage.test.ts
 */

import {
  parseCoachMessage,
  parseTarget,
  parsedWorkoutToPlan,
} from './parseCoachMessage';

describe('parseCoachMessage', () => {
  test('parses complete workout message', () => {
    const message = `
DÍA 22 — Press Militar Max + Rings + Dips

🔥 ENTRADA (2 rondas)
• Shoulder Mobility
• Wrist Prep

⚡ POTENCIA
• Press Militar → 5×3 @ 50kg

🏋️ PRINCIPAL
• Ring Dips → 4×8-10
• Ring Rows → 4×10-12

➕ COMPLEMENTARIOS
• Lateral Raises → 3×15 @ 8kg
    `.trim();

    const result = parseCoachMessage(message);

    expect(result).not.toBeNull();
    expect(result!.title).toBe('Press Militar Max + Rings + Dips');
    expect(result!.day).toBe(22);
    expect(result!.sections).toHaveLength(4);

    // Check warmup section
    expect(result!.sections[0].name).toBe('ENTRADA');
    expect(result!.sections[0].kind).toBe('warmup');
    expect(result!.sections[0].rounds).toBe(2);
    expect(result!.sections[0].exercises).toHaveLength(2);

    // Check power section
    expect(result!.sections[1].name).toBe('POTENCIA');
    expect(result!.sections[1].kind).toBe('power');
    expect(result!.sections[1].exercises[0].name).toBe('Press Militar');
    expect(result!.sections[1].exercises[0].target).toBe('5×3 @ 50kg');

    // Check main section
    expect(result!.sections[2].name).toBe('PRINCIPAL');
    expect(result!.sections[2].kind).toBe('main');
    expect(result!.sections[2].exercises).toHaveLength(2);
  });

  test('handles English section names', () => {
    const message = `
Day 15 — Upper Body

Warmup (2 rounds)
• Arm circles
• Band pull-aparts

Power
• Bench Press → 5×5 @ 80kg

Main
• Overhead Press → 4×8
• Pull-ups → 4×8

Accessory
• Face Pulls → 3×15
    `.trim();

    const result = parseCoachMessage(message);

    expect(result).not.toBeNull();
    expect(result!.day).toBe(15);
    expect(result!.sections[0].kind).toBe('warmup');
    expect(result!.sections[1].kind).toBe('power');
    expect(result!.sections[2].kind).toBe('main');
    expect(result!.sections[3].kind).toBe('aux');
  });

  test('handles different bullet points', () => {
    const message = `
DÍA 10 — Test

Principal
• Exercise 1
- Exercise 2
* Exercise 3
· Exercise 4
    `.trim();

    const result = parseCoachMessage(message);

    expect(result).not.toBeNull();
    expect(result!.sections[0].exercises).toHaveLength(4);
  });

  test('handles targets with different separators', () => {
    const message = `
DÍA 1 — Test

Main
• Exercise 1 → 5×5
• Exercise 2 -> 4×8
• Exercise 3: 3×10
    `.trim();

    const result = parseCoachMessage(message);

    expect(result).not.toBeNull();
    expect(result!.sections[0].exercises).toHaveLength(3);
    expect(result!.sections[0].exercises[0].target).toBe('5×5');
    expect(result!.sections[0].exercises[1].target).toBe('4×8');
    expect(result!.sections[0].exercises[2].target).toBe('3×10');
  });

  test('returns null for empty input', () => {
    expect(parseCoachMessage('')).toBeNull();
    expect(parseCoachMessage('   ')).toBeNull();
  });

  test('handles workout without day number', () => {
    const message = `
Upper Body Workout

Main
• Bench Press → 4×8
    `.trim();

    const result = parseCoachMessage(message);

    expect(result).not.toBeNull();
    expect(result!.title).toBe('New workout'); // No title detected
    expect(result!.day).toBeNull();
  });
});

describe('parseTarget', () => {
  test('parses sets × reps @ weight', () => {
    const result = parseTarget('5×3 @ 50kg');
    expect(result.sets).toBe(5);
    expect(result.reps).toBe('3');
    expect(result.weight).toBe(50);
  });

  test('parses sets x reps (lowercase x)', () => {
    const result = parseTarget('4x8-10');
    expect(result.sets).toBe(4);
    expect(result.reps).toBe('8-10');
    expect(result.weight).toBeNull();
  });

  test('parses sets × reps with weight', () => {
    const result = parseTarget('3×15 @ 12.5kg');
    expect(result.sets).toBe(3);
    expect(result.reps).toBe('15');
    expect(result.weight).toBe(12.5);
  });

  test('parses just reps', () => {
    const result = parseTarget('10 reps');
    expect(result.sets).toBe(1);
    expect(result.reps).toBe('10');
    expect(result.weight).toBeNull();
  });

  test('handles empty target', () => {
    const result = parseTarget('');
    expect(result.sets).toBe(1);
    expect(result.reps).toBe('10'); // Default
    expect(result.weight).toBeNull();
  });
});

describe('parsedWorkoutToPlan', () => {
  test('converts parsed workout to Plan', () => {
    const parsed = {
      title: 'Test Workout',
      day: 1,
      sections: [
        {
          id: 'section-1',
          name: 'Main',
          kind: 'main' as const,
          exercises: [
            {
              id: 'exercise-1',
              name: 'Bench Press',
              target: '5×5 @ 80kg',
            },
          ],
        },
      ],
    };

    const plan = parsedWorkoutToPlan(parsed, 'test-user');

    expect(plan.userId).toBe('test-user');
    expect(plan.name).toBe('Test Workout');
    expect(plan.day).toBe(1);
    expect(plan.sections).toHaveLength(1);
    expect(plan.sections[0].exercises).toHaveLength(1);
    expect(plan.sections[0].exercises[0].targetSets).toBe(5);
    expect(plan.sections[0].exercises[0].targetReps).toBe('5');
    expect(plan.sections[0].exercises[0].targetWeight).toBe(80);
  });
});
