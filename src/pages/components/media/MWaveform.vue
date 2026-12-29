<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { MButton, MCard, MIconButton, MSegmentedButton, MSwitch, MWaveform } from '@m3ui-vue/m3ui-vue'
import type { WaveformMarker, WaveformRange, WaveformRegion } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

// The site ships no audio files, so the first demo's song is written here: a WAV of a few plucked notes
function song(): Blob {
  const rate = 22050
  const notes = [220, 277.18, 329.63, 440, 369.99, 329.63, 277.18, 246.94, 220, 329.63, 440, 554.37, 493.88, 440, 369.99, 329.63]
  const beat = 0.75
  const n = Math.round(notes.length * beat * rate)
  const view = new DataView(new ArrayBuffer(44 + n * 2))
  const text = (at: number, s: string) => { for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i)) }
  text(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); text(8, 'WAVEfmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
  text(36, 'data'); view.setUint32(40, n * 2, true)
  for (let i = 0; i < n; i++) {
    const t = i / rate
    const at = Math.floor(t / beat)
    const into = t - at * beat
    const f = notes[at]!
    const pluck = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(4 * Math.PI * f * t)) * Math.exp(-4 * into)
    const bass = Math.sin(Math.PI * notes[at - (at % 4)]! * t) * 0.35
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, (pluck + bass) * 0.5 * Math.min(1, into * 200))) * 32767, true)
  }
  return new Blob([view], { type: 'audio/wav' })
}
const audio = ref<HTMLAudioElement>()
const file = shallowRef<Blob>()
const url = ref('')
const playing = ref(false)
const songTime = ref(0)
const songLength = ref(0)
onMounted(() => {
  file.value = song()
  url.value = URL.createObjectURL(file.value)
})
onBeforeUnmount(() => URL.revokeObjectURL(url.value))
const toggle = () => (audio.value?.paused ? audio.value.play() : audio.value?.pause())

// Speech, more or less: phrases with pauses between them
function speech(n: number, seed: number) {
  let r = seed
  const next = () => (r = (r * 16807) % 2147483647) / 2147483647
  const out: number[] = []
  while (out.length < n) {
    const words = 20 + next() * 50
    const loud = 0.45 + next() * 0.5
    for (let i = 0; i < words; i++) out.push(loud * (0.25 + 0.75 * next()) * Math.abs(Math.sin(i / 3)))
    for (let i = 0; i < 4 + next() * 8; i++) out.push(next() * 0.03)
  }
  return out.slice(0, n)
}

const variant = ref<'bars' | 'wave' | 'line'>('wave')
const mirror = ref(true)
const stylePeaks = speech(600, 7)
const styleTime = ref(14)
const variants = [{ value: 'bars', label: 'Bars' }, { value: 'wave', label: 'Wave' }, { value: 'line', label: 'Line' }]

const episode = speech(4000, 21)
const episodeTime = ref(312)
const chapters = ref<WaveformRegion[]>([
  { id: 'intro', start: 0, end: 95, label: 'Intro', color: 'secondary' },
  { id: 'interview', start: 180, end: 820, label: 'Interview', color: 'primary' },
  { id: 'ad', start: 860, end: 950, label: 'Sponsor', color: 'error' },
])
const chapter = ref<string | number | null>(null)
const chosen = computed(() => chapters.value.find((c) => c.id === chapter.value))
const rename = (label: string) => { chapters.value = chapters.value.map((c) => (c.id === chapter.value ? { ...c, label } : c)) }

const memo = speech(320, 99)
const kept = ref<WaveformRange | null>({ start: 3.2, end: 24.5 })
const keptLength = computed(() => (kept.value ? kept.value.end - kept.value.start : 32))

const solo = speech(900, 5)
const soloTime = ref(8)
const sections = ref<WaveformRegion[]>([{ id: 'riff', start: 18, end: 26, label: 'Riff', color: 'tertiary', loop: true }])
const notes: WaveformMarker[] = [
  { time: 6, label: 'Count in', icon: 'timer' },
  { time: 41, label: 'Bend is flat', icon: 'comment', color: 'error' },
]

const own = shallowRef<File | null>(null)
const picker = ref<HTMLInputElement>()
const ownInfo = ref('')

