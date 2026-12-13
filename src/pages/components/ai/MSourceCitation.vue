<script setup lang="ts">
import { ref } from 'vue'
import { MAiMessage, MCitedText, MSourceCitation, MSourceList } from '@m3ui-vue/m3ui-vue'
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
import { colorAnswer, colorSources } from '@/components/demos/aiSources'

const highlight = ref<number | null>(null)

const props: PropDef[] = [
  { name: 'source', type: 'AiSource', description: 'The source (see the type below)' },
  { name: 'index', type: 'number', description: 'Its number, from 1' },
  { name: 'variant', type: "'number' | 'chip'", default: "'number'", description: 'A number pill, or a chip with the site\'s icon and name' },
  { name: 'delay', type: 'number', default: '250', description: 'Hover delay before the card opens, in ms' },
]
const events: EventDef[] = [{ name: 'open', payload: 'AiSource', description: 'The card\'s link was followed' }]
const slots: SlotDef[] = [{ name: 'preview', scope: '{ source, index }', description: 'Replaces the preview card\'s content' }]
const types: TypeDef[] = [
  {
    name: 'AiSource',
    fields: [
      { name: 'title', type: 'string', required: true, description: 'The page\'s title' },
      { name: 'url', type: 'string', required: true, description: 'Its address' },
      { name: 'snippet', type: 'string', description: 'A passage from it' },
      { name: 'site', type: 'string', description: 'The site\'s name (default: the URL\'s host)' },
      { name: 'favicon', type: 'string', description: 'The site\'s icon URL (else its initial)' },
      { name: 'date', type: 'string', description: 'When it was published, already formatted' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSourceCitation</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An inline citation marker for an AI answer: a small numbered pill (or a chip with the site's name) that opens a
        preview of the source, with its site, title, a snippet and the address, on hover, keyboard focus or a tap.
        <router-link to="/components/ai/mcitedtext">MCitedText</router-link> turns the <code>[1]</code> markers in a
        reply into these, and <router-link to="/components/ai/msourcelist">MSourceList</router-link> lists the sources
        under it. Not an M3 component; the card is a rich
        <router-link to="/components/feedback/mtooltip">MTooltip</router-link>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="In an assistant reply"
      description="MCitedText in MAiMessage's #content slot, the sources in its #footer. Hover a number (or tap it on a phone): the matching source lights up in the list."
      :code="`<MAiMessage :content=&quot;answer&quot; avatar-icon=&quot;auto_awesome&quot;>
  <template #content=&quot;{ content }&quot;>
    <MCitedText v-model:highlight=&quot;highlight&quot; :text=&quot;content&quot; :sources=&quot;sources&quot; />
  </template>
  <template #footer>
    <MSourceList :sources=&quot;sources&quot; :highlight=&quot;highlight ?? undefined&quot; class=&quot;mt-4&quot; />
  </template>
</MAiMessage>`"
      :script="`const answer = 'Material 3 names colors by role rather than by hue [1]: …'
const sources = [
  { title: 'Color roles', url: 'https://m3.material.io/styles/color/roles', site: 'Material Design',
    snippet: 'Color roles are like the numbers in a paint-by-number canvas…', date: 'Mar 2025' },
  // …
]
const highlight = ref(null)`"
    >
      <div class="w-full max-w-2xl">
        <MAiMessage :content="colorAnswer" avatar-icon="auto_awesome" :actions="['copy', 'like', 'dislike']">
          <template #content="{ content }">
            <MCitedText v-model:highlight="highlight" :text="content" :sources="colorSources" />
          </template>
          <template #footer>
            <MSourceList :sources="colorSources" :highlight="highlight ?? undefined" class="mt-4" />
          </template>
        </MAiMessage>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="On its own"
      description="Place markers in any text. variant=&quot;chip&quot; names the site, as answer engines do."
      :code="`<p>
  Color roles pair each fill with an on-color
  <MSourceCitation :source=&quot;sources[0]&quot; :index=&quot;1&quot; />
  and the pairs meet WCAG contrast
  <MSourceCitation :source=&quot;sources[3]&quot; :index=&quot;4&quot; variant=&quot;chip&quot; />.
</p>`"
    >
      <p class="max-w-xl text-body-large text-on-surface">
        Color roles pair each fill with an on-color
        <MSourceCitation :source="colorSources[0]!" :index="1" />
        and the pairs meet WCAG contrast
        <MSourceCitation :source="colorSources[3]!" :index="4" variant="chip" />.
      </p>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MSourceCitation" />
  </div>
</template>
