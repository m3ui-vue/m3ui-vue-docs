<script setup lang="ts">
import { ref } from 'vue'
import { MDialogueBox, MButton, MChip, type DialogueLine, type DialogueChoice } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

/** A simple generated portrait: a colored backdrop, a head and shoulders */
function portrait(bg: string, skin: string, hair: string, cloth: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${bg}"/><path d="M14 96c2-22 16-32 34-32s32 10 34 32z" fill="${cloth}"/><circle cx="48" cy="42" r="20" fill="${skin}"/><path d="M27 40c0-14 10-22 21-22s21 8 21 22c-5-7-12-10-21-10s-16 3-21 10z" fill="${hair}"/><circle cx="41" cy="44" r="2" fill="#2b2930"/><circle cx="55" cy="44" r="2" fill="#2b2930"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
const MARA = portrait('#f3d9b1', '#e8b48c', '#5b3a29', '#7a4e9c')
const OSK = portrait('#cfe3d8', '#c58c6a', '#d9d4c7', '#3f6b5a')

// ── Tavern ──
const tavern: DialogueLine[] = [
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'You look like someone who has walked a long road. Sit, the stew is still warm.' },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'Travelers have been vanishing on the north road. The guard won\'t go past the old bridge.', choices: [
    { label: 'I\'ll look into it.', value: 'accept', icon: 'swords' },
    { label: 'What\'s in it for me?', value: 'haggle', icon: 'paid', next: 4 },
    { label: 'Not my problem.', value: 'refuse', icon: 'do_not_disturb_on', next: 6 },
  ] },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'Bless you. Take this lantern, the bridge is darker than it should be.' },
  { text: 'You received an Old Lantern.', choices: [{ label: 'Leave the tavern', value: 'leave', icon: 'door_open', next: 7 }] },
  { speaker: 'Osk', portrait: OSK, side: 'end', color: 'secondary', text: 'Ha! Straight to the point. The merchants\' guild pays fifty silver for news of the road.' },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'And a hot meal every night you come back alive.', choices: [{ label: 'Deal.', value: 'deal', icon: 'handshake', next: 2 }] },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'Then finish your stew and be on your way, stranger.' },
  { text: 'The door creaks shut behind you. The north road waits.' },
]
const line = ref(0)
const picks = ref<string[]>([])
function onChoice(e: { choice: DialogueChoice }) {
  picks.value.push(e.choice.label)
}
function replay() {
  line.value = 0
  picks.value = []
}

// ── Intro ──
const intro: DialogueLine[] = [
  { text: 'The year the rivers froze, the lighthouse went dark.' },
  { text: 'Nobody remembered who had kept it, only that someone always had.' },
  { speaker: 'Keeper', side: 'end', color: 'primary', text: 'Someone has to climb those stairs again.' },
]
const introLine = ref(0)
const introDone = ref(false)

// ── Scene ──
const scene: DialogueLine[] = [
  { speaker: 'Osk', portrait: OSK, color: 'secondary', text: 'Mind the ice on the ramparts. One wrong step and it\'s a long way down.' },
  { speaker: 'Osk', portrait: OSK, color: 'secondary', text: 'Press Space or tap the box to keep going. The history button keeps everything I said.' },
]
const sceneLine = ref(0)