const componentProps: PropDef[] = [
  { name: 'src', type: 'string | Blob | AudioBuffer | null', description: 'The audio: a URL (fetched, so another site has to allow it with CORS), a Blob or File, or a decoded AudioBuffer. Decoding takes memory for the whole file: give peaks for recordings of an hour.' },
  { name: 'peaks', type: 'WaveformPeaksInput | null', description: 'Peaks computed beforehand, instead of downloading and decoding src: numbers from 0 to 1, signed samples, { min, max }, or an array of those with one per channel.' },
  { name: 'duration', type: 'number', description: 'Length in seconds. Needed with peaks, unless media knows it.' },
  { name: 'currentTime', type: 'number', description: 'Playback position in seconds (v-model:currentTime).' },
  { name: 'media', type: 'HTMLMediaElement | MediaPlayer | null', description: 'The audio or video element that plays it, or a useMediaPlayer: the playhead follows it and seeking seeks it.' },
  { name: 'variant', type: '\'bars\' | \'wave\' | \'line\'', default: '\'bars\'', description: 'Bars, a filled wave, or its outline.' },
  { name: 'mirror', type: 'boolean', default: 'true', description: 'Draw both ways from the middle; false grows from the bottom.' },
  { name: 'channels', type: '\'mix\' | \'split\'', default: '\'mix\'', description: 'Draw the channels as one, or one under another.' },
  { name: 'height', type: 'number', default: '96', description: 'Height of the wave in px (of each channel with split).' },
  { name: 'barWidth / barGap', type: 'number', default: '3 / 2', description: 'Bars: their width and the space between them, in px.' },
  { name: 'normalize', type: 'boolean', default: 'false', description: 'Scale the wave so its loudest point fills the height.' },
  { name: 'color', type: 'string', default: '\'primary\'', description: 'The played part: a theme role or any CSS color.' },
  { name: 'trackColor', type: 'string', default: '\'outline-variant\'', description: 'What hasn\'t played yet.' },
  { name: 'zoom', type: 'number', default: '1', description: 'Zoom (v-model:zoom): 1 fits it all in the width, 4 shows a quarter.' },
  { name: 'maxPxPerSecond', type: 'number', default: '2000', description: 'Closest zoom, in px per second.' },
  { name: 'ruler', type: 'boolean', default: 'true', description: 'The time ruler over the wave.' },
  { name: 'minimap', type: 'boolean', default: 'true', description: 'A map of the whole recording under the wave while it\'s zoomed in: drag its window to scroll.' },
  { name: 'zoomControls', type: 'boolean', default: 'false', description: 'Zoom buttons beside the map, which then always shows.' },
  { name: 'follow', type: 'boolean | \'center\'', default: 'true', description: 'Keep the playhead in sight while it moves: turn the page, or keep it in the middle.' },
  { name: 'regions', type: 'WaveformRegion[]', default: '[]', description: 'Marked stretches (v-model:regions): { id, start, end, label?, color?, loop?, locked? }.' },
  { name: 'selectedRegion', type: 'string | number | null', default: 'null', description: 'The chosen region\'s id (v-model:selectedRegion).' },
  { name: 'creatable', type: 'boolean', default: 'false', description: 'Dragging over the wave adds a region (the ruler still seeks).' },
  { name: 'minRegion', type: 'number', default: '0.1', description: 'Shortest region or trim, in seconds.' },
  { name: 'createId', type: '() => string | number', description: 'Ids for new regions; by default a short random one.' },
  { name: 'markers', type: 'WaveformMarker[]', default: '[]', description: 'Points in time with a line and a label: { time, label?, icon?, color?, id? }.' },
  { name: 'trimmable', type: 'boolean', default: 'false', description: 'Shows the trim handles.' },
  { name: 'trim', type: 'WaveformRange | null', default: 'null', description: 'The part kept (v-model:trim), { start, end }; null for all of it.' },
  { name: 'live', type: 'boolean', default: 'false', description: 'Update regions and trim continuously while dragging, not only on release.' },
  { name: 'hover', type: 'boolean', default: 'true', description: 'A line and the time at the mouse.' },
  { name: 'keyStep', type: 'number', description: 'Seconds the arrow keys seek; by default one small division of the ruler, 5 at most.' },
  { name: 'format', type: '(seconds: number) => string', description: 'Formats a time; default m:ss, with decimals when zoomed in.' },
  { name: 'sampleRate', type: 'number', default: '22050', description: 'Sample rate src is decoded at. Lower takes less memory; the wave looks the same.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Seek and look, but don\'t touch the regions or the trim.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No interaction at all.' },
  { name: 'label', type: 'string', default: '\'Audio waveform\'', description: 'Accessible name, in the app\'s language by default.' },
]
const componentEvents: EventDef[] = [
  { name: 'update:currentTime', payload: 'number', description: 'The position changed, by the user or by the media.' },
  { name: 'seek', payload: 'number', description: 'The user moved the playhead (once, when a drag ends).' },
  { name: 'ready', payload: '{ duration, channels }', description: 'The audio of src was decoded. Not sent for peaks, which need no loading.' },
  { name: 'error', payload: 'Error', description: 'Loading or decoding src failed.' },
  { name: 'region-create', payload: 'WaveformRegion', description: 'The user added a region (already in the v-model).' },
  { name: 'region-change', payload: 'WaveformRegion', description: 'The user moved or resized a region, once it\'s let go.' },
  { name: 'region-remove', payload: 'WaveformRegion', description: 'The user removed a region.' },
  { name: 'region-click', payload: 'WaveformRegion, Event', description: 'A region was clicked, or Enter pressed on it.' },
  { name: 'marker-click', payload: 'WaveformMarker', description: 'A marker was clicked; playback also goes there.' },
  { name: 'update:zoom', payload: 'number', description: 'The zoom changed.' },
  { name: 'update:regions', payload: 'WaveformRegion[]', description: 'The regions after an edit, as a new array.' },
  { name: 'update:selectedRegion', payload: 'string | number | null', description: 'Another region was chosen, or none.' },
  { name: 'update:trim', payload: 'WaveformRange | null', description: 'The part kept changed.' },
]
const componentSlots: SlotDef[] = [
  { name: 'region', scope: '{ region, selected, remove }', description: 'A region\'s content, over its tinted box.' },
  { name: 'marker', scope: '{ marker }', description: 'A marker\'s label.' },
  { name: 'hover', scope: '{ time, text }', description: 'The bubble at the pointer.' },
  { name: 'loading', description: 'Shown over the empty wave while the audio loads.' },
  { name: 'error', scope: '{ error, retry }', description: 'Shown when it couldn\'t be loaded.' },
]
const keys: [string, string][] = [
  ['Arrow keys', 'Seek, or move the focused region, edge or trim handle by 0.1 s (1 s with Shift)'],
  ['Page Up / Page Down', 'Seek a tenth of the duration'],
  ['Home / End', 'Go to the start or the end'],
  ['+ / - / 0', 'Zoom in, out, or fit it all'],
  ['Enter', 'On the wave, add a region at the playhead (with creatable). On a region, choose it'],
  ['Delete', 'Remove the focused region'],
  ['Escape', 'Cancel a drag'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MWaveform</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Draws the shape of a recording and lets people seek in it, from a file or from peaks saved beforehand. Regions
        mark stretches of it, trim handles cut its ends, and it zooms in to the last detail. It draws and seeks, it
        doesn't play: bind it to your audio element or to a time of your own.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A player's seek bar"
      description="Give it the file and the audio element that plays it: the played part follows the music, and a click or a drag seeks. Point at it to see the time."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;flex w-full max-w-xl items-center gap-3 p-4&quot;>
  <MIconButton :icon=&quot;playing ? 'pause' : 'play_arrow'&quot; variant=&quot;filled&quot; icon-filled :label=&quot;playing ? 'Pause' : 'Play'&quot; @click=&quot;toggle&quot; />
  <MWaveform v-model:current-time=&quot;songTime&quot; class=&quot;flex-1&quot; :src=&quot;file&quot; :media=&quot;audio&quot; :height=&quot;56&quot; :ruler=&quot;false&quot; normalize @ready=&quot;(i) => (songLength = i.duration)&quot; />
  <span dir=&quot;ltr&quot; class=&quot;font-mono text-label-medium text-on-surface-variant&quot;>{{ clock(songTime) }} / {{ clock(songLength) }}</span>
  <audio ref=&quot;audio&quot; :src=&quot;url || undefined&quot; @play=&quot;playing = true&quot; @pause=&quot;playing = false&quot; />
</MCard>`"
      :script="`import { ref } from 'vue'
import { MCard, MIconButton, MWaveform } from '@m3ui-vue/m3ui-vue'

const audio = ref<HTMLAudioElement>()
const file = ref<Blob>() // or the URL of the file
const url = ref('')
const playing = ref(false)
const songTime = ref(0)
const songLength = ref(0)

const toggle = () => (audio.value?.paused ? audio.value.play() : audio.value?.pause())
const clock = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, '0')}\``"
    >
      <MCard variant="outlined" class="flex w-full max-w-xl items-center gap-3 p-4">
        <MIconButton :icon="playing ? 'pause' : 'play_arrow'" variant="filled" icon-filled :label="playing ? 'Pause' : 'Play'" @click="toggle" />
        <MWaveform v-model:current-time="songTime" class="flex-1" :src="file" :media="audio" :height="56" :ruler="false" normalize @ready="(i) => (songLength = i.duration)" />
        <span dir="ltr" class="font-mono text-label-medium text-on-surface-variant">{{ clock(songTime) }} / {{ clock(songLength) }}</span>
        <audio ref="audio" :src="url || undefined" @play="playing = true" @pause="playing = false" />
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Bars, wave or line"
      description="Three ways to draw the same peaks, both ways from the middle or growing from the bottom. The colors are theme roles or any CSS color."
      :code="`<div class=&quot;w-full max-w-xl space-y-4&quot;>
  <MWaveform v-model:current-time=&quot;styleTime&quot; :peaks=&quot;stylePeaks&quot; :duration=&quot;40&quot; :variant=&quot;variant&quot; :mirror=&quot;mirror&quot; color=&quot;tertiary&quot; track-color=&quot;outline&quot; />
  <div class=&quot;flex flex-wrap items-center gap-4&quot;>
    <MSegmentedButton v-model=&quot;variant&quot; :options=&quot;variants&quot; />
    <MSwitch v-model=&quot;mirror&quot; label=&quot;Mirror&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton, MSwitch, MWaveform } from '@m3ui-vue/m3ui-vue'

