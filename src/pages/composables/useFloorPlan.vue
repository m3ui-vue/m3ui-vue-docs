<script setup lang="ts">
import { ref } from 'vue'
import { MFloorPlan, type FloorTable } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import FloorStats from '@/components/demos/FloorStats.vue'
import PageHeader from '@/components/PageHeader.vue'

const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 300, y: 300, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 520, y: 300, shape: 'rect', seats: 6 },
])

const api: PropDef[] = [
  { name: 'tables / areas / walls / decor / merges', type: 'Ref', description: "The plan's v-models (writing them is not an undo step; use update)" },
  { name: 'selection / picked / tool', type: 'Ref', description: 'Selected tables, the picked zone / wall / decor, the editing tool' },
  { name: 'editable / kinds / statuses / size', type: 'ComputedRef', description: 'Whether it edits, the decor kinds (built-in + yours), the statuses, its size in plan units' },
  { name: 'addTable(t?) / addDecor(kind, d?)', type: 'function', description: "Add one (at the plan's middle unless placed), selected or picked" },
  { name: "update(kind, id, patch)", type: 'function', description: "Change a table, area, wall or decor item: an undo step (quick consecutive changes to the same thing are one)" },
  { name: 'removeSelected() / removeTables(ids) / duplicate()', type: 'function', description: 'Delete and Ctrl+D' },
  { name: 'merge(ids?, label?) / split(idOrTable)', type: 'function', description: 'Join tables (canMerge may refuse) and split them' },
  { name: 'undo() / redo() / canUndo / canRedo', type: 'function / ComputedRef', description: 'History' },
  { name: 'align(edge, ids?) / distribute(axis, ids?)', type: 'function', description: 'Line tables up, space three or more evenly' },
  { name: 'zoom / zoomable / canZoomIn / canZoomOut / canFit', type: 'ComputedRef', description: "The zoom level (1: the whole plan) and what the zoom buttons can do" },
  { name: 'zoomIn() / zoomOut() / fitView()', type: 'function', description: 'What the zoom buttons do, on a spring: for zoom controls of your own' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useFloorPlan</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The enclosing MFloorPlan's state and actions, from a component in its <code>#overlay</code> slot. Outside it, the
        plan's template ref has the same as <code>plan.context</code> (that's how MFloorPlanToolbar and MFloorPlanInspector
        work anywhere). Every change made through it is a step of the plan's undo history.
      </p>
      <p class="mb-8 text-body-large text-on-surface-variant">
        For a control that may sit inside the plan or anywhere else, <code>useFloorPlanContext(plan?)</code> takes the
        plan's template ref (or its context, a getter, nothing) and gives a computed context: the plan given, else the
        enclosing one, else <code>null</code>. MFloorPlanToolbar, MFloorPlanInspector and MFloorPlanLegend use it for
        their <code>plan</code> prop.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A Strip of Your Own"
      description="Counts tables and seats, and adds a two-top through the plan (then undo takes it back)."
      flush
      :code="`<div class=&quot;p-4 sm:p-6&quot;>
  <MFloorPlan v-model:tables=&quot;tables&quot; editable :grid=&quot;20&quot;>
    <template #overlay><FloorStats /></template>
  </MFloorPlan>
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, type FloorTable } from '@m3ui-vue/m3ui-vue'
import FloorStats from './FloorStats.vue'

const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 300, y: 300, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 520, y: 300, shape: 'rect', seats: 6 },
])

// ---- FloorStats.vue ----
// <script setup lang=&quot;ts&quot;>
// import { computed } from 'vue'
// import { MButton, useFloorPlan } from '@m3ui-vue/m3ui-vue'
//
// const plan = useFloorPlan()
// const seats = computed(() => plan.tables.value.reduce((a, t) => a + (t.seats ?? 0), 0))
// <\/script>
//
// <template>
//   <div class=&quot;absolute top-2 start-2 flex items-center gap-2 rounded-full bg-surface-container-high/90 py-1 pe-1 ps-3 text-label-large shadow-elevation-1 backdrop-blur-sm&quot;>
//     {{ plan.tables.value.length }} tables · {{ seats }} seats
//     <MButton size=&quot;xs&quot; variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;plan.addTable({ shape: 'round', seats: 2 })&quot;>Two-top</MButton>
//     <MButton size=&quot;xs&quot; variant=&quot;text&quot; icon=&quot;undo&quot; :disabled=&quot;!plan.canUndo.value&quot; @click=&quot;plan.undo()&quot;>Undo</MButton>
//   </div>
// </template>`"
    >
      <div class="p-4 sm:p-6">
        <MFloorPlan v-model:tables="tables" editable :grid="20">
          <template #overlay><FloorStats /></template>
        </MFloorPlan>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Returns</h3>
    <PropsTable :props="api" />

    <ComponentPager current="useFloorPlan" />
  </div>
</template>
