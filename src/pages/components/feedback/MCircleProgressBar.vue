<script setup lang="ts">
import { ref } from 'vue'
import { MCircleProgressBar, MButton, MIcon } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const circleVal = ref(40)
// Indeterminate until the size is known, then counting up
const fetching = ref(true)
const fetched = ref(0)
let fetchTimer = 0
function restartFetch() {
  clearInterval(fetchTimer)
  fetching.value = true
  fetched.value = 0
  setTimeout(() => {
    fetched.value = 35
    fetching.value = false
    fetchTimer = window.setInterval(() => {
      fetched.value = Math.min(100, fetched.value + 10)
      if (fetched.value >= 100) clearInterval(fetchTimer)
    }, 500)
  }, 1800)
}

// Play Store download demo
type DlPhase = 'idle' | 'downloading' | 'installing' | 'installed'
const dlPhase = ref<DlPhase>('idle')
const dlProgress = ref(0)
let dlTimer: ReturnType<typeof setInterval> | null = null

function startInstall() {
  if (dlPhase.value !== 'idle') return
  dlPhase.value = 'downloading'
  dlProgress.value = 0
  dlTimer = setInterval(() => {
    const r = Math.random()
    const inc = r < 0.15 ? 0 : 0.2 + Math.random() * 1.8
    dlProgress.value = Math.min(100, dlProgress.value + inc)
    if (dlProgress.value >= 100) {
      clearInterval(dlTimer!); dlTimer = null
      setTimeout(() => {
        dlPhase.value = 'installing'
        setTimeout(() => { dlPhase.value = 'installed' }, 2500)
      }, 1300)
    }
  }, 40)
}
function cancelDl() {
  if (dlTimer) { clearInterval(dlTimer); dlTimer = null }
  dlPhase.value = 'idle'
  dlProgress.value = 0
}

