<script setup lang="ts">
/*
 * Today: a big greeting, the three activity rings, then the habits. Above the list a loading indicator in its
 * determinate form tracks the day (it morphs from a circle towards a burst as habits get done); finishing the last
 * one fires confetti in the habits' shapes and says how long the streak is now.
 */
import { computed, inject, watch } from 'vue'
import { MLoadingIndicator, useConfetti, type ContainerTransformController } from '@m3ui-vue/m3ui-vue'
import { workouts, type Habit } from '../data'
import { useHabits } from '../useHabits'
import { SNACKBAR } from '../snackbar'
import ActivityRings from '../components/ActivityRings.vue'
import HabitRow from '../components/HabitRow.vue'

const props = defineProps<{ detail: ContainerTransformController<Habit>; wide: boolean }>()
const { habits, today, activity, doneCount, allDone, streak, todaysWorkouts, valueOn, log, complete, skip, reset } = useHabits()
const snackbar = inject(SNACKBAR)!
const { fire } = useConfetti()

const hour = new Date().getHours()
const greeting = hour < 5 ? 'Up late' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
const date = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const progress = computed(() => (habits.value.length ? doneCount.value / habits.value.length : 0))

watch(allDone, (now, before) => {
  if (!now || before) return
  fire({ from: 'top', shapes: ['SoftBurst', 'Heart', 'Flower', 'Puffy', 'Clover4Leaf'] })
  snackbar(`Every habit done. ${streak.value}-day streak!`)
})

function onSkip(h: Habit) {
  skip(h)
  snackbar(`${h.name} skipped today. Your streak is safe`)
}
const workoutLabel = (kind: string) => workouts.find((w) => w.value === kind)
</script>

<template>
  <div class="@container mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pt-2 pb-32" :class="wide && 'lg:flex-row lg:items-start lg:gap-10'">
    <section class="flex flex-col gap-6 lg:sticky lg:top-2 lg:flex-1">
      <div>
        <p class="text-title-medium text-on-surface-variant">{{ date }}</p>
        <h2 class="pulse-display pulse-wide text-[44px] leading-[1.05] font-semibold tracking-tight text-on-surface sm:text-[56px]">{{ greeting }}</h2>
      </div>
      <div class="@container rounded-[40px] bg-surface-container-low p-6">
        <ActivityRings :activity="activity" :size="wide ? 260 : 232" />
      </div>
      <div v-if="todaysWorkouts.length" class="flex flex-wrap gap-2">
        <span
          v-for="(w, i) in todaysWorkouts.slice(0, 4)"
          :key="i"
          class="inline-flex items-center gap-1.5 rounded-full bg-tertiary-container px-3 py-1.5 text-label-large text-on-tertiary-container"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">{{ workoutLabel(w.kind)?.icon }}</span>
          {{ workoutLabel(w.kind)?.label }} · {{ w.minutes }} min
        </span>
      </div>
    </section>

    <section class="flex flex-col gap-3 lg:flex-1">
      <div class="flex items-center gap-3 px-1">
        <MLoadingIndicator :progress="progress" :size="44" contained :label="`${doneCount} of ${habits.length} habits done`" />
        <div class="min-w-0 flex-1">
          <h2 class="text-title-large text-on-surface">Habits</h2>
          <p class="text-body-medium text-on-surface-variant">{{ allDone ? 'All done today' : `${doneCount} of ${habits.length} done` }} · swipe a habit for more</p>
        </div>
      </div>
      <TransitionGroup name="pulse-list" tag="div" class="flex flex-col gap-1.5">
        <HabitRow
          v-for="h in habits"
          :key="h.id"
          :habit="h"
          :value="valueOn(h, today)"
          :skipped="!!h.skipped[today]"
          @open="props.detail.open($event.currentTarget as HTMLElement, h)"
          @log="log(h)"
          @complete="complete(h)"
          @skip="onSkip(h)"
          @reset="reset(h)"
        />
      </TransitionGroup>
      <p v-if="!habits.length" class="rounded-[28px] bg-surface-container-low p-6 text-center text-body-large text-on-surface-variant">
        No habits yet. Start one from the + button.
      </p>
    </section>
  </div>
</template>
