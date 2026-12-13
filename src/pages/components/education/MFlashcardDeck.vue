<script setup lang="ts">
import { reactive, ref } from 'vue'
import { MFlashcardDeck, MButton, type FlashcardItem, type FlashcardRating, type FlashcardRateEvent } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// ─── Spaced repetition: a small SM-2 ───
const spanish: FlashcardItem[] = [
  { id: 'casa', front: 'la casa', back: 'the house', frontCaption: 'Spanish → English' },
  { id: 'perro', front: 'el perro', back: 'the dog', frontCaption: 'Spanish → English' },
  { id: 'mariposa', front: 'la mariposa', back: 'the butterfly', frontCaption: 'Spanish → English' },
  { id: 'madrugada', front: 'la madrugada', back: 'the small hours (after midnight, before dawn)', frontCaption: 'Spanish → English' },
  { id: 'sobremesa', front: 'la sobremesa', back: 'the time spent chatting at the table after a meal', frontCaption: 'Spanish → English' },
  { id: 'aprovechar', front: 'aprovechar', back: 'to make the most of', frontCaption: 'Spanish → English' },
]
interface Sm2 { ease: number; interval: number; reps: number }
const memory = reactive<Record<string, Sm2>>({})
const state = (id: string | number): Sm2 => memory[id] ?? { ease: 2.5, interval: 0, reps: 0 }
const QUALITY: Record<FlashcardRating, number> = { again: 1, hard: 3, good: 4, easy: 5 }
function schedule(s: Sm2, rating: FlashcardRating): Sm2 {
  const q = QUALITY[rating]
  const ease = Math.max(1.3, s.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  if (q < 3) return { ease, interval: 0, reps: 0 }
  const reps = s.reps + 1
  const base = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(s.interval * ease)
  const interval = rating === 'hard' ? Math.max(1, Math.round(base * 0.6)) : rating === 'easy' ? Math.round(base * 1.3) + 1 : base
  return { ease, interval, reps }
}
const days = (d: number) => (d === 0 ? '< 10 min' : d === 1 ? '1 day' : d < 30 ? `${d} days` : `${Math.round(d / 30)} mo`)
const hint = (rating: FlashcardRating, card: FlashcardItem) => days(schedule(state(card.id), rating).interval)
const log = ref<string[]>([])
function onRate(e: FlashcardRateEvent) {
  const next = schedule(state(e.card.id), e.rating)
  memory[e.card.id] = next
  log.value = [`POST /api/reviews { card: "${e.card.id}", rating: "${e.rating}", ms: ${e.ms}, due: "+${days(next.interval)}" }`, ...log.value].slice(0, 6)
}

// ─── Pass / fail with custom faces ───
const capitals = [
  { id: 'jp', flag: '🇯🇵', country: 'Japan', capital: 'Tokyo', fact: 'The largest metropolitan area on Earth.' },
  { id: 'au', flag: '🇦🇺', country: 'Australia', capital: 'Canberra', fact: 'Built as a compromise between Sydney and Melbourne.' },
  { id: 'ca', flag: '🇨🇦', country: 'Canada', capital: 'Ottawa', fact: 'Its canal becomes a 7.8 km skating rink in winter.' },
  { id: 'br', flag: '🇧🇷', country: 'Brazil', capital: 'Brasília', fact: 'Planned in the shape of an airplane, finished in 1960.' },
  { id: 'za', flag: '🇿🇦', country: 'South Africa', capital: 'Pretoria', fact: 'One of three capitals, with Cape Town and Bloemfontein.' },
]
const deck = ref<InstanceType<typeof MFlashcardDeck> | null>(null)

const props: PropDef[] = [
  { name: 'cards', type: 'T[] (FlashcardItem)', default: '[]', description: 'The deck: { id, front?, back?, frontCaption?, backCaption? } plus anything of yours (the slots get the whole card, typed)' },
  { name: 'ratings', type: 'FlashcardRating[]', default: "['again', 'hard', 'good', 'easy']", description: 'The answer buttons, in order; keys 1–n answer' },
  { name: 'hint', type: '(rating, card) => string | undefined', description: 'Text under each answer button, e.g. when the card comes back' },
  { name: 'shuffle', type: 'boolean', default: 'false', description: 'Shuffle when the session starts' },
  { name: 'requeue', type: 'boolean', default: 'true', description: 'Again puts the card back in this session' },
  { name: 'requeueGap', type: 'number', default: '3', description: 'How many cards later it comes back' },
  { name: 'stack', type: 'number', default: '2', description: 'Cards peeking out behind the current one' },
  { name: 'swipeable', type: 'boolean', default: 'true', description: 'Swipe right for Good, left for Again' },
  { name: 'showProgress', type: 'boolean', default: 'true', description: 'Progress bar and count' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'Shuffle and undo buttons' },
  { name: 'variant / backColor / axis', type: '', description: 'Passed to each MFlashcard' },
]
const types: TypeDef[] = [
  { name: 'FlashcardRateEvent', fields: [
    { name: 'card', type: 'T', required: true, description: 'The card answered' },
    { name: 'rating', type: "'again' | 'hard' | 'good' | 'easy'", required: true, description: 'The answer' },
    { name: 'ms', type: 'number', required: true, description: 'Time from showing the card to the answer' },
    { name: 'attempt', type: 'number', required: true, description: 'Answers to this card in this session, this one included' },
  ] },
  { name: 'FlashcardDeckSummary', fields: [
    { name: 'total', type: 'number', required: true, description: 'Cards in the deck' },
    { name: 'counts', type: 'Record<FlashcardRating, number>', required: true, description: 'Answers given, by rating' },
    { name: 'ms', type: 'number', required: true, description: 'Time spent answering' },
  ] },
]
const events: EventDef[] = [
  { name: 'rate', payload: 'FlashcardRateEvent', description: 'Every answer: feed it to your scheduler (SM-2, FSRS…)' },
  { name: 'complete', payload: 'FlashcardDeckSummary', description: 'Every card answered, none left to repeat' },
  { name: 'restart', payload: '', description: 'Study again' },
  { name: 'update:index', payload: 'number', description: 'Cards finished (v-model:index)' },
]
const slots: SlotDef[] = [
  { name: 'front', description: 'A card\'s front: { card, flipped }' },
  { name: 'back', description: 'A card\'s back: { card, flipped }' },
  { name: 'done', description: 'Replaces the summary: { summary, restart }' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFlashcardDeck</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A study session over <router-link to="/components/education/mflashcard">MFlashcards</router-link>: the next cards
        peek out behind the current one, Show answer turns it over, and Anki's four answers (or any subset) send it off
        the table. It doesn't schedule anything itself: <code>rate</code> hands every answer, with how long it took, to
        your spaced-repetition algorithm, and <code>hint</code> shows what that algorithm would do. Again puts the card
        back a few places later. Shuffle and undo included.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Spaced Repetition"
      description="A ten-line SM-2 scheduler in the page: hint shows each button's next interval for that card, rate updates it and logs what an app would save. Keys: Space flips, 1–4 answer; swipe right = Good, left = Again."
      :code="`<div class=&quot;mx-auto flex w-full max-w-md flex-col gap-4&quot;>
  <MFlashcardDeck :cards=&quot;spanish&quot; :hint=&quot;hint&quot; @rate=&quot;onRate&quot; />
  <pre class=&quot;overflow-x-auto rounded-lg bg-surface-container p-3 text-body-small&quot;>{{ log.join('\\n') || 'Answers are logged here' }}</pre>
</div>`"
      :script="`import { reactive, ref } from 'vue'
import { MFlashcardDeck, type FlashcardItem, type FlashcardRating, type FlashcardRateEvent } from '@m3ui-vue/m3ui-vue'

const spanish: FlashcardItem[] = [
  { id: 'casa', front: 'la casa', back: 'the house', frontCaption: 'Spanish → English' },
  { id: 'madrugada', front: 'la madrugada', back: 'the small hours (after midnight, before dawn)', frontCaption: 'Spanish → English' },
  // …
]

// SM-2: ease factor, interval in days, successful repetitions
interface Sm2 { ease: number; interval: number; reps: number }
const memory = reactive<Record<string, Sm2>>({})
const state = (id: string | number): Sm2 => memory[id] ?? { ease: 2.5, interval: 0, reps: 0 }
const QUALITY: Record<FlashcardRating, number> = { again: 1, hard: 3, good: 4, easy: 5 }
function schedule(s: Sm2, rating: FlashcardRating): Sm2 {
  const q = QUALITY[rating]
  const ease = Math.max(1.3, s.ease + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  if (q < 3) return { ease, interval: 0, reps: 0 }
  const reps = s.reps + 1
  const base = reps === 1 ? 1 : reps === 2 ? 6 : Math.round(s.interval * ease)
  const interval = rating === 'hard' ? Math.max(1, Math.round(base * 0.6)) : rating === 'easy' ? Math.round(base * 1.3) + 1 : base
  return { ease, interval, reps }
}
const days = (d: number) => (d === 0 ? '< 10 min' : d === 1 ? '1 day' : d < 30 ? \`\${d} days\` : \`\${Math.round(d / 30)} mo\`)
const hint = (rating: FlashcardRating, card: FlashcardItem) => days(schedule(state(card.id), rating).interval)

const log = ref<string[]>([])
function onRate(e: FlashcardRateEvent) {
  const next = schedule(state(e.card.id), e.rating)
  memory[e.card.id] = next
  log.value = [\`POST /api/reviews { card: &quot;\${e.card.id}&quot;, rating: &quot;\${e.rating}&quot;, ms: \${e.ms}, due: &quot;+\${days(next.interval)}&quot; }\`, ...log.value].slice(0, 6)
}`"
    >
      <div class="mx-auto flex w-full max-w-md flex-col gap-4">
        <MFlashcardDeck :cards="spanish" :hint="hint" @rate="onRate" />
        <pre class="overflow-x-auto rounded-lg bg-surface-container p-3 text-body-small">{{ log.join('\n') || 'Answers are logged here' }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Pass or Fail, Custom Faces"
      description="Two ratings, shuffled, outlined cards, faces drawn from your own card type through the slots, and a done slot of your own. The template ref answers from outside too (rate, undo, shuffle, restart)."
      :code="`<div class=&quot;mx-auto flex w-full max-w-md flex-col gap-4&quot;>
  <MFlashcardDeck ref=&quot;deck&quot; :cards=&quot;capitals&quot; :ratings=&quot;['again', 'good']&quot; shuffle variant=&quot;outlined&quot; back-color=&quot;tertiary&quot; :stack=&quot;3&quot;>
    <template #front=&quot;{ card }&quot;>
      <span class=&quot;text-display-medium&quot;>{{ card.flag }}</span>
      <span class=&quot;mt-2 text-title-large&quot;>What is the capital of {{ card.country }}?</span>
    </template>
    <template #back=&quot;{ card }&quot;>
      <span class=&quot;text-headline-medium&quot;>{{ card.capital }}</span>
      <span class=&quot;mt-2 text-body-medium opacity-80&quot;>{{ card.fact }}</span>
    </template>
    <template #done=&quot;{ summary, restart }&quot;>
      <p class=&quot;text-headline-small&quot;>{{ summary.counts.good }} / {{ summary.total }} on the first try… or so</p>
      <MButton icon=&quot;public&quot; @click=&quot;restart&quot;>Another round</MButton>
    </template>
  </MFlashcardDeck>
</div>`"
      :script="`import { ref } from 'vue'
import { MFlashcardDeck, MButton } from '@m3ui-vue/m3ui-vue'

const capitals = [
  { id: 'jp', flag: '🇯🇵', country: 'Japan', capital: 'Tokyo', fact: 'The largest metropolitan area on Earth.' },
  { id: 'au', flag: '🇦🇺', country: 'Australia', capital: 'Canberra', fact: 'Built as a compromise between Sydney and Melbourne.' },
  // …
]
const deck = ref()`"
    >
      <div class="mx-auto flex w-full max-w-md flex-col gap-4">
        <MFlashcardDeck ref="deck" :cards="capitals" :ratings="['again', 'good']" shuffle variant="outlined" back-color="tertiary" :stack="3">
          <template #front="{ card }">
            <span class="text-display-medium">{{ card.flag }}</span>
            <span class="mt-2 text-title-large">What is the capital of {{ card.country }}?</span>
          </template>
          <template #back="{ card }">
            <span class="text-headline-medium">{{ card.capital }}</span>
            <span class="mt-2 text-body-medium opacity-80">{{ card.fact }}</span>
          </template>
          <template #done="{ summary, restart }">
            <p class="text-headline-small">{{ summary.counts.good }} / {{ summary.total }} on the first try… or so</p>
            <MButton icon="public" @click="restart">Another round</MButton>
          </template>
        </MFlashcardDeck>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code>rate(rating)</code>, <code>undo()</code>, <code>shuffle()</code>,
      <code>restart()</code>, <code>flip()</code> and <code>summary</code>. A new <code>cards</code> array with different
      ids starts a new session; the same cards edited in place keep it.
    </p>

    <ComponentPager current="MFlashcardDeck" />
  </div>
</template>
