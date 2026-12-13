// Margin's state, shared by every view and saved in localStorage: lessons finished, exercises solved, the
// spaced-repetition memory of each card (a small SM-2), and minutes studied per day for the heatmap.
import { computed, reactive, watch } from 'vue'
import type { FlashcardRating } from '@m3ui-vue/m3ui-vue'
import { decks, lessons } from './data'

interface Memory { ease: number; interval: number; reps: number; due: number }
interface Saved {
  lessons: string[]
  exercises: string[]
  memory: Record<string, Memory>
  days: Record<string, number>
  reviews: number
}

const KEY = 'margin-study'
const DAY = 86_400_000
const today = () => new Date().toISOString().slice(0, 10)

/** A few weeks of past study, so a first visit isn't an empty heatmap */
function seedDays(): Record<string, number> {
  const out: Record<string, number> = {}
  let x = 7
  for (let i = 1; i < 120; i++) {
    x = (x * 9301 + 49297) % 233280
    const r = x / 233280
    if (r < 0.38) continue
    out[new Date(Date.now() - i * DAY).toISOString().slice(0, 10)] = Math.round(5 + r * 40)
  }
  return out
}

function load(): Saved {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (s && Array.isArray(s.lessons)) return s
  } catch { /* first visit */ }
  return { lessons: ['quadratics'], exercises: [], memory: {}, days: seedDays(), reviews: 0 }
}

const state = reactive<Saved>(load())
watch(state, (s) => localStorage.setItem(KEY, JSON.stringify(s)), { deep: true })

const QUALITY: Record<FlashcardRating, number> = { again: 1, hard: 3, good: 4, easy: 5 }
const fresh = (): Memory => ({ ease: 2.5, interval: 0, reps: 0, due: 0 })

/** SM-2: the card's next memory after an answer */
function next(m: Memory, rating: FlashcardRating): Memory {
  const q = QUALITY[rating]
  const ease = Math.max(1.3, m.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  if (q < 3) return { ease, interval: 0, reps: 0, due: Date.now() + 10 * 60_000 }
  const reps = m.reps + 1
  const base = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(m.interval * ease)
  const interval = rating === 'hard' ? Math.max(1, Math.round(base * 0.6)) : rating === 'easy' ? Math.round(base * 1.3) + 1 : base
  return { ease, interval, reps, due: Date.now() + interval * DAY }
}

export function intervalText(days: number) {
  if (days === 0) return '10 min'
  if (days === 1) return '1 day'
  if (days < 30) return `${days} days`
  return `${Math.round(days / 30)} mo`
}

export function useStudy() {
  const addMinutes = (n: number) => { const d = today(); state.days[d] = (state.days[d] ?? 0) + n }

  const isDue = (id: string) => (state.memory[id]?.due ?? 0) <= Date.now()
  const dueCount = computed(() => decks.reduce((n, d) => n + d.cards.filter((c) => isDue(c.id)).length, 0))

  function rate(cardId: string, rating: FlashcardRating) {
    state.memory[cardId] = next(state.memory[cardId] ?? fresh(), rating)
    state.reviews++
    addMinutes(1)
  }
  const preview = (cardId: string, rating: FlashcardRating) => intervalText(next(state.memory[cardId] ?? fresh(), rating).interval)

  function finishLesson(id: string) {
    if (!state.lessons.includes(id)) state.lessons.push(id)
    addMinutes(lessons.find((l) => l.id === id)?.minutes ?? 5)
  }
  function solve(id: string) {
    if (!state.exercises.includes(id)) state.exercises.push(id)
    addMinutes(6)
  }

  const streak = computed(() => {
    let n = 0
    for (let i = state.days[today()] ? 0 : 1; ; i++) {
      const d = new Date(Date.now() - i * DAY).toISOString().slice(0, 10)
      if (!state.days[d]) return n
      n++
    }
  })
  const weekMinutes = computed(() => Array.from({ length: 7 }, (_, i) => state.days[new Date(Date.now() - (6 - i) * DAY).toISOString().slice(0, 10)] ?? 0))
  const progress = computed(() => ({
    lessons: state.lessons.length / lessons.length,
    exercises: state.exercises.length / 2,
    cards: decks.flatMap((d) => d.cards).filter((c) => (state.memory[c.id]?.reps ?? 0) > 0).length / decks.flatMap((d) => d.cards).length,
  }))

  function reset() {
    Object.assign(state, { lessons: [], exercises: [], memory: {}, days: seedDays(), reviews: 0 })
  }

  return { state, rate, preview, isDue, dueCount, finishLesson, solve, streak, weekMinutes, progress, reset }
}