const variant = ref<'bars' | 'wave' | 'line'>('wave')
const mirror = ref(true)
const styleTime = ref(14)
const variants = [{ value: 'bars', label: 'Bars' }, { value: 'wave', label: 'Wave' }, { value: 'line', label: 'Line' }]
// Numbers from 0 to 1, from your server or computePeaks()
const stylePeaks: number[] = [/* … */]`"
    >
      <div class="w-full max-w-xl space-y-4">
        <MWaveform v-model:current-time="styleTime" :peaks="stylePeaks" :duration="40" :variant="variant" :mirror="mirror" color="tertiary" track-color="outline" />
        <div class="flex flex-wrap items-center gap-4">
          <MSegmentedButton v-model="variant" :options="variants" />
          <MSwitch v-model="mirror" label="Mirror" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Podcast chapters"
      description="Drag over the wave to add a chapter, drag one to move it, its edges to resize it, Delete to remove it. The buttons, Ctrl + wheel or a pinch zoom in, and the map underneath scrolls. An episode this long starts from saved peaks, with nothing to download."
      :code="`<div class=&quot;w-full space-y-4&quot;>
  <MWaveform
    v-model:current-time=&quot;episodeTime&quot;
    v-model:regions=&quot;chapters&quot;
    v-model:selected-region=&quot;chapter&quot;
    :peaks=&quot;episode&quot;
    :duration=&quot;1260&quot;
    :min-region=&quot;5&quot;
    creatable
    zoom-controls
  />
  <div class=&quot;flex min-h-10 flex-wrap items-center gap-2&quot;>
    <template v-if=&quot;chosen&quot;>
      <MButton v-for=&quot;name in ['Intro', 'Interview', 'Sponsor', 'Outro']&quot; :key=&quot;name&quot; size=&quot;xs&quot; :variant=&quot;chosen.label === name ? 'filled' : 'tonal'&quot; @click=&quot;rename(name)&quot;>{{ name }}</MButton>
      <span dir=&quot;ltr&quot; class=&quot;font-mono text-label-medium text-on-surface-variant&quot;>{{ clock(chosen.start) }} to {{ clock(chosen.end) }}</span>
    </template>
    <span v-else class=&quot;text-body-medium text-on-surface-variant&quot;>Click a chapter to name it.</span>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MButton, MWaveform } from '@m3ui-vue/m3ui-vue'
