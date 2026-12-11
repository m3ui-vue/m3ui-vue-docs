<script setup lang="ts">
// The home's hero: an emphasized display headline beside a cluster of M3 shapes that take turns morphing (MShape's
// own spring; one shape at a time, only while the hero is on screen, never with reduced motion). The cluster is a
// button too: pressing it morphs all four at once.
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { MButton, MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import type { ShapeName } from '@m3ui-vue/m3ui-vue'
import { useInView, prefersReducedMotion } from './useInView'
import { emitDemo } from './demoEvent'

const props = defineProps<{ componentCount: number }>()

const version = ref('')
onMounted(async () => {
  try {
    const res = await fetch('https://registry.npmjs.org/@m3ui-vue/m3ui-vue/latest')
    version.value = (await res.json()).version
  } catch { /* no chip */ }
})

const cycles: ShapeName[][] = [
  ['Cookie9Sided', 'Sunny', 'Flower', 'SoftBurst', 'Clover8Leaf'],
  ['Circle', 'Square', 'Diamond', 'Slanted'],
  ['Arch', 'Gem', 'Heart', 'Pentagon', 'Bun'],
  ['Triangle', 'Clover4Leaf', 'Oval', 'Ghostish', 'PixelCircle'],
]
const step = ref([0, 0, 0, 0])
const shapeOf = (i: number) => cycles[i]![step.value[i]! % cycles[i]!.length]!

const artEl = ref<HTMLElement | null>(null)
const inView = useInView(artEl)
let timer = 0
let turn = 0
function tick() {
  if (document.hidden) return
  const next = [...step.value]
  next[turn % 4]!++
  step.value = next
  turn++
}
function startAuto() {
  stopAuto()
  if (!prefersReducedMotion()) timer = window.setInterval(tick, 2200)
}
function stopAuto() {
  if (timer) window.clearInterval(timer)
  timer = 0
}
watch(inView, (v) => (v ? startAuto() : stopAuto()))
onUnmounted(stopAuto)

function morphAll() {
  step.value = step.value.map((s) => s + 1)
  emitDemo('shape-morph', step.value.map((_, i) => shapeOf(i)))
  startAuto() // restart the turn so an auto morph doesn't follow right after
}

const rounded = () => `${Math.floor(props.componentCount / 10) * 10}+`
</script>

<template>
  <section class="@container relative overflow-hidden rounded-[48px] bg-primary-container text-on-primary-container">
    <div class="grid items-center gap-8 px-6 pb-8 pt-10 @3xl:grid-cols-[1.12fr_1fr] @3xl:gap-6 @3xl:px-12 @3xl:py-14">
      <div class="relative z-10 flex min-w-0 flex-col items-start gap-6">
        <div class="flex flex-wrap items-center gap-2">
          <router-link
            to="/changelog"
            class="inline-flex items-center gap-2 rounded-full bg-primary py-1 pe-3 ps-1 text-label-large text-on-primary no-underline outline-offset-2 transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span class="rounded-full bg-on-primary px-2.5 py-1 text-label-large font-bold text-primary">2.0</span>
            Material 3 Expressive
            <MIcon name="arrow_forward" :size="18" />
          </router-link>
          <span v-if="version" class="rounded-full border border-on-primary-container/30 px-3 py-1.5 text-label-large">
            v{{ version }} on npm
          </span>
        </div>

        <h1 class="text-[clamp(2.75rem,8cqw,4.75rem)] font-bold leading-[0.95] tracking-[-0.045em]">
          <span class="mb-4 block text-title-large font-medium tracking-normal opacity-80">M3UI Vue</span>
          Material 3,
          <span class="block">expressive,</span>
          <span class="block">for <span class="inline-block rounded-[0.32em] bg-primary px-[0.16em] pb-[0.04em] text-on-primary">Vue</span>.</span>
        </h1>

        <p class="max-w-xl text-body-large text-on-primary-container/85 @3xl:text-title-medium @3xl:font-normal">
          {{ rounded() }} Material Design 3 components for Vue 3 and Tailwind CSS v4, ported from Google's own Compose
          source: springs, shape morphs, button groups, floating toolbars and the rest of M3 Expressive.
          Accessible, tree-shakeable and typed, in 40 palettes or one generated from your own color.
        </p>

        <div class="flex flex-wrap gap-3">
          <MButton size="md" morph icon="rocket_launch" to="/getting-started/setup">Get started</MButton>
          <MButton size="md" morph variant="tonal" icon="widgets" to="/components/buttons">Components</MButton>
          <a href="https://github.com/m3ui-vue/m3ui-vue" target="_blank" rel="noopener" tabindex="-1">
            <MButton size="md" morph variant="outlined" icon="open_in_new" content-color="on-primary-container">GitHub</MButton>
          </a>
        </div>
      </div>

      <!-- The shapes -->
      <div ref="artEl" class="@container relative mx-auto aspect-square w-full max-w-[300px] @3xl:max-w-[420px]">
        <button
          type="button"
          class="absolute inset-0 cursor-pointer rounded-[40px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
          aria-label="Morph the shapes"
          @click="morphAll"
        >
          <span class="absolute start-0 top-[4%] h-[62%] w-[62%]">
            <MShape :shape="shapeOf(0)" class="h-full w-full text-primary" />
            <span class="absolute inset-0 flex items-center justify-center text-[17cqw] font-bold tracking-[-0.05em] text-on-primary">2.0</span>
          </span>
          <MShape :shape="shapeOf(1)" class="absolute end-[4%] top-[2%] h-[30%] w-[30%] text-secondary" />
          <span class="absolute bottom-0 end-0 h-[50%] w-[50%]">
            <MShape :shape="shapeOf(2)" class="h-full w-full text-tertiary" />
            <span class="absolute inset-0 flex items-center justify-center text-on-tertiary"><MIcon name="favorite" filled :size="44" /></span>
          </span>
          <span class="absolute bottom-[5%] start-[8%] h-[28%] w-[28%]">
            <MShape :shape="shapeOf(3)" class="h-full w-full text-surface" />
            <span class="absolute inset-0 flex items-center justify-center text-on-surface"><MIcon name="touch_app" :size="32" /></span>
          </span>
        </button>
      </div>
    </div>
  </section>
</template>
