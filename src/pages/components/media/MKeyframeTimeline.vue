<script setup lang="ts">
import { computed, ref } from 'vue'
import { clipsAt, MCard, MKeyframeTimeline, MSlider, MSwitch, trackValueAt } from '@m3ui-vue/m3ui-vue'
import { useMediaPlayer } from '@m3ui-vue/m3ui-vue/media'
import type { KeyframeId, KeyframeTimelineMove, KeyframeTimelineRange, TimelineTrack } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const card = ref<TimelineTrack[]>([
  { id: 'card', label: 'Card', icon: 'crop_square', children: [
    { id: 'x', label: 'Position', color: 'primary', keyframes: [
      { id: 'x1', time: 0, value: 0, easing: [0.2, 0, 0, 1] },
      { id: 'x2', time: 1.2, value: 100, easing: 'hold' },
      { id: 'x3', time: 2.6, value: 100, easing: 'ease-in-out' },
      { id: 'x4', time: 4, value: 0 },
    ] },
    { id: 'turn', label: 'Rotation', color: 'tertiary', keyframes: [
      { id: 'r1', time: 1, value: 0, easing: [0.34, 1.56, 0.64, 1] },
      { id: 'r2', time: 2, value: 180, easing: 'ease' },
      { id: 'r3', time: 3.6, value: 360 },
    ] },
    { id: 'tint', label: 'Color', color: 'secondary', keyframes: [
      { id: 'c1', time: 0, value: '#6750a4' },
      { id: 'c2', time: 2, value: '#b3261e' },
      { id: 'c3', time: 4, value: '#6750a4' },
    ] },
  ] },
])
const cardTime = ref(0)
const cardStyle = computed(() => {
  const [x, turn, tint] = card.value[0]!.children!.map((t) => trackValueAt(t, cardTime.value))
  return { left: `${x}%`, transform: `translateX(-${x}%) rotate(${turn}deg)`, background: String(tint) }
})

const film = ref<TimelineTrack[]>([
  { id: 'titles', label: 'Titles', icon: 'title', color: 'tertiary', clips: [{ id: 't1', start: 1, duration: 3, label: 'Two weeks north' }] },
  { id: 'video', label: 'Video', icon: 'movie', clips: [
    { id: 'v1', start: 0, duration: 5, label: 'Ferry at dawn', icon: 'directions_boat' },
    { id: 'v2', start: 5, duration: 4, label: 'Coast road', icon: 'directions_car' },
    { id: 'v3', start: 9, duration: 6, label: 'Campfire', icon: 'local_fire_department' },
  ] },
  { id: 'overlay', label: 'Overlay', icon: 'layers', clips: [] },
  { id: 'music', label: 'Music', icon: 'music_note', color: 'secondary', locked: true, clips: [{ id: 'm1', start: 0, duration: 15, label: 'Slow morning' }] },
])
const filmTime = ref(6)
const onScreen = computed(() => film.value.filter((t) => !t.hidden && !t.muted).flatMap((t) => clipsAt(t, filmTime.value).map((c) => ({ icon: t.icon, label: c.label }))))

const ball = ref<TimelineTrack[]>([
  { id: 'y', label: 'Height', keyframes: [
    { id: 'b1', time: 0, value: 100, easing: 'ease-out' },
    { id: 'b2', time: 0.5, value: 0, easing: 'ease-in' },
    { id: 'b3', time: 1, value: 100, easing: 'ease-out' },
    { id: 'b4', time: 1.3, value: 45, easing: 'ease-in' },
    { id: 'b5', time: 1.6, value: 100 },
  ] },
])
const ballTime = ref(0.3)
const bounce = ref<KeyframeTimelineRange | null>({ start: 0, end: 1.6 })
const picked = ref<KeyframeId[]>(['b2'])
const pickedKey = computed(() => ball.value[0]!.keyframes!.find((k) => k.id === picked.value[0]))
function setHeight(value: number) {
  ball.value = ball.value.map((t) => ({ ...t, keyframes: t.keyframes!.map((k) => (k.id === picked.value[0] ? { ...k, value: 100 - value } : k)) }))
}

