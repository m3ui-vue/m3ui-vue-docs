<script setup lang="ts">
/**
 * The Shapes page's playground for M3 Expressive's 35 MaterialShapes (MShape): pick one and the big stage morphs
 * into it on MShape's own spring; "Tour" walks through them all, the speed slider scales the spring. One morph at a
 * time; the tour never runs with reduced motion.
 */
import { computed, onUnmounted, ref, watch } from 'vue'
import { MButton, MIconButton, MShape, MSlider, shapeNames, shouldReduceMotion, type ShapeName } from '@m3ui-vue/m3ui-vue'
import InlineCode from '@/components/InlineCode.vue'

const current = ref<ShapeName>('Cookie9Sided')
const speed = ref(1)
const touring = ref(false)
const tone = ref<'primary' | 'secondary' | 'tertiary'>('primary')
const tones = ['primary', 'secondary', 'tertiary'] as const

const index = computed(() => shapeNames.indexOf(current.value))
const code = computed(() => `<MShape shape="${current.value}" class="h-24 w-24 text-${tone.value}" />`)

function pick(name: ShapeName) {
  current.value = name
}
function step(by: number) {
  const n = shapeNames.length
  current.value = shapeNames[(index.value + by + n) % n] as ShapeName
}
function random() {
  let next = current.value
  while (next === current.value) next = shapeNames[Math.floor(Math.random() * shapeNames.length)] as ShapeName
  current.value = next
}

let timer: ReturnType<typeof setInterval> | undefined
watch(touring, (on) => {
  clearInterval(timer)
  if (on && !shouldReduceMotion()) timer = setInterval(() => step(1), 1400 / Math.max(speed.value, 0.5))
  else touring.value = false
})
watch(speed, () => {
  if (touring.value) {
    touring.value = false
    requestAnimationFrame(() => { touring.value = true })
  }
})
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="grid gap-3 rounded-[2.5rem] bg-surface-container p-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] sm:p-4">
    <!-- Stage -->
    <div class="flex min-w-0 flex-col gap-4 rounded-[2rem] bg-surface p-5 sm:p-6">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <span class="block text-label-large text-on-surface-variant">{{ index + 1 }} / {{ shapeNames.length }}</span>
          <span class="block text-headline-medium font-medium tracking-[-0.015em] [overflow-wrap:anywhere]" aria-live="polite">{{ current }}</span>
        </div>
        <div class="flex shrink-0 gap-1">
          <MIconButton icon="chevron_left" label="Previous shape" variant="tonal" class="m3-rtl:-scale-x-100" @click="step(-1)" />
          <MIconButton icon="chevron_right" label="Next shape" variant="tonal" class="m3-rtl:-scale-x-100" @click="step(1)" />
        </div>
      </div>
      <div class="relative mx-auto aspect-square w-full max-w-72">
        <MShape :shape="current" :speed="speed" :fill="`var(--color-${tone})`" class="h-full w-full" />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <MButton :icon="touring ? 'pause' : 'play_arrow'" :variant="touring ? 'tonal' : 'filled'" @click="touring = !touring">
          {{ touring ? 'Stop' : 'Tour' }}
        </MButton>
        <MButton variant="outlined" icon="shuffle" @click="random">Random</MButton>
        <div class="ms-auto flex gap-1.5" role="radiogroup" aria-label="Color">
          <button
            v-for="t in tones"
            :key="t"
            type="button"
            role="radio"
            :aria-checked="tone === t"
            :aria-label="t"
            class="h-8 w-8 cursor-pointer rounded-full border-2 transition-[border-radius] duration-(--duration-short-4) focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            :class="tone === t ? 'rounded-[0.625rem] border-on-surface' : 'border-transparent'"
            :style="{ background: `var(--color-${t})` }"
            @click="tone = t"
          />
        </div>
      </div>
      <MSlider v-model="speed" :min="0.25" :max="2" :step="0.25" label="Morph speed" show-value size="xs" />
      <InlineCode :code="code" />
    </div>

    <!-- All 35 -->
    <div class="grid min-w-0 grid-cols-5 content-start gap-1.5 sm:grid-cols-7 lg:grid-cols-5 xl:grid-cols-6">
      <button
        v-for="name in shapeNames"
        :key="name"
        type="button"
        v-state-layer
        class="shape-cell relative flex aspect-square min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-[1.25rem] p-2.5"
        :class="current === name ? 'bg-primary-container text-on-primary-container' : 'bg-surface text-on-surface-variant'"
        :aria-pressed="current === name"
        :aria-label="name"
        :title="name"
        @click="pick(name as ShapeName)"
      >
        <MShape :shape="name as ShapeName" :animate="false" class="h-full w-full" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.shape-cell:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
</style>
