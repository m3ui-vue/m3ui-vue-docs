<script setup lang="ts">
/*
 * Stats: the streak in huge type over a turning shape, how much of the period's goals were met as a wavy arc gauge,
 * the rings day by day as bars, every habit's rate, and a year of perfect days as a heatmap. A connected button
 * group picks the period (week, month, three months).
 */
import { computed, ref } from 'vue'
import { MAnimatedNumber, MButtonGroup, MCalendarHeatmap, MGauge, MShape, MSparkline, type ButtonGroupOption } from '@m3ui-vue/m3ui-vue'
import { GOALS, dayKey, daysAgo } from '../data'
import { tones } from '../tones'
import { useHabits } from '../useHabits'

defineProps<{ wide: boolean }>()
const { habits, streak, best, dayMet, doneOn, existedOn, allActivity } = useHabits()

const period = ref<7 | 30 | 90>(7)
const periods: ButtonGroupOption<7 | 30 | 90>[] = [
  { value: 7, label: 'Week' },
  { value: 30, label: 'Month' },
  { value: 90, label: '3 months' },
]
// The days of the period, oldest first, not counting today (still going)
const days = computed(() => Array.from({ length: period.value }, (_, i) => dayKey(daysAgo(period.value - i))))
const metRate = computed(() => {
  const all = days.value.flatMap((d) => habits.value.filter((h) => existedOn(h, d)).map((h) => doneOn(h, d) || !!h.skipped[d]))
  return all.length ? Math.round((all.filter(Boolean).length / all.length) * 100) : 0
})
const perfectDays = computed(() => days.value.filter(dayMet).length)
const series = (key: 'move' | 'exercise' | 'steps') => days.value.map((d) => allActivity.value[d]?.[key] ?? 0)
const rings = computed(() => [
  { key: 'move', label: 'Move', unit: 'kcal a day', color: 'primary', data: series('move'), goal: GOALS.move },
  { key: 'exercise', label: 'Exercise', unit: 'min a day', color: 'tertiary', data: series('exercise'), goal: GOALS.exercise },
  { key: 'steps', label: 'Steps', unit: 'a day', color: 'secondary', data: series('steps'), goal: GOALS.steps },
] as const)
const avg = (xs: readonly number[]) => Math.round(xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length))
const perHabit = computed(() =>
  habits.value
    .map((h) => {
      const lived = days.value.filter((d) => existedOn(h, d))
      return { h, rate: lived.length ? Math.round((lived.filter((d) => doneOn(h, d) || h.skipped[d]).length / lived.length) * 100) : 0, fresh: !lived.length }
    })
    .sort((a, b) => b.rate - a.rate),
)
const year = computed(() => {
  const out: Record<string, number> = {}
  for (let i = 1; i <= 182; i++) {
    const k = dayKey(daysAgo(i))
    out[k] = habits.value.filter((h) => existedOn(h, k) && doneOn(h, k)).length
  }
  return out
})
</script>

<template>
  <div class="@container mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 pt-2 pb-32">
    <MButtonGroup v-model="period" :options="periods" variant="connected" size="md" selection-required class="self-center" />

    <div class="grid gap-4 @3xl:grid-cols-2">
      <!-- Streak -->
      <section class="relative flex min-h-56 flex-col justify-end overflow-hidden rounded-[48px] bg-primary-container p-6 text-on-primary-container">
        <MShape shape="Cookie12Sided" class="pulse-spin pulse-spin-on absolute -end-12 -top-12 size-64 text-primary/20" />
        <p class="text-title-medium">Current streak</p>
        <p class="pulse-display pulse-wide text-[96px] leading-none font-semibold tabular-nums"><MAnimatedNumber :value="streak" /></p>
        <p class="text-title-medium">{{ streak === 1 ? 'day' : 'days' }} with every habit · best {{ best }}</p>
      </section>

      <!-- Goals met -->
      <section class="flex flex-col items-center justify-center gap-2 rounded-[48px] bg-surface-container-low p-6">
        <MGauge :value="metRate" unit="%" wavy :size="200" :thickness="10" color="tertiary" motion-scheme="expressive" :ticks="0" :tick-labels="false" label="of goals met" />
        <p class="text-body-large text-on-surface-variant">{{ perfectDays }} perfect {{ perfectDays === 1 ? 'day' : 'days' }} out of {{ period }}</p>
      </section>
    </div>

    <!-- The rings, day by day -->
    <section class="grid gap-4 @2xl:grid-cols-3">
      <div v-for="r in rings" :key="r.key" class="flex flex-col gap-3 rounded-[32px] bg-surface-container-low p-5">
        <p class="text-label-large text-on-surface-variant">{{ r.label }}</p>
        <p class="pulse-display text-headline-large text-on-surface"><MAnimatedNumber :value="avg(r.data)" /> <span class="text-title-small text-on-surface-variant">{{ r.unit }}</span></p>
        <MSparkline :data="[...r.data]" :type="period === 7 ? 'bar' : 'area'" :color="r.color" :baseline="r.goal" :min="0" class="h-20 w-full" :label="`${r.label}, each day`" />
      </div>
    </section>

    <!-- Each habit -->
    <section class="flex flex-col gap-1.5">
      <h2 class="px-1 pb-1 text-title-large text-on-surface">By habit</h2>
      <div v-for="{ h, rate, fresh } in perHabit" :key="h.id" class="flex items-center gap-4 rounded-[24px] bg-surface-container-low px-4 py-3">
        <span class="relative grid size-11 shrink-0 place-items-center" :class="tones[h.color].onSoft">
          <MShape :shape="h.shape" class="absolute inset-0" :class="tones[h.color].soft" />
          <span class="material-symbols-outlined relative text-[22px]" aria-hidden="true">{{ h.icon }}</span>
        </span>
        <p class="min-w-0 flex-1 truncate text-title-medium text-on-surface">{{ h.name }}</p>
        <p v-if="fresh" class="shrink-0 text-body-medium text-on-surface-variant">New today</p>
        <template v-else>
          <MGauge :value="rate" variant="linear" :size="120" :thickness="8" :color="h.color" :show-value="false" :tick-labels="false" :aria-label="`${h.name}: ${rate}%`" class="shrink-0" />
          <p class="w-12 shrink-0 text-end text-title-medium text-on-surface tabular-nums">{{ rate }}%</p>
        </template>
      </div>
    </section>

    <!-- A year -->
    <section class="flex flex-col gap-3 rounded-[32px] bg-surface-container-low p-5">
      <h2 class="text-title-large text-on-surface">Six months of habits</h2>
      <div class="overflow-x-auto pb-1">
        <MCalendarHeatmap :data="year" :weeks="26" :max="habits.length" color="primary" :cell-size="12" label="Habits done each day of the last six months" />
      </div>
    </section>
  </div>
</template>