const lights = ref<TimelineTrack[]>([
  { id: 'wash', label: 'Wash', data: 'Channels 1 to 8', color: '#e8a317', keyframes: [{ id: 'w1', time: 0, value: 0, easing: 'ease' }, { id: 'w2', time: 20, value: 80 }, { id: 'w3', time: 50, value: 20 }] },
  { id: 'spot', label: 'Spot', data: 'Channel 12', color: '#3f8cff', keyframes: [{ id: 's1', time: 15, value: 0, easing: 'hold' }, { id: 's2', time: 30, value: 100, easing: 'hold' }, { id: 's3', time: 45, value: 0 }] },
])
const show = useMediaPlayer({ duration: 60 })
const levels = computed(() => lights.value.map((t) => ({ label: t.label, color: t.color, value: Math.round(Number(trackValueAt(t, show.currentTime.value))) })))

const saved = ref<TimelineTrack[]>([
  { id: 'fade', label: 'Fade', keyframes: [{ id: 'f1', time: 1, value: 0 }, { id: 'f2', time: 4, value: 1 }] },
  { id: 'sound', label: 'Sound', color: 'secondary', clips: [{ id: 's1', start: 2, duration: 3, label: 'whoosh.wav' }] },
])
const locked = ref(false)
const log = ref<string[]>([])
const write = (line: string) => { log.value = [line, ...log.value].slice(0, 4) }
const onMove = (items: KeyframeTimelineMove[]) => write(`move ${items.map((i) => `${i.id}: ${i.from.time} to ${i.to.time}`).join(', ')}`)

