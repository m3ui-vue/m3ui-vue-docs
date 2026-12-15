<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, MFloorPlanInspector, MFloorPlanToolbar, MSwitch, type FloorArea, type FloorDecor, type FloorTable, type FloorWall } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 220, y: 220, shape: 'round', seats: 4, data: { accessible: true } },
  { id: 2, label: '2', x: 420, y: 220, shape: 'square', seats: 4 },
  { id: 3, label: '3', x: 320, y: 420, shape: 'rect', seats: 6 },
])
const areas = ref<FloorArea[]>([{ id: 'z', label: 'Terrace', x: 100, y: 100, width: 460, height: 420, color: 'tertiary' }])
const walls = ref<FloorWall[]>([{ id: 'w', points: [[40, 40], [960, 40], [960, 560]] }])
const decor = ref<FloorDecor[]>([{ id: 'l', kind: 'label', x: 800, y: 300, label: 'Bar' }])

// Over the plan: a floating card, sizes in cells
const overPlan = ref<InstanceType<typeof MFloorPlan>>()
const overTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 180, y: 180, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 420, y: 180, shape: 'square', seats: 4 },
])
const overAreas = ref<FloorArea[]>([{ id: 'z', label: 'Patio', x: 60, y: 300, width: 480, height: 240, color: 'secondary' }])
const overDecor = ref<FloorDecor[]>([
  { id: 'd', kind: 'door', x: 900, y: 60 },
  { id: 'p', kind: 'plant', x: 620, y: 520 },
])

