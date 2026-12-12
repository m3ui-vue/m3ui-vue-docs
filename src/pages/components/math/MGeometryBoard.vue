<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MGeometryBoard, type GeoObject, type GeoTool } from '@m3ui-vue/m3ui-vue/math'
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

// Free construction with undo
const board = ref<GeoObject[]>([])
const tool = ref<GeoTool>('point')
const history = ref<GeoObject[][]>([])
function onChange(next: GeoObject[]) {
  history.value.push(board.value)
  board.value = next
}
function undo() {
  const prev = history.value.pop()
  if (prev) board.value = prev
}

// A theorem built from code: the circumcenter is where the perpendicular bisectors meet
const triangle = ref<GeoObject[]>([
  { id: 'A', type: 'point', x: -4, y: -2, label: 'A' },
  { id: 'B', type: 'point', x: 4, y: -2.5, label: 'B' },
  { id: 'C', type: 'point', x: 1, y: 3.5, label: 'C' },
  { id: 'abc', type: 'polygon', points: ['A', 'B', 'C'], color: 'primary' },
  { id: 'ab', type: 'segment', points: ['A', 'B'] },
  { id: 'bc', type: 'segment', points: ['B', 'C'] },
  { id: 'Mab', type: 'midpoint', of: ['A', 'B'] },
  { id: 'Mbc', type: 'midpoint', of: ['B', 'C'] },
  { id: 'p1', type: 'perpendicular', line: 'ab', point: 'Mab', color: 'tertiary' },
  { id: 'p2', type: 'perpendicular', line: 'bc', point: 'Mbc', color: 'tertiary' },
  { id: 'O', type: 'intersection', of: ['p1', 'p2'], label: 'O', color: 'error' },
  { id: 'circ', type: 'circle', center: 'O', through: 'A', color: 'secondary' },
])
const json = computed(() => JSON.stringify(triangle.value.filter((o) => o.type === 'point')))

const props: PropDef[] = [
  { name: 'modelValue', type: 'GeoObject[]', default: '[]', description: 'The construction (v-model): plain JSON, so it saves, undoes and builds from code' },
  { name: 'tool', type: 'GeoTool', default: "'move'", description: 'The current tool (v-model:tool)' },
  { name: 'tools', type: 'GeoTool[]', default: 'all', description: 'Which tools the palette offers, in order' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'The palette (off: drive tool yourself)' },
  { name: 'hints', type: 'boolean', default: 'true', description: 'What the current tool expects, in the corner' },
  { name: 'labels', type: 'boolean', default: 'true', description: 'Objects\' names' },
  { name: 'measure', type: 'boolean', default: 'false', description: 'Lengths of segments, radii and areas beside their names' },
  { name: 'snap', type: 'number', description: 'Round new and dragged points to multiples of this; also the arrow keys\' step (default 0.1)' },
  { name: 'editable', type: 'boolean', default: 'true', description: 'Off for a fixed figure (pan and zoom still work)' },
  { name: 'viewport / defaultViewport', type: 'PlotViewport', default: 'x −8..8', description: 'The visible window (v-model:viewport) and where it starts / resets to' },
  { name: 'grid / axes', type: 'boolean', default: 'true', description: 'Grid lines; axes with their numbers' },
  { name: 'wheel', type: "'zoom' | 'ctrl'", default: "'ctrl'", description: 'What the mouse wheel does' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'Zoom and reset buttons' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible description' },
]
const types: TypeDef[] = [
  { name: 'GeoObject', fields: [
    { name: 'id', type: 'string', required: true, description: 'Unique; other objects refer to it' },
    { name: 'type', type: 'GeoObjectType', required: true, description: 'point { x, y, fixed? } · midpoint { of: [a, b] } · intersection { of: [a, b], index?: 0 | 1 } · segment / line / ray { points: [a, b] } · circle { center, through } · polygon { points } · perpendicular / parallel { line, point }' },
    { name: 'label', type: 'string', description: 'Its name (new points get A, B…; others f, g…)' },
    { name: 'color', type: 'string', description: 'An M3 role or a CSS color' },
    { name: 'hidden', type: 'boolean', description: 'Kept in the construction, not drawn' },
  ] },
  { name: 'GeoTool', fields: [
    { name: "'move'", type: '', description: 'Drag free points, pan the background, tap to select (Delete removes)' },
    { name: "'point' · 'segment' · 'line' · 'ray' · 'circle' · 'polygon'", type: '', description: 'Tap empty space for a new point, or an existing point to use it' },
    { name: "'intersect' · 'midpoint' · 'perpendicular' · 'parallel'", type: '', description: 'Derived objects that follow their parents' },
    { name: "'delete'", type: '', description: 'Removes an object and everything built on it' },
  ] },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'GeoObject[]', description: 'After any change' },
  { name: 'update:tool', payload: 'GeoTool', description: 'A tool picked in the palette' },
  { name: 'update:viewport', payload: 'PlotViewport', description: 'After any pan or zoom' },
  { name: 'select', payload: 'string | null', description: 'The object tapped with the move tool' },
]
const slots: SlotDef[] = [{ name: 'default', description: 'Drawn over the board; its gestures leave it alone' }]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MGeometryBoard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A dynamic geometry board in the spirit of GeoGebra: build with the palette, then drag the free points and
        everything built on them follows. Keyboard: focus a point (Tab), move it with the arrows, Enter uses it for the
        current tool, Delete removes it, Escape cancels. From <code>/math</code>, with its engine,
        <code>solveGeometry</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Build"
      description="Pick a tool and tap. Tapping empty space makes a point; tapping a point reuses it. The construction is a v-model, so undo is keeping the previous arrays."
      :code="`<div class=&quot;flex w-full flex-col gap-2&quot;>
  <MGeometryBoard :model-value=&quot;board&quot; v-model:tool=&quot;tool&quot; :snap=&quot;0.5&quot; measure class=&quot;w-full&quot; @update:model-value=&quot;onChange&quot; />
  <div class=&quot;flex gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;undo&quot; :disabled=&quot;!history.length&quot; @click=&quot;undo&quot;>Undo</MButton>
    <MButton variant=&quot;text&quot; :disabled=&quot;!board.length&quot; @click=&quot;onChange([])&quot;>Clear</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MGeometryBoard, type GeoObject, type GeoTool } from '@m3ui-vue/m3ui-vue/math'

