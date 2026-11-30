export type MuscleGroup =
  | 'Chest'
  | 'Lats'
  | 'Upper Back & Traps'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Quads'
  | 'Hamstrings'
  | 'Glutes'
  | 'Core'
  | 'Calves'

export const ALL_MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Lats',
  'Upper Back & Traps',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings',
  'Glutes',
  'Core',
  'Calves',
]

export type MuscleWeights = Partial<Record<MuscleGroup, number>>

/**
 * Maps an exercise name to fractional muscle group weights summing to 1.0.
 * Compound movements fairly credit primary and secondary movers.
 */
export function getMuscleWeights(exerciseName: string): MuscleWeights {
  const n = exerciseName.toLowerCase()

  // Compound Pulls
  if (n.includes('chin-up') || n.includes('chinup') || n.includes('chin up')) {
    return { Lats: 0.55, Biceps: 0.35, 'Upper Back & Traps': 0.1 }
  }
  if (n.includes('pull-up') || n.includes('pullup') || n.includes('pull up')) {
    return { Lats: 0.65, Biceps: 0.2, 'Upper Back & Traps': 0.15 }
  }
  if (n.includes('lat pulldown') || n.includes('pulldown')) {
    return { Lats: 0.7, Biceps: 0.2, 'Upper Back & Traps': 0.1 }
  }
  if (n.includes('row')) {
    return { 'Upper Back & Traps': 0.45, Lats: 0.35, Biceps: 0.2 }
  }
  if (n.includes('face pull')) {
    return { Shoulders: 0.6, 'Upper Back & Traps': 0.4 }
  }
  if (n.includes('shrug')) {
    return { 'Upper Back & Traps': 1.0 }
  }

  // Compound Pushes
  if (n.includes('incline') && n.includes('bench')) {
    return { Chest: 0.55, Shoulders: 0.25, Triceps: 0.2 }
  }
  if (n.includes('bench') || n.includes('chest press')) {
    return { Chest: 0.65, Triceps: 0.2, Shoulders: 0.15 }
  }
  if (n.includes('dip')) {
    return { Triceps: 0.5, Chest: 0.35, Shoulders: 0.15 }
  }
  if (n.includes('overhead press') || n.includes('shoulder press') || n.includes('military press') || n.includes('arnold')) {
    return { Shoulders: 0.7, Triceps: 0.3 }
  }
  if (n.includes('push-up') || n.includes('pushup') || n.includes('push up')) {
    return { Chest: 0.6, Triceps: 0.25, Shoulders: 0.15 }
  }

  // Isolation Arms & Shoulders
  if (n.includes('curl')) {
    return { Biceps: 1.0 }
  }
  if (n.includes('tricep') || n.includes('skullcrusher') || n.includes('pushdown') || n.includes('kickback')) {
    return { Triceps: 1.0 }
  }
  if (n.includes('lateral raise') || n.includes('front raise') || n.includes('rear delt')) {
    return { Shoulders: 1.0 }
  }
  if (n.includes('fly') || n.includes('pec')) {
    return { Chest: 0.9, Shoulders: 0.1 }
  }

  // Lower Body Compounds & Isolations
  if (n.includes('romanian deadlift') || n.includes('rdl') || n.includes('stiff')) {
    return { Hamstrings: 0.55, Glutes: 0.35, 'Upper Back & Traps': 0.1 }
  }
  if (n.includes('deadlift')) {
    return { Hamstrings: 0.35, Glutes: 0.35, 'Upper Back & Traps': 0.2, Quads: 0.1 }
  }
  if (n.includes('squat') || n.includes('leg press') || n.includes('lunge') || n.includes('split squat')) {
    return { Quads: 0.6, Glutes: 0.3, Hamstrings: 0.1 }
  }
  if (n.includes('leg extension')) {
    return { Quads: 1.0 }
  }
  if (n.includes('leg curl') || n.includes('hamstring')) {
    return { Hamstrings: 1.0 }
  }
  if (n.includes('hip thrust') || n.includes('glute')) {
    return { Glutes: 0.85, Hamstrings: 0.15 }
  }
  if (n.includes('calf')) {
    return { Calves: 1.0 }
  }

  // Core
  if (n.includes('crunch') || n.includes('plank') || n.includes('ab') || n.includes('sit-up') || n.includes('leg raise')) {
    return { Core: 1.0 }
  }

  // Fallback
  return { Core: 1.0 }
}
