<script setup lang="ts">
/*
 * The day's three rings, one inside the other: Move (calories), Exercise (minutes) and Steps. Each is a full
 * MGauge drawn as M3 Expressive's wave, springing to new values with the expressive scheme, so it overshoots a
 * little when a workout lands. A ring past its goal keeps going round (the gauge caps at the goal, so the extra
 * shows as a second lap's number in the legend).
 */
import { computed } from 'vue'
import { MAnimatedNumber, MGauge, MShape } from '@m3ui-vue/m3ui-vue'
import { GOALS, type Activity } from '../data'

const props = withDefaults(defineProps<{ activity: Activity; size?: number; legend?: boolean }>(), { size: 248, legend: true })

const rings = computed(() => {
  const s = props.size
  // A wave reads on a thin stroke; each ring sits clear of its neighbor's wave (MGauge's wave is 0.6 of the stroke)
  const t = Math.max(8, Math.round(s * 0.042))
  const step = t + 2 * Math.round(t * 0.6) + 6
  return [
    { key: 'move', label: 'Move', unit: 'kcal', icon: 'local_fire_department', color: 'primary', value: props.activity.move, goal: GOALS.move, size: s, t },
    { key: 'exercise', label: 'Exercise', unit: 'min', icon: 'bolt', color: 'tertiary', value: props.activity.exercise, goal: GOALS.exercise, size: s - 2 * step, t },
    { key: 'steps', label: 'Steps', unit: '', icon: 'footprint', color: 'secondary', value: props.activity.steps, goal: GOALS.steps, size: s - 4 * step, t },
  ] as const
})
const allClosed = computed(() => rings.value.every((r) => r.value >= r.goal))
</script>

<template>
  <div class="flex flex-col items-center gap-6 @md:flex-row @md:justify-center @md:gap-10">
    <div class="relative grid shrink-0 place-items-center" :style="{ width: `${size}px`, height: `${size}px` }">
      <MGauge
        v-for="r in rings"
        :key="r.key"
        class="pulse-ring absolute"
        variant="full"
        wavy
        :value="Math.min(r.value, r.goal)"
        :max="r.goal"
        :size="r.size"
        :thickness="r.t"
        :color="r.color"
        :show-value="false"
        :tick-labels="false"
        motion-scheme="expressive"
        :aria-label="`${r.label}: ${r.value} of ${r.goal}`"
      />
      <span class="relative grid size-16 place-items-center" :class="allClosed ? 'text-on-primary' : 'text-on-primary-container'">
        <MShape :shape="allClosed ? 'SoftBurst' : 'Heart'" class="pulse-beat absolute inset-0" :class="allClosed ? 'text-primary' : 'text-primary-container'" />
        <span class="material-symbols-outlined relative text-[28px]" aria-hidden="true">{{ allClosed ? 'celebration' : 'favorite' }}</span>
      </span>
    </div>

    <ul v-if="legend" class="flex w-full max-w-xs flex-col gap-3">
      <li v-for="r in rings" :key="r.key" class="flex items-center gap-3">
        <span
          class="grid size-10 shrink-0 place-items-center rounded-full"
          :class="{ primary: 'bg-primary-container text-on-primary-container', tertiary: 'bg-tertiary-container text-on-tertiary-container', secondary: 'bg-secondary-container text-on-secondary-container' }[r.color]"
        >
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ r.icon }}</span>
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-label-large text-on-surface-variant">{{ r.label }}</p>
          <p class="pulse-display text-headline-small whitespace-nowrap text-on-surface">
            <MAnimatedNumber :value="r.value" /><span class="text-title-small text-on-surface-variant"> / {{ r.goal.toLocaleString('en-US') }} {{ r.unit }}</span>
          </p>
        </div>
        <span v-if="r.value >= r.goal" class="material-symbols-outlined text-[22px] text-primary" aria-label="Goal reached">check_circle</span>
      </li>
    </ul>
  </div>
</template>