const board = ref<GeoObject[]>([])
const tool = ref<GeoTool>('point')
const history = ref<GeoObject[][]>([])
function onChange(next: GeoObject[]) {
  history.value.push(board.value)
  board.value = next
}
function undo() {
  const prev = history.value.pop()
  if (prev) board.value = prev
}`"
    >
      <div class="flex w-full flex-col gap-2">
        <MGeometryBoard :model-value="board" v-model:tool="tool" :snap="0.5" measure class="w-full" @update:model-value="onChange" />
        <div class="flex gap-2">
          <MButton variant="tonal" icon="undo" :disabled="!history.length" @click="undo">Undo</MButton>
          <MButton variant="text" :disabled="!board.length" @click="onChange([])">Clear</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Built From Code"
      description="A construction is plain JSON. Drag A, B or C: the perpendicular bisectors always meet at the circumcenter O, and the circle through A passes through B and C too."
      :code="`<div class=&quot;flex w-full flex-col gap-2&quot;>
  <MGeometryBoard v-model=&quot;triangle&quot; :tools=&quot;['move', 'point', 'segment', 'circle', 'delete']&quot; class=&quot;w-full&quot; />
  <p class=&quot;font-mono text-body-small text-on-surface-variant break-all&quot;>{{ json }}</p>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MGeometryBoard, type GeoObject } from '@m3ui-vue/m3ui-vue/math'

const triangle = ref<GeoObject[]>([
  { id: 'A', type: 'point', x: -4, y: -2, label: 'A' },
  { id: 'B', type: 'point', x: 4, y: -2.5, label: 'B' },
  { id: 'C', type: 'point', x: 1, y: 3.5, label: 'C' },
  { id: 'abc', type: 'polygon', points: ['A', 'B', 'C'], color: 'primary' },
  { id: 'ab', type: 'segment', points: ['A', 'B'] },
  { id: 'bc', type: 'segment', points: ['B', 'C'] },
  { id: 'Mab', type: 'midpoint', of: ['A', 'B'] },
  { id: 'Mbc', type: 'midpoint', of: ['B', 'C'] },
  { id: 'p1', type: 'perpendicular', line: 'ab', point: 'Mab', color: 'tertiary' },
  { id: 'p2', type: 'perpendicular', line: 'bc', point: 'Mbc', color: 'tertiary' },
  { id: 'O', type: 'intersection', of: ['p1', 'p2'], label: 'O', color: 'error' },
  { id: 'circ', type: 'circle', center: 'O', through: 'A', color: 'secondary' },
])
const json = computed(() => JSON.stringify(triangle.value.filter((o) => o.type === 'point')))`"
    >
      <div class="flex w-full flex-col gap-2">
        <MGeometryBoard v-model="triangle" :tools="['move', 'point', 'segment', 'circle', 'delete']" class="w-full" />
        <p class="break-all font-mono text-body-small text-on-surface-variant">{{ json }}</p>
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
      A template ref exposes <code>zoom(factor)</code>, <code>reset()</code>, <code>showViewport(viewport)</code>,
      <code>cancel()</code> and <code>solution</code> (every object's solved shape). The engine is exported too:
      <code>solveGeometry(objects)</code>, <code>geoDependents</code>, <code>intersectLines</code>,
      <code>intersectLineCircle</code>, <code>intersectCircles</code>, <code>polygonArea</code>.
    </p>

    <ComponentPager current="MGeometryBoard" />
  </div>
</template>