const circleProgressProps: PropDef[] = [
  { name: 'value', type: 'number', description: 'Progress 0–100 (omit when indeterminate)' },
  { name: 'indeterminate', type: 'boolean', default: 'false', description: 'Spinning arc — no value needed. The wavy variant spins a wavy arc over its track; the circle one has no track unless trackColor is set.' },
  { name: 'variant', type: "'wavy' | 'circle'", default: "'wavy'", description: 'wavy: waves that fade into a plain circle up to 10% and from 95%; circle: smooth arc' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | string", default: "'primary'", description: 'Ring color: an M3 role or any CSS color' },
  { name: 'trackColor', type: 'string', description: "Track color: an M3 role or any CSS color. Default secondary-container for primary (the M3 token), another role's own container, or the ring color at 24% for a CSS color. The circle indeterminate spinner has none unless set" },
  { name: 'size', type: 'number', default: '48 wavy / 40 circle', description: 'Diameter in px — the M3 LargeSize/Size tokens per variant' },
  { name: 'thickness', type: 'number', default: '4', description: 'Stroke width of the ring/wave in px (M3 4dp)' },
  { name: 'gapSize', type: 'number', default: '4', description: 'Space between the ring and the track, in px (TrackActiveSpace)' },
  { name: 'wavelength', type: 'number', default: '15', description: 'wavy: length of one wave around the ring, in px; sets how many waves fit (at least 5)' },
  { name: 'waveSpeed', type: 'number', description: 'wavy: how fast the waves travel back around the ring, in px/s. Default one wavelength per second; 0 stops them' },
  { name: 'amplitude', type: 'number | (progress: number) => number', description: 'wavy: wave depth as a fraction (0–1), or a function of the progress (0–1, NaN while indeterminate). Default a plain circle up to 10% and from 95%' },
  { name: 'label', type: 'string', description: "Label text above the circle, and the progress bar's accessible name (what assistive technology reads with the value)" },
  { name: 'hideLabel', type: 'boolean', default: 'false', description: 'Keep label as the accessible name only, without showing it' },
]

const circleProgressSlots: SlotDef[] = [
  { name: '#default', description: 'Custom content centered inside the ring. When provided, the percentage label is hidden.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCircleProgressBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A circular progress indicator — a smooth arc, or the M3 Expressive wavy ring that fades between a
        circle and a bumpy wave near the extremes. The wavy ring goes from indeterminate to a value smoothly: it
        rotates forward to line up with the start of the track while the arc eases into the value.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Circle"
      description="Smooth ring arc — simple and clean."
      :code="`<div class=&quot;flex flex-wrap items-center gap-8&quot;>
  <MCircleProgressBar variant=&quot;circle&quot; :value=&quot;value&quot; />
  <MCircleProgressBar variant=&quot;circle&quot; :value=&quot;value&quot; color=&quot;secondary&quot; :size=&quot;64&quot; />
  <MCircleProgressBar variant=&quot;circle&quot; :value=&quot;value&quot; color=&quot;tertiary&quot; :size=&quot;56&quot; />
  <MCircleProgressBar variant=&quot;circle&quot; :value=&quot;value&quot; color=&quot;error&quot; :size=&quot;96&quot; />
</div>
<div class=&quot;mt-6 flex items-center gap-3&quot;>
  <MButton variant=&quot;tonal&quot; icon=&quot;remove&quot; @click=&quot;value = Math.max(0, value - 10)&quot;>- 10</MButton>
  <span class=&quot;w-12 text-center text-title-medium font-medium&quot;>{{ value }}%</span>
  <MButton variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;value = Math.min(100, value + 10)&quot;>+ 10</MButton>
  <MButton variant=&quot;text&quot; @click=&quot;value = 0&quot;>Reset</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar, MButton } from '@m3ui-vue/m3ui-vue'

const value = ref(40)`"
    >
      <div class="flex flex-wrap items-center gap-8">
        <MCircleProgressBar variant="circle" :value="circleVal" />
        <MCircleProgressBar variant="circle" :value="circleVal" color="secondary" :size="64" />
        <MCircleProgressBar variant="circle" :value="circleVal" color="tertiary" :size="56" />
        <MCircleProgressBar variant="circle" :value="circleVal" color="error" :size="96" />
      </div>
      <div class="mt-6 flex items-center gap-3">
        <MButton variant="tonal" icon="remove" @click="circleVal = Math.max(0, circleVal - 10)">- 10</MButton>
        <span class="w-12 text-center text-title-medium font-medium">{{ circleVal }}%</span>
        <MButton variant="tonal" icon="add" @click="circleVal = Math.min(100, circleVal + 10)">+ 10</MButton>
        <MButton variant="text" @click="circleVal = 0">Reset</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Wavy Circle"
      description="The active arc is a ring of waves (one every 15px) that travel slowly back around it, with the track a gap away from each end. Up to 10% and from 95% the waves smooth out into a plain circle."
      :code="`<div class=&quot;flex flex-wrap items-center gap-8&quot;>
  <MCircleProgressBar :value=&quot;value&quot; />
  <MCircleProgressBar :value=&quot;value&quot; color=&quot;secondary&quot; />
  <MCircleProgressBar :value=&quot;value&quot; color=&quot;tertiary&quot; :size=&quot;64&quot; />
  <MCircleProgressBar :value=&quot;value&quot; color=&quot;error&quot; :size=&quot;96&quot; />
</div>
<div class=&quot;mt-6 flex items-center gap-3&quot;>
  <MButton variant=&quot;tonal&quot; icon=&quot;remove&quot; @click=&quot;value = Math.max(0, value - 10)&quot;>- 10</MButton>
  <span class=&quot;w-12 text-center text-title-medium font-medium&quot;>{{ value }}%</span>
  <MButton variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;value = Math.min(100, value + 10)&quot;>+ 10</MButton>
  <MButton variant=&quot;text&quot; @click=&quot;value = 0&quot;>Reset</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar, MButton } from '@m3ui-vue/m3ui-vue'

const value = ref(40)`"
    >
      <div class="flex flex-wrap items-center gap-8">
        <MCircleProgressBar :value="circleVal" />
        <MCircleProgressBar :value="circleVal" color="secondary" />
        <MCircleProgressBar :value="circleVal" color="tertiary" :size="64" />
        <MCircleProgressBar :value="circleVal" color="error" :size="96" />
      </div>
      <div class="mt-6 flex items-center gap-3">
        <MButton variant="tonal" icon="remove" @click="circleVal = Math.max(0, circleVal - 10)">- 10</MButton>
        <span class="w-12 text-center text-title-medium font-medium">{{ circleVal }}%</span>
        <MButton variant="tonal" icon="add" @click="circleVal = Math.min(100, circleVal + 10)">+ 10</MButton>
        <MButton variant="text" @click="circleVal = 0">Reset</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Indeterminate"
      description="When the duration is unknown, use indeterminate: the arc grows and shrinks while it turns, 6 seconds a cycle. The wavy variant spins a wavy arc over its track; the circle variant has no track unless you set trackColor."
      :code="`<div class=&quot;flex flex-wrap items-center gap-8&quot;>
  <MCircleProgressBar indeterminate />
  <MCircleProgressBar indeterminate variant=&quot;circle&quot; />
  <MCircleProgressBar indeterminate color=&quot;secondary&quot; />
  <MCircleProgressBar indeterminate color=&quot;tertiary&quot; :size=&quot;64&quot; />
  <MCircleProgressBar indeterminate color=&quot;error&quot; :size=&quot;96&quot; />
</div>`"
      :script="`import { MCircleProgressBar } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap items-center gap-8">
        <MCircleProgressBar indeterminate />
        <MCircleProgressBar indeterminate variant="circle" />
        <MCircleProgressBar indeterminate color="secondary" />
        <MCircleProgressBar indeterminate color="tertiary" :size="64" />
        <MCircleProgressBar indeterminate color="error" :size="96" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="From indeterminate to a value"
      description="Turn indeterminate off once the value is known: the spinning arc rotates forward into place and eases into the value instead of jumping."
      :code="`<div class=&quot;flex items-center gap-6&quot;>
  <MCircleProgressBar :indeterminate=&quot;fetching&quot; :value=&quot;fetched&quot; />
  <MButton variant=&quot;tonal&quot; icon=&quot;replay&quot; @click=&quot;restartFetch&quot;>Start</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar, MButton } from '@m3ui-vue/m3ui-vue'

