<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import {
  createEqualizerBands, createEqualizerNode, EQUALIZER_PRESETS, MButton, MButtonGroup, MCard, MEqualizer,
} from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, EqualizerBand, EqualizerNode, EqualizerPreset, EqualizerState } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

// ── Live ──
const bands = ref(createEqualizerBands(10))
const preamp = ref(0)
const bypass = ref(false)
const playing = ref(false)
const analyser = shallowRef<AnalyserNode | null>(null)
let ctx: AudioContext | null = null
let eq: EqualizerNode | null = null

/** Four seconds of kick, hats, bass and a chord, computed here so there is no file to load */
function makeLoop(c: AudioContext): AudioBuffer {
  const rate = c.sampleRate
  const buffer = c.createBuffer(1, rate * 4, rate)
  const out = buffer.getChannelData(0)
  const saw = (f: number, t: number) => 2 * ((f * t) % 1) - 1
  for (let i = 0; i < out.length; i++) {
    const t = i / rate
    const beat = t % 0.5
    const eighth = t % 0.25
    const [root, third] = t < 2 ? [110, 130.81] : [87.31, 110]
    const kick = Math.sin(2 * Math.PI * (50 * beat + 6 * (1 - Math.exp(-beat * 30)))) * Math.exp(-beat * 9)
    const hat = (Math.random() * 2 - 1) * Math.exp(-eighth * 45)
    const bass = saw(root / 2, t) * Math.exp(-eighth * 5)
    const chord = [root * 2, third * 2, root * 3].reduce((sum, f) => sum + saw(f, t) + saw(f * 1.006, t), 0)
    out[i] = kick * 0.45 + hat * 0.12 + bass * 0.14 + chord * 0.025
  }
  return buffer
}
async function toggle() {
  if (!ctx) {
    ctx = new AudioContext()
    const source = ctx.createBufferSource()
    source.buffer = makeLoop(ctx)
    source.loop = true
    const volume = new GainNode(ctx, { gain: 0.5 })
    eq = createEqualizerNode(ctx, bands.value, { preamp: preamp.value, bypass: bypass.value })
    analyser.value = new AnalyserNode(ctx, { fftSize: 4096, smoothingTimeConstant: 0.8 })
    source.connect(eq.input)
    eq.output.connect(analyser.value).connect(volume).connect(ctx.destination)
    source.start()
    playing.value = true
    return
  }
  playing.value = !playing.value
  await (playing.value ? ctx.resume() : ctx.suspend())
}
watch(bands, (b) => eq?.setBands(b))
watch(preamp, (v) => eq?.setPreamp(v))
watch(bypass, (v) => eq?.setBypass(v))
onBeforeUnmount(() => { void ctx?.close() })

const liveCode = `<template>
  <MEqualizer v-model="bands" v-model:preamp="preamp" v-model:bypass="bypass" label="Equalizer" :spectrum="analyser">
    <template #actions>
      <MButton :icon="playing ? 'pause' : 'play_arrow'" variant="tonal" @click="toggle">{{ playing ? 'Pause' : 'Play' }}</MButton>
    </template>
  </MEqualizer>
</template>`
const liveScript = `import { onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { createEqualizerBands, createEqualizerNode, MButton, MEqualizer } from '@m3ui-vue/m3ui-vue'
import type { EqualizerNode } from '@m3ui-vue/m3ui-vue'

const bands = ref(createEqualizerBands(10))
const preamp = ref(0)
const bypass = ref(false)
const playing = ref(false)
const analyser = shallowRef<AnalyserNode | null>(null)
let ctx: AudioContext | null = null
let eq: EqualizerNode | null = null

async function toggle() {
  if (!ctx) {
    ctx = new AudioContext()
    const source = ctx.createBufferSource()
    source.buffer = makeLoop(ctx) // Your audio: a buffer, a media element source...
    source.loop = true
    const volume = new GainNode(ctx, { gain: 0.5 })
    eq = createEqualizerNode(ctx, bands.value, { preamp: preamp.value, bypass: bypass.value })
    analyser.value = new AnalyserNode(ctx, { fftSize: 4096, smoothingTimeConstant: 0.8 })
    source.connect(eq.input)
    eq.output.connect(analyser.value).connect(volume).connect(ctx.destination)
    source.start()
    playing.value = true
    return
  }
  playing.value = !playing.value
  await (playing.value ? ctx.resume() : ctx.suspend())
}
watch(bands, (b) => eq?.setBands(b))
watch(preamp, (v) => eq?.setPreamp(v))
watch(bypass, (v) => eq?.setBypass(v))
onBeforeUnmount(() => { void ctx?.close() })`

