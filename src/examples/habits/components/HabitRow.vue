<script setup lang="ts">
/*
 * One habit for today. Its badge is the habit's own shape, which springs into a burst when the day's goal is met.
 * A counted habit has a + inside a wavy ring that fills as you log; a yes/no habit a check button. Swipe it towards
 * the end to mark it done (all the way commits), towards the start to skip today or clear it. A tap opens the
 * habit (the view grows out of the row: MContainerTransform, opened from the parent's controller).
 */
import { computed } from 'vue'
import { MCircleProgressBar, MIconButton, MShape, MSwipeActions, type SwipeAction } from '@m3ui-vue/m3ui-vue'
import { plural, type Habit } from '../data'
import { tones } from '../tones'

const props = defineProps<{ habit: Habit; value: number; skipped: boolean }>()
const emit = defineEmits<{ open: [event: MouseEvent | KeyboardEvent]; log: []; complete: []; skip: []; reset: [] }>()

const done = computed(() => props.value >= props.habit.goal)
const tone = computed(() => tones[props.habit.color])
const counted = computed(() => props.habit.goal > 1)
const progress = computed(() => Math.min(100, (props.value / props.habit.goal) * 100))
const status = computed(() => {
  if (props.skipped) return 'Skipped today'
  if (counted.value) return `${props.value} of ${props.habit.goal} ${plural(props.habit.goal, props.habit.unit)}`
  return done.value ? 'Done' : 'Not yet'
})

const actions = computed<SwipeAction[]>(() => [
  { label: 'Done', icon: 'check', color: 'primary', side: 'start', onClick: () => emit('complete'), disabled: done.value },
  { label: 'Clear', icon: 'restart_alt', color: 'error', side: 'end', onClick: () => emit('reset'), disabled: !props.value && !props.skipped },
  { label: 'Skip', icon: 'redo', color: 'secondary', side: 'end', onClick: () => emit('skip'), disabled: props.skipped },
])
</script>

<template>
  <MSwipeActions :actions="actions" full-swipe="start" class="pulse-row overflow-hidden rounded-[28px]" group="pulse">
    <div
      class="flex items-center gap-4 py-3 ps-3 pe-4 transition-colors duration-300"
      :class="done ? 'bg-surface-container-high' : 'bg-surface-container-low'"
      role="button"
      tabindex="0"
      :aria-label="`${habit.name}: ${status}. Open`"
      @click="emit('open', $event)"
      @keydown.enter.self="emit('open', $event)"
    >
      <span class="relative grid size-14 shrink-0 place-items-center" :class="done ? tone.onStrong : tone.onSoft">
        <MShape :shape="done ? 'SoftBurst' : habit.shape" :speed="0.8" class="absolute inset-0 transition-colors duration-300" :class="done ? tone.strong : tone.soft" />
        <span class="material-symbols-outlined relative text-[26px]" :class="done && 'pulse-filled'" aria-hidden="true">{{ habit.icon }}</span>
      </span>
      <div class="min-w-0 flex-1">
        <p class="truncate text-title-medium text-on-surface" :class="skipped && 'text-on-surface-variant line-through decoration-2'">{{ habit.name }}</p>
        <p class="truncate text-body-medium text-on-surface-variant">{{ status }}</p>
      </div>
      <MCircleProgressBar v-if="counted" :value="progress" :size="52" :thickness="5" :color="habit.color" :wavelength="12" class="shrink-0">
        <MIconButton
          :icon="done ? 'check' : 'add'"
          :label="done ? `${habit.name}: goal met, log more` : `Log ${habit.step} ${plural(habit.step, habit.unit)}`"
          size="xs"
          :variant="done ? 'filled' : 'tonal'"
          :color="habit.color"
          @click.stop="emit('log')"
        />
      </MCircleProgressBar>
      <MIconButton
        v-else
        :icon="done ? 'check' : 'radio_button_unchecked'"
        :label="done ? `Mark ${habit.name} not done` : `Mark ${habit.name} done`"
        size="md"
        :shape="done ? 'squared' : 'rounded'"
        :variant="done ? 'filled' : 'outlined'"
        :color="habit.color"
        class="shrink-0"
        @click.stop="done ? emit('reset') : emit('complete')"
      />
    </div>
  </MSwipeActions>
</template>