// Indeterminate until the size is known, then counting up
const fetching = ref(true)
const fetched = ref(0)
let fetchTimer = 0
function restartFetch() {
  clearInterval(fetchTimer)
  fetching.value = true
  fetched.value = 0
  setTimeout(() => {
    fetched.value = 35
    fetching.value = false
    fetchTimer = window.setInterval(() => {
      fetched.value = Math.min(100, fetched.value + 10)
      if (fetched.value >= 100) clearInterval(fetchTimer)
    }, 500)
  }, 1800)
}`"
    >
      <div class="flex items-center gap-6">
        <MCircleProgressBar :indeterminate="fetching" :value="fetched" />
        <MButton variant="tonal" icon="replay" @click="restartFetch">Start</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Play Store download"
      description="Use the default slot to embed any content inside the ring. The percentage label is hidden automatically when the slot is used."
      :code="`<div class=&quot;flex flex-col items-center gap-4 py-4&quot;>
  <MCircleProgressBar
    v-if=&quot;dlPhase !== 'idle' &amp;&amp; dlPhase !== 'installed'&quot;
    :value=&quot;dlPhase === 'downloading' ? Math.round(dlProgress) : undefined&quot;
    :indeterminate=&quot;dlPhase === 'installing'&quot;
    :size=&quot;120&quot;
    color=&quot;primary&quot;
  >
    <div
      style=&quot;width:58px;height:58px;border-radius:14px;background:#1DB954;display:flex;align-items:center;justify-content:center&quot;
    >
      <MIcon name=&quot;headphones&quot; :size=&quot;30&quot; style=&quot;color:white&quot; />
    </div>
  </MCircleProgressBar>

  <div
    v-else
    style=&quot;width:72px;height:72px;border-radius:16px;background:#1DB954;display:flex;align-items:center;justify-content:center&quot;
  >
    <MIcon name=&quot;headphones&quot; :size=&quot;38&quot; style=&quot;color:white&quot; />
  </div>

  <div class=&quot;text-center&quot;>
    <p class=&quot;text-title-medium font-medium&quot;>Wavify</p>
    <p class=&quot;text-body-small text-on-surface-variant&quot;>Music &amp;amp; Podcasts · 48 MB</p>
  </div>

  <MButton v-if=&quot;dlPhase === 'idle'&quot; variant=&quot;filled&quot; icon=&quot;download&quot; @click=&quot;startInstall&quot;>Install</MButton>
  <MButton v-else-if=&quot;dlPhase === 'downloading'&quot; variant=&quot;outlined&quot; @click=&quot;cancelDl&quot;>
    {{ Math.round(dlProgress) }}% · Cancel
  </MButton>
  <MButton v-else-if=&quot;dlPhase === 'installing'&quot; variant=&quot;outlined&quot; :disabled=&quot;true&quot;>Installing…</MButton>
  <MButton v-else variant=&quot;tonal&quot; icon=&quot;open_in_new&quot; @click=&quot;cancelDl&quot;>Open</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

type DlPhase = 'idle' | 'downloading' | 'installing' | 'installed'
const dlPhase = ref<DlPhase>('idle')
const dlProgress = ref(0)
let dlTimer: ReturnType<typeof setInterval> | null = null

