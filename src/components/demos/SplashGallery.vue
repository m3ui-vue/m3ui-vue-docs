<script setup lang="ts">
// Every bootsplash preset at once, scaled down, in this site's current theme (light/dark and palette)
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { splashHtml, SPLASH_BASELINE, SPLASH_LOGO_SIZES, SPLASH_PRESETS, SPLASH_SIZES, SPLASH_TOKENS, type M3SplashColors, type M3SplashPreset } from '@m3ui-vue/electron/splash-html'

const props = withDefaults(defineProps<{ indicator?: 'wavy' | 'linear' }>(), { indicator: 'wavy' })
const SCALE = 0.62
const tick = ref(0)
const observer = new MutationObserver(() => setTimeout(() => tick.value++, 400))
observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-palette', 'style'] })
onBeforeUnmount(() => observer.disconnect())

// A pretend start on a loop in every frame: indeterminate for a moment, then steps up to full, then again (each preset
// out of step with the others)
const frames = ref<HTMLIFrameElement[]>([])
const STEPS: [number | null, string][] = [[null, 'Starting…'], [null, 'Starting…'], [0.12, 'Reading settings…'], [0.35, 'Loading your workspace…'], [0.6, 'Syncing projects…'], [0.82, 'Almost there…'], [1, 'Ready'], [1, 'Ready']]
let timer: ReturnType<typeof setInterval> | undefined
let step = 0
onMounted(() => {
  timer = setInterval(() => {
    step++
    frames.value.forEach((f, i) => {
      const [progress, text] = STEPS[(step + i * 2) % STEPS.length]!
      ;(f.contentWindow as unknown as { m3splash?: { set(o: object): void } } | null)?.m3splash?.set({ progress, status: text })
    })
  }, 650)
})
onBeforeUnmount(() => clearInterval(timer))

function colors(): M3SplashColors {
  const dark = document.documentElement.classList.contains('dark')
  const cs = getComputedStyle(document.documentElement)
  const out = { ...SPLASH_BASELINE[dark ? 'dark' : 'light'] }
  for (const [k, token] of Object.entries(SPLASH_TOKENS) as [keyof M3SplashColors, string][]) {
    const v = cs.getPropertyValue(token).trim()
    if (v) out[k] = v
  }
  return out
}

const progress: Record<M3SplashPreset, number | null> = { classic: 0.62, banner: 0.4, minimal: null, immersive: 0.8, spotlight: 0.5, split: 0.7, expressive: null, aurora: 0.35 }
const status: Record<M3SplashPreset, string> = { classic: 'Syncing 12 of 20 projects', banner: 'Loading your workspace…', minimal: '', immersive: 'Almost there…', spotlight: 'Warming up…', split: 'Opening your library…', expressive: 'Getting things ready…', aurora: 'Loading your workspace…' }
function page(preset: M3SplashPreset): string {
  void tick.value
  return splashHtml({
    title: 'Acme Studio', status: status[preset], footer: 'v1.4.0', progress: progress[preset], colors: colors(),
    logoSize: SPLASH_LOGO_SIZES[preset], fontFamily: 'system-ui, sans-serif', rounded: true, preset, indicator: props.indicator,
  })
}
</script>

<template>
  <div class="flex w-full flex-wrap items-end justify-center gap-6">
    <figure v-for="p in SPLASH_PRESETS" :key="p" class="flex flex-col items-center gap-2">
      <div class="overflow-hidden rounded-[17px] shadow-elevation-2" :style="{ width: SPLASH_SIZES[p].width * SCALE + 'px', height: SPLASH_SIZES[p].height * SCALE + 'px' }">
        <iframe
          ref="frames"
          :srcdoc="page(p)"
          :title="`${p} preset`"
          class="block origin-top-left border-0"
          :style="{ width: SPLASH_SIZES[p].width + 'px', height: SPLASH_SIZES[p].height + 'px', transform: `scale(${SCALE})`, colorScheme: 'normal' }"
        />
      </div>
      <figcaption class="font-mono text-label-large text-on-surface-variant">'{{ p }}'</figcaption>
    </figure>
  </div>
</template>
