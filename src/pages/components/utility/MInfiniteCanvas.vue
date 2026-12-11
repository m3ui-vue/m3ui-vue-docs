<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MButton,
  MIcon,
  MIconButton,
  MInfiniteCanvas,
  MList,
  MListItem,
  type InfiniteCanvasItem,
  type InfiniteCanvasMove,
} from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

type Id = string | number

// ── Mood board ──────────────────────────────────────────────────────────────────────────────────────────────
interface Card extends InfiniteCanvasItem { src: string }
const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=480&q=70`
const cards = ref<Card[]>([
  { id: 1, x: 0, y: 0, w: 240, h: 192, label: 'Alpine dawn', src: u('1506905925346-21bda4d32df4') },
  { id: 2, x: 264, y: 48, w: 192, h: 240, label: 'Shoreline', src: u('1507525428034-b723cf961d3e') },
  { id: 3, x: 480, y: 0, w: 240, h: 168, label: 'Night peaks', src: u('1519681393784-d120267933ba') },
  { id: 4, x: 24, y: 216, w: 216, h: 168, label: 'Green valley', src: u('1472214103451-9374bd1c798e') },
  { id: 5, x: 480, y: 192, w: 192, h: 192, label: 'Studio cat', src: u('1518791841217-8f162f1e1131') },
])
const moodSelected = ref<Id[]>([])
function removeCards(ids: Id[]) {
  cards.value = cards.value.filter((c) => !ids.includes(c.id))
  moodSelected.value = []
}

// ── Sticky-note whiteboard ──────────────────────────────────────────────────────────────────────────────────
interface Note extends InfiniteCanvasItem { author: string; tone: 'yellow' | 'pink' | 'blue' }
const noteColors = {
  yellow: 'bg-tertiary-container text-on-tertiary-container',
  pink: 'bg-error-container text-on-error-container',
  blue: 'bg-primary-container text-on-primary-container',
}
const board = ref<InstanceType<typeof MInfiniteCanvas>>()
const boardWrap = ref<HTMLElement>()
const noteSelected = ref<Id[]>([])
const notes = ref<Note[]>([
  { id: 'n1', x: 0, y: 0, w: 192, h: 128, label: 'Onboarding feels long — cut step 3?', author: 'Maya', tone: 'yellow' },
  { id: 'n2', x: 224, y: 32, w: 192, h: 128, label: 'Dark mode for the dashboard', author: 'Leo', tone: 'blue' },
  { id: 'n3', x: 64, y: 192, w: 192, h: 128, label: 'Checkout error on Safari 18', author: 'Ana', tone: 'pink' },
])
let nextNote = 4
function addNote(clientX: number, clientY: number) {
  const p = board.value!.screenToWorld(clientX, clientY)
  const snap = (v: number) => Math.round(v / 32) * 32
  notes.value.push({ id: `n${nextNote++}`, x: snap(p.x - 96), y: snap(p.y - 64), w: 192, h: 128, label: 'New idea', author: 'You', tone: 'yellow' })
}
function addAtPointer(e: MouseEvent) {
  // Items stop their own double clicks; skip the overlay's buttons
  if ((e.target as Element).closest('button')) return
  addNote(e.clientX, e.clientY)
}
function addAtCenter() {
  const r = boardWrap.value!.getBoundingClientRect()
  addNote(r.left + r.width / 2, r.top + r.height / 2)
}
function removeNotes(ids: Id[]) {
  notes.value = notes.value.filter((n) => !ids.includes(n.id))
  noteSelected.value = []
}

// ── Node editor ─────────────────────────────────────────────────────────────────────────────────────────────
interface FlowNode extends InfiniteCanvasItem { icon: string; detail: string }
const nodes = ref<FlowNode[]>([
  { id: 'src', x: 0, y: 64, w: 176, h: 80, label: 'Webhook', icon: 'webhook', detail: 'POST /orders' },
  { id: 'map', x: 256, y: 0, w: 176, h: 80, label: 'Transform', icon: 'transform', detail: 'map → order' },
  { id: 'flt', x: 256, y: 144, w: 176, h: 80, label: 'Filter', icon: 'filter_alt', detail: 'total > 100' },
  { id: 'out', x: 512, y: 64, w: 176, h: 80, label: 'Chat', icon: 'chat', detail: '#sales' },
])
const links = [['src', 'map'], ['src', 'flt'], ['map', 'out'], ['flt', 'out']] as const
const liveDrag = ref<InfiniteCanvasMove | null>(null)
function nodePos(id: string) {
  const n = nodes.value.find((n) => n.id === id)!
  const d = liveDrag.value?.ids.includes(id) ? liveDrag.value : { dx: 0, dy: 0 }
  return { x: n.x + d.dx, y: n.y + d.dy, w: n.w, h: n.h }
}
const paths = computed(() => links.map(([a, b]) => {
  const s = nodePos(a)
  const t = nodePos(b)
  const x1 = s.x + s.w, y1 = s.y + s.h / 2, x2 = t.x, y2 = t.y + t.h / 2
  const c = Math.max(40, (x2 - x1) / 2)
  return `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`
}))

// ── Ten thousand items ──────────────────────────────────────────────────────────────────────────────────────
const tones = ['bg-primary-container text-on-primary-container', 'bg-secondary-container text-on-secondary-container', 'bg-tertiary-container text-on-tertiary-container', 'bg-surface-container-highest text-on-surface']
const tiles = Array.from({ length: 10000 }, (_, i) => ({
  id: i, x: (i % 100) * 72, y: Math.floor(i / 100) * 72, w: 64, h: 64, label: `Tile ${i}`, tone: tones[(i * 7) % 4]!,
}))
const tilesCanvas = ref<InstanceType<typeof MInfiniteCanvas>>()

// ── Read-only floor overview ────────────────────────────────────────────────────────────────────────────────
const rooms = [
  { id: 'atrium', x: 0, y: 0, w: 480, h: 240, label: 'Atrium', seats: 60 },
  { id: 'focus', x: 504, y: 0, w: 160, h: 112, label: 'Focus room', seats: 4 },
  { id: 'board', x: 504, y: 128, w: 160, h: 112, label: 'Boardroom', seats: 12 },
  { id: 'lab', x: 0, y: 264, w: 664, h: 160, label: 'Prototype lab', seats: 24 },
]
const floor = ref<InstanceType<typeof MInfiniteCanvas>>()

// ── API ─────────────────────────────────────────────────────────────────────────────────────────────────────
const canvasProps: PropDef[] = [
  { name: 'items', type: 'T[] (extends InfiniteCanvasItem)', default: '[]', description: 'The items, in world units; array order is stacking order. The component is generic, so #item gets your own item type' },
  { name: 'view (v-model)', type: 'InfiniteCanvasView', description: 'Where the world sits, as { x, y, zoom }: world point p shows at p × zoom + (x, y) px from the top-left. Setting it jumps there. Unset: starts at home' },
  { name: 'selected (v-model)', type: '(string | number)[]', description: 'Selected item ids' },
  { name: 'minZoom', type: 'number', default: '0.1', description: 'Smallest zoom' },
  { name: 'maxZoom', type: 'number', default: '4', description: 'Largest zoom' },
  { name: 'zoomStep', type: 'number', default: '1.25', description: 'Factor of zoomIn() / zoomOut() and the + / - keys' },
  { name: 'wheel', type: "'zoom' | 'pan'", default: "'zoom'", description: 'What a plain wheel does: zoom at the cursor, or pan (Ctrl/⌘ + wheel always zooms)' },
  { name: 'panOnDrag', type: 'boolean', default: 'false', description: 'A plain drag on empty space pans, like a hand tool; Shift / Ctrl / ⌘ + drag then draws the selection box. Without it, Space + drag or the middle button pans' },
  { name: 'background', type: "'dots' | 'lines' | 'none'", default: "'dots'", description: 'The background pattern, drawn every gridSize world units and thinned out when zoomed out' },
  { name: 'gridSize', type: 'number', default: '24', description: 'Spacing of the background and of the grid dragged items snap to, in world units' },
  { name: 'snapToGrid', type: 'boolean', default: 'false', description: 'Dragged items land on the grid' },
  { name: 'draggable', type: 'boolean', default: 'false', description: "Items can be dragged (an item's own draggable wins)" },
  { name: 'selectable', type: 'boolean', default: 'true', description: 'Clicks and the selection box select items' },
  { name: 'marqueeMode', type: "'intersect' | 'contain'", default: "'intersect'", description: "intersect: the selection box selects what it touches; contain: only what's fully inside it" },
  { name: 'inertia', type: 'boolean', default: 'true', description: 'A pan released with speed keeps going' },
  { name: 'doubleTap', type: 'boolean', default: 'true', description: 'Double click / double tap on empty space zooms in' },
  { name: 'keyboard', type: 'boolean', default: 'true', description: 'Keyboard pan, zoom, select all and delete while focused' },
  { name: 'fitOnMount', type: 'boolean', default: 'false', description: 'Starts fitted to the items; reset() and the 0 key fit again' },
  { name: 'fitPadding', type: 'number', default: '48', description: 'Space around the items when fitting, in px' },
  { name: 'cull', type: 'boolean', default: 'true', description: 'Renders only the items near the view' },
  { name: 'cullMargin', type: 'number', default: '256', description: "How far past the view's edges items are still rendered, in px" },
  { name: 'minimap', type: 'boolean', default: 'false', description: 'A small overview of the items with the view outlined: drag in it to move, wheel to zoom' },
  { name: 'minimapPosition', type: "'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'", default: "'bottom-right'", description: 'Corner of the minimap' },
  { name: 'minimapWidth', type: 'number', default: '200', description: 'Minimap width in px' },
  { name: 'minimapHeight', type: 'number', default: '140', description: 'Minimap height in px' },
  { name: 'label', type: 'string', description: "Accessible name (default: the locale's 'Infinite canvas')" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No panning, zooming, selecting or dragging by the user; the exposed methods still work' },
]

const canvasEvents: EventDef[] = [
  { name: 'update:view', payload: 'InfiniteCanvasView', description: 'The view, once per frame while it changes — powers v-model:view' },
  { name: 'update:selected', payload: '(string | number)[]', description: 'The selected ids, live while a selection box is dragged — powers v-model:selected' },
  { name: 'update:items', payload: 'T[]', description: 'The items with their new positions, when a drag is dropped — powers v-model:items' },
  { name: 'move', payload: 'InfiniteCanvasMove', description: '{ ids, dx, dy } in world units, when a drag is dropped' },
  { name: 'drag', payload: 'InfiniteCanvasMove', description: '{ ids, dx, dy } on every move while items are dragged (to keep attached content, like connectors, following)' },
  { name: 'delete', payload: '(string | number)[]', description: 'The selected ids, on Delete / Backspace; removing them is up to you' },
]

const canvasSlots: SlotDef[] = [
  { name: 'item', scope: '{ item, selected, dragging }', description: 'Draws one item, sized to its w × h at its place' },
  { name: 'default', description: 'World-space content under the items (an SVG of connectors, a background image), positioned in world units' },
  { name: 'overlay', scope: '{ view }', description: 'A screen-space layer over the canvas, pointer-events off (turn them on for your own controls). Re-renders every frame the view moves' },
]

const exposedRows: PropDef[] = [
  { name: 'fit(opts?)', type: 'void', description: 'Fits all the items (or opts.rect, in world units), with opts.padding and an opts.maxZoom cap' },
  { name: 'zoomTo(itemOrId, opts?)', type: 'void', description: 'Fits one item, at most zoom 2 unless opts.maxZoom says otherwise' },
  { name: 'setZoom(zoom, anchor?, opts?)', type: 'void', description: 'Zooms to a level keeping anchor (view px; default the center) still' },
  { name: 'zoomIn(opts?) / zoomOut(opts?)', type: 'void', description: 'Zoom by zoomStep at the center, animated' },
  { name: 'reset(opts?)', type: 'void', description: 'Back home: fitted with fitOnMount, else world 0, 0 at the top-left at zoom 1' },
  { name: 'panTo(point, opts?)', type: 'void', description: 'Centers the view on a world point' },
  { name: 'panBy(dx, dy, opts?)', type: 'void', description: 'Moves the view by screen px' },
  { name: 'setView(view, opts?)', type: 'void', description: 'Sets the whole view (animated unless { animate: false })' },
  { name: 'screenToWorld(clientX, clientY)', type: '{ x, y }', description: "A client point (a pointer event's) in world units" },
  { name: 'getView()', type: 'InfiniteCanvasView', description: 'The view now (mid-animation: where it is)' },
]

const canvasTypes: TypeDef[] = [
  {
    name: 'InfiniteCanvasItem',
    description: 'Extend it with your own fields; #item gets them back',
    fields: [
      { name: 'id', type: 'string | number', required: true, description: 'Unique id' },
      { name: 'x / y', type: 'number', required: true, description: 'Top-left corner, in world units' },
      { name: 'w / h', type: 'number', required: true, description: 'Size, in world units' },
      { name: 'draggable', type: 'boolean', description: "Can be dragged (default: the canvas' draggable)" },
      { name: 'selectable', type: 'boolean', description: 'false: clicks and the selection box skip it' },
      { name: 'label', type: 'string', description: 'Accessible name (default: the id)' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MInfiniteCanvas</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A pannable, zoomable surface with no edges for content you place yourself: whiteboards, node editors, mood
        boards. Give it items with a world position and size (x, y, w, h) and draw each one with the #item slot. The
        wheel zooms at the cursor, a trackpad or two fingers pinch, Space + drag or the middle button pans, a drag on
        empty space draws a selection box (on touch, hold a finger still first), and draggable items snap to the grid.
        Only the items near the view are rendered, so boards with thousands of items stay smooth. Keyboard: arrows pan,
        + / - zoom, 0 goes home, Ctrl/⌘ + A selects all, Escape clears the selection, Delete emits delete, and Tab
        reaches the items. Not an M3 component: a plus built from M3 tokens, and deliberately physical (like maps), so
        nothing mirrors in right-to-left pages.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Mood board"
      description="Draggable photo cards with snap to grid and a dotted background. Drag empty space to select several, then drag one of them to move them all. Delete removes the selection."
      :code="`<MInfiniteCanvas
  v-model:items=&quot;cards&quot;
  v-model:selected=&quot;selected&quot;
  class=&quot;h-80 sm:h-[28rem] w-full rounded-xl&quot;
  draggable
  snap-to-grid
  :grid-size=&quot;24&quot;
  fit-on-mount
  @delete=&quot;remove&quot;