function startInstall() {
  if (dlPhase.value !== 'idle') return
  dlPhase.value = 'downloading'
  dlProgress.value = 0
  dlTimer = setInterval(() => {
    const r = Math.random()
    const inc = r < 0.15 ? 0 : 0.2 + Math.random() * 1.8
    dlProgress.value = Math.min(100, dlProgress.value + inc)
    if (dlProgress.value >= 100) {
      clearInterval(dlTimer!); dlTimer = null
      setTimeout(() => {
        dlPhase.value = 'installing'
        setTimeout(() => { dlPhase.value = 'installed' }, 2500)
      }, 1300)
    }
  }, 40)
}
function cancelDl() {
  if (dlTimer) { clearInterval(dlTimer); dlTimer = null }
  dlPhase.value = 'idle'
  dlProgress.value = 0
}`"
    >
      <div class="flex flex-col items-center gap-4 py-4">
        <MCircleProgressBar
          v-if="dlPhase !== 'idle' && dlPhase !== 'installed'"
          :value="dlPhase === 'downloading' ? Math.round(dlProgress) : undefined"
          :indeterminate="dlPhase === 'installing'"
          :size="120"
          color="primary"
        >
          <div
            style="width:58px;height:58px;border-radius:14px;background:#1DB954;display:flex;align-items:center;justify-content:center"
          >
            <MIcon name="headphones" :size="30" style="color:white" />
          </div>
        </MCircleProgressBar>

        <div
          v-else
          style="width:72px;height:72px;border-radius:16px;background:#1DB954;display:flex;align-items:center;justify-content:center"
        >
          <MIcon name="headphones" :size="38" style="color:white" />
        </div>

        <div class="text-center">
          <p class="text-title-medium font-medium">Wavify</p>
          <p class="text-body-small text-on-surface-variant">Music &amp; Podcasts · 48 MB</p>
        </div>

        <MButton v-if="dlPhase === 'idle'" variant="filled" icon="download" @click="startInstall">Install</MButton>
        <MButton v-else-if="dlPhase === 'downloading'" variant="outlined" @click="cancelDl">
          {{ Math.round(dlProgress) }}% · Cancel
        </MButton>
        <MButton v-else-if="dlPhase === 'installing'" variant="outlined" :disabled="true">Installing…</MButton>
        <MButton v-else variant="tonal" icon="open_in_new" @click="cancelDl">Open</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Thickness"
      description="Use the thickness prop to scale the ring stroke. Works on both variants and with the slot."
      :code="`<div class=&quot;flex flex-wrap items-end gap-8&quot;>
  <MCircleProgressBar :value=&quot;value&quot; :thickness=&quot;1&quot; label=&quot;1px&quot; />
  <MCircleProgressBar :value=&quot;value&quot; label=&quot;4px (default)&quot; />
  <MCircleProgressBar :value=&quot;value&quot; :thickness=&quot;6&quot; label=&quot;6px&quot; color=&quot;secondary&quot; />
  <MCircleProgressBar :value=&quot;value&quot; :thickness=&quot;10&quot; label=&quot;10px&quot; color=&quot;tertiary&quot; :size=&quot;100&quot; />
</div>
<div class=&quot;mt-5 flex items-center gap-3&quot;>
  <MButton variant=&quot;tonal&quot; icon=&quot;remove&quot; @click=&quot;value = Math.max(0, value - 10)&quot;>- 10</MButton>
  <span class=&quot;w-12 text-center text-title-medium font-medium&quot;>{{ value }}%</span>
  <MButton variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;value = Math.min(100, value + 10)&quot;>+ 10</MButton>
  <MButton variant=&quot;text&quot; @click=&quot;value = 0&quot;>Reset</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar, MButton } from '@m3ui-vue/m3ui-vue'

const value = ref(40)`"
    >
      <div class="flex flex-wrap items-end gap-8">
        <MCircleProgressBar :value="circleVal" :thickness="1" label="1px" />
        <MCircleProgressBar :value="circleVal" label="4px (default)" />
        <MCircleProgressBar :value="circleVal" :thickness="6" label="6px" color="secondary" />
        <MCircleProgressBar :value="circleVal" :thickness="10" label="10px" color="tertiary" :size="100" />
      </div>
      <div class="mt-5 flex items-center gap-3">
        <MButton variant="tonal" icon="remove" @click="circleVal = Math.max(0, circleVal - 10)">- 10</MButton>
        <span class="w-12 text-center text-title-medium font-medium">{{ circleVal }}%</span>
        <MButton variant="tonal" icon="add" @click="circleVal = Math.min(100, circleVal + 10)">+ 10</MButton>
        <MButton variant="text" @click="circleVal = 0">Reset</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom colors"
      description="color and trackColor also take any CSS color: white over a photo or a video, or a brand color. Without trackColor, a CSS color gets a track of itself at 24%."
      :code="`<div class=&quot;flex flex-wrap items-center gap-8&quot;>
  <div class=&quot;flex h-24 w-24 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-700 to-fuchsia-600&quot;>
    <MCircleProgressBar :value=&quot;value&quot; color=&quot;#fff&quot; track-color=&quot;rgb(255 255 255 / 0.3)&quot; />
  </div>
  <MCircleProgressBar :value=&quot;value&quot; color=&quot;#1db954&quot; />
  <MCircleProgressBar :value=&quot;value&quot; variant=&quot;wavy&quot; color=&quot;#e8590c&quot; track-color=&quot;surface-container-highest&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar } from '@m3ui-vue/m3ui-vue'

