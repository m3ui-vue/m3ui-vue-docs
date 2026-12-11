import type { ShapeName } from '@m3ui-vue/m3ui-vue'

export type HabitColor = 'primary' | 'secondary' | 'tertiary'

export interface Habit {
  id: number
  name: string
  icon: string
  /** Its badge's shape; every habit morphs into a burst once it's done for the day */
  shape: ShapeName
  color: HabitColor
  /** What a day needs: 1 for a yes/no habit, more for a counted one */
  goal: number
  /** What it counts, singular and plural ("glass", "glasses") */
  unit: [string, string]
  /** Added by each tap on + */
  step: number
  reminder: boolean
  /** Amount logged per day (YYYY-MM-DD) */
  history: Record<string, number>
  /** Days skipped on purpose: they don't break a streak */
  skipped: Record<string, true>
  /** The day it was added (YYYY-MM-DD): earlier days don't count for or against it */
  created?: string
}

export interface Activity {
  /** Active calories */
  move: number
  /** Exercise minutes */
  exercise: number
  steps: number
}

export const GOALS: Activity = { move: 500, exercise: 30, steps: 8000 }

export type Workout = 'run' | 'walk' | 'bike' | 'yoga' | 'swim' | 'strength'
export const workouts: { value: Workout; label: string; icon: string; kcal: number; steps: number }[] = [
  { value: 'run', label: 'Run', icon: 'directions_run', kcal: 11, steps: 160 },
  { value: 'walk', label: 'Walk', icon: 'directions_walk', kcal: 5, steps: 110 },
  { value: 'bike', label: 'Bike', icon: 'directions_bike', kcal: 9, steps: 0 },
  { value: 'yoga', label: 'Yoga', icon: 'self_improvement', kcal: 4, steps: 0 },
  { value: 'swim', label: 'Swim', icon: 'pool', kcal: 10, steps: 0 },
  { value: 'strength', label: 'Strength', icon: 'fitness_center', kcal: 7, steps: 0 },
]

/** The shapes and icons a new habit can take */
export const habitShapes: ShapeName[] = ['Cookie7Sided', 'Clover4Leaf', 'Flower', 'Gem', 'Pentagon', 'Puffy', 'Arch', 'Heart', 'Cookie4Sided', 'Bun']
export const habitIcons = ['water_drop', 'menu_book', 'self_improvement', 'bedtime', 'nutrition', 'directions_walk', 'edit_note', 'music_note', 'psychology', 'spa', 'no_drinks', 'savings']

type Seed = Omit<Habit, 'history' | 'skipped'> & { rate: number }
export const seedHabits: Seed[] = [
  { id: 1, name: 'Drink water', icon: 'water_drop', shape: 'Puffy', color: 'primary', goal: 8, unit: ['glass', 'glasses'], step: 1, reminder: true, rate: 0.82 },
  { id: 2, name: 'Read', icon: 'menu_book', shape: 'Arch', color: 'tertiary', goal: 20, unit: ['page', 'pages'], step: 5, reminder: false, rate: 0.7 },
  { id: 3, name: 'Meditate', icon: 'self_improvement', shape: 'Flower', color: 'secondary', goal: 1, unit: ['session', 'sessions'], step: 1, reminder: true, rate: 0.75 },
  { id: 4, name: 'Stretch', icon: 'accessibility_new', shape: 'Clover4Leaf', color: 'primary', goal: 1, unit: ['time', 'times'], step: 1, reminder: false, rate: 0.66 },
  { id: 5, name: 'Journal', icon: 'edit_note', shape: 'Cookie7Sided', color: 'tertiary', goal: 1, unit: ['entry', 'entries'], step: 1, reminder: true, rate: 0.6 },
  { id: 6, name: 'Lights out by 11', icon: 'bedtime', shape: 'Gem', color: 'secondary', goal: 1, unit: ['night', 'nights'], step: 1, reminder: false, rate: 0.72 },
]

/** A small seeded random, so the made-up history is the same on every visit */
export function seeded(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const daysAgo = (n: number, from = new Date()) => {
  const d = new Date(from)
  d.setDate(d.getDate() - n)
  return d
}
export const plural = (n: number, unit: [string, string]) => (n === 1 ? unit[0] : unit[1])
