<script setup lang="ts">
// The bootsplash page of @m3ui-vue/electron and @m3ui-vue/tauri (the same page), live in an iframe, painted with this
// site's theme as an app's splash is from its second launch
import { computed, onBeforeUnmount, ref } from 'vue'
import { MButton, MSegmentedButton, MSlider, MSwitch, MTextField, useTheme } from '@m3ui-vue/m3ui-vue'
import { splashHtml, SPLASH_BASELINE, SPLASH_LOGO_SIZES, SPLASH_SIZES, SPLASH_TOKENS, type M3SplashColors, type M3SplashIndicator, type M3SplashPreset } from '@m3ui-vue/electron/splash-html'

// The preview: the real page, in an iframe, painted like the splash of an app that last showed this site's theme
const title = ref('Acme Studio')
const status = ref('Loading your workspace…')
const mode = ref<'determinate' | 'indeterminate'>('indeterminate')
const preset = ref<M3SplashPreset>('classic')
const indicator = ref<M3SplashIndicator>('wavy')
const size = computed(() => SPLASH_SIZES[preset.value])
const value = ref(40)
const remembered = ref(true)
const { theme } = useTheme()
const tick = ref(0)

function siteColors(): M3SplashColors {
  tick.value // eslint-disable-line no-unused-expressions
  const dark = document.documentElement.classList.contains('dark')
  if (!remembered.value) return SPLASH_BASELINE[dark ? 'dark' : 'light']
  const cs = getComputedStyle(document.documentElement)
  const out = { ...SPLASH_BASELINE[dark ? 'dark' : 'light'] }
  for (const [k, token] of Object.entries(SPLASH_TOKENS) as [keyof M3SplashColors, string][]) {
    const v = cs.getPropertyValue(token).trim()
    if (v) out[k] = v
  }
  return out
}

// Re-read the tokens when the site's theme or palette changes (after their transition)
const observer = new MutationObserver(() => setTimeout(() => tick.value++, 400))
observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-palette', 'style'] })
onBeforeUnmount(() => observer.disconnect())

const page = computed(() => {
  void theme.value
  return splashHtml({
    title: title.value,
    status: status.value,
    progress: mode.value === 'indeterminate' ? null : value.value / 100,
    colors: siteColors(),
    logoSize: SPLASH_LOGO_SIZES[preset.value],
    preset: preset.value,
    indicator: indicator.value,
    fontFamily: 'system-ui, sans-serif',
    rounded: true,
    footer: 'v1.4.0',
  })
})

const frame = ref<HTMLIFrameElement>()
let playing = 0
async function play() {
  const run = ++playing
  const set = (o: object) => (frame.value?.contentWindow as unknown as { m3splash?: { set(o: object): void } })?.m3splash?.set(o)
  const steps: [number | null, string][] = [[null, 'Starting…'], [0.15, 'Reading settings…'], [0.45, 'Loading your workspace…'], [0.8, 'Syncing projects…'], [1, 'Ready']]
  for (const [progress, text] of steps) {
    if (run !== playing) return
    set({ progress, status: text })
    await new Promise((r) => setTimeout(r, 700))
  }
}

// A set time: the page fills the bar by itself (what `duration` does)
function fill() {
  playing++
  const w = frame.value?.contentWindow as unknown as { m3splash?: { fill(ms: number): void; set(o: object): void } }
  w?.m3splash?.set({ status: 'Loading your workspace…' })
  w?.m3splash?.fill(3000)
}
</script>

<template>
  <div class="flex w-full flex-wrap items-start justify-center gap-8">
    <div class="max-w-full overflow-hidden rounded-[28px] shadow-elevation-3" :style="{ width: size.width + 'px', height: size.height + 'px' }">
      <iframe ref="frame" :srcdoc="page" title="Bootsplash preview" class="block border-0" :style="{ width: size.width + 'px', height: size.height + 'px', colorScheme: 'normal' }" />
    </div>
    <div class="flex w-96 max-w-full flex-col gap-4">
      <MSegmentedButton
        v-model="preset"
        density="compact"
        :options="[{ value: 'classic', label: 'Classic' }, { value: 'banner', label: 'Banner' }, { value: 'minimal', label: 'Minimal' }, { value: 'immersive', label: 'Immersive' }]"
      />
      <MSegmentedButton
        v-model="indicator"
        :options="[{ value: 'wavy', label: 'Wavy' }, { value: 'linear', label: 'Linear' }]"
      />
      <MTextField v-model="title" label="Title" />
      <MTextField v-model="status" label="Status" />
      <MSegmentedButton
        v-model="mode"
        :options="[{ value: 'indeterminate', label: 'Indeterminate' }, { value: 'determinate', label: 'Value' }]"
      />
      <MSlider v-model="value" :disabled="mode === 'indeterminate'" label="Progress" :show-value="true" />
      <MSwitch v-model="remembered" label="Remembered theme (off: first launch)" />
      <div class="flex flex-wrap gap-2">
        <MButton icon="play_arrow" variant="tonal" @click="play">Play a start</MButton>
        <MButton icon="timer" variant="outlined" @click="fill">Fill in 3 s</MButton>
      </div>
    </div>
  </div>
</template>
