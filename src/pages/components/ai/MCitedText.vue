<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, MCitedText, MSourceList } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import { colorAnswer, colorSources } from '@/components/demos/aiSources'

// Streams the answer in, to show markers appearing as their closing bracket arrives
const text = ref(colorAnswer)
const highlight = ref<number | null>(null)
let timer: ReturnType<typeof setTimeout> | undefined
function stream() {
  clearTimeout(timer)
  let i = 0
  const step = () => {
    i = Math.min(colorAnswer.length, i + 3 + Math.floor(Math.random() * 6))
    text.value = colorAnswer.slice(0, i)
    if (i < colorAnswer.length) timer = setTimeout(step, 35)
  }
  step()
}
onBeforeUnmount(() => clearTimeout(timer))

const props: PropDef[] = [
  { name: 'text', type: 'string', description: 'The text, with [1] or [1, 3] markers; blank lines split paragraphs' },
  { name: 'sources', type: 'AiSource[]', description: 'The sources the markers number, from 1' },
  { name: 'variant', type: "'number' | 'chip'", default: "'number'", description: 'The markers\' look' },
  { name: 'highlight (v-model)', type: 'number | null', default: 'null', description: 'The marker under the pointer or focus, to light up an MSourceList row' },
]
const events: EventDef[] = [{ name: 'update:highlight', payload: 'number | null', description: 'The pointer or focus moved onto a marker or off it' }]
const slots: SlotDef[] = [{ name: 'preview', scope: '{ source, index }', description: 'Replaces every preview card\'s content' }]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCitedText</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Text with citation markers: each <code>[1]</code> or <code>[1, 3]</code> becomes an
        <router-link to="/components/ai/msourcecitation">MSourceCitation</router-link> with its preview card. It works
        while the reply streams (a marker appears once its closing bracket arrives) and in
        <router-link to="/components/ai/maimessage">MAiMessage</router-link>'s <code>#content</code> slot. A number
        without a source stays as text. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Streaming, with the sources in sync"
      description="Stream the answer in and watch the markers appear; hover one to light up its source."
      :code="`<MCitedText v-model:highlight=&quot;highlight&quot; :text=&quot;text&quot; :sources=&quot;sources&quot; />
<MSourceList :sources=&quot;sources&quot; :highlight=&quot;highlight ?? undefined&quot; variant=&quot;cards&quot; />`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-4">
        <MButton variant="tonal" icon="play_arrow" class="self-start" @click="stream">Stream it</MButton>
        <MCitedText v-model:highlight="highlight" :text="text" :sources="colorSources" class="min-h-48 text-body-large text-on-surface" />
        <MSourceList :sources="colorSources" :highlight="highlight ?? undefined" variant="cards" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Chips"
      description="variant=&quot;chip&quot; shows each source's site instead of its number."
      :code="`<MCitedText :text=&quot;text&quot; :sources=&quot;sources&quot; variant=&quot;chip&quot; />`"
    >
      <MCitedText :text="colorAnswer" :sources="colorSources" variant="chip" class="max-w-2xl text-body-large text-on-surface" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MCitedText" />
  </div>
</template>