// ── Car stereo ──
const car = ref<EqualizerBand[]>([
  { frequency: 60, gain: 4, label: 'Bass', type: 'lowshelf' },
  { frequency: 400, gain: 0, label: 'Low mid' },
  { frequency: 1000, gain: 0, label: 'Mid' },
  { frequency: 3000, gain: 0, label: 'High mid' },
  { frequency: 10000, gain: 2, label: 'Treble', type: 'highshelf' },
])
const carPresets: EqualizerPreset[] = [
  { id: 'flat', gains: [0, 0, 0, 0, 0] },
  { id: 'highway', label: 'Highway', gains: [4, 0, 0, 0, 2] },
  { id: 'podcast', label: 'Podcasts', gains: [-4, 0, 2, 4, -1] },
  { id: 'night', label: 'Kids asleep', gains: [-6, -1, 0, -2, -4] },
]
const carCode = `<template>
  <MCard variant="filled" class="w-full max-w-md p-5">
    <MEqualizer v-model="car" :presets="carPresets" :min="-6" :max="6" :step="1" :height="160" :show-bypass="false" color="tertiary" />
  </MCard>
</template>`
const carScript = `import { ref } from 'vue'
import { MCard, MEqualizer } from '@m3ui-vue/m3ui-vue'
import type { EqualizerBand, EqualizerPreset } from '@m3ui-vue/m3ui-vue'

const car = ref<EqualizerBand[]>([
  { frequency: 60, gain: 4, label: 'Bass', type: 'lowshelf' },
  { frequency: 400, gain: 0, label: 'Low mid' },
  { frequency: 1000, gain: 0, label: 'Mid' },
  { frequency: 3000, gain: 0, label: 'High mid' },
  { frequency: 10000, gain: 2, label: 'Treble', type: 'highshelf' },
])
const carPresets: EqualizerPreset[] = [
  { id: 'flat', gains: [0, 0, 0, 0, 0] }, // A built-in id is named in the app's language
  { id: 'highway', label: 'Highway', gains: [4, 0, 0, 0, 2] },
  { id: 'podcast', label: 'Podcasts', gains: [-4, 0, 2, 4, -1] },
  { id: 'night', label: 'Kids asleep', gains: [-6, -1, 0, -2, -4] },
]`

// ── 31 bands ──
type Curve = 'smooth' | 'response' | 'none'
const studio = ref(createEqualizerBands(31, [0, 0, 1, 2, 3.5, 4, 4, 3, 1.5, 0, -1, -2, -3, -3, -2.5, -1.5, 0, 0, 1, 2, 2.5, 3, 3, 2, 1, 0, 1, 2, 3, 3, 2]))
const curve = ref<Curve>('response')
const curves: ButtonGroupOption<Curve>[] = [
  { value: 'smooth', label: 'Smooth' }, { value: 'response', label: 'Response' }, { value: 'none', label: 'None' },
]
const studioCode = `<template>
  <div class="flex w-full flex-col gap-4">
    <MButtonGroup v-model="curve" :options="curves" variant="connected" aria-label="Curve" />
    <MEqualizer v-model="studio" :curve="curve" :height="240" color="secondary" />
  </div>
</template>`
const studioScript = `import { ref } from 'vue'
import { createEqualizerBands, MButtonGroup, MEqualizer } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption } from '@m3ui-vue/m3ui-vue'

type Curve = 'smooth' | 'response' | 'none'
const studio = ref(createEqualizerBands(31, [0, 0, 1, 2, 3.5, 4, 4, 3, 1.5, 0, -1, -2, -3, -3, -2.5, -1.5, 0, 0, 1, 2, 2.5, 3, 3, 2, 1, 0, 1, 2, 3, 3, 2]))
const curve = ref<Curve>('response')
const curves: ButtonGroupOption<Curve>[] = [
  { value: 'smooth', label: 'Smooth' }, { value: 'response', label: 'Response' }, { value: 'none', label: 'None' },
]`

