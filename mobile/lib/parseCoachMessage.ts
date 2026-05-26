import { Plan, Section, SectionKind } from './database';

/**
 * Parser Result Types
 */
export interface ParsedWorkout {
  title: string;
  day: number | null;
  sections: ParsedSection[];
}

export interface ParsedSection {
  id: string;
  name: string;
  kind: SectionKind;
  exercises: ParsedExercise[];
  rounds?: number;
  time?: number;
}

export interface ParsedExercise {
  id: string;
  name: string;
  target: string;
}

/**
 * Parse coach message into structured workout
 *
 * Supports Spanish and English section names:
 * - Entrada / Warmup / Warm → warmup
 * - Potencia / Power → power
 * - Principal / Main → main
 * - Complementarios / Complementario / Aux / Accessory / Extra → aux
 *
 * Message format:
 * ```
 * DÍA 22 — Press Militar Max + Rings + Dips
 *
 * 🔥 ENTRADA (2 rondas)
 * • Shoulder Mobility
 * • Wrist Prep
 *
 * ⚡ POTENCIA
 * • Press Militar → 5×3 @ 50kg
 *
 * 🏋️ PRINCIPAL
 * • Ring Dips → 4×8-10
 * • Ring Rows → 4×10-12
 *
 * ➕ COMPLEMENTARIOS
 * • Lateral Raises → 3×15 @ 8kg
 * ```
 *
 * @param text Raw coach message (typically from WhatsApp)
 * @returns Parsed workout structure or null if invalid
 */