const componentProps: PropDef[] = [
  { name: 'tracks', type: 'TimelineTrack[]', default: '[]', description: 'The tracks, top to bottom (v-model:tracks): { id, label, keyframes?, clips?, children?, color?, icon?, collapsed?, locked?, muted?, hidden?, easing?, data? }. Times are in seconds. Ids of keyframes and clips are unique across the whole timeline. Every edit gives a new array.' },
  { name: 'duration', type: 'number', description: 'Length in seconds. By default enough for what\'s on it, in whole fives.' },
  { name: 'currentTime', type: 'number', description: 'The playhead, in seconds (v-model:currentTime).' },
  { name: 'playing', type: 'boolean', default: 'false', description: 'Playing or paused (v-model:playing).' },
  { name: 'playbackRate', type: 'number', default: '1', description: 'Speed of its own clock.' },
  { name: 'advance', type: 'boolean', default: 'true', description: 'Move currentTime itself while playing. False when something else keeps the time.' },
  { name: 'loop', type: 'boolean', default: 'false', description: 'Play over and over (v-model:loop).' },
  { name: 'loopRange', type: '{ start, end } | null', default: 'null', description: 'The part to repeat (v-model:loopRange); null for all of it.' },
  { name: 'fps', type: 'number', description: 'Frames per second: everything snaps to whole frames.' },
  { name: 'unit', type: '\'seconds\' | \'frames\' | \'timecode\'', default: '\'timecode\' with fps', description: 'What the ruler counts.' },
  { name: 'snap', type: 'boolean', default: 'true', description: 'Snap to other items, the playhead and the loop (v-model:snap). Frames are kept to either way.' },
  { name: 'selection', type: 'KeyframeId[]', default: '[]', description: 'Ids of the selected keyframes and clips (v-model:selection).' },
  { name: 'activeTrack', type: 'KeyframeId | null', default: 'null', description: 'The track that gets new keyframes (v-model:activeTrack), by default the one last clicked.' },
  { name: 'zoom', type: 'number', default: '1', description: 'Zoom (v-model:zoom): 1 fits the whole duration in the width.' },
  { name: 'maxPxPerSecond', type: 'number', default: '40 per frame, or 1000', description: 'Closest zoom, in px per second.' },
  { name: 'follow', type: 'boolean | \'center\'', default: 'true', description: 'Keep the playhead in sight while it plays: turn the page, or keep it in the middle.' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'Play controls, time, editing and zoom.' },
  { name: 'trackControls', type: '(\'mute\' | \'hide\' | \'lock\')[]', default: '[\'hide\', \'lock\']', description: 'The buttons in each track\'s header.' },
  { name: 'headerWidth', type: 'number', default: '200', description: 'Width of the track headers, px (at most 120 on a narrow timeline).' },
  { name: 'rowHeight', type: 'number', default: '40', description: 'Height of a track, px (at least 56 on a narrow timeline).' },
  { name: 'crossTrack', type: 'boolean', default: 'true', description: 'Clips can go to other tracks that have clips.' },
  { name: 'minClip', type: 'number', default: 'one frame, or 0.1', description: 'Shortest clip, in seconds.' },
  { name: 'createId', type: '(kind: \'keyframe\' | \'clip\') => KeyframeId', description: 'Ids for new keyframes and clips; by default a short unique one.' },
  { name: 'live', type: 'boolean', default: 'false', description: 'Update tracks continuously while dragging, not only on release.' },
  { name: 'format', type: '(seconds: number) => string', description: 'Formats a time, instead of unit.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Play, seek and select, but change nothing.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No interaction at all.' },
  { name: 'label', type: 'string', default: '\'Animation timeline\'', description: 'Accessible name, in the app\'s language by default.' },
]
const componentEvents: EventDef[] = [
  { name: 'update:tracks', payload: 'TimelineTrack[]', description: 'The tracks after an edit, as a new array.' },
  { name: 'move', payload: 'KeyframeTimelineMove[]', description: 'Keyframes or clips were moved, once let go: { id, kind, from, to } each, with their track and time.' },
  { name: 'resize', payload: '{ id, track, start, duration }', description: 'A clip was resized, once let go.' },
  { name: 'add', payload: 'KeyframeTimelineAdded[]', description: 'Keyframes or clips were added, by track: a new keyframe, a paste, a duplicate, a drag with Alt.' },
  { name: 'remove', payload: 'KeyframeId[]', description: 'Keyframes or clips were deleted.' },
  { name: 'easing', payload: '{ ids, easing }', description: 'An easing was picked for the selected keyframes.' },
  { name: 'track-change', payload: '{ track, patch }', description: 'A track was folded, locked, muted or hidden from its header.' },
  { name: 'open', payload: 'KeyframeTimelineItem', description: 'A keyframe or clip was double-clicked, or Enter pressed on it: { kind, item, track }.' },
  { name: 'seek', payload: 'number', description: 'The user moved the playhead.' },
  { name: 'ended', payload: '', description: 'Playback got to the end (it doesn\'t with loop).' },
  { name: 'update:currentTime', payload: 'number', description: 'The playhead moved, by the user or by playing.' },
  { name: 'update:playing / loop / snap', payload: 'boolean', description: 'Switched from the toolbar.' },
  { name: 'update:loopRange', payload: '{ start, end } | null', description: 'The loop was dragged.' },
  { name: 'update:selection', payload: 'KeyframeId[]', description: 'The selection changed.' },
  { name: 'update:activeTrack', payload: 'KeyframeId | null', description: 'Another track was clicked.' },
  { name: 'update:zoom', payload: 'number', description: 'The zoom changed.' },
]
const componentSlots: SlotDef[] = [
  { name: 'header', scope: '{ track, depth, active, locked, toggle }', description: 'A track\'s header. toggle(\'collapsed\' | \'locked\' | \'muted\' | \'hidden\') does what its buttons do.' },
  { name: 'clip', scope: '{ clip, track, selected, width }', description: 'A clip\'s content; width is in px.' },
  { name: 'keyframe', scope: '{ keyframe, track, selected }', description: 'A keyframe\'s shape, centered on its time.' },
  { name: 'toolbar', description: 'More controls, at the end of the toolbar.' },
  { name: 'empty', description: 'Shown instead of the tracks when there are none.' },
]
const keys: [string, string][] = [
  ['Arrow keys', 'On an item, go to the next one or to the tracks above and below (Shift extends the selection). On the playhead, move it a frame or 0.1 s (ten with Shift)'],
  ['Space', 'On an item, select it. On the playhead, play or pause'],
  ['Enter', 'Open the item (the open event)'],
  ['Alt + arrows', 'Move the selection a step (ten with Shift); up and down, clips change track'],
  ['[ / ]', 'Shorten or lengthen the selected clips'],
  ['Delete', 'Delete the selection'],
  ['Ctrl or Cmd + A, C, X, V, D', 'Select all, copy, cut, paste at the playhead, duplicate'],
  ['K', 'Add a keyframe to the active track, at the playhead'],
  ['+ / - / 0', 'Zoom in, out, or fit it all'],
  ['Home / End', 'The first or last item of the track, or the ends of the timeline'],
  ['Escape', 'Cancel a drag, or clear the selection'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MKeyframeTimeline</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The timeline of an animation or video editor: tracks of keyframes and clips under a ruler in seconds or frames,
        a playhead with play controls, a loop range, zoom, snapping and multiple selection. The tracks are your data and
        you draw the result, with trackValueAt giving any track's value at any time.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Animate a card"
      description="Play it, then drag the keyframes: the card is drawn from the tracks with trackValueAt, so it changes at once. The line between two keyframes shows its easing. Pick some and change it from the toolbar."
      :code="`<div class=&quot;w-full space-y-4&quot;>
  <div class=&quot;relative mx-auto h-28 w-full max-w-md&quot;>
    <div class=&quot;absolute top-4 size-20 rounded-lg&quot; :style=&quot;cardStyle&quot; />
  </div>
  <MKeyframeTimeline v-model:tracks=&quot;card&quot; v-model:current-time=&quot;cardTime&quot; :duration=&quot;4&quot; loop :track-controls=&quot;['lock']&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MKeyframeTimeline, trackValueAt } from '@m3ui-vue/m3ui-vue'
import type { TimelineTrack } from '@m3ui-vue/m3ui-vue'

const card = ref<TimelineTrack[]>([
  { id: 'card', label: 'Card', icon: 'crop_square', children: [
    { id: 'x', label: 'Position', color: 'primary', keyframes: [
      { id: 'x1', time: 0, value: 0, easing: [0.2, 0, 0, 1] },
      { id: 'x2', time: 1.2, value: 100, easing: 'hold' },
      { id: 'x3', time: 2.6, value: 100, easing: 'ease-in-out' },
      { id: 'x4', time: 4, value: 0 },
    ] },
    { id: 'turn', label: 'Rotation', color: 'tertiary', keyframes: [
      { id: 'r1', time: 1, value: 0, easing: [0.34, 1.56, 0.64, 1] },
      { id: 'r2', time: 2, value: 180, easing: 'ease' },
      { id: 'r3', time: 3.6, value: 360 },
    ] },
    { id: 'tint', label: 'Color', color: 'secondary', keyframes: [
      { id: 'c1', time: 0, value: '#6750a4' },
      { id: 'c2', time: 2, value: '#b3261e' },
      { id: 'c3', time: 4, value: '#6750a4' },
    ] },
  ] },
])
const cardTime = ref(0)
const cardStyle = computed(() => {
  const [x, turn, tint] = card.value[0]!.children!.map((t) => trackValueAt(t, cardTime.value))
  return { left: \`\${x}%\`, transform: \`translateX(-\${x}%) rotate(\${turn}deg)\`, background: String(tint) }
})`"
    >
      <div class="w-full space-y-4">
        <div class="relative mx-auto h-28 w-full max-w-md">
          <div class="absolute top-4 size-20 rounded-lg" :style="cardStyle" />
        </div>
        <MKeyframeTimeline v-model:tracks="card" v-model:current-time="cardTime" :duration="4" loop :track-controls="['lock']" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Cut a video"
      description="Clips on several tracks, counted in frames at 30 fps. Drag a clip along or up to the empty overlay track, pull its edges, drag over empty space to take several. The music is locked. clipsAt says what's on at the playhead."
      :code="`<div class=&quot;w-full space-y-3&quot;>
  <div class=&quot;flex min-h-8 flex-wrap gap-x-4 gap-y-1 text-body-medium&quot;>
    <span v-for=&quot;c in onScreen&quot; :key=&quot;c.label&quot; class=&quot;flex items-center gap-1.5&quot;><span class=&quot;material-symbols-outlined text-[18px]! text-on-surface-variant&quot;>{{ c.icon }}</span>{{ c.label }}</span>
  </div>
  <MKeyframeTimeline v-model:tracks=&quot;film&quot; v-model:current-time=&quot;filmTime&quot; :duration=&quot;20&quot; :fps=&quot;30&quot; :row-height=&quot;48&quot; :track-controls=&quot;['mute', 'hide', 'lock']&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { clipsAt, MKeyframeTimeline } from '@m3ui-vue/m3ui-vue'
import type { TimelineTrack } from '@m3ui-vue/m3ui-vue'

const film = ref<TimelineTrack[]>([
  { id: 'titles', label: 'Titles', icon: 'title', color: 'tertiary', clips: [{ id: 't1', start: 1, duration: 3, label: 'Two weeks north' }] },
  { id: 'video', label: 'Video', icon: 'movie', clips: [
    { id: 'v1', start: 0, duration: 5, label: 'Ferry at dawn', icon: 'directions_boat' },
    { id: 'v2', start: 5, duration: 4, label: 'Coast road', icon: 'directions_car' },
    { id: 'v3', start: 9, duration: 6, label: 'Campfire', icon: 'local_fire_department' },
  ] },
  { id: 'overlay', label: 'Overlay', icon: 'layers', clips: [] },
  { id: 'music', label: 'Music', icon: 'music_note', color: 'secondary', locked: true, clips: [{ id: 'm1', start: 0, duration: 15, label: 'Slow morning' }] },
])
const filmTime = ref(6)
const onScreen = computed(() =>
  film.value
    .filter((t) => !t.hidden &amp;&amp; !t.muted)
    .flatMap((t) => clipsAt(t, filmTime.value).map((c) => ({ icon: t.icon, label: c.label }))),
)`"
    >
      <div class="w-full space-y-3">
        <div class="flex min-h-8 flex-wrap gap-x-4 gap-y-1 text-body-medium">
          <span v-for="c in onScreen" :key="c.label" class="flex items-center gap-1.5"><span class="material-symbols-outlined text-[18px]! text-on-surface-variant">{{ c.icon }}</span>{{ c.label }}</span>
        </div>
        <MKeyframeTimeline v-model:tracks="film" v-model:current-time="filmTime" :duration="20" :fps="30" :row-height="48" :track-controls="['mute', 'hide', 'lock']" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Edit the chosen keyframe"
      description="The selection is a v-model too. Here a slider sets the height of the chosen keyframe of a bouncing ball, and double-clicking the track adds one on the curve."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-[96px_1fr]&quot;>
  <div class=&quot;relative mx-auto h-36 w-24 rounded-lg bg-surface-container&quot;>
    <div class=&quot;absolute left-1/2 size-8 -translate-x-1/2 rounded-full bg-primary&quot; :style=&quot;{ top: \`calc((100% - 32px) * \${Number(trackValueAt(ball[0]!, ballTime)) / 100})\` }&quot; />
  </div>
  <div class=&quot;min-w-0 space-y-3&quot;>
    <MKeyframeTimeline v-model:tracks=&quot;ball&quot; v-model:current-time=&quot;ballTime&quot; v-model:selection=&quot;picked&quot; :duration=&quot;2&quot; loop v-model:loop-range=&quot;bounce&quot; :header-width=&quot;140&quot; />
    <MSlider v-if=&quot;pickedKey&quot; label=&quot;Height&quot; :model-value=&quot;100 - Number(pickedKey.value)&quot; @update:model-value=&quot;(v) => setHeight(Number(v))&quot; />
    <p v-else class=&quot;text-body-medium text-on-surface-variant&quot;>Choose a keyframe to set its height.</p>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MKeyframeTimeline, MSlider, trackValueAt } from '@m3ui-vue/m3ui-vue'
import type { KeyframeId, KeyframeTimelineRange, TimelineTrack } from '@m3ui-vue/m3ui-vue'

const ball = ref<TimelineTrack[]>([
  { id: 'y', label: 'Height', keyframes: [
    { id: 'b1', time: 0, value: 100, easing: 'ease-out' },
    { id: 'b2', time: 0.5, value: 0, easing: 'ease-in' },
    { id: 'b3', time: 1, value: 100, easing: 'ease-out' },
    { id: 'b4', time: 1.3, value: 45, easing: 'ease-in' },
    { id: 'b5', time: 1.6, value: 100 },
  ] },
])
const ballTime = ref(0.3)
const bounce = ref<KeyframeTimelineRange | null>({ start: 0, end: 1.6 })
const picked = ref<KeyframeId[]>(['b2'])
const pickedKey = computed(() => ball.value[0]!.keyframes!.find((k) => k.id === picked.value[0]))
function setHeight(value: number) {
  ball.value = ball.value.map((t) => ({
    ...t,
    keyframes: t.keyframes!.map((k) => (k.id === picked.value[0] ? { ...k, value: 100 - value } : k)),
  }))
}`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-[96px_1fr]">
        <div class="relative mx-auto h-36 w-24 rounded-lg bg-surface-container">
          <div class="absolute left-1/2 size-8 -translate-x-1/2 rounded-full bg-primary" :style="{ top: `calc((100% - 32px) * ${Number(trackValueAt(ball[0]!, ballTime)) / 100})` }" />
        </div>
        <div class="min-w-0 space-y-3">
          <MKeyframeTimeline v-model:tracks="ball" v-model:current-time="ballTime" v-model:selection="picked" :duration="2" loop v-model:loop-range="bounce" :header-width="140" />
          <MSlider v-if="pickedKey" label="Height" :model-value="100 - Number(pickedKey.value)" @update:model-value="(v) => setHeight(Number(v))" />
          <p v-else class="text-body-medium text-on-surface-variant">Choose a keyframe to set its height.</p>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A light desk on its own clock"
      description="With advance off the timeline doesn't keep the time: a useMediaPlayer does, as an audio element or your engine would. The header slot draws two lines per track."
      :code="`<div class=&quot;w-full space-y-4&quot;>
  <div class=&quot;flex gap-6&quot;>
    <div v-for=&quot;l in levels&quot; :key=&quot;l.label&quot; class=&quot;flex items-center gap-2 text-body-medium&quot;>
      <span class=&quot;size-8 rounded-full&quot; :style=&quot;{ background: l.color, opacity: 0.1 + (l.value / 100) * 0.9 }&quot; />{{ l.label }} {{ l.value }}%
    </div>
  </div>
  <MKeyframeTimeline
    v-model:tracks=&quot;lights&quot;
    v-model:playing=&quot;show.playing.value&quot;
    v-model:current-time=&quot;show.currentTime.value&quot;
    :advance=&quot;false&quot;
    :duration=&quot;60&quot;
    :row-height=&quot;56&quot;
    follow=&quot;center&quot;
  >
    <template #header=&quot;{ track }&quot;>
      <span class=&quot;flex min-w-0 flex-col justify-center&quot;>
        <span class=&quot;truncate text-label-large&quot;>{{ track.label }}</span>
        <span class=&quot;truncate text-body-small text-on-surface-variant&quot;>{{ track.data }}</span>
      </span>
    </template>
  </MKeyframeTimeline>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MKeyframeTimeline, trackValueAt } from '@m3ui-vue/m3ui-vue'
import { useMediaPlayer } from '@m3ui-vue/m3ui-vue/media'
import type { TimelineTrack } from '@m3ui-vue/m3ui-vue'

const lights = ref<TimelineTrack[]>([
  { id: 'wash', label: 'Wash', data: 'Channels 1 to 8', color: '#e8a317', keyframes: [
    { id: 'w1', time: 0, value: 0, easing: 'ease' }, { id: 'w2', time: 20, value: 80 }, { id: 'w3', time: 50, value: 20 },
  ] },
  { id: 'spot', label: 'Spot', data: 'Channel 12', color: '#3f8cff', keyframes: [
    { id: 's1', time: 15, value: 0, easing: 'hold' }, { id: 's2', time: 30, value: 100, easing: 'hold' }, { id: 's3', time: 45, value: 0 },
  ] },
])
const show = useMediaPlayer({ duration: 60 })
const levels = computed(() =>
  lights.value.map((t) => ({ label: t.label, color: t.color, value: Math.round(Number(trackValueAt(t, show.currentTime.value))) })),
)`"
    >
      <div class="w-full space-y-4">
        <div class="flex gap-6">
          <div v-for="l in levels" :key="l.label" class="flex items-center gap-2 text-body-medium">
            <span class="size-8 rounded-full" :style="{ background: l.color, opacity: 0.1 + (l.value / 100) * 0.9 }" />{{ l.label }} {{ l.value }}%
          </div>
        </div>
        <MKeyframeTimeline
          v-model:tracks="lights"
          v-model:playing="show.playing.value"
          v-model:current-time="show.currentTime.value"
          :advance="false"
          :duration="60"
          :row-height="56"
          follow="center"
        >
          <template #header="{ track }">
            <span class="flex min-w-0 flex-col justify-center">
              <span class="truncate text-label-large">{{ track.label }}</span>
              <span class="truncate text-body-small text-on-surface-variant">{{ track.data }}</span>
            </span>
          </template>
        </MKeyframeTimeline>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Save each change"
      description="Every edit has its own event, with what changed and nothing else, for your API or an undo history. Read-only leaves playing, zooming and selecting."
      :code="`<div class=&quot;w-full space-y-3&quot;>
  <MSwitch v-model=&quot;locked&quot; label=&quot;Read-only&quot; />
  <MKeyframeTimeline
    v-model:tracks=&quot;saved&quot;
    :duration=&quot;8&quot;
    :readonly=&quot;locked&quot;
    @move=&quot;onMove&quot;
    @resize=&quot;(c) => write(\`resize \${c.id}: \${c.duration} s\`)&quot;
    @add=&quot;(a) => write(\`add \${a.flatMap((x) => [...x.keyframes, ...x.clips]).length} on \${a[0]?.track}\`)&quot;
    @remove=&quot;(ids) => write(\`remove \${ids.join(', ')}\`)&quot;
    @easing=&quot;(e) => write(\`easing \${e.ids.join(', ')}: \${e.easing}\`)&quot;
    @track-change=&quot;(c) => write(\`track \${c.track}: \${JSON.stringify(c.patch)}\`)&quot;
  />
  <MCard variant=&quot;outlined&quot; class=&quot;min-h-24 p-3 font-mono text-body-small&quot;>
    <p v-for=&quot;(line, i) in log&quot; :key=&quot;i&quot; class=&quot;truncate&quot;>{{ line }}</p>
    <p v-if=&quot;!log.length&quot; class=&quot;text-on-surface-variant&quot;>Move something.</p>
  </MCard>
</div>`"
      :script="`import { ref } from 'vue'
import { MCard, MKeyframeTimeline, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { KeyframeTimelineMove, TimelineTrack } from '@m3ui-vue/m3ui-vue'

const saved = ref<TimelineTrack[]>([
  { id: 'fade', label: 'Fade', keyframes: [{ id: 'f1', time: 1, value: 0 }, { id: 'f2', time: 4, value: 1 }] },
  { id: 'sound', label: 'Sound', color: 'secondary', clips: [{ id: 's1', start: 2, duration: 3, label: 'whoosh.wav' }] },
])
const locked = ref(false)
const log = ref<string[]>([])
const write = (line: string) => { log.value = [line, ...log.value].slice(0, 4) }
const onMove = (items: KeyframeTimelineMove[]) =>
  write(\`move \${items.map((i) => \`\${i.id}: \${i.from.time} to \${i.to.time}\`).join(', ')}\`)`"
    >
      <div class="w-full space-y-3">
        <MSwitch v-model="locked" label="Read-only" />
        <MKeyframeTimeline
          v-model:tracks="saved"
          :duration="8"
          :readonly="locked"
          @move="onMove"
          @resize="(c) => write(`resize ${c.id}: ${c.duration} s`)"
          @add="(a) => write(`add ${a.flatMap((x) => [...x.keyframes, ...x.clips]).length} on ${a[0]?.track}`)"
          @remove="(ids) => write(`remove ${ids.join(', ')}`)"
          @easing="(e) => write(`easing ${e.ids.join(', ')}: ${e.easing}`)"
          @track-change="(c) => write(`track ${c.track}: ${JSON.stringify(c.patch)}`)"
        />
        <MCard variant="outlined" class="min-h-24 p-3 font-mono text-body-small">
          <p v-for="(line, i) in log" :key="i" class="truncate">{{ line }}</p>
          <p v-if="!log.length" class="text-on-surface-variant">Move something.</p>
        </MCard>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Reading the animation</h3>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">trackValueAt(track, time)</code> blends numbers, colors, strings with numbers in them (a transform) and lists or
      objects of those, with the easing of the keyframe being left: a CSS name, the four numbers of a cubic-bezier, a
      function of progress, or hold. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">clipsAt(track, time)</code> lists the clips playing, and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">easingFunction(easing)</code> gives an easing as a function. None of them needs a page, so an exporter on a
      server can use them too.
    </p>
    <p class="text-body-medium text-on-surface-variant">
      With the mouse, Alt while dragging copies, and Ctrl or Cmd lets go of the snapping. On a touch screen, hold an
      item or empty space before dragging; a swipe scrolls. A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">play()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pause()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">seek()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">addKeyframe()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">removeSelection()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">copy()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">cut()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">paste()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">duplicate()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomIn()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomOut()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">fit()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomToRange()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reveal()</code>.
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

    <ComponentPager current="MKeyframeTimeline" />
  </div>
</template>
