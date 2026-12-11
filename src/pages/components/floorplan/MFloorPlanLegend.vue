<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanLegend, type FloorTable } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const highlight = ref<(string | number)[] | null>(null)
const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 140, y: 140, shape: 'round', seats: 4, status: 'occupied', activeSeats: [1, 2, 3] },
  { id: 2, label: '2', x: 340, y: 140, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 540, y: 140, shape: 'round', seats: 2, status: 'reserved' },
  { id: 4, label: '4', x: 160, y: 380, shape: 'rect', seats: 6, status: 'bill', activeSeats: [1, 2, 4, 5] },
  { id: 5, label: '5', x: 420, y: 380, shape: 'square', seats: 4, status: 'occupied', activeSeats: [1, 2] },
  { id: 6, label: '6', x: 620, y: 380, shape: 'square', seats: 4 },
  { id: 7, label: '7', x: 840, y: 140, shape: 'square', seats: 2, status: 'occupied', activeSeats: [1] },
  { id: 8, label: '8', x: 840, y: 380, shape: 'square', seats: 2 },
])

const props: PropDef[] = [
  { name: 'plan', type: 'MFloorPlan ref | FloorPlanContext', default: '—', description: "The plan, when the legend isn't inside its #overlay slot" },
  { name: 'counts', type: 'boolean', default: 'true', description: 'How many tables have each status' },
  { name: 'seats', type: 'boolean', default: 'false', description: "The seats taken out of all of them (from the tables' activeSeats)" },
  { name: 'interactive', type: 'boolean', default: 'false', description: "Picking a status highlights its tables on the plan (the plan's v-model:highlight; the rest dim); picking it again clears it" },
  { name: 'only', type: 'string[]', default: 'every status', description: 'Only these status keys, in this order' },
  { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'A wrapping row, or a column' },
]
const events: EventDef[] = [
  { name: 'select', payload: 'string | null', description: 'A status was picked (interactive), or null when picked again to clear the highlight' },
]
const slots: SlotDef[] = [
  { name: 'item', description: 'One status: { statusKey, status, tables, seats, active }' },
  { name: 'end', description: 'After the statuses and the seats summary' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFloorPlanLegend</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The legend of an MFloorPlan's statuses: each one's color, icon and name, how many tables have it, and the seats
        taken. Interactive, it filters the plan: picking a status highlights its tables and dims the rest. It reads the
        plan's stats, which you can also use for a summary of your own (<code>plan.stats</code> or
        <code>useFloorPlan().stats</code>).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Statuses, Counts and Seats"
      description="Pick a status: its tables stay, the rest dim. Pick it again to see them all."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <MFloorPlanLegend :plan=&quot;plan&quot; interactive seats />
  <MFloorPlan ref=&quot;plan&quot; v-model:tables=&quot;tables&quot; v-model:highlight=&quot;highlight&quot; seat-numbers />
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, MFloorPlanLegend, type FloorTable } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const highlight = ref<(string | number)[] | null>(null)
const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 140, y: 140, shape: 'round', seats: 4, status: 'occupied', activeSeats: [1, 2, 3] },
  { id: 2, label: '2', x: 340, y: 140, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 540, y: 140, shape: 'round', seats: 2, status: 'reserved' },
  // …
])`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <MFloorPlanLegend :plan="plan" interactive seats />
        <MFloorPlan ref="plan" v-model:tables="tables" v-model:highlight="highlight" seat-numbers />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A Column Beside the Plan"
      description="orientation=&quot;vertical&quot;, only the statuses you want, without counts, reading the plan above through its ref: a legend can sit anywhere."
      :code="`<MFloorPlanLegend :plan=&quot;plan&quot; orientation=&quot;vertical&quot; :only=&quot;['occupied', 'bill']&quot; :counts=&quot;false&quot; />`"
    >
      <MFloorPlanLegend :plan="plan" orientation="vertical" :only="['occupied', 'bill']" :counts="false" />
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MFloorPlanLegend" />
  </div>
</template>