const props: PropDef[] = [
  { name: 'lines', type: 'DialogueLine[]', description: '{ speaker?, text, portrait?, side?: start | end, color?, choices?: { label, value, next?, icon?, disabled? }[] }; no speaker: narration' },
  { name: 'modelValue', type: 'number', default: '0', description: 'Index of the line shown (v-model)' },
  { name: 'typeSpeed', type: 'number', default: '32', description: 'Milliseconds per character' },
  { name: 'history', type: 'boolean', default: 'true', description: 'The history button and its log dialog' },
  { name: 'autoAdvance', type: 'number', default: '0', description: 'Go on by itself this many ms after a line without choices is typed' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Name plate color for lines without their own' },
  { name: 'portraitSize', type: 'number', default: '96', description: 'Portrait size in px (56 in a container narrower than 420px)' },
  { name: 'label', type: 'string', description: 'Accessible name (default: the locale\'s "Dialogue")' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number', description: 'The index of the line shown' },
  { name: 'advance', payload: 'number', description: 'The player moved on to that line' },
  { name: 'choice', payload: '{ line, choice, index }', description: 'A choice was picked (then its next line, or the following one, shows)' },
  { name: 'end', payload: '—', description: 'The player advanced past the last line' },
]
const slots: SlotDef[] = [
  { name: 'portrait', scope: '{ line }', description: 'The portrait instead of the image or initials' },
  { name: 'text', scope: '{ line, typing }', description: 'The text instead of the typewriter' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDialogueBox</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Visual-novel and RPG dialogue: a portrait, the speaker's name plate, and the line typing itself out (MTypewriter).
        Click, tap, Space or Enter types the rest at once; once typed, the same moves on (a bouncing arrow says it's
        waiting). Lines with choices list them as buttons when typed (arrows move between them); a choice jumps to its
        <code>next</code> line. The history button opens a log of everything said and chosen. The portrait springs in when
        the speaker changes; narration (no speaker) is set in italics. Reduced motion shows lines whole. Not an M3 spec
        component.
      </p>
    </PageHeader>

    <ComponentDemo title="Tavern" description="Branching with choices (each with a next line), two speakers on opposite sides, generated portraits, and the history log. The current line is v-model." :code="`<div class=&quot;flex w-full max-w-2xl flex-col gap-3&quot;>
  <MDialogueBox v-model=&quot;line&quot; :lines=&quot;tavern&quot; @choice=&quot;onChoice&quot; @end=&quot;picks.push('(the end)')&quot; />
  <div class=&quot;flex flex-wrap items-center gap-2&quot;>
    <MChip v-for=&quot;(p, i) in picks&quot; :key=&quot;i&quot; icon=&quot;subdirectory_arrow_right&quot;>{{ p }}</MChip>
    <MButton variant=&quot;text&quot; icon=&quot;replay&quot; @click=&quot;replay&quot;>Replay</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MDialogueBox, MButton, MChip, type DialogueLine, type DialogueChoice } from '@m3ui-vue/m3ui-vue'

// MARA / OSK: portrait image URLs
const tavern: DialogueLine[] = [
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'You look like someone who has walked a long road. Sit, the stew is still warm.' },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'Travelers have been vanishing on the north road…', choices: [
    { label: 'I\\'ll look into it.', value: 'accept', icon: 'swords' },
    { label: 'What\\'s in it for me?', value: 'haggle', icon: 'paid', next: 4 },
    { label: 'Not my problem.', value: 'refuse', icon: 'do_not_disturb_on', next: 6 },
  ] },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'Bless you. Take this lantern…' },
  { text: 'You received an Old Lantern.', choices: [{ label: 'Leave the tavern', value: 'leave', icon: 'door_open', next: 7 }] },
  { speaker: 'Osk', portrait: OSK, side: 'end', color: 'secondary', text: 'Ha! Straight to the point…' },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'And a hot meal every night you come back alive.', choices: [{ label: 'Deal.', value: 'deal', icon: 'handshake', next: 2 }] },
  { speaker: 'Mara', portrait: MARA, color: 'tertiary', text: 'Then finish your stew and be on your way, stranger.' },
  { text: 'The door creaks shut behind you. The north road waits.' },
]
const line = ref(0)
const picks = ref<string[]>([])
function onChoice(e: { choice: DialogueChoice }) {
  picks.value.push(e.choice.label)
}
function replay() {
  line.value = 0
  picks.value = []
}`">
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <MDialogueBox v-model="line" :lines="tavern" @choice="onChoice" @end="picks.push('(the end)')" />
        <div class="flex flex-wrap items-center gap-2">
          <MChip v-for="(p, i) in picks" :key="i" icon="subdirectory_arrow_right">{{ p }}</MChip>
          <MButton variant="text" icon="replay" @click="replay">Replay</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Prologue" description="Narration that goes on by itself (autoAdvance) at a slower type speed, with initials instead of a portrait and no history button." :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-3&quot;>
  <MDialogueBox v-model=&quot;introLine&quot; :lines=&quot;intro&quot; :auto-advance=&quot;1600&quot; :type-speed=&quot;45&quot; :history=&quot;false&quot; @end=&quot;introDone = true&quot; />
  <MButton v-if=&quot;introDone&quot; icon=&quot;play_arrow&quot; class=&quot;self-start&quot; @click=&quot;introLine = 0; introDone = false&quot;>Play again</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MDialogueBox, MButton, type DialogueLine } from '@m3ui-vue/m3ui-vue'

const intro: DialogueLine[] = [
  { text: 'The year the rivers froze, the lighthouse went dark.' },
  { text: 'Nobody remembered who had kept it, only that someone always had.' },
  { speaker: 'Keeper', side: 'end', color: 'primary', text: 'Someone has to climb those stairs again.' },
]
const introLine = ref(0)
const introDone = ref(false)`">
      <div class="flex w-full max-w-xl flex-col gap-3">
        <MDialogueBox v-model="introLine" :lines="intro" :auto-advance="1600" :type-speed="45" :history="false" @end="introDone = true" />
        <MButton v-if="introDone" icon="play_arrow" class="self-start" @click="introLine = 0; introDone = false">Play again</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Over a Game Scene" description="Placed at the bottom of a scene, the usual spot in a game. In a narrow container the portrait shrinks to 56px." flush :code="`<div class=&quot;relative h-80 w-full overflow-hidden bg-[linear-gradient(#1b2a4a,#3a4f7a_55%,#c9d6ea_56%,#eef3fa)]&quot;>
  <div class=&quot;absolute bottom-[44%] left-[12%] h-24 w-16 rounded-t-full bg-[#24304d]&quot; />
  <div class=&quot;absolute bottom-[44%] right-[18%] h-36 w-24 rounded-t-lg bg-[#2c3a5c]&quot; />
  <div class=&quot;absolute inset-x-3 bottom-3&quot;>
    <MDialogueBox v-model=&quot;sceneLine&quot; :lines=&quot;scene&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MDialogueBox, type DialogueLine } from '@m3ui-vue/m3ui-vue'

const scene: DialogueLine[] = [
  { speaker: 'Osk', portrait: OSK, color: 'secondary', text: 'Mind the ice on the ramparts. One wrong step and it\\'s a long way down.' },
  { speaker: 'Osk', portrait: OSK, color: 'secondary', text: 'Press Space or tap the box to keep going. The history button keeps everything I said.' },
]
const sceneLine = ref(0)`">
      <div class="relative h-80 w-full overflow-hidden bg-[linear-gradient(#1b2a4a,#3a4f7a_55%,#c9d6ea_56%,#eef3fa)]">
        <div class="absolute bottom-[44%] left-[12%] h-24 w-16 rounded-t-full bg-[#24304d]" />
        <div class="absolute bottom-[44%] right-[18%] h-36 w-24 rounded-t-lg bg-[#2c3a5c]" />
        <div class="absolute inset-x-3 bottom-3">
          <MDialogueBox v-model="sceneLine" :lines="scene" />
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Methods</h3>
    <p class="mb-4 text-body-medium text-on-surface-variant">
      Through a template ref: <code>next()</code> (skip or advance, as a click does), <code>goTo(index)</code> and
      <code>history()</code> (the lines seen so far with the choices made, for a save file).
    </p>

    <ComponentPager current="MDialogueBox" />
  </div>
</template>