import type { WaveformRegion } from '@m3ui-vue/m3ui-vue'

const episodeTime = ref(312)
const chapters = ref<WaveformRegion[]>([
  { id: 'intro', start: 0, end: 95, label: 'Intro', color: 'secondary' },
  { id: 'interview', start: 180, end: 820, label: 'Interview', color: 'primary' },
  { id: 'ad', start: 860, end: 950, label: 'Sponsor', color: 'error' },
])
const chapter = ref<string | number | null>(null)
const chosen = computed(() => chapters.value.find((c) => c.id === chapter.value))
const rename = (label: string) => {
  chapters.value = chapters.value.map((c) => (c.id === chapter.value ? { ...c, label } : c))
}
const clock = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, '0')}\`
const episode: number[] = [/* saved peaks */]`"
    >
      <div class="w-full space-y-4">
        <MWaveform
          v-model:current-time="episodeTime"
          v-model:regions="chapters"
          v-model:selected-region="chapter"
          :peaks="episode"
          :duration="1260"
          :min-region="5"
          creatable
          zoom-controls
        />
        <div class="flex min-h-10 flex-wrap items-center gap-2">
          <template v-if="chosen">
            <MButton v-for="name in ['Intro', 'Interview', 'Sponsor', 'Outro']" :key="name" size="xs" :variant="chosen.label === name ? 'filled' : 'tonal'" @click="rename(name)">{{ name }}</MButton>
            <span dir="ltr" class="font-mono text-label-medium text-on-surface-variant">{{ clock(chosen.start) }} to {{ clock(chosen.end) }}</span>
          </template>
          <span v-else class="text-body-medium text-on-surface-variant">Click a chapter to name it.</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Trim a voice memo"
      description="Two handles choose what's kept and dim the rest. With live, the length underneath follows while you drag."
      :code="`<MCard variant=&quot;filled&quot; class=&quot;w-full max-w-md space-y-3 p-4&quot;>
  <MWaveform v-model:trim=&quot;kept&quot; :peaks=&quot;memo&quot; :duration=&quot;32&quot; :height=&quot;72&quot; :min-region=&quot;1&quot; trimmable live color=&quot;on-surface-variant&quot; track-color=&quot;on-surface-variant&quot; />
  <div class=&quot;flex items-center justify-between gap-2&quot;>
    <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ keptLength.toFixed(1) }} s of 32 s</span>
    <MButton variant=&quot;text&quot; size=&quot;sm&quot; :disabled=&quot;!kept&quot; @click=&quot;kept = null&quot;>Keep all</MButton>
  </div>
