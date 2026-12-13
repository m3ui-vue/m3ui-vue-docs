<script setup lang="ts">
import { ref } from 'vue'
import { MResponseCompare, MSwitch, type CompareResponse } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

const pair: CompareResponse[] = [
  {
    id: 'a',
    model: 'Lumen Flash',
    content: 'Use a computed property when the value derives from other reactive state: it caches the result and only recomputes when a dependency changes. Use a watcher when you need a side effect, like fetching data or writing to localStorage, in response to a change.',
    meta: '0.8 s · 58 tokens',
  },
  {
    id: 'b',
    model: 'Lumen Reasoning',
    content: 'Use a computed property when the value derives from other reactive state: it is cached and only re-evaluates when a dependency changes, so it is cheap to read in templates. Use a watcher when you need a side effect, such as calling an API or syncing to localStorage, after a change.',
    meta: '3.4 s · 64 tokens',
  },
]
const winner = ref<string | null>(null)
const diff = ref(true)

const three: CompareResponse[] = [
  { id: 'x', label: 'Formal', content: 'Thank you for your message. Unfortunately, I will be unable to attend the meeting on Thursday. Could we find another time later in the week?' },
  { id: 'y', label: 'Friendly', content: 'Thanks for the invite! I can\'t make Thursday, sadly. Could we find another time later this week?' },
  { id: 'z', label: 'Short', content: 'Can\'t make Thursday, sorry. Another day this week?' },
]
const tone = ref<string | null>(null)
const ratings = ref<Record<string, number>>({ x: 3 })

const props: PropDef[] = [
  { name: 'responses', type: 'CompareResponse[]', description: 'The responses, in order' },
  { name: 'modelValue (v-model)', type: 'string | null', default: 'null', description: 'The picked response\'s id' },
  { name: 'ratings (v-model)', type: 'Record<string, number>', default: '{}', description: 'Each response\'s rating by id (with ratable)' },
  { name: 'diff', type: 'boolean', default: 'false', description: 'Highlights the words each response has that the first one doesn\'t (and in the first, what the second doesn\'t)' },
  { name: 'ratable', type: 'boolean', default: 'false', description: 'Stars under each response' },
  { name: 'maxRating', type: 'number', default: '5', description: 'Stars in the rating' },
  { name: 'hidePick', type: 'boolean', default: 'false', description: 'Hides the "This one is better" buttons' },
  { name: 'minColumnWidth', type: 'number', default: '280', description: 'Narrowest width each response keeps side by side before they stack, in px' },
]
const events: EventDef[] = [
  { name: 'select', payload: 'CompareResponse', description: 'A response was picked' },
  { name: 'update:modelValue', payload: 'string | null', description: 'A response was picked' },
  { name: 'update:ratings', payload: 'Record<string, number>', description: 'A rating changed' },
]
const slots: SlotDef[] = [
  { name: 'content', scope: '{ response, index, parts }', description: 'Replaces a response\'s text (e.g. markdown); parts is the word diff when diff is on' },
  { name: 'header', scope: '{ response }', description: 'Extra content at the end of a response\'s header' },
  { name: 'footer', scope: '{ response, selected }', description: 'Extra content in a response\'s footer' },
]
const types: TypeDef[] = [
  {
    name: 'CompareResponse',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'What v-model takes when it\'s picked' },
      { name: 'content', type: 'string', required: true, description: 'The text' },
      { name: 'label', type: 'string', description: 'Its heading (default "Response {n}")' },
      { name: 'model', type: 'string', description: 'The model that wrote it, as a chip' },
      { name: 'meta', type: 'string', description: 'A footer line ("1.4 s · 320 tokens")' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MResponseCompare</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Two or more AI responses to the same prompt side by side, stacked when its own box is narrow, to pick the
        better one: a model arena, or a "Which response do you prefer?" step. <code>diff</code> highlights where they
        differ (with the <router-link to="/components/editors/mdiffviewer">MDiffViewer</router-link> word diff) and
        <code>ratable</code> adds stars. Not an M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Which response do you prefer?"
      description="Two models answer “When should I use computed vs watch in Vue?”. Toggle the highlight and pick one; narrow the window and they stack."
      :code="`<MSwitch v-model=&quot;diff&quot; label=&quot;Highlight differences&quot; />
<MResponseCompare v-model=&quot;winner&quot; :responses=&quot;responses&quot; :diff=&quot;diff&quot; @select=&quot;(r) => sendFeedback(r.id)&quot; />`"
      :script="`const responses = [
  { id: 'a', model: 'Lumen Flash', content: 'Use a computed property when…', meta: '0.8 s · 58 tokens' },
  { id: 'b', model: 'Lumen Reasoning', content: 'Use a computed property when…', meta: '3.4 s · 64 tokens' },
]
const winner = ref(null)`"
    >
      <div class="flex w-full flex-col gap-3">
        <MSwitch v-model="diff" label="Highlight differences" />
        <MResponseCompare v-model="winner" :responses="pair" :diff="diff" />
        <p class="text-body-small text-on-surface-variant">Preferred: {{ winner ?? 'none yet' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Three drafts, rated"
      description="Any number of responses, with stars. On a narrow screen they wrap and stack."
      :code="`<MResponseCompare v-model=&quot;tone&quot; v-model:ratings=&quot;ratings&quot; :responses=&quot;drafts&quot; ratable :min-column-width=&quot;220&quot; />`"
    >
      <div class="flex w-full flex-col gap-3">
        <MResponseCompare v-model="tone" v-model:ratings="ratings" :responses="three" ratable :min-column-width="220" />
        <p class="text-body-small text-on-surface-variant">Ratings: {{ JSON.stringify(ratings) }}</p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MResponseCompare" />
  </div>
</template>