// ── Save ──
const mine: EqualizerPreset = { id: 'mine', label: 'My headphones', gains: [[40, 5], [200, 0], [3000, -3], [8000, 2]], preamp: -5 }
const allPresets = [...EQUALIZER_PRESETS, mine]
const headphones = ref(createEqualizerBands(5))
const log = ref<string[]>([])
function save(s: EqualizerState) {
  log.value = [`PUT /api/eq {"gains": [${s.bands.map((b) => b.gain).join(', ')}], "preset": ${JSON.stringify(s.preset)}}`, ...log.value].slice(0, 3)
}
const saveCode = `<template>
  <MEqualizer v-model="headphones" :presets="allPresets" :paint="false" @change="save" />
</template>`
const saveScript = `import { ref } from 'vue'
import { createEqualizerBands, EQUALIZER_PRESETS, MEqualizer } from '@m3ui-vue/m3ui-vue'
import type { EqualizerPreset, EqualizerState } from '@m3ui-vue/m3ui-vue'

// A curve of [frequency, gain] points fits any number of bands
const mine: EqualizerPreset = { id: 'mine', label: 'My headphones', gains: [[40, 5], [200, 0], [3000, -3], [8000, 2]], preamp: -5 }
const allPresets = [...EQUALIZER_PRESETS, mine]
const headphones = ref(createEqualizerBands(5))
function save(state: EqualizerState) { /* PUT /api/eq */ }`