</MCard>`"
      :script="`import { computed, ref } from 'vue'
import { MButton, MCard, MWaveform } from '@m3ui-vue/m3ui-vue'
import type { WaveformRange } from '@m3ui-vue/m3ui-vue'

const kept = ref<WaveformRange | null>({ start: 3.2, end: 24.5 })
const keptLength = computed(() => (kept.value ? kept.value.end - kept.value.start : 32))
const memo: number[] = [/* peaks */]`"
    >
      <MCard variant="filled" class="w-full max-w-md space-y-3 p-4">
        <MWaveform v-model:trim="kept" :peaks="memo" :duration="32" :height="72" :min-region="1" trimmable live color="on-surface-variant" track-color="on-surface-variant" />
        <div class="flex items-center justify-between gap-2">
          <span class="text-body-medium text-on-surface-variant">{{ keptLength.toFixed(1) }} s of 32 s</span>
          <MButton variant="text" size="sm" :disabled="!kept" @click="kept = null">Keep all</MButton>
        </div>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Practice a passage"
      description="A region with loop sends playback back to its start when it reaches its end. Markers hold a teacher's notes: click one to go there."
      :code="`<MWaveform v-model:current-time=&quot;soloTime&quot; v-model:regions=&quot;sections&quot; class=&quot;w-full&quot; :peaks=&quot;solo&quot; :duration=&quot;60&quot; :markers=&quot;notes&quot; variant=&quot;wave&quot; :zoom=&quot;2&quot; />`"
      :script="`import { ref } from 'vue'
