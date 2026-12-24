<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MIconButton, MTourBeacon, useTour } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable, { type PropDef } from '@/components/PropsTable.vue'
import EventsTable, { type EventDef } from '@/components/EventsTable.vue'
import SlotsTable, { type SlotDef } from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'

const beaconProps: PropDef[] = [
  { name: 'id', type: 'string', description: 'What it\'s remembered by once read' },
  { name: 'title', type: 'string', description: 'The card\'s title, and the dot\'s accessible name' },
  { name: 'content', type: 'string', description: 'The card\'s text' },
  { name: 'image', type: 'string', description: 'An image over the text' },
  { name: 'tour', type: 'string', description: 'Starts this tour (a defineTour() id) instead of opening the card' },
  { name: 'version', type: 'string | number', description: 'Change it to show the dot again to who has already read it' },
  { name: 'placement', type: "TourStep['placement']", description: 'The card\'s side of the element' },
  { name: 'position', type: "'top-end' | 'top-start' | 'bottom-end' | 'bottom-start'", default: "'top-end'", description: 'The corner the dot sits on' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: "'tertiary'", description: 'The dot\'s color role' },
]
const beaconEvents: EventDef[] = [
  { name: 'open', description: 'The dot was clicked' },
  { name: 'dismiss', description: 'The card was closed, or the tour started: the dot goes away' },
]
const beaconSlots: SlotDef[] = [
  { name: 'default', description: 'What it\'s about; the dot sits on its corner' },
  { name: 'content', scope: '{ close }', description: 'Replaces the card\'s title and text' },
]
const tour = useTour()
const round = ref(0)
function again() {
  tour.reset('docs-beacon-export')
  tour.reset('docs-beacon-share')
  round.value++
}
const code = `<MTourBeacon id="export-pdf" title="Export to PDF" content="Reports can now be saved as PDF, with your logo.">
  <MButton variant="tonal" icon="download">Export</MButton>
</MTourBeacon>
<MTourBeacon id="share-links" title="Share links" content="Anyone with the link can read it." color="primary">
  <MIconButton icon="share" label="Share" />
</MTourBeacon>`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTourBeacon</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A quiet way to announce something new: a pulsing dot on it. Nothing opens until it's clicked, and once read it's
        gone for good.
      </p>
    </PageHeader>

    <ComponentDemo
      title="What's New"
      description="Click a dot. It's remembered by its id, with the tours of useTour()."
      :code="code"
      script="import { MButton, MIconButton, MTourBeacon } from '@m3ui-vue/m3ui-vue'"
    >
      <div :key="round" class="flex w-full flex-wrap items-center gap-8">
        <MTourBeacon id="docs-beacon-export" title="Export to PDF" content="Reports can now be saved as PDF, with your logo.">
          <MButton variant="tonal" icon="download">Export</MButton>
        </MTourBeacon>
        <MTourBeacon id="docs-beacon-share" title="Share links" content="Anyone with the link can read it." color="primary">
          <MIconButton icon="share" label="Share" />
        </MTourBeacon>
        <MButton variant="text" @click="again">Show them again</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="beaconProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="beaconSlots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="beaconEvents" />
    <ComponentPager current="MTourBeacon" />
  </div>
</template>