>
  <template #item=&quot;{ item, selected: isSelected, dragging }&quot;>
    <figure
      class=&quot;size-full overflow-hidden rounded-lg bg-surface-container-high transition-shadow&quot;
      :class=&quot;dragging ? 'shadow-elevation-4' : isSelected ? 'shadow-elevation-2 ring-2 ring-primary' : 'shadow-elevation-1'&quot;
    >
      <img :src=&quot;item.src&quot; :alt=&quot;item.label&quot; class=&quot;h-[calc(100%-2.25rem)] w-full object-cover&quot; draggable=&quot;false&quot; />
      <figcaption class=&quot;truncate px-3 py-2 text-label-large text-on-surface&quot;>{{ item.label }}</figcaption>
    </figure>
  </template>
</MInfiniteCanvas>`"
      :script="`import { ref } from 'vue'
import { MInfiniteCanvas, type InfiniteCanvasItem } from '@m3ui-vue/m3ui-vue'

interface Card extends InfiniteCanvasItem { src: string }
const u = (id: string) => \`https://images.unsplash.com/photo-\${id}?w=480&q=70\`
const cards = ref<Card[]>([
  { id: 1, x: 0, y: 0, w: 240, h: 192, label: 'Alpine dawn', src: u('1506905925346-21bda4d32df4') },
  { id: 2, x: 264, y: 48, w: 192, h: 240, label: 'Shoreline', src: u('1507525428034-b723cf961d3e') },
  { id: 3, x: 480, y: 0, w: 240, h: 168, label: 'Night peaks', src: u('1519681393784-d120267933ba') },
  { id: 4, x: 24, y: 216, w: 216, h: 168, label: 'Green valley', src: u('1472214103451-9374bd1c798e') },
  { id: 5, x: 480, y: 192, w: 192, h: 192, label: 'Studio cat', src: u('1518791841217-8f162f1e1131') },
])
const selected = ref<(string | number)[]>([])
function remove(ids: (string | number)[]) {
  cards.value = cards.value.filter((c) => !ids.includes(c.id))
  selected.value = []
}`"
    >
      <MInfiniteCanvas
        v-model:items="cards"
        v-model:selected="moodSelected"
        class="h-80 sm:h-[28rem] w-full rounded-xl"
        draggable
        snap-to-grid
        :grid-size="24"
        fit-on-mount
        @delete="removeCards"
      >
        <template #item="{ item, selected: isSelected, dragging }">
          <figure
            class="size-full overflow-hidden rounded-lg bg-surface-container-high transition-shadow"
            :class="dragging ? 'shadow-elevation-4' : isSelected ? 'shadow-elevation-2 ring-2 ring-primary' : 'shadow-elevation-1'"
          >
            <img :src="item.src" :alt="item.label" class="h-[calc(100%-2.25rem)] w-full object-cover" draggable="false" />
            <figcaption class="truncate px-3 py-2 text-label-large text-on-surface">{{ item.label }}</figcaption>
          </figure>
        </template>
      </MInfiniteCanvas>
    </ComponentDemo>

    <ComponentDemo
      title="Sticky-note whiteboard"
      description="A lined background and panOnDrag: a plain drag pans like a hand tool, Shift + drag selects. A toolbar lives in the #overlay slot, which also gets the view for the zoom readout. Double click empty space (or use the + note button) to drop a note there, placed with screenToWorld."
      :code="`<div ref=&quot;wrap&quot;>
  <MInfiniteCanvas
    ref=&quot;board&quot;
    v-model:items=&quot;notes&quot;
    v-model:selected=&quot;selected&quot;
    class=&quot;h-80 sm:h-[28rem] w-full rounded-xl bg-surface-container-low&quot;
    background=&quot;lines&quot;
    :grid-size=&quot;32&quot;
    draggable
    snap-to-grid
    pan-on-drag
    :double-tap=&quot;false&quot;
    @dblclick=&quot;addAtPointer&quot;
    @delete=&quot;remove&quot;
  >
    <template #item=&quot;{ item, selected: isSelected }&quot;>
      <div
        class=&quot;flex size-full flex-col gap-1 rounded-md p-3&quot;
        :class=&quot;[colors[item.tone], isSelected ? 'shadow-elevation-3 ring-2 ring-primary' : 'shadow-elevation-1']&quot;
      >
        <span class=&quot;text-label-medium opacity-80&quot;>{{ item.author }}</span>
        <p class=&quot;text-body-medium&quot;>{{ item.label }}</p>
      </div>
    </template>
    <template #overlay=&quot;{ view }&quot;>
      <div class=&quot;pointer-events-auto absolute top-3 left-3 flex items-center gap-1 rounded-full bg-surface-container-high p-1 shadow-elevation-2&quot;>
        <MIconButton icon=&quot;remove&quot; label=&quot;Zoom out&quot; @click=&quot;board?.zoomOut()&quot; />
        <span class=&quot;w-12 text-center text-label-large tabular-nums&quot;>{{ Math.round(view.zoom * 100) }}%</span>
        <MIconButton icon=&quot;add&quot; label=&quot;Zoom in&quot; @click=&quot;board?.zoomIn()&quot; />
        <MIconButton icon=&quot;fit_screen&quot; label=&quot;Fit all&quot; @click=&quot;board?.fit()&quot; />
        <MIconButton icon=&quot;note_add&quot; label=&quot;Add a note&quot; variant=&quot;tonal&quot; @click=&quot;addAtCenter&quot; />
      </div>
    </template>
  </MInfiniteCanvas>
