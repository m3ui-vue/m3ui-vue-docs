<script setup lang="ts">
import { ref } from 'vue'
import { MSourceList } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import { colorSources } from '@/components/demos/aiSources'

const opened = ref<string[]>([])
function onOpen(_s: unknown, index: number) {
  opened.value.unshift(`open source ${index}`)
}

const props: PropDef[] = [
  { name: 'sources', type: 'AiSource[]', description: 'The sources, in citation order (the type is on MSourceCitation\'s page)' },
  { name: 'variant', type: "'list' | 'cards'", default: "'list'", description: 'Stacked rows, or a row of small cards that scrolls sideways' },
  { name: 'title', type: 'string', default: "locale 'Sources'", description: 'Header text' },
  { name: 'snippets', type: 'boolean', default: 'true', description: 'Show the snippets (list)' },
  { name: 'highlight', type: 'number', description: 'The number of the source to highlight (e.g. the marker being hovered)' },
]
const events: EventDef[] = [{ name: 'open', payload: '(source: AiSource, index: number)', description: 'A source was followed (it opens in a new tab)' }]
const slots: SlotDef[] = [
  { name: 'title', scope: '{ count }', description: 'Replaces the header text' },
  { name: 'source', scope: '{ source, index }', description: 'Replaces a source\'s content' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSourceList</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The sources an AI answer drew on, numbered like its
        <router-link to="/components/ai/msourcecitation">MSourceCitation</router-link> markers: stacked rows with the
        site, title and a snippet, or a sideways row of small cards. Each opens its page in a new tab. Not an M3
        component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="List"
      description="Rows with the site, title and snippet; the third source is highlighted, as when its marker is hovered."
      :code="`<MSourceList :sources=&quot;sources&quot; :highlight=&quot;3&quot; @open=&quot;(source, index) => …&quot; />`"
    >
      <div class="flex w-full max-w-xl flex-col gap-3">
        <MSourceList :sources="colorSources" :highlight="3" @open="onOpen" />
        <pre v-if="opened.length" class="max-h-24 overflow-auto rounded-lg bg-surface-container px-3 py-2 font-mono text-body-small text-on-surface-variant">{{ opened.join('\n') }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Cards"
      description="A row of cards that scrolls sideways, to sit above or under a reply."
      :code="`<MSourceList :sources=&quot;sources&quot; variant=&quot;cards&quot; />`"
    >
      <div class="w-full max-w-xl">
        <MSourceList :sources="colorSources" variant="cards" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MSourceList" />
  </div>
</template>
