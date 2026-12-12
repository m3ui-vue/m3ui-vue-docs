<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSegmentedButton, MSelect } from '@m3ui-vue/m3ui-vue'
import { MGraph, graphShortestPath, type GraphEdge, type GraphNode } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// Layouts
const layout = ref<'force' | 'circular' | 'layered' | 'tree'>('force')
const layouts = [
  { value: 'force', label: 'Force' },
  { value: 'circular', label: 'Circular' },
  { value: 'layered', label: 'Layered' },
  { value: 'tree', label: 'Tree' },
]
const people: GraphNode[] = ['Ada', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal'].map((id) => ({ id }))
const friends: GraphEdge[] = [
  { source: 'Ada', target: 'Ben' }, { source: 'Ada', target: 'Cy' }, { source: 'Ben', target: 'Dee' },
  { source: 'Cy', target: 'Dee' }, { source: 'Cy', target: 'Eli' }, { source: 'Eli', target: 'Fay' },
  { source: 'Fay', target: 'Gus' }, { source: 'Eli', target: 'Hal' },
]

// Shortest path on a weighted, directed graph
const cities = ref<GraphNode[]>(['S', 'A', 'B', 'C', 'D', 'T'].map((id) => ({ id })))
const roads: GraphEdge[] = [
  { source: 'S', target: 'A', weight: 7 }, { source: 'S', target: 'B', weight: 2 },
  { source: 'B', target: 'A', weight: 3 }, { source: 'A', target: 'C', weight: 4 },
  { source: 'B', target: 'D', weight: 8 }, { source: 'C', target: 'T', weight: 1 },
  { source: 'D', target: 'T', weight: 2 }, { source: 'C', target: 'D', weight: 1 },
  { source: 'A', target: 'B', weight: 2 },
]
const from = ref('S')
const to = ref('T')
const options = ['S', 'A', 'B', 'C', 'D', 'T'].map((v) => ({ value: v, label: v }))
const route = computed(() => graphShortestPath(cities.value, roads, from.value, to.value, { directed: true }))

const props: PropDef[] = [
  { name: 'nodes', type: 'GraphNode[]', default: '[]', description: 'The nodes (v-model:nodes gets their positions after a layout or a drag)' },
  { name: 'edges', type: 'GraphEdge[]', default: '[]', description: 'The edges; a source equal to its target is a loop' },
  { name: 'directed', type: 'boolean', default: 'false', description: 'Arrows on every edge (an edge\'s own directed wins); edges both ways bend apart' },
  { name: 'layout', type: "'force' | 'circular' | 'layered' | 'tree' | 'none'", default: "'force'", description: 'Force-directed (neighbors follow a dragged node), on a circle, MFlow\'s layered or tree layout (top to bottom), or the nodes\' own x / y' },
  { name: 'weights', type: 'boolean', default: 'when any edge has one', description: 'Each edge\'s weight (or label) on it' },
  { name: 'nodeRadius', type: 'number', default: '20', description: 'Node radius, px' },
  { name: 'distance', type: 'number', default: '110', description: 'Ideal edge length, px (spacing of the other layouts too)' },
  { name: 'highlight', type: 'string[]', default: '[]', description: 'Node ids in order (a path): those nodes and the edges between consecutive ones stand out, the rest fades' },
  { name: 'selected', type: 'string | null', default: 'null', description: 'The selected node (v-model:selected)' },
  { name: 'draggable', type: 'boolean', default: 'true', description: 'Nodes can be dragged, or moved with the arrow keys once focused (Shift: further)' },
  { name: 'zoomable', type: 'boolean', default: 'true', description: 'Pan (drag the background), pinch and Ctrl + wheel to zoom, double tap' },
  { name: 'wheel', type: "'pan' | 'zoom' | 'page'", default: "'page'", description: 'What a plain mouse wheel does' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'Zoom and fit buttons' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible description' },
]
const types: TypeDef[] = [
  { name: 'GraphNode', fields: [
    { name: 'id', type: 'string', required: true, description: 'Unique' },
    { name: 'label', type: 'string', description: 'Text in the node (default the id)' },
    { name: 'x / y', type: 'number', description: 'Center; set by the layout when missing' },
    { name: 'color', type: 'string', description: 'An M3 role or a CSS color for the disc' },
    { name: 'fixed', type: 'boolean', description: 'The force layout leaves it where it is' },
  ] },
  { name: 'GraphEdge', fields: [
    { name: 'source / target', type: 'string', required: true, description: 'Node ids' },
    { name: 'weight', type: 'number', description: 'Shown on the edge; shortest paths add these up (default 1)' },
    { name: 'label', type: 'string', description: 'Text on the edge instead of the weight' },
    { name: 'directed / color', type: 'boolean / string', description: 'Per-edge arrow and color' },
  ] },
]
const events: EventDef[] = [
  { name: 'update:nodes', payload: 'GraphNode[]', description: 'The nodes with their positions, after a layout or a drag' },
  { name: 'update:selected', payload: 'string | null', description: 'A node picked by a click, tap or Enter' },
  { name: 'node-click', payload: 'string', description: 'A node was clicked, tapped or Enter was pressed on it' },
]
const slots: SlotDef[] = [
  { name: 'node', description: 'Replaces a node\'s label: { node, highlighted, selected } (in a foreignObject the size of the disc)' },
  { name: 'default', description: 'Drawn over the graph; its gestures leave it alone' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MGraph</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Graphs in the graph-theory sense: nodes and edges, directed or not, weighted or not. Drag nodes, drag the
        background to pan, pinch or Ctrl + wheel to zoom. Its layered and tree layouts and its pan / zoom come from
        <router-link to="/components/flow/mflow">MFlow</router-link>, which is the one for node editors with ports and
        HTML nodes. From <code>/math</code>, with <code>graphShortestPath</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Layouts"
      description="Force-directed by default: drag a node and its neighbors follow on springs. Circular, layered and tree are a prop away."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MSegmentedButton v-model=&quot;layout&quot; :options=&quot;layouts&quot; />
  <MGraph :nodes=&quot;people&quot; :edges=&quot;friends&quot; :layout=&quot;layout&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MGraph, type GraphEdge, type GraphNode } from '@m3ui-vue/m3ui-vue/math'

const layout = ref<'force' | 'circular' | 'layered' | 'tree'>('force')
const layouts = [
  { value: 'force', label: 'Force' },
  { value: 'circular', label: 'Circular' },
  { value: 'layered', label: 'Layered' },
  { value: 'tree', label: 'Tree' },
]
const people: GraphNode[] = ['Ada', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal'].map((id) => ({ id }))
const friends: GraphEdge[] = [
  { source: 'Ada', target: 'Ben' }, { source: 'Ada', target: 'Cy' }, { source: 'Ben', target: 'Dee' },
  { source: 'Cy', target: 'Dee' }, { source: 'Cy', target: 'Eli' }, { source: 'Eli', target: 'Fay' },
  { source: 'Fay', target: 'Gus' }, { source: 'Eli', target: 'Hal' },
]`"
    >
      <div class="flex w-full flex-col gap-3">
        <MSegmentedButton v-model="layout" :options="layouts" />
        <MGraph :nodes="people" :edges="friends" :layout="layout" class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Shortest Path"
      description="A directed, weighted graph. graphShortestPath (Dijkstra) finds the cheapest route and highlight marks it; the A ⇄ B pair bends apart so both directions show. v-model:nodes keeps dragged positions."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-3&quot;>
    <MSelect v-model=&quot;from&quot; :options=&quot;options&quot; label=&quot;From&quot; class=&quot;w-28&quot; />
    <MSelect v-model=&quot;to&quot; :options=&quot;options&quot; label=&quot;To&quot; class=&quot;w-28&quot; />
    <p class=&quot;text-body-large&quot;>{{ route ? \`\${route.path.join(' → ')} · cost \${route.distance}\` : 'No route' }}</p>
  </div>
  <MGraph v-model:nodes=&quot;cities&quot; :edges=&quot;roads&quot; directed :highlight=&quot;route?.path&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'
import { MGraph, graphShortestPath, type GraphEdge, type GraphNode } from '@m3ui-vue/m3ui-vue/math'

const cities = ref<GraphNode[]>(['S', 'A', 'B', 'C', 'D', 'T'].map((id) => ({ id })))
const roads: GraphEdge[] = [
  { source: 'S', target: 'A', weight: 7 }, { source: 'S', target: 'B', weight: 2 },
  { source: 'B', target: 'A', weight: 3 }, { source: 'A', target: 'C', weight: 4 },
  { source: 'B', target: 'D', weight: 8 }, { source: 'C', target: 'T', weight: 1 },
  { source: 'D', target: 'T', weight: 2 }, { source: 'C', target: 'D', weight: 1 },
  { source: 'A', target: 'B', weight: 2 },
]
const from = ref('S')
const to = ref('T')
const options = ['S', 'A', 'B', 'C', 'D', 'T'].map((v) => ({ value: v, label: v }))
const route = computed(() => graphShortestPath(cities.value, roads, from.value, to.value, { directed: true }))`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <MSelect v-model="from" :options="options" label="From" class="w-28" />
          <MSelect v-model="to" :options="options" label="To" class="w-28" />
          <p class="text-body-large">{{ route ? `${route.path.join(' → ')} · cost ${route.distance}` : 'No route' }}</p>
        </div>
        <MGraph v-model:nodes="cities" :edges="roads" directed :highlight="route?.path" class="w-full" />
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code>fit()</code>, <code>zoom(factor)</code> and <code>relayout()</code>. Also exported:
      <code>graphShortestPath(nodes, edges, from, to, { directed })</code>, <code>graphLayoutForce</code>,
      <code>graphLayoutCircular</code> and <code>graphDegrees</code>.
    </p>

    <ComponentPager current="MGraph" />
  </div>
</template>