const props: PropDef[] = [
  { name: 'modelValue', type: 'EqualizerBand[]', description: 'The bands (v-model), low to high: { frequency, gain, q?, type?, label? }. Without it the component keeps ten standard bands of its own.' },
  { name: 'preamp', type: 'number', description: 'Preamp in dB (v-model:preamp). Its slider shows when this is passed, and presets then set it too.' },
  { name: 'bypass', type: 'boolean', default: 'false', description: 'Switched off (v-model:bypass): greyed, still editable.' },
  { name: 'min', type: 'number', default: '-12', description: 'Lowest gain, dB.' },
  { name: 'max', type: 'number', default: '12', description: 'Highest gain, dB.' },
  { name: 'step', type: 'number', default: '0.5', description: 'Step the gains snap to, dB.' },
  { name: 'presets', type: 'EqualizerPreset[] | false', default: 'EQUALIZER_PRESETS', description: 'The presets offered: { id, label?, gains, preamp? }. gains is one per band, or [frequency, gain] points that fit any set of bands. false hides the select.' },
  { name: 'label', type: 'string', description: 'Title, and the accessible name of the group.' },
  { name: 'paint', type: 'boolean', default: 'true', description: 'Dragging sideways goes on to the next bands. false keeps to the one pressed.' },
  { name: 'curve', type: "'smooth' | 'response' | 'none'", default: "'smooth'", description: 'smooth goes through the handles; response is what the filters really do, where neighbors add up.' },
  { name: 'spectrum', type: 'AnalyserNode | number[] | Float32Array | Uint8Array | null', description: 'Drawn behind the bands: an AnalyserNode, read while it is on screen, or levels from 0 to 1 (a new array for each frame).' },
  { name: 'height', type: 'number', default: '200', description: 'Height of the bands, px.' },
  { name: 'showBypass', type: 'boolean', default: 'true', description: 'Show the on/off switch.' },
  { name: 'showReset', type: 'boolean', default: 'true', description: 'Show the reset button.' },
  { name: 'color', type: 'string', default: "'primary'", description: 'The bands and the curve: an M3 color role or any CSS color.' },
  { name: 'spectrumColor', type: 'string', default: "'tertiary'", description: 'The spectrum\'s color.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Greyed out, no input.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Can be looked at and focused, not changed.' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the numbers; defaults to the app\'s locale.' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'EqualizerBand[]', description: 'The bands, on every change. Always a new array.' },
  { name: 'update:preamp', payload: 'number', description: 'The preamp, on every change.' },
  { name: 'update:bypass', payload: 'boolean', description: 'The equalizer was switched on or off.' },
  { name: 'preset', payload: 'EqualizerPreset', description: 'A preset was picked.' },
  { name: 'change', payload: 'EqualizerState', description: 'The whole state, { bands, preamp, bypass, preset }, once the user is done: a drag released, a key let go, a preset, a reset, a bypass.' },
]
const slots: SlotDef[] = [
  { name: 'header', scope: '{ preset, presets, applyPreset, reset, bypass, setBypass }', description: 'Replaces the row above the bands.' },
  { name: 'actions', description: 'Your own buttons in that row, next to reset.' },
  { name: 'band-label', scope: '{ band, index, label }', description: 'The text under a band.' },
]
const helpers: EventDef[] = [
  { name: 'createEqualizerBands(bands?, gains?)', payload: 'EqualizerBand[]', description: '5, 10, 15 or 31 standard bands, or your own frequencies.' },
  { name: 'createEqualizerNode(context, bands, options?)', payload: 'EqualizerNode', description: 'A preamp and one BiquadFilterNode per band. Connect its input and output; setBands, setPreamp and setBypass glide so nothing clicks.' },
  { name: 'equalizerResponse(bands, frequencies, options?)', payload: 'number[]', description: 'What the filters do at each frequency, in dB, computed without audio.' },
  { name: 'presetGains(preset, bands)', payload: 'number[]', description: 'A preset\'s gains for a set of bands.' },
  { name: 'EQUALIZER_PRESETS', payload: 'EqualizerPreset[]', description: 'The built-in presets.' },
  { name: 'EQUALIZER_FREQUENCIES', payload: 'Record<5 | 10 | 15 | 31, number[]>', description: 'The standard center frequencies.' },
]
const keys = [
  ['Tab', 'Into the bands, and out of them'],
  ['Arrow Left, Arrow Right', 'Previous and next band'],
  ['Arrow Up, Arrow Down', 'One step of gain'],
  ['Page Up, Page Down', 'An eighth of the range'],
  ['Home, End', 'Lowest and highest gain'],
  ['Delete, Backspace', '0 dB'],
  ['Escape', 'Undoes the drag in progress'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MEqualizer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A graphic equalizer: a slider per band on one dB scale, the curve they draw, presets, a preamp and a switch. Drag
        across the bands to paint a curve, double-click one for 0 dB. It edits numbers, and a small helper applies them to
        a Web Audio graph. Not an M3 component, but its sliders have M3's handle and gaps.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Hear it"
      description="Press play for a short loop made in the browser, then pick a preset or paint your own. The bars behind are its live spectrum, after the equalizer."
      :code="liveCode"
      :script="liveScript"
    >
      <MEqualizer v-model="bands" v-model:preamp="preamp" v-model:bypass="bypass" label="Equalizer" :spectrum="analyser">
        <template #actions>
          <MButton :icon="playing ? 'pause' : 'play_arrow'" variant="tonal" @click="toggle">{{ playing ? 'Pause' : 'Play' }}</MButton>
        </template>
      </MEqualizer>
    </ComponentDemo>

    <ComponentDemo
      title="A car stereo"
      description="Five named bands in whole decibels, with presets of its own. The ends are shelves, which move everything below or above them."
      :code="carCode"
      :script="carScript"
    >
      <div class="flex justify-center">
        <MCard variant="filled" class="w-full max-w-md p-5">
          <MEqualizer v-model="car" :presets="carPresets" :min="-6" :max="6" :step="1" :height="160" :show-bypass="false" color="tertiary" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Thirty-one bands"
      description="A third of an octave each, down to a phone's width: labels that don't fit are skipped. Response draws what the filters really do, where neighboring bands add up."
      :code="studioCode"
      :script="studioScript"
    >
      <div class="flex w-full flex-col gap-4">
        <MButtonGroup v-model="curve" :options="curves" variant="connected" aria-label="Curve" />
        <MEqualizer v-model="studio" :curve="curve" :height="240" color="secondary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your presets, saved once"
      description="A preset written as a curve fits any number of bands, so the built-in ones work on five too. change fires when a gesture ends, with the whole state. Here paint is off: a drag stays on its band."
      :code="saveCode"
      :script="saveScript"
    >
      <div class="flex w-full flex-col gap-4">
        <MEqualizer v-model="headphones" :presets="allPresets" :paint="false" @change="save" />
        <div class="overflow-x-auto rounded-2xl bg-surface-container px-4 py-3 font-mono text-body-small text-on-surface-variant">
          <div v-for="(l, i) in log" :key="i" class="whitespace-nowrap">{{ l }}</div>
          <div v-if="!log.length">Pick a preset or move a band to save</div>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <EventsTable :events="helpers" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <dl class="grid gap-x-6 gap-y-2 text-body-medium sm:grid-cols-[auto_1fr]">
      <template v-for="[key, what] in keys" :key="key">
        <dt class="font-medium">{{ key }}</dt>
        <dd class="mb-2 text-on-surface-variant sm:mb-0">{{ what }}</dd>
      </template>
    </dl>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Frequencies run from left to right in right-to-left pages too, like a chart. A template ref exposes
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reset()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">applyPreset(id)</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus(index?)</code>.
    </p>

    <ComponentPager current="MEqualizer" />
  </div>
</template>
