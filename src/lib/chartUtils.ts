import type { ExerciseRecord, NormalizedSetRecord } from '@/types/exercise'

export function lbToKg(lb: number): number {
  return Math.round(lb * 0.45359237 * 10) / 10
}

export function formatWeightKgLb(lb: number, kg?: number): string {
  const kgVal = kg !== undefined && kg > 0 ? Math.round(kg * 10) / 10 : lbToKg(lb)
  return `${kgVal.toLocaleString()} kg (${Math.round(lb).toLocaleString()} lb)`
}

export function calculateEpley1RM(weightLb: number, reps: number): number {
  if (weightLb <= 0 || reps <= 0) return 0
  if (reps === 1) return weightLb
  return Math.round(weightLb * (1 + reps / 30))
}

export function getSortedExercises(records: NormalizedSetRecord[]): string[] {
  const counts = new Map<string, number>()
  records.forEach((r) => {
    counts.set(r.exercise, (counts.get(r.exercise) || 0) + 1)
  })
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)
}

export function classifyMovementPattern(exerciseName: string): string {
  const name = exerciseName.toLowerCase()
  if (
    name.includes('bench') ||
    name.includes('press') ||
    name.includes('push') ||
    name.includes('dip') ||
    name.includes('fly') ||
    name.includes('tricep') ||
    name.includes('extension') ||
    name.includes('lateral raise')
  ) {
    return 'Push'
  }
  if (
    name.includes('row') ||
    name.includes('pull') ||
    name.includes('chin') ||
    name.includes('lat') ||
    name.includes('curl') ||
    name.includes('shrug') ||
    name.includes('face pull')
  ) {
    return 'Pull'
  }
  if (
    name.includes('squat') ||
    name.includes('deadlift') ||
    name.includes('lunge') ||
    name.includes('leg') ||
    name.includes('calf') ||
    name.includes('hip') ||
    name.includes('glute') ||
    name.includes('rdl')
  ) {
    return 'Legs & Hinge'
  }
  if (
    name.includes('crunch') ||
    name.includes('plank') ||
    name.includes('ab') ||
    name.includes('core') ||
    name.includes('twist')
  ) {
    return 'Core'
  }
  return 'Other / Accessory'
}

export function parseNumeric(val: number | string | undefined): number {
  if (val === undefined || val === null || val === '') return 0
  const n = Number(val)
  return isNaN(n) ? 0 : n
}

export function getExerciseListFromRaw(records: ExerciseRecord[]): string[] {
  const counts = new Map<string, number>()
  records.forEach((r) => {
    if (r.Exercise) {
      counts.set(r.Exercise, (counts.get(r.Exercise) || 0) + 1)
    }
  })
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)
}
