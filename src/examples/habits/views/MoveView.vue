<script setup lang="ts">
/*
 * Move: pick a workout from a grid of big shape buttons (the picked one springs into a burst), then either log a
 * past one with a duration, or start it live: a large shape turns and changes on every minute, the time and the
 * calories roll up, and Finish adds it to the rings.
 */
import { computed, inject, onBeforeUnmount, ref } from 'vue'
import { MAnimatedNumber, MButton, MShape, MSlider, MToggleButton, type ShapeName } from '@m3ui-vue/m3ui-vue'
import { workouts, type Workout } from '../data'
import { useHabits } from '../useHabits'
import { SNACKBAR } from '../snackbar'
import ActivityRings from '../components/ActivityRings.vue'

defineProps<{ wide: boolean }>()
const emit = defineEmits<{ done: [] }>()
const { activity, logWorkout } = useHabits()
const snackbar = inject(SNACKBAR)!

const shapes: ShapeName[] = ['Cookie9Sided', 'Clover8Leaf', 'Pentagon', 'Flower', 'Puffy', 'Gem']
const kind = ref<Workout>('run')
const current = computed(() => workouts.find((w) => w.value === kind.value)!)
const minutes = ref(30)

// ── Live ──
const startedAt = ref<number | null>(null)
const pausedFor = ref(0)
const pausedAt = ref<number | null>(null)
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
const running = computed({
  get: () => startedAt.value !== null && pausedAt.value === null,
  set: (on: boolean) => {
    if (on && pausedAt.value !== null) { pausedFor.value += Date.now() - pausedAt.value; pausedAt.value = null }
    else if (!on) pausedAt.value = Date.now()
  },
})
const elapsed = computed(() => (startedAt.value === null ? 0 : Math.floor(((pausedAt.value ?? now.value) - startedAt.value - pausedFor.value) / 1000)))
const liveKcal = computed(() => Math.round((elapsed.value / 60) * current.value.kcal))
const liveShape = computed<ShapeName>(() => shapes[Math.floor(elapsed.value / 60) % shapes.length]!)

function start() {
  startedAt.value = Date.now()
  pausedFor.value = 0
  pausedAt.value = null
  timer = setInterval(() => { now.value = Date.now() }, 250)
}
function finish() {
  const mins = Math.max(1, Math.round(elapsed.value / 60))
  clearInterval(timer)
  startedAt.value = null
  logWorkout(kind.value, mins)
  snackbar(`${current.value.label} logged: ${mins} min, ${mins * current.value.kcal} kcal`)
  emit('done')
}
function logPast() {
  logWorkout(kind.value, minutes.value)
  snackbar(`${current.value.label} logged: ${minutes.value} min, ${minutes.value * current.value.kcal} kcal`)
  emit('done')
}
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="@container mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-2 pb-32">
    <!-- Live workout -->
    <section v-if="startedAt !== null" class="flex flex-col items-center gap-6 rounded-[48px] bg-tertiary-container p-8 text-on-tertiary-container">
      <p class="text-title-large">{{ current.label }}</p>
      <span class="relative grid size-56 place-items-center">
        <MShape :shape="liveShape" class="pulse-spin absolute inset-0 text-tertiary" :class="running && 'pulse-spin-on'" />
        <span class="pulse-display pulse-wide relative text-[56px] leading-none font-semibold text-on-tertiary tabular-nums">
          <MAnimatedNumber :value="elapsed" type="duration" />
        </span>
      </span>
      <p class="pulse-display text-headline-medium"><MAnimatedNumber :value="liveKcal" /> kcal</p>
      <div class="flex items-center gap-3">
        <MToggleButton v-model:checked="running" :icon="running ? 'pause' : 'play_arrow'" size="lg" variant="tonal">{{ running ? 'Pause' : 'Resume' }}</MToggleButton>
        <MButton icon="flag" size="lg" @click="finish">Finish</MButton>
      </div>
    </section>

    <template v-else>
      <div class="grid gap-6 @3xl:grid-cols-[1fr_auto] @3xl:items-start">
        <section class="flex flex-col gap-4">
          <h2 class="pulse-display pulse-wide text-[40px] leading-tight font-semibold text-on-surface">Time to move</h2>
          <div class="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Workout">
            <button
              v-for="(w, i) in workouts"
              :key="w.value"
              type="button"
              role="radio"
              :aria-checked="kind === w.value"
              class="group flex flex-col items-center gap-2 rounded-[28px] p-3 outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              @click="kind = w.value"
            >
              <span class="relative grid aspect-square w-full max-w-28 place-items-center" :class="kind === w.value ? 'text-on-tertiary' : 'text-on-secondary-container'">
                <MShape
                  :shape="kind === w.value ? 'SoftBurst' : shapes[i]!"
                  class="absolute inset-0 transition-[color,transform] duration-300 group-active:scale-95"
                  :class="kind === w.value ? 'text-tertiary' : 'text-secondary-container'"
                />
                <span class="material-symbols-outlined relative text-[36px]" aria-hidden="true">{{ w.icon }}</span>
              </span>
              <span class="text-label-large" :class="kind === w.value ? 'text-on-surface' : 'text-on-surface-variant'">{{ w.label }}</span>
            </button>
          </div>
        </section>
        <section class="hidden rounded-[40px] bg-surface-container-low p-6 @3xl:block">
          <ActivityRings :activity="activity" :size="200" :legend="false" />
        </section>
      </div>

      <section class="flex flex-col gap-4 rounded-[32px] bg-surface-container-low p-5">
        <MButton icon="play_arrow" size="lg" morph class="w-full" @click="start">Start {{ current.label.toLowerCase() }}</MButton>
        <div class="flex items-center gap-2 text-body-medium text-on-surface-variant">
          <span class="h-px flex-1 bg-outline-variant" /> or log one you did <span class="h-px flex-1 bg-outline-variant" />
        </div>
        <MSlider v-model="minutes" :min="5" :max="120" :step="5" label="Minutes" show-value show-tooltip />
        <MButton variant="tonal" icon="add" @click="logPast">Log {{ minutes }} min · {{ minutes * current.kcal }} kcal</MButton>
      </section>
    </template>
  </div>
</template>