export function parseCoachMessage(text: string): ParsedWorkout | null {
  if (!text || !text.trim()) {
    return null;
  }

  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  let title = '';
  let day: number | null = null;
  const sections: ParsedSection[] = [];
  let currentSection: ParsedSection | null = null;

  // Regex patterns
  const sectionRe = /^[^\w]*(entrada|warmup|warm|potencia|power|principal|main|complementario|complementarios|aux|accessory|extra)\b/i;
  const titleRe = /^d[ií]a\s*(\d+)\s*[—\-:]\s*(.+)$/i;

  for (const raw of lines) {
    // Check for title line (DÍA 22 — Workout Name)
    const titleMatch = raw.match(titleRe);
    if (titleMatch) {
      day = parseInt(titleMatch[1], 10);
      title = titleMatch[2];
      continue;
    }

    // Check for section header
    if (sectionRe.test(raw)) {
      // Extract section name (remove leading symbols and trailing metadata)
      const name = raw.replace(/^[^\w]+/, '').replace(/\(.*$/, '').trim();

      // Extract metadata (rounds and time)
      const roundsMatch = raw.match(/(\d+)\s*rondas?/i);
      const timeMatch = raw.match(/(\d+)\s*min/i);

      // Determine section kind
      const kind = determineSectionKind(name);

      currentSection = {
        id: `section-${Date.now()}-${sections.length}`,
        name,
        kind,
        exercises: [],
        rounds: roundsMatch ? parseInt(roundsMatch[1], 10) : undefined,
        time: timeMatch ? parseInt(timeMatch[1], 10) : undefined,
      };

      sections.push(currentSection);
      continue;
    }

    // Check for exercise line (starts with •·-*)
    if (/^[•·\-*]/.test(raw) && currentSection) {
      const cleaned = raw.replace(/^[•·\-*]\s*/, '');

      // Split by → or -> or : to separate name from target
      const [namePart, ...rest] = cleaned.split(/→|->|:/);
      const target = rest.join(' ').trim();

      currentSection.exercises.push({
        id: `exercise-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: namePart.trim(),
        target: rest.length ? target : cleaned,
      });
    }
  }

  return {
    title: title || 'New workout',
    day,
    sections,
  };
}

/**
 * Determine section kind from section name
 */
function determineSectionKind(name: string): SectionKind {
  const normalized = name.toLowerCase();

  if (/entrada|warmup|warm|calentamiento/.test(normalized)) {
    return 'warmup';
  }

  if (/potencia|power|fuerza/.test(normalized)) {
    return 'power';
  }

  if (/principal|main|trabajo/.test(normalized)) {
    return 'main';
  }

  // Default to aux for complementarios, accessory, etc.
  return 'aux';
}

/**
 * Parse target string into structured sets/reps/weight
 *
 * Examples:
 * - "5×3 @ 50kg" → { sets: 5, reps: "3", weight: 50 }
 * - "4×8-10" → { sets: 4, reps: "8-10", weight: null }
 * - "3×15 @ 8kg" → { sets: 3, reps: "15", weight: 8 }
 * - "10 reps" → { sets: 1, reps: "10", weight: null }
 * - "10D3" → { sets: 1, reps: "3 reps/min × 10min", weight: null }
 * - "EMOM 10min: 5" → { sets: 10, reps: "5", weight: null }
 */
export interface ParsedTarget {
  sets: number;
  reps: string;
  weight: number | null;
}

export function parseTarget(target: string): ParsedTarget {
  // Match time-based format "10D3" (10 minutes, 3 reps per minute)
  const timeDensityMatch = target.match(/(\d+)D(\d+)/i);
  if (timeDensityMatch) {
    const minutes = parseInt(timeDensityMatch[1], 10);
    const repsPerMin = parseInt(timeDensityMatch[2], 10);
    return {
      sets: 1, // Treat as one continuous set
      reps: `${repsPerMin} reps/min × ${minutes}min`,
      weight: null,
    };
  }

  // Match EMOM format "EMOM 10min: 5 reps"
  const emomMatch = target.match(/EMOM\s+(\d+)\s*min\s*:?\s*([\d\-]+)/i);
  if (emomMatch) {
    const minutes = parseInt(emomMatch[1], 10);
    const reps = emomMatch[2];
    return {
      sets: minutes, // Each minute is a "set"
      reps,
      weight: null,
    };
  }

  // Match AMRAP format "AMRAP 15min"
  const amrapMatch = target.match(/AMRAP\s+(\d+)\s*min/i);
  if (amrapMatch) {
    return {
      sets: 1,
      reps: `AMRAP ${amrapMatch[1]}min`,
      weight: null,
    };
  }

  // Match patterns like "5×3 @ 50kg" or "4x8-10"
  const setsRepsWeightMatch = target.match(/(\d+)\s*[×x]\s*([\d\-]+)(?:\s*@\s*(\d+(?:\.\d+)?)\s*kg)?/i);
  if (setsRepsWeightMatch) {
    return {
      sets: parseInt(setsRepsWeightMatch[1], 10),
      reps: setsRepsWeightMatch[2],
      weight: setsRepsWeightMatch[3] ? parseFloat(setsRepsWeightMatch[3]) : null,
    };
  }

  // Match just reps like "10 reps" or "8-10"
  const repsMatch = target.match(/([\d\-]+)\s*reps?/i);
  if (repsMatch) {
    return {
      sets: 1,
      reps: repsMatch[1],
      weight: null,
    };
  }

  // Default
  return {
    sets: 1,
    reps: target || '10',
    weight: null,
  };
}

/**
 * Convert parsed workout to Plan for database storage
 */
export function parsedWorkoutToPlan(
  parsed: ParsedWorkout,
  userId: string
): Plan {
  const now = Date.now();

  return {
    id: `plan-${now}`,
    userId,
    name: parsed.title,
    description: null,
    isActive: false,
    createdAt: now,
    updatedAt: now,
    day: parsed.day,
    sections: parsed.sections.map((section, sectionIndex) => ({
      id: section.id,
      planId: `plan-${now}`,
      name: section.name,
      kind: section.kind,
      rounds: section.rounds,
      time: section.time,
      notes: null,
      orderIndex: sectionIndex,
      exercises: section.exercises.map((exercise, exerciseIndex) => {
        const parsedTarget = parseTarget(exercise.target);
        return {
          id: exercise.id,
          sectionId: section.id,
          exerciseId: exercise.name.toLowerCase().replace(/\s+/g, '-'),
          exerciseName: exercise.name,
          orderIndex: exerciseIndex,
          targetSets: parsedTarget.sets,
          targetReps: parsedTarget.reps,
          targetWeight: parsedTarget.weight,
          notes: null,
        };
      }),
    })),
  };
}