const value = ref(40)`"
    >
      <div class="flex flex-wrap items-center gap-8">
        <div class="flex h-24 w-24 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-700 to-fuchsia-600">
          <MCircleProgressBar :value="circleVal" color="#fff" track-color="rgb(255 255 255 / 0.3)" />
        </div>
        <MCircleProgressBar :value="circleVal" color="#1db954" />
        <MCircleProgressBar :value="circleVal" variant="wavy" color="#e8590c" track-color="surface-container-highest" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Gap and wave"
      description="The M3 parameters of CircularWavyProgressIndicator: gapSize between the ring and the track, and the wavelength, waveSpeed and amplitude (a fraction, or a function of the progress) of the waves."
      :code="`<div class=&quot;flex flex-wrap items-end gap-8&quot;>
  <MCircleProgressBar :value=&quot;value&quot; variant=&quot;circle&quot; :gap-size=&quot;10&quot; label=&quot;gap-size 10&quot; />
  <MCircleProgressBar :value=&quot;value&quot; :wavelength=&quot;8&quot; :size=&quot;64&quot; label=&quot;wavelength 8&quot; />
  <MCircleProgressBar :value=&quot;value&quot; :wave-speed=&quot;0&quot; :size=&quot;64&quot; label=&quot;wave-speed 0&quot; />
  <MCircleProgressBar :value=&quot;98&quot; :amplitude=&quot;1&quot; :size=&quot;64&quot; label=&quot;amplitude 1 at 98%&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar } from '@m3ui-vue/m3ui-vue'

const value = ref(40)`"
    >
      <div class="flex flex-wrap items-end gap-8">
        <MCircleProgressBar :value="circleVal" variant="circle" :gap-size="10" label="gap-size 10" />
        <MCircleProgressBar :value="circleVal" :wavelength="8" :size="64" label="wavelength 8" />
        <MCircleProgressBar :value="circleVal" :wave-speed="0" :size="64" label="wave-speed 0" />
        <MCircleProgressBar :value="98" :amplitude="1" :size="64" label="amplitude 1 at 98%" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Same size, different wavelength"
      description="wavelength is the length of one wave along the ring, in px (15 by default, CircularProgressIndicatorTokens.ActiveWaveWavelength). The ring fits a whole number of waves, round(circumference / wavelength) and at least 5, so at the same size a shorter wavelength gives more, tighter waves and a longer one fewer, wider ones."
      :code="`<div class=&quot;flex flex-wrap items-end gap-8&quot;>
  <MCircleProgressBar
    v-for=&quot;w in [8, 10, 15, 20, 30]&quot;
    :key=&quot;w&quot;
    :value=&quot;value&quot;
    :size=&quot;64&quot;
    :wavelength=&quot;w&quot;
    :label=&quot;w === 15 ? 'wavelength 15 (default)' : \`wavelength \${w}\`&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MCircleProgressBar } from '@m3ui-vue/m3ui-vue'

const value = ref(40)`"
    >
      <div class="flex flex-wrap items-end gap-8">
        <MCircleProgressBar
          v-for="w in [8, 10, 15, 20, 30]"
          :key="w"
          :value="circleVal"
          :size="64"
          :wavelength="w"
          :label="w === 15 ? 'wavelength 15 (default)' : `wavelength ${w}`"
        />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <p class="mb-4 text-body-medium text-on-surface-variant">
      Give every progress indicator a <code>label</code>: it names the progressbar for screen readers. When the
      surrounding UI already says what's loading (an icon-sized spinner in a button, a ring with custom content),
      add <code>hide-label</code> to keep the name without showing the text.
    </p>
    <PropsTable :props="circleProgressProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="circleProgressSlots" />

    <ComponentPager current="MCircleProgressBar" />
  </div>
</template>