</div>`"
      :script="`import { ref } from 'vue'
import { MIconButton, MInfiniteCanvas, type InfiniteCanvasItem } from '@m3ui-vue/m3ui-vue'

interface Note extends InfiniteCanvasItem { author: string; tone: 'yellow' | 'pink' | 'blue' }
const colors = {
  yellow: 'bg-tertiary-container text-on-tertiary-container',
  pink: 'bg-error-container text-on-error-container',
  blue: 'bg-primary-container text-on-primary-container',
}
const board = ref<InstanceType<typeof MInfiniteCanvas>>()
const wrap = ref<HTMLElement>()
const selected = ref<(string | number)[]>([])
const notes = ref<Note[]>([
  { id: 'n1', x: 0, y: 0, w: 192, h: 128, label: 'Onboarding feels long — cut step 3?', author: 'Maya', tone: 'yellow' },
  { id: 'n2', x: 224, y: 32, w: 192, h: 128, label: 'Dark mode for the dashboard', author: 'Leo', tone: 'blue' },
  { id: 'n3', x: 64, y: 192, w: 192, h: 128, label: 'Checkout error on Safari 18', author: 'Ana', tone: 'pink' },
])
let next = 4
function addNote(clientX: number, clientY: number) {
  const p = board.value!.screenToWorld(clientX, clientY)
  const snap = (v: number) => Math.round(v / 32) * 32
  notes.value.push({ id: \`n\${next++}\`, x: snap(p.x - 96), y: snap(p.y - 64), w: 192, h: 128, label: 'New idea', author: 'You', tone: 'yellow' })
}
function addAtPointer(e: MouseEvent) {
  // Items stop their own double clicks; skip the overlay's buttons
  if ((e.target as Element).closest('button')) return
  addNote(e.clientX, e.clientY)
}
function addAtCenter() {
  const r = wrap.value!.getBoundingClientRect()
  addNote(r.left + r.width / 2, r.top + r.height / 2)
}
function remove(ids: (string | number)[]) {
  notes.value = notes.value.filter((n) => !ids.includes(n.id))
  selected.value = []
}`"
    >
      <div ref="boardWrap" class="w-full">
        <MInfiniteCanvas
          ref="board"
          v-model:items="notes"
          v-model:selected="noteSelected"
          class="h-80 sm:h-[28rem] w-full rounded-xl bg-surface-container-low"
          background="lines"
          :grid-size="32"
          draggable
          snap-to-grid
          pan-on-drag
          :double-tap="false"
          @dblclick="addAtPointer"
          @delete="removeNotes"
        >
          <template #item="{ item, selected: isSelected }">
            <div
              class="flex size-full flex-col gap-1 rounded-md p-3"
              :class="[noteColors[item.tone], isSelected ? 'shadow-elevation-3 ring-2 ring-primary' : 'shadow-elevation-1']"
            >
              <span class="text-label-medium opacity-80">{{ item.author }}</span>
              <p class="text-body-medium">{{ item.label }}</p>
            </div>
          </template>
          <template #overlay="{ view }">
            <div class="pointer-events-auto absolute top-3 left-3 flex items-center gap-1 rounded-full bg-surface-container-high p-1 shadow-elevation-2">
              <MIconButton icon="remove" label="Zoom out" @click="board?.zoomOut()" />
              <span class="w-12 text-center text-label-large tabular-nums">{{ Math.round(view.zoom * 100) }}%</span>
              <MIconButton icon="add" label="Zoom in" @click="board?.zoomIn()" />
              <MIconButton icon="fit_screen" label="Fit all" @click="board?.fit()" />
              <MIconButton icon="note_add" label="Add a note" variant="tonal" @click="addAtCenter" />
            </div>
          </template>
        </MInfiniteCanvas>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Node editor with connectors and minimap"
      description="World-space content in the default slot (an SVG of connectors drawn under the items) follows the nodes while they're dragged, thanks to the live drag event. minimap adds the overview; drag in it to move around. For ports you draw wires between, see MConnectionLayer, or MFlow for a full node editor."
      :code="`<MInfiniteCanvas
  v-model:items=&quot;nodes&quot;
  class=&quot;h-80 sm:h-[28rem] w-full rounded-xl bg-surface-container-lowest&quot;
  draggable
  snap-to-grid
  :grid-size=&quot;16&quot;
  minimap
  :minimap-width=&quot;140&quot;
  :minimap-height=&quot;96&quot;
  fit-on-mount
  @drag=&quot;live = $event&quot;
  @move=&quot;live = null&quot;
>
  <svg class=&quot;pointer-events-none absolute overflow-visible&quot; width=&quot;1&quot; height=&quot;1&quot;>
    <path v-for=&quot;(d, i) in paths&quot; :key=&quot;i&quot; :d=&quot;d&quot; fill=&quot;none&quot; class=&quot;stroke-outline&quot; stroke-width=&quot;2&quot; />
  </svg>
  <template #item=&quot;{ item, selected }&quot;>
    <div class=&quot;flex size-full flex-col rounded-lg border bg-surface-container shadow-elevation-1&quot; :class=&quot;selected ? 'border-primary' : 'border-outline-variant'&quot;>
      <div class=&quot;flex items-center gap-2 rounded-t-lg bg-secondary-container px-3 py-1.5 text-label-large text-on-secondary-container&quot;>
        <MIcon :name=&quot;item.icon&quot; :size=&quot;18&quot; /> {{ item.label }}
      </div>
      <div class=&quot;px-3 py-2 text-body-small text-on-surface-variant&quot;>{{ item.detail }}</div>
    </div>
  </template>
</MInfiniteCanvas>`"
      :script="`import { computed, ref } from 'vue'
import { MIcon, MInfiniteCanvas, type InfiniteCanvasItem, type InfiniteCanvasMove } from '@m3ui-vue/m3ui-vue'

interface FlowNode extends InfiniteCanvasItem { icon: string; detail: string }
const nodes = ref<FlowNode[]>([
  { id: 'src', x: 0, y: 64, w: 176, h: 80, label: 'Webhook', icon: 'webhook', detail: 'POST /orders' },
  { id: 'map', x: 256, y: 0, w: 176, h: 80, label: 'Transform', icon: 'transform', detail: 'map → order' },
  { id: 'flt', x: 256, y: 144, w: 176, h: 80, label: 'Filter', icon: 'filter_alt', detail: 'total > 100' },
  { id: 'out', x: 512, y: 64, w: 176, h: 80, label: 'Chat', icon: 'chat', detail: '#sales' },
])
const links = [['src', 'map'], ['src', 'flt'], ['map', 'out'], ['flt', 'out']] as const
// The offset of the nodes being dragged, until they're dropped (then v-model:items has their new place)
const live = ref<InfiniteCanvasMove | null>(null)
function pos(id: string) {
  const n = nodes.value.find((n) => n.id === id)!
  const d = live.value?.ids.includes(id) ? live.value : { dx: 0, dy: 0 }
  return { x: n.x + d.dx, y: n.y + d.dy, w: n.w, h: n.h }
}
const paths = computed(() => links.map(([a, b]) => {
  const s = pos(a)
  const t = pos(b)
  const x1 = s.x + s.w, y1 = s.y + s.h / 2, x2 = t.x, y2 = t.y + t.h / 2
  const c = Math.max(40, (x2 - x1) / 2)
  return \`M\${x1},\${y1} C\${x1 + c},\${y1} \${x2 - c},\${y2} \${x2},\${y2}\`
}))`"
    >
      <MInfiniteCanvas
        v-model:items="nodes"
        class="h-80 sm:h-[28rem] w-full rounded-xl bg-surface-container-lowest"
        draggable
        snap-to-grid
        :grid-size="16"
        minimap
        :minimap-width="140"
        :minimap-height="96"
        fit-on-mount
        @drag="liveDrag = $event"
        @move="liveDrag = null"
      >
        <svg class="pointer-events-none absolute overflow-visible" width="1" height="1">
          <path v-for="(d, i) in paths" :key="i" :d="d" fill="none" class="stroke-outline" stroke-width="2" />
        </svg>
        <template #item="{ item, selected }">
          <div class="flex size-full flex-col rounded-lg border bg-surface-container shadow-elevation-1" :class="selected ? 'border-primary' : 'border-outline-variant'">
            <div class="flex items-center gap-2 rounded-t-lg bg-secondary-container px-3 py-1.5 text-label-large text-on-secondary-container">
              <MIcon :name="item.icon" :size="18" /> {{ item.label }}
            </div>
            <div class="px-3 py-2 text-body-small text-on-surface-variant">{{ item.detail }}</div>
          </div>
        </template>
      </MInfiniteCanvas>
    </ComponentDemo>

    <ComponentDemo
      title="Ten thousand items"
      description="A 100 × 100 grid of tiles. With cull (the default) only the tiles near the view are in the DOM, so pan and zoom stay smooth. A minZoom of 0.5 and a tighter cullMargin keep a few hundred tiles rendered at most, which a phone handles easily: zooming all the way out would put all ten thousand on screen at once."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MInfiniteCanvas
    ref=&quot;canvas&quot;
    :items=&quot;tiles&quot;
    class=&quot;h-96 w-full rounded-xl&quot;
    :min-zoom=&quot;0.5&quot;
    :cull-margin=&quot;96&quot;
    label=&quot;Tile grid&quot;
  >
    <template #item=&quot;{ item, selected }&quot;>
      <div class=&quot;grid size-full place-items-center rounded-sm text-label-small&quot; :class=&quot;selected ? 'bg-primary text-on-primary' : item.tone&quot;>
        {{ item.id }}
      </div>
    </template>
  </MInfiniteCanvas>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;my_location&quot; @click=&quot;canvas?.zoomTo(5050)&quot;>Go to #5050</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;south_east&quot; @click=&quot;canvas?.zoomTo(9999)&quot;>Go to #9999</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;home&quot; @click=&quot;canvas?.reset()&quot;>Home</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MInfiniteCanvas } from '@m3ui-vue/m3ui-vue'

const tones = [
  'bg-primary-container text-on-primary-container',
  'bg-secondary-container text-on-secondary-container',
  'bg-tertiary-container text-on-tertiary-container',
  'bg-surface-container-highest text-on-surface',
]
const tiles = Array.from({ length: 10000 }, (_, i) => ({
  id: i, x: (i % 100) * 72, y: Math.floor(i / 100) * 72, w: 64, h: 64, label: \`Tile \${i}\`, tone: tones[(i * 7) % 4]!,
}))
const canvas = ref<InstanceType<typeof MInfiniteCanvas>>()`"
    >
      <div class="flex w-full flex-col gap-3">
        <MInfiniteCanvas
          ref="tilesCanvas"
          :items="tiles"
          class="h-96 w-full rounded-xl"
          :min-zoom="0.5"
          :cull-margin="96"
          label="Tile grid"
        >
          <template #item="{ item, selected }">
            <div class="grid size-full place-items-center rounded-sm text-label-small" :class="selected ? 'bg-primary text-on-primary' : item.tone">
              {{ item.id }}
            </div>
          </template>
        </MInfiniteCanvas>
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="my_location" @click="tilesCanvas?.zoomTo(5050)">Go to #5050</MButton>
          <MButton variant="text" icon="south_east" @click="tilesCanvas?.zoomTo(9999)">Go to #9999</MButton>
          <MButton variant="text" icon="home" @click="tilesCanvas?.reset()">Home</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Read-only floor overview"
      description="selectable=false, background=&quot;none&quot; and wheel=&quot;pan&quot; turn it into a pure viewer: the wheel scrolls the board (Ctrl/⌘ + wheel or a pinch zooms), and zoomTo flies to a room picked from the list."
      :code="`<div class=&quot;grid w-full gap-3 md:grid-cols-[14rem_1fr]&quot;>
  <MList>
    <MListItem
      v-for=&quot;r in rooms&quot;
      :key=&quot;r.id&quot;
      clickable
      icon=&quot;meeting_room&quot;
      :title=&quot;r.label&quot;
      :subtitle=&quot;\`\${r.seats} seats\`&quot;
      @click=&quot;floor?.zoomTo(r.id)&quot;
    />
  </MList>
  <MInfiniteCanvas
    ref=&quot;floor&quot;
    :items=&quot;rooms&quot;
    class=&quot;h-80 rounded-xl bg-surface-container&quot;
    background=&quot;none&quot;
    wheel=&quot;pan&quot;
    :selectable=&quot;false&quot;
    fit-on-mount
    label=&quot;Office floor&quot;
  >
    <template #item=&quot;{ item }&quot;>
      <div class=&quot;flex size-full flex-col justify-end rounded-lg border-2 border-outline-variant bg-surface p-3&quot;>
        <span class=&quot;text-title-small text-on-surface&quot;>{{ item.label }}</span>
        <span class=&quot;text-body-small text-on-surface-variant&quot;>{{ item.seats }} seats</span>
      </div>
    </template>
  </MInfiniteCanvas>
</div>`"
      :script="`import { ref } from 'vue'
import { MInfiniteCanvas, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const rooms = [
  { id: 'atrium', x: 0, y: 0, w: 480, h: 240, label: 'Atrium', seats: 60 },
  { id: 'focus', x: 504, y: 0, w: 160, h: 112, label: 'Focus room', seats: 4 },
  { id: 'board', x: 504, y: 128, w: 160, h: 112, label: 'Boardroom', seats: 12 },
  { id: 'lab', x: 0, y: 264, w: 664, h: 160, label: 'Prototype lab', seats: 24 },
]
const floor = ref<InstanceType<typeof MInfiniteCanvas>>()`"
    >
      <div class="grid w-full gap-3 md:grid-cols-[14rem_1fr]">
        <MList>
          <MListItem
            v-for="r in rooms"
            :key="r.id"
            clickable
            icon="meeting_room"
            :title="r.label"
            :subtitle="`${r.seats} seats`"
            @click="floor?.zoomTo(r.id)"
          />
        </MList>
        <MInfiniteCanvas
          ref="floor"
          :items="rooms"
          class="h-80 rounded-xl bg-surface-container"
          background="none"
          wheel="pan"
          :selectable="false"
          fit-on-mount
          label="Office floor"
        >
          <template #item="{ item }">
            <div class="flex size-full flex-col justify-end rounded-lg border-2 border-outline-variant bg-surface p-3">
              <span class="text-title-small text-on-surface">{{ item.label }}</span>
              <span class="text-body-small text-on-surface-variant">{{ item.seats }} seats</span>
            </div>
          </template>
        </MInfiniteCanvas>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="canvasProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="canvasEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="canvasSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed methods</h3>
    <PropsTable :props="exposedRows" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="canvasTypes" />

    <ComponentPager current="MInfiniteCanvas" />
  </div>
</template>
