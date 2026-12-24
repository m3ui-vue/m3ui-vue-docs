<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTourChecklist, useConfetti, useTour, vTourStep, type TourChecklistItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable, { type PropDef } from '@/components/PropsTable.vue'
import EventsTable, { type EventDef } from '@/components/EventsTable.vue'
import SlotsTable, { type SlotDef } from '@/components/SlotsTable.vue'
import TypesTable, { type TypeDef } from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'

const listProps: PropDef[] = [
  { name: 'items', type: 'TourChecklistItem[]', description: 'What there is to do — see the type below' },
  { name: 'title', type: 'string', description: "Default the locale string, 'Getting started'" },
  { name: 'description', type: 'string', description: 'A line under the title' },
  { name: 'collapsed', type: 'boolean', description: 'Only the header and the progress (v-model:collapsed); without it the checklist keeps its own' },
  { name: 'dismissible', type: 'boolean', default: 'false', description: 'An X to put it away for good (the dismiss event)' },
]
const listEvents: EventDef[] = [
  { name: 'select', payload: 'TourChecklistItem', description: 'An item was clicked. Its tour starts too, if there\'s one registered' },
  { name: 'complete', description: 'The last item was just done' },
  { name: 'dismiss', description: 'The X was clicked: hide the checklist' },
  { name: 'update:collapsed', payload: 'boolean', description: 'Collapsed or expanded (v-model:collapsed)' },
]
const listSlots: SlotDef[] = [
  { name: 'item', scope: '{ item, done }', description: 'Replaces an item\'s text' },
  { name: 'done', description: 'Shown under the header once everything is done' },
]
const listTypes: TypeDef[] = [{
  name: 'TourChecklistItem',
  fields: [
    { name: 'id', type: 'string', required: true, description: 'Its key, and by default the tour it starts' },
    { name: 'title', type: 'string', required: true, description: 'What to do' },
    { name: 'description', type: 'string', description: 'Shown until it\'s done' },
    { name: 'icon', type: 'string', description: 'Material Symbol' },
    { name: 'tour', type: 'string', description: 'The tour it starts, when it isn\'t id' },
    { name: 'done', type: 'boolean', description: 'When the app knows better than the tour (the order already exists). Default: the tour was finished' },
  ],
}]

const { fire } = useConfetti()
const tour = useTour()
const invited = ref(false)
const items = () : TourChecklistItem[] => [
  { id: 'docs-search', title: 'Find a component', description: 'A two-step tutorial', icon: 'search' },
  { id: 'docs-pages', title: 'Visit three pages', description: 'A tour across routes', icon: 'route' },
  { id: 'invite', title: 'Invite your team', description: 'Done by the app, without a tour', icon: 'group_add', done: invited.value },
]
function reset() {
  tour.reset('docs-search')
  tour.reset('docs-pages')
  invited.value = false
}
const code = `<MTourChecklist
  :items="items"
  description="Pick what you want to learn first."
  @select="(item) => item.id === 'invite' && (invited = true)"
  @complete="fire()"
/>`
const script = `const items = computed(() => [
  // Each id is a tour registered with defineTour()
  { id: 'docs-search', title: 'Find a component', description: 'A two-step tutorial', icon: 'search' },
  { id: 'docs-pages', title: 'Visit three pages', description: 'A tour across routes', icon: 'route' },
  // The app knows whether this one is done
  { id: 'invite', title: 'Invite your team', icon: 'group_add', done: invited.value },
])`
</script>

<template>
  <div>
    <PageHeader>
      <h1 v-tour-step="'page-title'" class="mb-2 w-fit text-headline-large font-medium">MTourChecklist</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Instead of one long tour nobody finishes: the things worth learning, how many are done, and a short tour or
        tutorial for each, taken in any order and at any time.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Getting Started"
      description="Click an item to start its tour. Finishing it ticks it, and it's remembered."
      :code="code"
      :script="script"
    >
      <div class="flex w-full flex-col items-start gap-4">
        <MTourChecklist
          class="w-full max-w-md"
          :items="items()"
          description="Pick what you want to learn first."
          @select="(item) => item.id === 'invite' && (invited = true)"
          @complete="fire()"
        />
        <MButton variant="text" @click="reset">Start over</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="listProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="listSlots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="listEvents" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="listTypes" />
    <ComponentPager current="MTourChecklist" />
  </div>
</template>
