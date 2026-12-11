<script setup lang="ts">
/**
 * The day's arc from sunrise to sunset with the sun (an MShape) where it is now; below the horizon at night,
 * a moon waits at the edge.
 */
import { computed } from 'vue'
import { MShape } from '@m3ui-vue/m3ui-vue'
import { fmtClock } from '../data'

const props = defineProps<{ sunrise: number; sunset: number; now: number }>()

const t = computed(() => Math.min(1, Math.max(0, (props.now - props.sunrise) / (props.sunset - props.sunrise))))
const up = computed(() => props.now >= props.sunrise && props.now < props.sunset)
// The arc: a half ellipse inside a 200×100 box, from (10, 90) to (190, 90)
const x = computed(() => 100 - 90 * Math.cos(Math.PI * t.value))
const y = computed(() => 90 - 72 * Math.sin(Math.PI * t.value))
const length = computed(() => (up.value ? t.value : props.now >= props.sunset ? 1 : 0))
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="relative aspect-[2/1] w-full">
      <svg viewBox="0 0 200 100" class="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <line x1="0" y1="90" x2="200" y2="90" class="stroke-outline-variant" stroke-width="1.5" />
        <path d="M10 90 A90 72 0 0 1 190 90" fill="none" class="stroke-outline-variant" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round" />
        <path d="M10 90 A90 72 0 0 1 190 90" fill="none" class="stroke-primary" stroke-width="3" stroke-linecap="round" pathLength="1" :stroke-dasharray="`${length} 1`" />
      </svg>
      <MShape
        :shape="up ? 'VerySunny' : 'Cookie12Sided'"
        class="absolute h-[22%] w-auto aspect-square -translate-x-1/2 -translate-y-1/2 transition-[left,top] duration-700"
        :class="up ? 'nimbus-spin text-primary' : 'text-secondary'"
        :style="{ left: `${(up ? x : 190) / 2}%`, top: `${up ? y : 90}%` }"
      />
    </div>
    <div class="flex justify-between text-label-medium text-on-surface-variant">
      <span>↑ {{ fmtClock(sunrise) }}</span>
      <span>↓ {{ fmtClock(sunset) }}</span>
    </div>
  </div>
</template>
