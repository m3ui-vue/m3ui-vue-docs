<script setup lang="ts">
import { ref } from 'vue'
import { MProgressBar, MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const progressVal = ref(50)
const progressWavy = ref(50)
// Indeterminate until "loaded": a download that first has to find out its size
const loading = ref<number | undefined>(undefined)
let loadTimer = 0
function restartLoad() {
  clearInterval(loadTimer)
  loading.value = undefined
  setTimeout(() => {
    loading.value = 20
    loadTimer = window.setInterval(() => {
      loading.value = Math.min(100, (loading.value ?? 0) + 8)
      if (loading.value >= 100) clearInterval(loadTimer)
    }, 400)
  }, 2200)
}

const progressProps: PropDef[] = [
  { name: 'value', type: 'number', description: 'Progress 0–100 (omit for indeterminate)' },
  { name: 'indeterminate', type: 'boolean', default: 'false', description: 'Indeterminate animation — also implied by omitting value' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | string", default: "'primary'", description: 'Bar color: an M3 role or any CSS color (#fff over a photo, say)' },
  { name: 'trackColor', type: 'string', description: "Track color: an M3 role or any CSS color. Default secondary-container for primary (the M3 token), another role's own container, or the bar color at 24% for a CSS color" },
  { name: 'variant', type: "'linear' | 'wavy'", default: "'linear'", description: 'Bar style' },
  { name: 'thickness', type: 'number', default: '4', description: 'Stroke width in px of the bar and the track (M3 4dp, both variants)' },
  { name: 'gapSize', type: 'number', default: '4', description: 'Space between the bar and the track, in px (TrackActiveSpace)' },
  { name: 'stopSize', type: 'number', default: '4', description: 'Diameter of the stop indicator at the end of a determinate track, never wider than thickness; 0 hides it' },
  { name: 'wavelength', type: 'number', description: 'wavy: length of one wave in px. Default 40 with a value, 20 while indeterminate' },
  { name: 'waveSpeed', type: 'number', description: 'wavy: how fast the wave travels toward the start, in px/s. Default one wavelength per second; 0 stops it' },
  { name: 'amplitude', type: 'number | (progress: number) => number', description: 'wavy: wave height as a fraction (0–1) of its 3px maximum, or a function of the progress (0–1, NaN while indeterminate). Default flat up to 10% and from 95%, full in between' },
  { name: 'label', type: 'string', description: "Label text above the bar, and the progress bar's accessible name" },
  { name: 'hideLabel', type: 'boolean', default: 'false', description: 'Keep label as the accessible name only, without showing it' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MProgressBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A linear progress indicator — determinate, indeterminate, or the M3 Expressive wavy variant. The wavy one
        switches smoothly from indeterminate to a value: the moving lines run off the track, then the bar grows into it.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Progress Bars"
      description="Determinate, indeterminate, and wavy variants."
      :code="`<template>
  <div class=&quot;w-full space-y-6&quot;>
    <MProgressBar :value=&quot;65&quot; label=&quot;Uploading... 65%&quot; />
    <MProgressBar :indeterminate=&quot;true&quot; color=&quot;tertiary&quot; label=&quot;Loading...&quot; />
    <MProgressBar :value=&quot;80&quot; variant=&quot;wavy&quot; color=&quot;secondary&quot; label=&quot;Processing...&quot; />
    <div class=&quot;flex gap-4&quot;>
      <MProgressBar :value=&quot;30&quot; color=&quot;error&quot; />
      <MProgressBar :value=&quot;60&quot; color=&quot;primary&quot; />
      <MProgressBar :value=&quot;90&quot; color=&quot;tertiary&quot; />
    </div>
  </div>
</template>`"
      :script="`import { MProgressBar } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-6">
        <MProgressBar :value="65" label="Uploading... 65%" />
        <MProgressBar :indeterminate="true" color="tertiary" label="Loading..." />
        <MProgressBar :value="80" variant="wavy" color="secondary" label="Processing..." />
        <div class="flex gap-4">
          <MProgressBar :value="30" color="error" />
          <MProgressBar :value="60" color="primary" />
          <MProgressBar :value="90" color="tertiary" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Interactive Progress"
      description="Use the buttons to increase or decrease the progress value."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <div>
    <p class=&quot;mb-2 text-label-large font-medium&quot;>Default</p>
    <MProgressBar :value=&quot;progress&quot; :label=&quot;\`\${progress}%\`&quot; />
    <div class=&quot;mt-3 flex items-center gap-3&quot;>
      <MButton variant=&quot;tonal&quot; icon=&quot;remove&quot; @click=&quot;progress = Math.max(0, progress - 10)&quot;>- 10</MButton>
      <span class=&quot;w-12 text-center text-title-medium font-medium&quot;>{{ progress }}%</span>
      <MButton variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;progress = Math.min(100, progress + 10)&quot;>+ 10</MButton>
      <MButton variant=&quot;text&quot; @click=&quot;progress = 0&quot;>Reset</MButton>
    </div>
  </div>
  <div>
    <p class=&quot;mb-2 text-label-large font-medium&quot;>Wavy</p>
    <MProgressBar :value=&quot;wavyProgress&quot; variant=&quot;wavy&quot; color=&quot;secondary&quot; :label=&quot;\`\${wavyProgress}%\`&quot; />
    <div class=&quot;mt-3 flex items-center gap-3&quot;>
      <MButton variant=&quot;tonal&quot; icon=&quot;remove&quot; @click=&quot;wavyProgress = Math.max(0, wavyProgress - 10)&quot;>- 10</MButton>
      <span class=&quot;w-12 text-center text-title-medium font-medium&quot;>{{ wavyProgress }}%</span>
      <MButton variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;wavyProgress = Math.min(100, wavyProgress + 10)&quot;>+ 10</MButton>
      <MButton variant=&quot;text&quot; @click=&quot;wavyProgress = 0&quot;>Reset</MButton>
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MProgressBar, MButton } from '@m3ui-vue/m3ui-vue'

const progress = ref(50)
const wavyProgress = ref(50)`"
    >
      <div class="w-full space-y-6">
        <div>
          <p class="mb-2 text-label-large font-medium">Default</p>
          <MProgressBar :value="progressVal" :label="`${progressVal}%`" />
          <div class="mt-3 flex items-center gap-3">
            <MButton variant="tonal" icon="remove" @click="progressVal = Math.max(0, progressVal - 10)">- 10</MButton>
            <span class="w-12 text-center text-title-medium font-medium">{{ progressVal }}%</span>
            <MButton variant="tonal" icon="add" @click="progressVal = Math.min(100, progressVal + 10)">+ 10</MButton>
            <MButton variant="text" @click="progressVal = 0">Reset</MButton>
          </div>
        </div>
        <div>
          <p class="mb-2 text-label-large font-medium">Wavy</p>
          <MProgressBar :value="progressWavy" variant="wavy" color="secondary" :label="`${progressWavy}%`" />
          <div class="mt-3 flex items-center gap-3">
            <MButton variant="tonal" icon="remove" @click="progressWavy = Math.max(0, progressWavy - 10)">- 10</MButton>
            <span class="w-12 text-center text-title-medium font-medium">{{ progressWavy }}%</span>
            <MButton variant="tonal" icon="add" @click="progressWavy = Math.min(100, progressWavy + 10)">+ 10</MButton>
            <MButton variant="text" @click="progressWavy = 0">Reset</MButton>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="From indeterminate to a value"
      description="Start indeterminate (no value) and set a value once you know it. The wavy bar lets the lines on the track run off it, faster and faster, then grows from the empty track into the value."
      :code="`<div class=&quot;w-full space-y-4&quot;>
  <MProgressBar variant=&quot;wavy&quot; :value=&quot;loading&quot; :label=&quot;loading === undefined ? 'Preparing…' : \`\${loading}%\`&quot; />
  <MButton variant=&quot;tonal&quot; icon=&quot;replay&quot; @click=&quot;restartLoad&quot;>Start a download</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MProgressBar, MButton } from '@m3ui-vue/m3ui-vue'

// Indeterminate until &quot;loaded&quot;: a download that first has to find out its size
const loading = ref<number | undefined>(undefined)
let loadTimer = 0
function restartLoad() {
  clearInterval(loadTimer)
  loading.value = undefined
  setTimeout(() => {
    loading.value = 20
    loadTimer = window.setInterval(() => {
      loading.value = Math.min(100, (loading.value ?? 0) + 8)
      if (loading.value >= 100) clearInterval(loadTimer)
    }, 400)
  }, 2200)
}`"
    >
      <div class="w-full space-y-4">
        <MProgressBar variant="wavy" :value="loading" :label="loading === undefined ? 'Preparing…' : `${loading}%`" />
        <MButton variant="tonal" icon="replay" @click="restartLoad">Start a download</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Thickness"
      description="Use the thickness prop to control the stroke width. Both variants default to 4dp, matching the real M3 token."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <div class=&quot;space-y-4&quot;>
    <p class=&quot;text-label-large font-medium text-on-surface-variant&quot;>Linear</p>
    <MProgressBar :value=&quot;60&quot; :thickness=&quot;2&quot; label=&quot;thickness: 2&quot; />
    <MProgressBar :value=&quot;60&quot; label=&quot;thickness: 4 (default)&quot; />
    <MProgressBar :value=&quot;60&quot; :thickness=&quot;8&quot; label=&quot;thickness: 8&quot; />
  </div>
  <div class=&quot;space-y-4&quot;>
    <p class=&quot;text-label-large font-medium text-on-surface-variant&quot;>Wavy</p>
    <MProgressBar :value=&quot;60&quot; variant=&quot;wavy&quot; :thickness=&quot;2&quot; color=&quot;secondary&quot; label=&quot;thickness: 2&quot; />
    <MProgressBar :value=&quot;60&quot; variant=&quot;wavy&quot; color=&quot;secondary&quot; label=&quot;thickness: 4 (default)&quot; />
    <MProgressBar :value=&quot;60&quot; variant=&quot;wavy&quot; :thickness=&quot;5&quot; color=&quot;secondary&quot; label=&quot;thickness: 5&quot; />
  </div>
</div>`"
      :script="`import { MProgressBar } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-6">
        <div class="space-y-4">
          <p class="text-label-large font-medium text-on-surface-variant">Linear</p>
          <MProgressBar :value="60" :thickness="2" label="thickness: 2" />
          <MProgressBar :value="60" label="thickness: 4 (default)" />
          <MProgressBar :value="60" :thickness="8" label="thickness: 8" />
        </div>
        <div class="space-y-4">
          <p class="text-label-large font-medium text-on-surface-variant">Wavy</p>
          <MProgressBar :value="60" variant="wavy" :thickness="2" color="secondary" label="thickness: 2" />
          <MProgressBar :value="60" variant="wavy" color="secondary" label="thickness: 4 (default)" />
          <MProgressBar :value="60" variant="wavy" :thickness="5" color="secondary" label="thickness: 5" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom colors"
      description="color and trackColor also take any CSS color, for bars that sit on a photo or follow a brand color. Without trackColor, a CSS color gets a track of itself at 24%."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <div class=&quot;relative h-40 overflow-hidden rounded-2xl bg-linear-to-br from-indigo-700 via-fuchsia-600 to-amber-400 p-3&quot;>
    <div class=&quot;flex gap-1&quot;>
      <MProgressBar v-for=&quot;(v, i) in [100, 100, progress, 0]&quot; :key=&quot;i&quot; :value=&quot;v&quot; :thickness=&quot;3&quot; :stop-size=&quot;0&quot; color=&quot;#fff&quot; track-color=&quot;rgb(255 255 255 / 0.35)&quot; class=&quot;flex-1&quot; />
    </div>
    <p class=&quot;mt-3 text-title-small text-white&quot;>@ana · 2h</p>
  </div>
  <MProgressBar :value=&quot;progress&quot; color=&quot;#1db954&quot; label=&quot;#1db954&quot; />
  <MProgressBar :value=&quot;progress&quot; variant=&quot;wavy&quot; color=&quot;#e8590c&quot; track-color=&quot;surface-container-highest&quot; label=&quot;#e8590c on surface-container-highest&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MProgressBar } from '@m3ui-vue/m3ui-vue'

const progress = ref(50)`"
    >
      <div class="w-full space-y-6">
        <div class="relative h-40 overflow-hidden rounded-2xl bg-linear-to-br from-indigo-700 via-fuchsia-600 to-amber-400 p-3">
          <div class="flex gap-1">
            <MProgressBar v-for="(v, i) in [100, 100, progressVal, 0]" :key="i" :value="v" :thickness="3" :stop-size="0" color="#fff" track-color="rgb(255 255 255 / 0.35)" class="flex-1" />
          </div>
          <p class="mt-3 text-title-small text-white">@ana · 2h</p>
        </div>
        <MProgressBar :value="progressVal" color="#1db954" label="#1db954" />
        <MProgressBar :value="progressVal" variant="wavy" color="#e8590c" track-color="surface-container-highest" label="#e8590c on surface-container-highest" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Gap, stop indicator and wave"
      description="The M3 parameters of LinearProgressIndicator / LinearWavyProgressIndicator: gapSize between the bar and the track, stopSize of the dot at the end of the track, and for wavy the wavelength, waveSpeed and amplitude (a fraction, or a function of the progress)."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MProgressBar :value=&quot;40&quot; :gap-size=&quot;8&quot; :stop-size=&quot;0&quot; label=&quot;gap-size 8, no stop indicator&quot; />
  <MProgressBar :value=&quot;40&quot; variant=&quot;wavy&quot; :wavelength=&quot;24&quot; :wave-speed=&quot;48&quot; label=&quot;wavelength 24, wave-speed 48&quot; />
  <MProgressBar :value=&quot;98&quot; variant=&quot;wavy&quot; :amplitude=&quot;1&quot; label=&quot;amplitude 1: still wavy at 98%&quot; />
  <MProgressBar :value=&quot;progress&quot; variant=&quot;wavy&quot; :amplitude=&quot;(p: number) => Math.sin(Math.PI * p)&quot; :label=&quot;\`amplitude follows the progress (\${progress}%)\`&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MProgressBar } from '@m3ui-vue/m3ui-vue'

const progress = ref(50)`"
    >
      <div class="w-full space-y-6">
        <MProgressBar :value="40" :gap-size="8" :stop-size="0" label="gap-size 8, no stop indicator" />
        <MProgressBar :value="40" variant="wavy" :wavelength="24" :wave-speed="48" label="wavelength 24, wave-speed 48" />
        <MProgressBar :value="98" variant="wavy" :amplitude="1" label="amplitude 1: still wavy at 98%" />
        <MProgressBar :value="progressWavy" variant="wavy" :amplitude="(p: number) => Math.sin(Math.PI * p)" :label="`amplitude follows the progress (${progressWavy}%)`" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="progressProps" />

    <ComponentPager current="MProgressBar" />
  </div>
</template>
