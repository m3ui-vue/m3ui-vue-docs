<script setup lang="ts">
import { computed, ref } from 'vue'
import { MFlashcard, MIcon } from '@m3ui-vue/m3ui-vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// Basics
const flipped = ref(false)

// Swipe to sort
const words = [
  { word: 'serendipity', ipa: '/ˌser.ənˈdɪp.ə.ti/', kind: 'noun', meaning: 'Finding something good without looking for it.', example: 'Meeting her at the station was pure serendipity.' },
  { word: 'ephemeral', ipa: '/ɪˈfem.ər.əl/', kind: 'adjective', meaning: 'Lasting for a very short time.', example: 'Fashions are ephemeral; style is not.' },
  { word: 'ubiquitous', ipa: '/juːˈbɪk.wɪ.təs/', kind: 'adjective', meaning: 'Seeming to be everywhere at once.', example: 'Phones have become ubiquitous on trains.' },
  { word: 'quixotic', ipa: '/kwɪkˈsɒt.ɪk/', kind: 'adjective', meaning: 'Idealistic in a way that isn’t practical.', example: 'A quixotic plan to walk around the world.' },
  { word: 'sonder', ipa: '/ˈsɒn.dər/', kind: 'noun', meaning: 'Realizing every passer-by has a life as vivid as yours.', example: 'Sonder hit him in the crowded square.' },
]
const index = ref(0)
const known = ref<string[]>([])
const learning = ref<string[]>([])
const card = computed(() => words[index.value % words.length]!)
function onMark(dir: 'known' | 'unknown') {
  ;(dir === 'known' ? known : learning).value.push(card.value.word)
  index.value++
}

// Formulas
const formulas = [
  { name: 'Area of a circle', tex: 'A = \\pi r^2' },
  { name: 'Quadratic formula', tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}' },
  { name: 'Pythagorean theorem', tex: 'a^2 + b^2 = c^2' },
]