import { MWaveform } from '@m3ui-vue/m3ui-vue'
import type { WaveformMarker, WaveformRegion } from '@m3ui-vue/m3ui-vue'

const soloTime = ref(8)
const sections = ref<WaveformRegion[]>([{ id: 'riff', start: 18, end: 26, label: 'Riff', color: 'tertiary', loop: true }])
const notes: WaveformMarker[] = [
  { time: 6, label: 'Count in', icon: 'timer' },
  { time: 41, label: 'Bend is flat', icon: 'comment', color: 'error' },
]
const solo: number[] = [/* peaks */]`"
    >
      <MWaveform v-model:current-time="soloTime" v-model:regions="sections" class="w-full" :peaks="solo" :duration="60" :markers="notes" variant="wave" :zoom="2" />
    </ComponentDemo>

    <ComponentDemo
      title="Your own file, channel by channel"
      description="Open an audio file: it's decoded in your browser and goes nowhere. split draws the left and right channels one under the other; a file that isn't audio shows the error state."
      :code="`<div class=&quot;w-full space-y-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-3&quot;>
    <MButton icon=&quot;folder_open&quot; variant=&quot;tonal&quot; @click=&quot;picker?.click()&quot;>Open a file</MButton>
    <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ own ? \`\${own.name} \${ownInfo}\` : 'MP3, WAV, OGG…' }}</span>
    <input ref=&quot;picker&quot; type=&quot;file&quot; class=&quot;hidden&quot; @change=&quot;own = picker?.files?.[0] ?? null, ownInfo = ''&quot; />
  </div>
  <MWaveform :src=&quot;own&quot; channels=&quot;split&quot; :height=&quot;72&quot; variant=&quot;line&quot; zoom-controls @ready=&quot;(i) => (ownInfo = \`(\${clock(i.duration)}, \${i.channels} ch)\`)&quot; />
</div>`"
      :script="`import { ref, shallowRef } from 'vue'
import { MButton, MWaveform } from '@m3ui-vue/m3ui-vue'

const own = shallowRef<File | null>(null)
const picker = ref<HTMLInputElement>()
const ownInfo = ref('')
const clock = (s: number) => \`\${Math.floor(s / 60)}:\${String(Math.floor(s % 60)).padStart(2, '0')}\``"
    >
      <div class="w-full space-y-3">
        <div class="flex flex-wrap items-center gap-3">
          <MButton icon="folder_open" variant="tonal" @click="picker?.click()">Open a file</MButton>
          <span class="text-body-medium text-on-surface-variant">{{ own ? `${own.name} ${ownInfo}` : 'MP3, WAV, OGG…' }}</span>
          <input ref="picker" type="file" class="hidden" @change="own = picker?.files?.[0] ?? null, ownInfo = ''" />
        </div>
        <MWaveform :src="own" channels="split" :height="72" variant="line" zoom-controls @ready="(i) => (ownInfo = `(${clock(i.duration)}, ${i.channels} ch)`)" />
      </div>
    </ComponentDemo>

    <p class="mt-4 text-body-medium text-on-surface-variant">
      For long recordings, compute the peaks once and save them:
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">computePeaks(samples, count)</code> takes a channel's samples (in a worker or on a server too) and returns what
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">peaks</code> wants, about 2000 per minute being plenty. A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">seek()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomIn()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomOut()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">fit()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomToRange()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reveal()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reload()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">getPeaks()</code>.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <div class="overflow-hidden rounded-lg border border-outline-variant">
      <table class="w-full text-body-medium">
        <tbody>
          <tr v-for="[k, what] in keys" :key="k" class="border-b border-outline-variant last:border-0">
            <td class="w-40 px-4 py-2 font-mono text-label-large sm:w-56">{{ k }}</td>
            <td class="px-4 py-2 text-on-surface-variant">{{ what }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="componentProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="componentEvents" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="componentSlots" />

    <ComponentPager current="MWaveform" />
  </div>
</template>
