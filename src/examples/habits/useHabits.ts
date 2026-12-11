/*
 * Pulse's state, shared by every view and kept in localStorage: the habits with what was logged each day, and the
 * day's activity (the three rings). The first visit gets about five months of made-up history, so the streaks,
 * the heatmaps and the charts have something to show.
 */
import { computed, ref, watch } from 'vue'
import { GOALS, dayKey, daysAgo, seedHabits, seeded, workouts, type Activity, type Habit, type Workout } from './data'

const KEY = 'pulse-state-v1'
const HISTORY_DAYS = 150

interface State {
  habits: Habit[]
  activity: Record<string, Activity>
  /** Workouts logged today, newest first */
  log: { day: string; kind: Workout; minutes: number }[]
}

function seedState(): State {
  const rnd = seeded(20261211)
  const today = new Date()
  const habits: Habit[] = seedHabits.map(({ rate, ...h }) => {
    const history: Record<string, number> = {}
    const skipped: Record<string, true> = {}
    for (let i = HISTORY_DAYS; i >= 1; i--) {
      const key = dayKey(daysAgo(i, today))
      // Better habits lately: the success rate climbs over the months
      const r = rnd()
      const p = rate * (0.8 + 0.25 * (1 - i / HISTORY_DAYS))
      if (r < p) history[key] = h.goal
      else if (r < p + 0.05) skipped[key] = true
      else if (h.goal > 1) history[key] = Math.floor(rnd() * h.goal * 0.8)
    }
    // The last week all done, for a streak worth keeping
    for (let i = 1; i <= 6; i++) history[dayKey(daysAgo(i, today))] = h.goal
    return { ...h, history, skipped, created: dayKey(daysAgo(HISTORY_DAYS + 1, today)) }
  })
  // Today has just started: a little water, a few pages
  const t = dayKey(today)
  habits[0]!.history[t] = 3
  habits[1]!.history[t] = 5
  habits[2]!.history[t] = 1

  const activity: Record<string, Activity> = {}
  for (let i = HISTORY_DAYS; i >= 1; i--) {
    const d = daysAgo(i, today)
    const weekend = d.getDay() === 0 || d.getDay() === 6
    const move = Math.round(GOALS.move * (0.55 + rnd() * 0.75) * (weekend ? 1.15 : 1))
    activity[dayKey(d)] = { move, exercise: Math.round(move / 14 + rnd() * 12), steps: Math.round(5000 + rnd() * 7000) }
  }
  activity[t] = { move: 186, exercise: 12, steps: 3240 }
  return { habits, activity, log: [{ day: t, kind: 'walk', minutes: 12 }] }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as State
  } catch {}
  return seedState()
}

const state = ref<State>(load())
watch(state, (s) => localStorage.setItem(KEY, JSON.stringify(s)), { deep: true })

// "Today" moves on at midnight while the app stays open
const today = ref(dayKey(new Date()))
setInterval(() => { today.value = dayKey(new Date()) }, 60_000)

const valueOn = (h: Habit, day: string) => h.history[day] ?? 0
/** Whether a habit existed on a day (YYYY-MM-DD compares as text) */
export const existedOn = (h: Habit, day: string) => !h.created || h.created <= day
const doneOn = (h: Habit, day: string) => valueOn(h, day) >= h.goal
/** A day counts when every habit is done or skipped */
const dayMet = (day: string) => {
  const live = state.value.habits.filter((h) => existedOn(h, day))
  return live.length > 0 && live.every((h) => doneOn(h, day) || h.skipped[day])
}

/** Days in a row meeting every habit: up to today when today is already met, else up to yesterday */
function streakFrom(met: (day: string) => boolean) {
  let n = 0
  let i = met(today.value) ? 0 : 1
  while (n < 400 && met(dayKey(daysAgo(i)))) { n++; i++ }
  return n
}
function bestStreak(met: (day: string) => boolean) {
  let best = 0
  let run = 0
  for (let i = HISTORY_DAYS; i >= 0; i--) {
    run = met(dayKey(daysAgo(i))) ? run + 1 : 0
    best = Math.max(best, run)
  }
  return best
}

export function useHabits() {
  const habits = computed(() => state.value.habits)
  const activity = computed(() => state.value.activity[today.value] ?? { move: 0, exercise: 0, steps: 0 })
  const doneCount = computed(() => habits.value.filter((h) => doneOn(h, today.value) || h.skipped[today.value]).length)
  const allDone = computed(() => dayMet(today.value))
  const streak = computed(() => streakFrom(dayMet))
  const best = computed(() => bestStreak(dayMet))
  const todaysWorkouts = computed(() => state.value.log.filter((w) => w.day === today.value))

  function set(h: Habit, amount: number) {
    h.history[today.value] = Math.max(0, Math.min(amount, h.goal * 3))
    delete h.skipped[today.value]
  }
  const log = (h: Habit, amount = h.step) => set(h, valueOn(h, today.value) + amount)
  const complete = (h: Habit) => set(h, Math.max(h.goal, valueOn(h, today.value)))
  const reset = (h: Habit) => { delete h.history[today.value]; delete h.skipped[today.value] }
  const skip = (h: Habit) => { delete h.history[today.value]; h.skipped[today.value] = true }

  function addHabit(h: Omit<Habit, 'id' | 'history' | 'skipped'>) {
    state.value.habits.push({ ...h, id: Date.now(), history: {}, skipped: {}, created: today.value })
  }
  /** Removes a habit and returns how to put it back (for Undo) */
  function removeHabit(h: Habit) {
    const index = state.value.habits.findIndex((x) => x.id === h.id)
    const [removed] = state.value.habits.splice(index, 1)
    return () => { if (removed) state.value.habits.splice(index, 0, removed) }
  }

  function addActivity(delta: Partial<Activity>) {
    const a = (state.value.activity[today.value] ??= { move: 0, exercise: 0, steps: 0 })
    a.move += delta.move ?? 0
    a.exercise += delta.exercise ?? 0
    a.steps += delta.steps ?? 0
  }
  function logWorkout(kind: Workout, minutes: number) {
    const w = workouts.find((x) => x.value === kind)!
    addActivity({ move: w.kcal * minutes, exercise: minutes, steps: w.steps * minutes })
    state.value.log.unshift({ day: today.value, kind, minutes })
    state.value.log = state.value.log.slice(0, 50)
  }

  function resetAll() { state.value = seedState() }

  return {
    habits, today, activity, doneCount, allDone, streak, best, todaysWorkouts,
    valueOn, doneOn, existedOn, dayMet, streakFrom, bestStreak, allActivity: computed(() => state.value.activity),
    log, complete, reset, skip, addHabit, removeHabit, addActivity, logWorkout, resetAll,
  }
}
