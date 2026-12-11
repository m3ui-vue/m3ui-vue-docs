<script setup lang="ts">
/*
 * A habit, opened: its shape large, the streak rolling in display type, today's count with big +/− buttons, the
 * last twenty weeks as a heatmap in the habit's color, the last two weeks as bars, and its settings (goal and
 * reminder). Rendered inside MContainerTransform's #expanded slot, so it grows out of the row that opened it.
 */
import { computed } from 'vue'
import { MAnimatedNumber, MButton, MCalendarHeatmap, MIconButton, MShape, MSlider, MSparkline, MSwitch, MTooltip } from '@m3ui-vue/m3ui-vue'
import { dayKey, daysAgo, plural, type Habit } from '../data'
import { tones } from '../tones'
import { useHabits } from '../useHabits'

const props = defineProps<{ habit: Habit }>()
const emit = defineEmits<{ close: []; delete: [] }>()
const { today, valueOn, doneOn, streakFrom, bestStreak, log, complete, reset } = useHabits()

const tone = computed(() => tones[props.habit.color])
const value = computed(() => valueOn(props.habit, today.value))
const done = computed(() => doneOn(props.habit, today.value))
const met = (day: string) => doneOn(props.habit, day) || !!props.habit.skipped[day]
const streak = computed(() => streakFrom(met))
const best = computed(() => bestStreak(met))
const heat = computed(() => {
  const out: Record<string, number> = {}
  for (let i = 0; i < 140; i++) {
    const k = dayKey(daysAgo(i))
    out[k] = Math.min(valueOn(props.habit, k), props.habit.goal)
  }
  return out
})
const lastTwoWeeks = computed(() => Array.from({ length: 14 }, (_, i) => valueOn(props.habit, dayKey(daysAgo(13 - i)))))
const rate = computed(() => {
  const days = Array.from({ length: 30 }, (_, i) => dayKey(daysAgo(i + 1)))
  return Math.round((days.filter(met).length / days.length) * 100)
})
const goal = computed({
  get: () => props.habit.goal,
  set: (v: number) => { props.habit.goal = v },
})
const goalMax = computed(() => (props.habit.goal > 1 || props.habit.step > 1 ? Math.max(40, props.habit.goal * 2) : 10))
</script>

<template>
  <div class="flex h-full flex-col overflow-y-auto bg-surface text-on-surface">
    <header class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-1 bg-surface px-2">
      <MTooltip text="Back"><MIconButton icon="arrow_back" label="Back" @click="emit('close')" /></MTooltip>
      <h2 class="min-w-0 flex-1 truncate text-title-large">{{ habit.name }}</h2>
      <MTooltip text="Delete habit"><MIconButton icon="delete" label="Delete habit" @click="emit('delete')" /></MTooltip>
    </header>

    <div class="mx-auto flex w-full max-w-xl flex-col gap-6 px-4 pb-10">
      <!-- The shape, big, and the streak -->
      <section class="relative flex items-center gap-5 overflow-hidden rounded-[40px] p-6" :class="[tone.bg, tone.onBg]">
        <span class="relative grid size-28 shrink-0 place-items-center" :class="done ? tone.onStrong : tone.onSoft">
          <MShape :shape="done ? 'SoftBurst' : habit.shape" class="pulse-spin absolute inset-0" :class="[done ? tone.strong : 'text-surface/60', done && 'pulse-spin-on']" />
          <span class="material-symbols-outlined relative text-[48px]" :class="done && 'pulse-filled'" aria-hidden="true">{{ habit.icon }}</span>
        </span>
        <div class="min-w-0">
          <p class="pulse-display pulse-wide text-[72px] leading-none font-semibold tabular-nums"><MAnimatedNumber :value="streak" /></p>
          <p class="text-title-medium">{{ streak === 1 ? 'day' : 'days' }} in a row</p>
          <p class="mt-1 text-body-medium opacity-80">Best {{ best }} · {{ rate }}% this month</p>
        </div>
      </section>

      <!-- Today -->
      <section class="flex flex-col items-center gap-3 rounded-[28px] bg-surface-container-low p-5">
        <p class="text-label-large text-on-surface-variant">Today</p>
        <div v-if="habit.goal > 1 || habit.step > 1" class="flex items-center gap-4">
          <MIconButton icon="remove" label="Less" size="md" variant="tonal" :color="habit.color" shape="squared" :disabled="!value" @click="log(habit, -habit.step)" />
          <p class="pulse-display min-w-32 text-center">
            <span class="text-display-large font-semibold tabular-nums"><MAnimatedNumber :value="value" /></span>
            <span class="block text-title-small text-on-surface-variant">of {{ habit.goal }} {{ plural(habit.goal, habit.unit) }}</span>
          </p>
          <MIconButton icon="add" label="More" size="md" variant="filled" :color="habit.color" @click="log(habit)" />
        </div>
        <MButton v-else size="lg" :variant="done ? 'tonal' : 'filled'" :icon="done ? 'undo' : 'check'" morph @click="done ? reset(habit) : complete(habit)">
          {{ done ? 'Not done yet' : 'Mark done' }}
        </MButton>
      </section>

      <!-- History -->
      <section class="flex flex-col gap-3 rounded-[28px] bg-surface-container-low p-5">
        <h3 class="text-title-medium">Twenty weeks</h3>
        <div class="overflow-x-auto">
          <MCalendarHeatmap :data="heat" :weeks="20" :max="habit.goal" :color="habit.color" :cell-size="12" :gap="3" :legend="false" :label="`${habit.name}, the last twenty weeks`" />
        </div>
        <h3 class="mt-2 text-title-medium">Last two weeks</h3>
        <MSparkline :data="lastTwoWeeks" type="bar" :color="habit.color" :baseline="habit.goal" :min="0" class="h-20 w-full" :label="`${habit.name}, each day of the last two weeks`" />
      </section>

      <!-- Settings -->
      <section class="flex flex-col gap-4 rounded-[28px] bg-surface-container-low p-5">
        <MSlider v-model="goal" :min="1" :max="goalMax" :step="habit.step" label="Daily goal" show-value show-tooltip />
        <MSwitch v-model="habit.reminder" label="Remind me" description="A nudge in the evening if it isn't done" />
      </section>
    </div>
  </div>
</template>
