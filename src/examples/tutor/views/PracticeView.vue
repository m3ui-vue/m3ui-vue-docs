<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MCard, MChip, MIcon } from '@m3ui-vue/m3ui-vue'
import { MAutomaton, MGeometryBoard, acceptsAutomaton, solveGeometry, type Automaton, type GeoObject } from '@m3ui-vue/m3ui-vue/math'
import { automatonTask } from '../data'
import { useStudy } from '../useStudy'

defineProps<{ wide?: boolean; lesson?: string | null }>()
const study = useStudy()
const solved = (id: string) => study.state.exercises.includes(id)

// ── 1. Geometry: construct the perpendicular bisector of AB ──
const start = (): GeoObject[] => [
  { id: 'A', type: 'point', x: -3, y: -1, label: 'A', fixed: true },
  { id: 'B', type: 'point', x: 3, y: 1.5, label: 'B', fixed: true },
  { id: 'AB', type: 'segment', points: ['A', 'B'], label: 'AB' },
]
const construction = ref<GeoObject[]>(start())
const geoFeedback = ref<{ ok: boolean; text: string } | null>(null)
function checkGeometry() {
  const sol = solveGeometry(construction.value)
  const A = sol.get('A'), B = sol.get('B')
  if (A?.kind !== 'point' || B?.kind !== 'point') return
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2
  const ux = B.x - A.x, uy = B.y - A.y
  const len = Math.hypot(ux, uy)
  const hit = construction.value.some((o) => {
    if (o.id === 'AB') return false
    const s = sol.get(o.id)
    if (s?.kind !== 'line' || s.mode === 'segment') return false
    const dx = s.x2 - s.x1, dy = s.y2 - s.y1
    const dl = Math.hypot(dx, dy) || 1
    const perpendicular = Math.abs((dx * ux + dy * uy) / (dl * len)) < 0.02
    const throughMid = Math.abs((mx - s.x1) * dy - (my - s.y1) * dx) / dl < 0.05
    return perpendicular && throughMid
  })
  geoFeedback.value = hit
    ? { ok: true, text: 'That line is perpendicular to AB through its midpoint: every point on it is as far from A as from B.' }
    : { ok: false, text: 'Not yet. Find the midpoint of AB first, then draw the line through it perpendicular to AB.' }
  if (hit) study.solve('bisector')
}

// ── 2. Automata: strings ending in 01 ──
const automaton = ref<Automaton>({
  states: [{ id: 'q0', x: 0, y: 0 }, { id: 'q1', x: 160, y: 0 }],
  start: 'q0',
  transitions: [{ from: 'q0', to: 'q0', symbol: '1' }, { from: 'q0', to: 'q1', symbol: '0' }],
})
const input = ref('1101')
const results = ref<{ word: string; expected: boolean; got: boolean }[] | null>(null)
const passed = computed(() => results.value?.every((r) => r.expected === r.got) ?? false)
function checkAutomaton() {
  results.value = automatonTask.tests.map((word) => ({ word, expected: automatonTask.answer(word), got: acceptsAutomaton(automaton.value, word) }))
  if (passed.value) study.solve('ends01')
}
function resetAutomaton() {
  automaton.value = { states: [{ id: 'q0', x: 0, y: 0 }], start: 'q0', transitions: [] }
  results.value = null
}
</script>

<template>
  <div class="flex flex-col gap-6 pt-2">
    <!-- Geometry -->
    <MCard variant="outlined" class="flex flex-col gap-4 p-5">
      <div class="flex flex-wrap items-start gap-3">
        <span class="grid size-11 place-items-center rounded-2xl bg-primary-container text-on-primary-container"><MIcon name="architecture" /></span>
        <div class="min-w-0 flex-1">
          <h2 class="margin-serif text-headline-small">Perpendicular bisector</h2>
          <p class="mt-1 max-w-2xl text-body-medium text-on-surface-variant">
            Construct the line made of every point as far from A as from B. Use the midpoint and perpendicular tools
            on the segment AB, then check. A and B are pinned; anything you add can be dragged.
          </p>
        </div>
        <MChip v-if="solved('bisector')" type="assist" icon="task_alt">Solved</MChip>
      </div>
      <MGeometryBoard
        v-model="construction"
        :tools="['move', 'point', 'midpoint', 'perpendicular', 'line', 'circle', 'intersect', 'delete']"
        :default-viewport="{ xMin: -7, xMax: 7, yMin: -5, yMax: 5 }"
        class="h-[380px]"
      />
      <div class="flex flex-wrap items-center gap-3">
        <MButton icon="fact_check" @click="checkGeometry">Check</MButton>
        <MButton variant="text" icon="restart_alt" @click="construction = start(); geoFeedback = null">Start over</MButton>
        <p v-if="geoFeedback" class="flex flex-1 items-center gap-2 text-body-medium" :class="geoFeedback.ok ? 'text-success' : 'text-error'" role="status">
          <MIcon :name="geoFeedback.ok ? 'check_circle' : 'info'" class="shrink-0" />{{ geoFeedback.text }}
        </p>
      </div>
    </MCard>

    <!-- Automata -->
    <MCard variant="outlined" class="flex flex-col gap-4 p-5">
      <div class="flex flex-wrap items-start gap-3">
        <span class="grid size-11 place-items-center rounded-2xl bg-secondary-container text-on-secondary-container"><MIcon name="conversion_path" /></span>
        <div class="min-w-0 flex-1">
          <h2 class="margin-serif text-headline-small">{{ automatonTask.title }}</h2>
          <p class="mt-1 max-w-2xl text-body-medium text-on-surface-variant">{{ automatonTask.text }}</p>
        </div>
        <MChip v-if="solved('ends01')" type="assist" icon="task_alt">Solved</MChip>
      </div>
      <div class="grid gap-4" :class="wide ? 'grid-cols-[1fr_15rem]' : ''">
        <MAutomaton v-model="automaton" v-model:input="input" editable />
        <div class="flex flex-col gap-3">
          <div class="flex flex-wrap gap-2">
            <MButton icon="fact_check" @click="checkAutomaton">Check</MButton>
            <MButton variant="text" icon="restart_alt" @click="resetAutomaton">Clear</MButton>
          </div>
          <ul v-if="results" class="grid grid-cols-2 gap-1.5" aria-label="Test words">
            <li
              v-for="r in results"
              :key="r.word"
              class="flex items-center gap-1.5 rounded-lg px-2 py-1 font-mono text-body-medium"
              :class="r.expected === r.got ? 'bg-success-container text-on-success-container' : 'bg-error-container text-on-error-container'"
            >
              <MIcon :name="r.expected === r.got ? 'check' : 'close'" :size="18" />{{ r.word || 'ε' }}
            </li>
          </ul>
          <p v-if="results" class="text-body-medium" :class="passed ? 'text-success' : 'text-on-surface-variant'" role="status">
            {{ passed ? 'Every test passes. Nicely done!' : `${results.filter((r) => r.expected !== r.got).length} test words give the wrong answer.` }}
          </p>
          <p v-else class="text-body-small text-on-surface-variant">Tip: you need to remember the last two symbols read, so three states are enough.</p>
        </div>
      </div>
    </MCard>
  </div>
</template>