const props: PropDef[] = [
  { name: 'plan', type: 'MFloorPlan ref | FloorPlanContext', default: '—', description: "The plan, when the inspector isn't inside its #overlay slot" },
  { name: 'zoneColors', type: 'string[]', default: 'secondary, tertiary, primary, success, error', description: 'Colors offered for zones: M3 roles or CSS colors' },
  { name: 'merging', type: 'boolean', default: 'true', description: 'Merge (several tables) and split (a merged table) buttons' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "M3 Expressive's tonal fields" },
  { name: 'placement', type: "'inline' | 'side' | 'overlay'", default: "'inline'", description: "inline: the content alone, in a container of yours. side: a panel that's always there (beside the plan, or below it on a phone), saying what to do while nothing is picked. overlay: a floating card shown only while something is picked, to put over the plan as its sibling (not in its #overlay slot, which moves with the pan); on a phone it's as wide as its container and collapses to its header" },
  { name: 'mobile', type: 'boolean', default: 'window narrower than 768px', description: 'Laid out for a phone: the floating card full width, with collapse in place of close' },
]
const slots: SlotDef[] = [
  { name: 'table', description: "Below a table's fields: { table, update } (update(patch) is an undo step)" },
  { name: 'tables', description: 'Below several picked tables: { ids }' },
  { name: 'area', description: "Below a zone's fields: { area, update }" },
  { name: 'wall', description: "Below a wall's fields: { wall, update }" },
  { name: 'decor', description: "Below a decor item's fields: { item, kind, update }" },
  { name: 'empty', description: 'When nothing is picked (inline and side)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFloorPlanInspector</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Edits what's picked on an MFloorPlan: a table (name, seats, shape, size, angle; split its merge), several tables
        (merge them), a zone (name, color, size), a wall (thickness, a corner to delete) or decor (name, size, angle, a door's
        side). A header names what's picked and holds its actions as icon buttons: lock (so it stays where it is while the
        rest is edited), duplicate, delete and close. The angle takes the right angles in one tap and turns 15° from the
        buttons beside them; sizes are in the plan's <code>measure</code> (meters, cells…). A slot per kind adds fields of
        your own, with an <code>update</code> that goes into the plan's undo history. Every control takes a 48px touch.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A Field of Your Own"
      description="Pick a table: the #table slot adds a Wheelchair access switch, kept in table.data. Shift-click two tables to merge them."
      flush
      :code="`<div class=&quot;flex flex-col gap-4 p-4 sm:p-6&quot;>
  <div class=&quot;flex min-w-0 flex-1 flex-col gap-3&quot;>
    <MFloorPlanToolbar :plan=&quot;plan&quot; class=&quot;self-start&quot; />
    <MFloorPlan ref=&quot;plan&quot; v-model:tables=&quot;tables&quot; v-model:areas=&quot;areas&quot; v-model:walls=&quot;walls&quot; v-model:decor=&quot;decor&quot; editable :grid=&quot;20&quot; />
  </div>
  <MFloorPlanInspector :plan=&quot;plan&quot; placement=&quot;side&quot;>
    <template #table=&quot;{ table, update }&quot;>
      <MSwitch :model-value=&quot;!!table.data?.accessible&quot; label=&quot;Wheelchair access&quot; :icon=&quot;false&quot; @update:model-value=&quot;update({ data: { ...table.data, accessible: $event } })&quot; />
    </template>
  </MFloorPlanInspector>
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, MFloorPlanInspector, MFloorPlanToolbar, MSwitch, type FloorArea, type FloorDecor, type FloorTable, type FloorWall } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 220, y: 220, shape: 'round', seats: 4, data: { accessible: true } },
  { id: 2, label: '2', x: 420, y: 220, shape: 'square', seats: 4 },
  { id: 3, label: '3', x: 320, y: 420, shape: 'rect', seats: 6 },
])
const areas = ref<FloorArea[]>([{ id: 'z', label: 'Terrace', x: 100, y: 100, width: 460, height: 420, color: 'tertiary' }])
const walls = ref<FloorWall[]>([{ id: 'w', points: [[40, 40], [960, 40], [960, 560]] }])
const decor = ref<FloorDecor[]>([{ id: 'l', kind: 'label', x: 800, y: 300, label: 'Bar' }])`"
    >
      <div class="flex flex-col gap-4 p-4 sm:p-6">
        <div class="flex min-w-0 flex-1 flex-col gap-3">
          <MFloorPlanToolbar :plan="plan" class="self-start" />
          <MFloorPlan ref="plan" v-model:tables="tables" v-model:areas="areas" v-model:walls="walls" v-model:decor="decor" editable :grid="20" />
        </div>
        <MFloorPlanInspector :plan="plan" placement="side">
          <template #table="{ table, update }">
            <MSwitch :model-value="!!table.data?.accessible" label="Wheelchair access" :icon="false" @update:model-value="update({ data: { ...table.data, accessible: $event } })" />
          </template>
        </MFloorPlanInspector>
      </div>
    </ComponentDemo>


    <ComponentDemo
      title="Over the Plan, in Cells"
      description="placement overlay: a card over the plan's corner that shows while something is picked, without taking room from the plan. The plan's measure is in cells of 60 units, half a cell a step. On a phone the card goes across the bottom and collapses to its header."
      flush
      :code="`<div class=&quot;relative p-4 sm:p-6&quot;>
  <MFloorPlan
    ref=&quot;overPlan&quot;
    v-model:tables=&quot;overTables&quot;
    v-model:areas=&quot;overAreas&quot;
    v-model:decor=&quot;overDecor&quot;
    editable
    :grid=&quot;60&quot;
    :measure=&quot;{ unit: 'cells', per: 60, decimals: 1, step: 0.5 }&quot;
  />
  <!-- A sibling of the plan, placed over it -->
  <MFloorPlanInspector
    :plan=&quot;overPlan&quot;
    placement=&quot;overlay&quot;
    tonal
    class=&quot;absolute end-8 top-8 max-sm:inset-x-4 max-sm:top-auto max-sm:bottom-4&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, MFloorPlanInspector, type FloorArea, type FloorDecor, type FloorTable } from '@m3ui-vue/m3ui-vue'

const overPlan = ref<InstanceType<typeof MFloorPlan>>()
const overTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 180, y: 180, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 420, y: 180, shape: 'square', seats: 4 },
])
const overAreas = ref<FloorArea[]>([{ id: 'z', label: 'Patio', x: 60, y: 300, width: 480, height: 240, color: 'secondary' }])
const overDecor = ref<FloorDecor[]>([
  { id: 'd', kind: 'door', x: 900, y: 60 },
  { id: 'p', kind: 'plant', x: 620, y: 520 },
])`"
    >
      <div class="relative p-4 sm:p-6">
        <MFloorPlan
          ref="overPlan"
          v-model:tables="overTables"
          v-model:areas="overAreas"
          v-model:decor="overDecor"
          editable
          :grid="60"
          :measure="{ unit: 'cells', per: 60, decimals: 1, step: 0.5 }"
        />
        <MFloorPlanInspector
          :plan="overPlan"
          placement="overlay"
          tonal
          class="absolute end-8 top-8 max-sm:inset-x-4 max-sm:top-auto max-sm:bottom-4"
        />
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MFloorPlanInspector" />
  </div>
</template>