const props: PropDef[] = [
  { name: 'front', type: 'string', description: 'Front text (or #front)' },
  { name: 'back', type: 'string', description: 'Back text (or #back)' },
  { name: 'frontCaption', type: 'string', description: 'Small caption on the front, e.g. "Question" or the deck\'s name' },
  { name: 'backCaption', type: 'string', description: 'Small caption on the back, e.g. "Answer"' },
  { name: 'flipped', type: 'boolean', default: 'false', description: 'Showing the back (v-model:flipped)' },
  { name: 'flipOnClick', type: 'boolean', default: 'true', description: 'A tap turns it over' },
  { name: 'swipeable', type: 'boolean', default: 'true', description: 'Swipe right (known) or left (still learning), or the arrow keys, with a stamp that fades in as you drag' },
  { name: 'returnAfterSwipe', type: 'boolean', default: 'true', description: 'After a swipe, come back front side up (MFlashcardDeck turns this off and shows the next card)' },
  { name: 'axis', type: "'x' | 'y'", default: "'y'", description: 'Turn sideways or top over bottom' },
  { name: 'variant', type: "'elevated' | 'filled' | 'outlined'", default: "'elevated'", description: 'M3 card style' },
  { name: 'backColor', type: "'surface' | 'primary' | 'secondary' | 'tertiary'", default: "'secondary'", description: 'The back\'s color: the card\'s surface or a tonal container' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No flip, no swipe' },
]
const events: EventDef[] = [
  { name: 'update:flipped', payload: 'boolean', description: 'The card turned over' },
  { name: 'mark', payload: "'known' | 'unknown'", description: 'Swiped off to the right / left (or arrow keys, or mark())' },
]
const slots: SlotDef[] = [
  { name: 'front', description: 'The front face: { flipped }' },
  { name: 'back', description: 'The back face: { flipped }' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFlashcard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A study card that turns over in 3D: a tap, Enter or Space flips it on a spring from the app's motion scheme
        (bouncier with <code>createM3UI({ expressive: true })</code>). Swipe it off to the right when you know it, to the
        left when you're still learning it; the arrow keys do the same. Any content goes on each side. For a whole study
        session see <router-link to="/components/education/mflashcarddeck">MFlashcardDeck</router-link>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Front and Back"
      description="Text through props, or anything through the slots. Variants follow M3 cards; the back takes a tonal container so the answer side reads apart."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-3&quot;>
  <MFlashcard v-model:flipped=&quot;flipped&quot; front=&quot;Mitochondria&quot; back=&quot;The powerhouse of the cell: it turns food into ATP.&quot; front-caption=&quot;Biology&quot; back-caption=&quot;Answer&quot; />
  <MFlashcard variant=&quot;filled&quot; back-color=&quot;tertiary&quot; front=&quot;1789&quot; back=&quot;The storming of the Bastille starts the French Revolution.&quot; front-caption=&quot;History&quot; />
  <MFlashcard variant=&quot;outlined&quot; back-color=&quot;surface&quot; axis=&quot;x&quot; front=&quot;H₂O&quot; back=&quot;Water: two hydrogen atoms bonded to one oxygen.&quot; front-caption=&quot;Chemistry&quot; />
</div>
<p class=&quot;text-body-medium text-on-surface-variant&quot;>First card: {{ flipped ? 'back' : 'front' }}</p>`"
      :script="`import { ref } from 'vue'
import { MFlashcard } from '@m3ui-vue/m3ui-vue'

const flipped = ref(false)`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="grid w-full gap-4 sm:grid-cols-3">
          <MFlashcard v-model:flipped="flipped" front="Mitochondria" back="The powerhouse of the cell: it turns food into ATP." front-caption="Biology" back-caption="Answer" />
          <MFlashcard variant="filled" back-color="tertiary" front="1789" back="The storming of the Bastille starts the French Revolution." front-caption="History" />
          <MFlashcard variant="outlined" back-color="surface" axis="x" front="H₂O" back="Water: two hydrogen atoms bonded to one oxygen." front-caption="Chemistry" />
        </div>
        <p class="text-body-medium text-on-surface-variant">First card: {{ flipped ? 'back' : 'front' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Swipe to Sort"
      description="Drag the card right (Got it) or left (Learning); a quick flick is enough. The mark event tells you which, and keying the card on the next word brings the next one up. On a keyboard: Space flips, ← and → sort."
      :code="`<div class=&quot;mx-auto flex w-full max-w-sm flex-col gap-4&quot;>
  <MFlashcard :key=&quot;index&quot; class=&quot;h-72&quot; @mark=&quot;onMark&quot;>
    <template #front>
      <span class=&quot;text-headline-medium&quot;>{{ card.word }}</span>
      <span class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>{{ card.ipa }} · {{ card.kind }}</span>
    </template>
    <template #back>
      <span class=&quot;text-title-large&quot;>{{ card.meaning }}</span>
      <span class=&quot;mt-3 text-body-medium italic opacity-80&quot;>“{{ card.example }}”</span>
    </template>
  </MFlashcard>
  <div class=&quot;flex justify-between text-label-large&quot;>
    <span class=&quot;flex items-center gap-1 text-error&quot;><MIcon name=&quot;arrow_back&quot; :size=&quot;18&quot; /> Learning · {{ learning.length }}</span>
    <span class=&quot;flex items-center gap-1 text-success&quot;>{{ known.length }} · Got it <MIcon name=&quot;arrow_forward&quot; :size=&quot;18&quot; /></span>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MFlashcard, MIcon } from '@m3ui-vue/m3ui-vue'

const words = [
  { word: 'serendipity', ipa: '/ˌser.ənˈdɪp.ə.ti/', kind: 'noun', meaning: 'Finding something good without looking for it.', example: 'Meeting her at the station was pure serendipity.' },
  { word: 'ephemeral', ipa: '/ɪˈfem.ər.əl/', kind: 'adjective', meaning: 'Lasting for a very short time.', example: 'Fashions are ephemeral; style is not.' },
  // …
]
const index = ref(0)
const known = ref<string[]>([])
const learning = ref<string[]>([])
const card = computed(() => words[index.value % words.length])
function onMark(dir: 'known' | 'unknown') {
  ;(dir === 'known' ? known : learning).value.push(card.value.word)
  index.value++
}`"
    >
      <div class="mx-auto flex w-full max-w-sm flex-col gap-4">
        <MFlashcard :key="index" class="h-72" @mark="onMark">
          <template #front>
            <span class="text-headline-medium">{{ card.word }}</span>
            <span class="mt-1 text-body-medium text-on-surface-variant">{{ card.ipa }} · {{ card.kind }}</span>
          </template>
          <template #back>
            <span class="text-title-large">{{ card.meaning }}</span>
            <span class="mt-3 text-body-medium italic opacity-80">“{{ card.example }}”</span>
          </template>
        </MFlashcard>
        <div class="flex justify-between text-label-large">
          <span class="flex items-center gap-1 text-error"><MIcon name="arrow_back" :size="18" /> Learning · {{ learning.length }}</span>
          <span class="flex items-center gap-1 text-success">{{ known.length }} · Got it <MIcon name="arrow_forward" :size="18" /></span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Formulas"
      description="Slot content can be anything: here MMath typesets the answer. swipeable off keeps them as flip-only cards."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-3&quot;>
  <MFlashcard v-for=&quot;f in formulas&quot; :key=&quot;f.name&quot; :swipeable=&quot;false&quot; back-color=&quot;primary&quot; front-caption=&quot;Formula&quot;>
    <template #front><span class=&quot;text-title-large&quot;>{{ f.name }}</span></template>
    <template #back><MMath :tex=&quot;f.tex&quot; display /></template>
  </MFlashcard>
</div>`"
      :script="`import { MFlashcard } from '@m3ui-vue/m3ui-vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'

const formulas = [
  { name: 'Area of a circle', tex: 'A = \\\\pi r^2' },
  { name: 'Quadratic formula', tex: 'x = \\\\frac{-b \\\\pm \\\\sqrt{b^2 - 4ac}}{2a}' },
  { name: 'Pythagorean theorem', tex: 'a^2 + b^2 = c^2' },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-3">
        <MFlashcard v-for="f in formulas" :key="f.name" :swipeable="false" back-color="primary" front-caption="Formula">
          <template #front><span class="text-title-large">{{ f.name }}</span></template>
          <template #back><MMath :tex="f.tex" display /></template>
        </MFlashcard>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code>flip(to?)</code>, <code>mark('known' | 'unknown')</code> (with the fly-off animation)
      and <code>flipped</code>. The card is 220px tall by default: size it with a class. Controls inside a face
      (buttons, links, inputs, or anything marked <code>data-flashcard-action</code>) don't start a swipe.
    </p>

    <ComponentPager current="MFlashcard" />
  </div>
</template>
