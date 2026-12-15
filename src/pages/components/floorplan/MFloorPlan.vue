<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAvatar, MButton, MContextMenu, MIcon, MIconButton, MMenuItem, MSegmentedButton, MSwitch, MTextField, useFullscreen, useToast } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, MFloorPlanLegend, MFloorPlanToolbar, type FloorArea, type FloorDecor, type FloorMerge, type FloorStatus, type FloorTable, type FloorWall } from '@m3ui-vue/m3ui-vue'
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
import AdaptiveFrame from '@/components/demos/AdaptiveFrame.vue'

const toast = useToast()
const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 120, y: 110, shape: 'round', seats: 4, status: 'occupied', badge: '35′' },
  { id: 2, label: '2', x: 300, y: 110, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 480, y: 110, shape: 'round', seats: 2, status: 'reserved' },
  { id: 4, label: '4', x: 140, y: 320, shape: 'rect', seats: 6, status: 'bill', badge: '$84' },
  { id: 5, label: '5', x: 380, y: 320, shape: 'square', seats: 4 },
  { id: 6, label: '6', x: 500, y: 320, shape: 'square', seats: 4, status: 'occupied', badge: '12′' },
  { id: 7, label: 'Bar', x: 800, y: 300, shape: 'rect', width: 260, height: 60, seats: 0 },
  { id: 8, label: '8', x: 760, y: 110, shape: 'square', seats: 2 },
  { id: 9, label: '9', x: 880, y: 110, shape: 'square', seats: 2, status: 'free' },
])
const merges = ref<FloorMerge[]>([{ id: 'm1', tables: [5, 6], label: '5 + 6' }])
const statuses: Record<string, FloorStatus> = {
  free: { label: 'Free', color: 'surface' },
  occupied: { label: 'Seated', color: 'primary', icon: 'restaurant' },
  bill: { label: 'Bill requested', color: 'tertiary', icon: 'receipt_long' },
  reserved: { label: 'Reserved', color: 'secondary', icon: 'event' },
}
const order = ['free', 'occupied', 'bill', 'reserved']
// Service: a tap moves a table to its next status
function open(t: FloorTable) {
  const next = order[(order.indexOf(t.status ?? 'free') + 1) % order.length]!
  tables.value = tables.value.map((x) => (x.id === t.id ? { ...x, status: next, badge: next === 'free' ? undefined : x.badge } : x))
}
const service = ref<InstanceType<typeof MFloorPlan>>()
// ── On a phone ──
const phoneRoom = ref<FloorTable[]>(tables.value.map((t) => ({ ...t })))
const phonePlan = ref<InstanceType<typeof MFloorPlan>>()
const phoneMin = ref(true)

// ── Fitting a box, merge labels and actions ──
const fitRoom = ref<FloorTable[]>(tables.value.map((t) => ({ ...t })))
const fitMerges = ref<FloorMerge[]>([{ id: 'm1', tables: [5, 6], label: '5 + 6' }, { id: 'm2', tables: [8, 9], label: 'Window' }])
const fitPlan = ref<InstanceType<typeof MFloorPlan>>()
const fitMode = ref<'width' | 'contain'>('contain')
const fitModes = [{ value: 'width', label: 'width' }, { value: 'contain', label: 'contain' }]
const fitCap = ref(true)
const labelPlace = ref<'border' | 'outside' | 'inside'>('outside')
const labelPlaces = [{ value: 'border', label: 'border' }, { value: 'outside', label: 'outside' }, { value: 'inside', label: 'inside' }]
function renameMerge(m: FloorMerge) {
  fitMerges.value = fitMerges.value.map((x) => (x.id === m.id ? { ...x, label: x.label?.endsWith('★') ? x.label.slice(0, -2) : `${x.label} ★` } : x))
}
function splitMerge(m: FloorMerge, close: () => void) {
  close()
  fitPlan.value?.split(m.id)
  toast.info(`Split ${m.label}`)
}
function openOnPhone(t: FloorTable) {
  const next = order[(order.indexOf(t.status ?? 'free') + 1) % order.length]!
  phoneRoom.value = phoneRoom.value.map((x) => (x.id === t.id ? { ...x, status: next, badge: next === 'free' ? undefined : x.badge } : x))
}
const serviceHighlight = ref<(string | number)[] | null>(null)
// ── Finding a table, quick actions ──
const finder = ref<InstanceType<typeof MFloorPlan>>()
const findRoom = ref<FloorTable[]>(tables.value.map((t) => ({ ...t })))
const query = ref('')
const found = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? findRoom.value.filter((t) => t.label.toLowerCase().includes(q)).map((t) => t.id) : null
})
function findFirst() {
  const id = found.value?.[0]
  if (id !== undefined) finder.value?.focusTable(id)
}
const menu = ref<InstanceType<typeof MContextMenu>>()
const menuTable = ref<FloorTable | null>(null)
function onTableMenu(t: FloorTable, e: MouseEvent) {
  menuTable.value = t
  menu.value?.showAt(e.clientX, e.clientY)
}
function setStatus(status?: string) {
  findRoom.value = findRoom.value.map((x) => (x.id === menuTable.value?.id ? { ...x, status, badge: status ? x.badge : undefined } : x))
}
// ── Lining up and locking ──
const arrangePlan = ref<InstanceType<typeof MFloorPlan>>()
const lineup = ref<FloorTable[]>([
  { id: 'a', label: '1', x: 150, y: 130, shape: 'round', seats: 4 },
  { id: 'b', label: '2', x: 330, y: 160, shape: 'round', seats: 4 },
  { id: 'c', label: '3', x: 470, y: 120, shape: 'round', seats: 4 },
  { id: 'd', label: '4', x: 160, y: 380, shape: 'square', seats: 4 },
  { id: 'e', label: '5', x: 420, y: 400, shape: 'square', seats: 4 },
  { id: 'bar', label: 'Bar', x: 820, y: 300, shape: 'rect', width: 260, height: 60, seats: 0, locked: true },
])
const lineupSel = ref<(string | number)[]>([])
// ── Service: carrying a party to another table, and seats ──
const party = ref<FloorTable[]>([
  { id: 'a', label: 'A', x: 140, y: 150, shape: 'rect', seats: 6, status: 'occupied', badge: '$48', activeSeats: [1, 2, 4] },
  { id: 'b', label: 'B', x: 400, y: 150, shape: 'round', seats: 4 },
  { id: 'c', label: 'C', x: 620, y: 150, shape: 'round', seats: 4, status: 'reserved' },
  { id: 'd', label: 'D', x: 860, y: 150, shape: 'square', seats: 4 },
])
function onTransfer(from: FloorTable, to: FloorTable) {
  party.value = party.value.map((t) =>
    t.id === to.id ? { ...t, status: from.status, badge: from.badge, activeSeats: from.activeSeats?.filter((n) => n <= (t.seats ?? 0)) }
    : t.id === from.id ? { ...t, status: undefined, badge: undefined, activeSeats: [] } : t)
  toast.success(`Table ${from.label}'s party moved to ${to.label}`)
}
function onSeat(t: FloorTable, seat: number) {
  party.value = party.value.map((x) => (x.id === t.id ? { ...x, activeSeats: x.activeSeats?.includes(seat) ? x.activeSeats.filter((n) => n !== seat) : [...(x.activeSeats ?? []), seat] } : x))
}
const canTransfer = (_: FloorTable, to: FloorTable) => (to.status ? `Table ${to.label} isn't free` : true)

// ── Zoom, shapes, measures and export ──
const bigPlan = ref<InstanceType<typeof MFloorPlan>>()
const bigTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 200, y: 200, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 380, y: 200, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 230, y: 470, shape: 'rect', seats: 6 },
  { id: 4, label: '4', x: 300, y: 500, shape: 'square', seats: 4 },
  { id: 5, label: '5', x: 1000, y: 260, shape: 'square', seats: 2 },
])
// An L-shaped dining room and a terrace, in centimeters
const bigAreas = ref<FloorArea[]>([
  { id: 'hall', label: 'Dining', x: 80, y: 80, width: 700, height: 600, color: 'secondary', points: [[80, 80], [780, 80], [780, 340], [480, 340], [480, 680], [80, 680]] },
  { id: 'terrace', label: 'Terrace', x: 860, y: 80, width: 340, height: 360, color: 'tertiary' },
])
const bigWalls = ref<FloorWall[]>([{ id: 'w', points: [[60, 60], [800, 60], [800, 360], [500, 360], [500, 700], [60, 700], [60, 60]] }])
const bigDecor = ref<FloorDecor[]>([{ id: 'd', kind: 'door', x: 280, y: 700 }, { id: 'v', kind: 'window', x: 60, y: 300, rotation: 90, width: 120 }])
const bigTool = ref<'select' | 'wall' | 'area' | 'polygon'>('select')
const bigZoom = ref(1)
const { isFullscreen: bigFull } = useFullscreen()
// A faint blueprint to trace over (any image URL works)
const blueprint = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><g fill="none" stroke="#3b6ea5" stroke-width="2"><path d="M60 60H800V360H500V700H60Z"/><path d="M840 60H1180V460H840Z" stroke-dasharray="10 6"/><path d="M60 300h-30M60 420h-30" /></g><g fill="#3b6ea5" font-family="sans-serif" font-size="22"><text x="120" y="120">DINING 7.4 × 6.4 m</text><text x="880" y="110">TERRACE</text></g></svg>')}`
const showBlueprint = ref(true)
function download(name: string, blob: Blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
const exportSvg = () => download('floor-plan.svg', new Blob([bigPlan.value!.toSVG()], { type: 'image/svg+xml' }))
const exportPng = async () => download('floor-plan.png', await bigPlan.value!.toPNG(2))

// ── Your units: tables kept as cells ──
const cellsTables = ref<FloorTable[]>([
  { id: 'x', label: 'X', x: 0, y: 0, shape: 'square', seats: 0, width: 60, height: 60 },
  { id: 'y', label: 'Y', x: 3, y: 1, shape: 'round', seats: 0, width: 60, height: 60 },
])


// Editing
const layout = ref<FloorTable[]>(tables.value.map(({ status: _, badge: __, ...t }) => t))
const selection = ref<(string | number)[]>([])
const grid = ref(true)

// ── A plan of cells: snapping and picking, to play with ──────────────────────────────────────────────────
// The floor as a canvas
const canvasDrag = ref<'select' | 'pan'>('pan')
const canvasFitSelect = ref(false)
const canvasEditing = ref(true)
const canvasSelection = ref<(string | number)[]>([])
const canvasTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 150, y: 150, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 330, y: 150, shape: 'square', seats: 4 },
  { id: 3, label: '3', x: 510, y: 150, shape: 'square', seats: 4 },
  { id: 4, label: '4', x: 150, y: 390, shape: 'rect', seats: 6 },
  { id: 5, label: '5', x: 390, y: 390, shape: 'rect', seats: 6 },
  { id: 6, label: '6', x: 750, y: 270, shape: 'round', seats: 8 },
  { id: 7, label: '7', x: 870, y: 480, shape: 'square', seats: 2 },
])
const cellPlan = ref<InstanceType<typeof MFloorPlan>>()
const cellSize = ref(60)
const cellSnap = ref<'point' | 'cell'>('cell')
const cellPick = ref<'none' | 'multiple'>('multiple')
const cellDots = ref(true)
const cellSub = ref(1)
const cellResize = ref<'grid' | 'subgrid' | 'free'>('grid')
const cellSelection = ref<(string | number)[]>([])
const cellMerges = ref<FloorMerge[]>([])
const cellWalls = ref<FloorWall[]>([{ id: 'w', points: [[0, 240], [240, 240], [240, 360]], thickness: 6 }])
// Tables start in the middle of the cells of a 60 grid; change the grid or the snap and drag them to see where they land
const cellTables = ref<FloorTable[]>([
  { id: 'A', label: 'A', x: 90, y: 90, shape: 'square', seats: 0, width: 48, height: 48 },
  { id: 'B', label: 'B', x: 210, y: 90, shape: 'square', seats: 0, width: 48, height: 48 },
  { id: 'C', label: 'C', x: 390, y: 150, shape: 'square', seats: 0, width: 48, height: 48 },
  { id: 'D', label: 'D', x: 510, y: 270, shape: 'round', seats: 0, width: 48, height: 48 },
])
function mergeCells() {
  const m = cellPlan.value?.merge(cellSelection.value)
  if (m) cellSelection.value = []
}

// The whole room: zones, walls and decor
const room = ref<FloorTable[]>([
  { id: 1, label: '1', x: 160, y: 170, shape: 'round', seats: 4, status: 'occupied' },
  { id: 2, label: '2', x: 330, y: 170, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 250, y: 420, shape: 'rect', seats: 6, status: 'reserved' },
  { id: 4, label: '4', x: 720, y: 170, shape: 'square', seats: 2 },
  { id: 5, label: '5', x: 860, y: 170, shape: 'square', seats: 2, status: 'bill' },
])
const areas = ref<FloorArea[]>([
  { id: 'hall', label: 'Main hall', x: 40, y: 60, width: 520, height: 480, color: 'secondary' },
  { id: 'terrace', label: 'Terrace', x: 620, y: 60, width: 340, height: 260, color: 'tertiary' },
])
const walls = ref<FloorWall[]>([
  { id: 'w1', points: [[30, 30], [580, 30], [580, 560], [30, 560], [30, 30]] },
  { id: 'w2', points: [[580, 340], [980, 340]], thickness: 4 },
])
const decor = ref<FloorDecor[]>([
  { id: 'door', kind: 'door', x: 300, y: 560 },
  { id: 'win', kind: 'window', x: 300, y: 30 },
  { id: 'win2', kind: 'window', x: 30, y: 300, rotation: 90 },
  { id: 'door2', kind: 'door', x: 580, y: 450, rotation: 90, flip: true },
  { id: 'p1', kind: 'plant', x: 520, y: 100 },
  { id: 'col', kind: 'column', x: 400, y: 300 },
  { id: 'reg', kind: 'register', x: 700, y: 460 },
  { id: 'wc', kind: 'restroom', x: 880, y: 460 },
  { id: 'kit', kind: 'kitchen', x: 790, y: 460 },
  { id: 'lbl', kind: 'label', x: 790, y: 520, label: 'Back of house' },
])
const tool = ref<'select' | 'wall' | 'area'>('select')
const editRoom = ref(true)

// Your own decor kinds, slots and merging
const custom = ref<InstanceType<typeof MFloorPlan>>()
const customTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 200, y: 200, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 380, y: 200, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 560, y: 200, shape: 'round', seats: 4, status: 'reserved' },
  { id: 4, label: '4', x: 290, y: 420, shape: 'rect', seats: 6 },
])
const customDecor = ref<FloorDecor[]>([
  { id: 'tv', kind: 'tv', x: 500, y: 20 },
  { id: 'aq', kind: 'aquarium', x: 800, y: 300 },
  { id: 'door', kind: 'door', x: 500, y: 580 },
])
const customMerges = ref<FloorMerge[]>([])
const customSelection = ref<(string | number)[]>([])
const customKinds = {
  tv: { label: 'TV', icon: 'tv', width: 90, height: 14, shape: 'bar' as const, color: '#263238' },
  aquarium: { label: 'Aquarium', width: 120, height: 50 },
}
const refuse3 = (ids: (string | number)[]) => (ids.includes(3) ? 'Table 3 is booked' : true)
const customWalls = [{ id: 'w', points: [[20, 20], [980, 20], [980, 580], [20, 580], [20, 20]] as [number, number][] }]

const props: PropDef[] = [
  { name: 'v-model:tables', type: 'FloorTable[]', default: '[]', description: 'The tables, in plan units' },
  { name: 'v-model:merges', type: 'FloorMerge[]', default: '[]', description: 'Tables joined together, drawn as one group with an outline and its label' },
  { name: 'v-model:selection', type: '(string | number)[]', default: '[]', description: 'Selected tables: while editing (Shift or Ctrl adds), or in service with selectable' },
  { name: 'v-model:picked', type: 'FloorPick', default: 'null', description: 'Editing: the zone, wall (and its corner) or decor picked ({ kind, id, vertex? }), for an inspector of your own' },
  { name: 'selectable', type: "'none' | 'single' | 'multiple'", default: "'none'", description: "Outside editing, what a click on a table selects (multiple toggles; then merge() joins them). While editing, 'multiple' keeps a click toggling tables in the selection and a drag moves the table pressed on its own, to bring the tables being merged together" },
  { name: 'canMerge', type: '(ids) => boolean | string', default: '—', description: 'Refuses a merge with false or a reason (merge-refused carries it)' },
  { name: 'dragMerged', type: 'boolean', default: 'false', description: 'Dragging or nudging a merged table moves its whole merge with it' },
  { name: 'rotatable', type: "boolean | ('table' | 'decor')[]", default: 'true', description: "What the turning handle turns: everything, nothing, or only these kinds (['decor'] when your app keeps no tables' angles)" },
  { name: 'resizable', type: 'boolean', default: 'true', description: "The handle at the selected table's corner that resizes it, about its middle (a circle stays a circle; Shift lets a round table become an oval)" },
  { name: 'resizeSnap', type: "'grid' | 'subgrid' | 'free'", default: "'free'", description: "How the resize handles of tables and decor step: whole grid squares, the subgrid's step, or not at all. The change steps, not the size, so a table a little smaller than its square keeps that margin" },
  { name: 'cellSize', type: 'number', default: '—', description: "Tables by cell: their x / y are a column and a row (whole numbers from 0), each cell this many plan units; drawn in the middle of their cell (one bigger than a cell starts at its cell's corner and covers the next ones), stepping a cell at a time, and given back in cells everywhere" },
  { name: 'tableOrigin', type: "'center' | 'corner'", default: "'center'", description: "Which point of a table x / y name: its middle, or its top-left corner (unturned)" },
  { name: 'fit', type: "'width' | 'contain' | 'none'", default: "'width'", description: "How the scale comes from the component's box. 'width': from its width, and the box takes the plan's proportions. 'contain': the box keeps its own size (the width it gets and the height of your CSS or viewHeight) and the whole plan fits inside. 'none': scale 1. Then held between minScale and maxScale; the user's zoom multiplies it. The zoom buttons sit on the box's corner, the floor (and the grid while editing) fills the box, and the plan's real edge is marked when there's floor around it" },
  { name: 'maxScale', type: 'number', default: '—', description: 'The largest scale the fit may give (px per plan unit): past it the plan is drawn at maxScale, placed by align, with floor around it; the box keeps all its room' },
  { name: 'viewHeight', type: "number | string | 'auto'", default: '—', description: "The box's height when your CSS doesn't give one: px, a CSS length, or 'auto' (the plan's height at its final scale). With fit 'contain' / 'none' and no height anywhere it's 'auto'" },
  { name: 'align', type: "'center' | 'start'", default: "'center'", description: 'Where the plan sits when the box has room around it' },
  { name: 'mergeLabelPlacement', type: "'border' | 'outside' | 'inside'", default: "'border'", description: "Where a merge's label goes: on its outline's top edge, above it (below when there's no room above), or inside its top corner. Drawn over the tables, kept in sight while any of the merge is; only the pill takes a pointer" },
  { name: 'minScale', type: 'number', default: '—', description: "The smallest scale the plan is drawn at, in px per plan unit (0.6 suits a phone). When fitting it to the component's width would draw it smaller, it is drawn at this scale and pans instead: a drag on empty floor (outside editing, or with a finger) or on a table in service, the wheel, a middle-button drag; with a finger a sideways drag pans and an upright one scrolls the page. The component is then as tall as the plan at this scale (a height of yours wins, and the plan pans up and down too). Arrows, Home / End and focusTable bring a table out of view into it. It's where the plan starts, not a floor: with zoomable, zoom 1 is minScale and the user can still zoom out below 1 to the whole plan (buttons, wheel, pinch), and the whole-plan button goes there. Default: the plan always fits the width" },
  { name: 'zoomable / maxZoom / zoomControls', type: 'boolean / number / boolean', default: 'false / 4 / true', description: 'Zoom and pan: Ctrl + wheel or a pinch zooms, the wheel, two fingers, a middle-button drag or (outside editing, or with a finger and the select tool) a drag on empty floor pans; + / − / whole plan buttons in a compact pill (tooltips to the left, above the measure labels), which move the view on a spring (the wheel and a pinch follow the hand at once). v-model:zoom holds the level. Zoomed in, dragging near the view\'s edge scrolls it' },
  { name: 'backgroundImage / backgroundBox / backgroundOpacity', type: 'string / { x, y, width, height } / number', default: '— / the whole plan / 0.5', description: 'An image under everything (a scanned floor plan to trace over), in plan units' },
  { name: 'transferable / canTransfer', type: 'boolean / (from, to) => boolean | string', default: 'false / —', description: "In service, a table carried onto another emits transfer (a mouse drags; a finger holds it down first); canTransfer refuses with false or a reason (transfer-refused)" },
  { name: 'overlap', type: "'allow' | 'warn' | 'prevent'", default: "'warn'", description: 'Tables on top of each other while editing: outlined, also refused (a move or resize that would cause it is undone), or ignored' },
  { name: 'seatNumbers', type: 'boolean', default: 'false', description: 'Numbers the chairs (from the top-left, clockwise); in service a click on one emits seat-click' },
  { name: 'measure', type: '{ unit, per, decimals?, step? }', default: '—', description: "Real lengths: per plan units make one unit. While editing, the picked wall's or zone's sides, the wall being drawn and the picked table's or decor's size are labeled; MFloorPlanInspector's sizes are in the unit, step its fields' step (default: the smallest the decimals show). Cells work too: { unit: 'cells', per: 60, decimals: 1, step: 0.5 }" },
  { name: 'decorKinds', type: 'Record<string, FloorDecorKind>', default: '—', description: "Decor kinds of yours ({ label, icon, width, height, shape: 'box' | 'round' | 'bar' | 'door' | 'window' | 'text', color }), or the built-in ones restyled. door draws an opening with its leaf and swing, window a framed pane; both cut the wall under them" },
  { name: 'v-model:areas', type: 'FloorArea[]', default: '[]', description: 'Zones behind the tables (hall, terrace, VIP): { id, label?, x, y, width, height, color? }. Editing: drag to move, any corner to resize' },
  { name: 'v-model:walls', type: 'FloorWall[]', default: '[]', description: 'Walls through their points ({ id, points, thickness? }). Editing: drag a wall or, once picked, a corner; double-click adds a corner, Delete removes the picked one. Corners land on the plan\'s edges and corners nearby, and walls stop at the edges' },
  { name: 'v-model:decor', type: 'FloorDecor[]', default: '[]', description: 'Doors, windows, plants, columns, restroom, kitchen, register, stairs, text, and kinds of yours; editing drags, resizes (by the corner, along the item\'s own axes when turned, the opposite corner staying put) and turns them (handle)' },
  { name: 'v-model:tool', type: "'select' | 'wall' | 'area' | 'polygon'", default: "'select'", description: 'Editing: select moves things (a drag on empty floor pans and Shift + drag selects tables, see floorDrag; Delete removes a picked zone, wall or decor); wall draws one corner per click (double-click or Enter ends, Escape cancels, undo takes back the last corner), joining other walls\' corners nearby; a finger places a corner where it lifts, the next side following it, and a tap on the last corner ends the wall; area drags out a zone; polygon draws a zone of any shape (click its first corner, double-click or Enter to close it)' },
  { name: 'statuses', type: 'Record<string, FloorStatus>', default: 'free, occupied, bill, reserved', description: 'Your statuses: a color (an M3 role like primary or tertiary, or any CSS color), an icon, a name' },
  { name: 'editable', type: 'boolean', default: 'false', description: 'Drag tables (several when selected; by touch, hold one down to add it), turn them by the handle, nudge with the arrows (Shift: 5 steps); Delete, Ctrl+D duplicates, Ctrl+C / Ctrl+V copy and paste at the pointer, Ctrl+A selects all, R / Shift+R turn 15°, Escape lets go, Ctrl+Z / Ctrl+Shift+Z undo and redo. A drag on empty floor selects tables (Shift adds, Ctrl / ⌘ toggles)' },
  { name: 'width / height', type: 'number', default: '1000 / 600', description: "The plan's size in plan units; it scales to the component's width (not below minScale)" },
  { name: 'grid', type: 'number', default: '10', description: 'Snapping step in plan units (0: none)' },
  { name: 'showGrid', type: "boolean | 'always'", default: 'true', description: "Dots on the grid points: while editing (true), also in service ('always': the room drawn on its tiles), or never" },
  { name: 'floorDrag', type: "'pan' | 'select'", default: "'pan'", description: "What a drag on empty floor does while editing with the select tool. 'pan', as a canvas and as MFlow: a drag pans the view (zoomed in, or drawn at minScale; with the whole plan in view there's nothing to pan: see fitDragSelect), Shift + drag selects tables with a rectangle (adding; Ctrl / ⌘ toggles), a finger held still for a moment then dragged selects too (a dot shows when it's ready). 'select' (the default before 2.2.0): a mouse drag selects with a rectangle, a finger pans. A click or tap on the floor deselects; the cursor grabs where a drag would pan" },
  { name: 'v-model:fullscreen', type: 'boolean', default: '—', description: "Bound, a fullscreen button joins the zoom pill (after a divider) and flips it. The plan doesn't go fullscreen itself, which would leave a toolbar or inspector beside it out: your app decides what grows, e.g. with useFullscreen(). Unbound, no button" },
  { name: 'fitDragSelect', type: 'boolean', default: 'false', description: "With floorDrag 'pan' and the whole plan in view (nothing to pan), a plain mouse drag on the floor selects with a rectangle instead of doing nothing. Zoomed in, it pans again" },
  { name: 'subgrid', type: 'number', default: '1', description: 'Snapping steps per grid square for walls, zones and decor: 2 puts them on the points and halfway between them, drawn as smaller dots (tables keep to the grid; arrows on a picked zone, wall or decor move by this step)' },
  { name: 'tableSnap', type: "'point' | 'cell'", default: "'point'", description: "Where a table's middle snaps: a grid point, or with 'cell' the middle of a grid square, so tables sit in the squares between the points and step a square at a time while walls, zones and decor snap to the points (a plan of cells)" },
  { name: 'chairs', type: 'boolean', default: 'true', description: 'Draw chairs from seats' },
  { name: 'guides', type: 'boolean', default: 'false', description: "While a table is dragged, guide lines show where its edges or middle line up with another table's, and it snaps to them (that axis then keeps the guide's position instead of the grid's). Not with cellSize" },
  { name: 'v-model:highlight', type: '(string | number)[] | null', default: 'null', description: 'Tables to emphasize (a search, a section, a status picked in MFloorPlanLegend): the rest are dimmed' },
  { name: 'label', type: 'string', default: 'locale', description: 'Accessible name' },
]
const events: EventDef[] = [
  { name: 'table-click', payload: 'FloorTable, MouseEvent | KeyboardEvent', description: 'A table clicked or opened with Enter (not after a drag)' },
  { name: 'move', payload: '{ id, x, y }[]', description: 'Tables moved by a drag or the arrows: save their positions (in your units: cells with cellSize)' },
  { name: 'transfer / transfer-refused', payload: 'from, to (, reason)', description: "A table carried onto another in service (transferable): move its party; or canTransfer said no" },
  { name: 'seat-click', payload: 'FloorTable, seat, MouseEvent', description: 'A chair clicked in service, with seatNumbers (seats count from 1)' },
  { name: 'merge / split', payload: 'FloorMerge', description: 'Tables merged or a merge split, by merge() / split() (call your API here)' },
  { name: 'merge-refused', payload: 'ids, reason', description: 'canMerge said no' },
  { name: 'table-contextmenu', payload: 'FloorTable, MouseEvent', description: "A right click on a table, or (outside editing, without transferable) a finger held on it: open a menu of quick actions at the event's position. The browser's own menu stays closed while you listen" },
]
const exposed: PropDef[] = [
  { name: 'context', type: 'FloorPlanContext', description: "Everything useFloorPlan() returns, zoom included (zoom, zoomIn(), zoomOut(), fitView(), canZoomIn / canZoomOut / canFit): pass the plan's ref to MFloorPlanToolbar / MFloorPlanInspector outside it, or to useFloorPlanContext() for controls of your own" },
  { name: 'merge(ids?, label?) / split(idOrTable)', type: 'function', description: 'Merge tables (default: the selection, plus what they are merged with) / split a merge' },
  { name: 'addTable(t?) / addDecor(kind, d?) / update(kind, id, patch)', type: 'function', description: 'Add and change items, each an undo step' },
  { name: 'removeSelected() / removeTables(ids) / duplicate()', type: 'function', description: 'What Delete and Ctrl+D do' },
  { name: 'undo() / redo() / canUndo / canRedo', type: 'function / ComputedRef', description: "The history of the plan's own edits" },
  { name: 'zoomTo(z, px?, py?, animate?) / centerOn(x, y, z?)', type: 'function', description: "Zoom to a level keeping a point of the view in place (at once, or on a spring with animate, as the + / − buttons do); center the view on a plan point (on a spring). The spring is the app's motion scheme's, and nothing is laid out again until it settles; with reduced motion they jump" },
  { name: 'toSVG() / toPNG(pixelRatio?)', type: 'function', description: 'The plan as a standalone SVG string (theme colors resolved; icons left out) or a PNG Blob' },
  { name: 'focusTable(id, { zoom? }?)', type: 'function', description: 'Points a table out: zoomed in on it (with zoomable; to zoom, or at least 2×; with minScale, brought into view when it is out of it), the view springs there; a pulse around it, the focus. Resolves to the table, or null' },
  { name: "align(edge, ids?) / distribute('x' | 'y', ids?)", type: 'function', description: "Line tables up (left, center, right, top, middle, bottom of their turned boxes) / space three or more evenly; default the selection; locked tables stay put. The toolbar's Arrange menu" },
  { name: 'copy() / paste(at?)', type: 'function', description: 'Copy the selected tables or the picked zone or decor / paste centered on a plan point (default: the pointer), picked; also Ctrl+C / Ctrl+V, across plans' },
  { name: 'selectAll() / rotateSelected(deg)', type: 'function', description: 'What Ctrl+A and R / Shift+R (±15°) do' },
  { name: 'stats', type: 'ComputedRef<FloorPlanStats>', description: 'Tables and seats per status ({ tables, seats, taken, byStatus }), for a legend or a summary (also context.stats)' },
]
const slots: SlotDef[] = [
  { name: 'table', description: 'The inside of a table: { table, status, selected } (it stays upright when the table turns)' },
  { name: 'decor', description: 'The inside of a decor item: { item, kind, picked, scale }' },
  { name: 'area', description: 'The inside of a zone (its label by default): { area, picked, scale }' },
  { name: 'merge-label', description: "The text of a merge's label: { merge, tables }. The plan places it (mergeLabelPlacement) and draws the pill in the merge's colors" },
  { name: 'merge-actions', description: "A merge's actions: { merge, tables, close }. Shown in a floating toolbar beside its label while it's hovered or focused, or after a tap (touch); Enter on the label moves the focus in, Escape gives it back. Hidden while a table is dragged" },
  { name: 'merge', description: "Anything of yours on a merge: { merge, tables }, in a box the size of its outline, drawn over the tables. Kept for compatibility: prefer merge-label / merge-actions" },
  { name: 'overlay', description: 'Anything over the plan, positioned with toPx (plan units to pixels): { scale, toPx }' },
  { name: 'zoom-controls', description: 'Controls of your own in place of the zoom toolbar (bottom right, with zoomable): { zoom, canZoomIn, canZoomOut, canFit, zoomIn, zoomOut, fitView, fullscreen, toggleFullscreen }. The same actions are on the context, for a toolbar elsewhere' },
]
const gestures: PropDef[] = [
  { name: 'Drag on the floor', type: 'mouse', description: "Pans the view (zoomed in, or drawn at minScale); with the whole plan in view, nothing (with fitDragSelect, a rectangle that selects tables). floorDrag='select' makes it always the rectangle" },
  { name: 'Shift / Ctrl / ⌘ + drag', type: 'mouse', description: 'A rectangle that adds to the selection / toggles what it covers' },
  { name: 'Space + drag', type: 'mouse', description: 'Pans from anywhere, over tables too' },
  { name: 'Wheel / Ctrl + wheel / double-click', type: 'mouse', description: 'Pans / zooms about the pointer / zooms in on the floor (Shift: out), on a spring' },
  { name: 'Click on a zone', type: 'mouse, finger', description: "Picks it; a zone that isn't picked is floor (a drag on it pans or selects), so zones covering the room leave it workable. Once picked it drags and resizes" },
  { name: 'Drag / hold still then drag', type: 'finger', description: 'Pans (or scrolls the page when there is nothing to pan) / a rectangle that adds to the selection; holding a table adds it' },
  { name: 'Two fingers', type: 'finger', description: 'Pinch to zoom and pan' },
  { name: 'Alt while dragging or resizing', type: 'keys', description: 'Leaves the grid' },
  { name: '+ / − / 0', type: 'keys', description: 'Zoom in / out / back to the whole plan (also in service)' },
  { name: 'V / W / Z / P', type: 'keys', description: 'Select, wall, zone, zone of any shape tools (editing)' },
  { name: 'Arrows / R / Delete / Escape', type: 'keys', description: 'Nudge (Shift: 5 steps) / turn 15° (Shift: back) / remove / let go' },
  { name: 'Ctrl + A / C / V / D / Z / Shift+Z', type: 'keys', description: 'Select all, copy, paste at the pointer, duplicate, undo, redo' },
]
const types: TypeDef[] = [
  { name: 'FloorTable', fields: [
    { name: 'id / label / x / y', type: 'string | number / string / number', required: true, description: 'x and y are its center, in plan units' },
    { name: 'shape', type: "'round' | 'square' | 'rect'", description: 'Default square' },
    { name: 'seats', type: 'number', description: 'Chairs drawn around it; also sizes it when width and height are absent' },
    { name: 'width / height / rotation', type: 'number', description: 'Its own size, and degrees' },
    { name: 'status / badge / data', type: 'string / string | number / object', description: 'A key of statuses, a small badge (minutes, the total), anything of yours' },
    { name: 'activeSeats', type: 'number[]', description: 'Seats taken (from 1), drawn in the status color' },
    { name: 'locked', type: 'boolean', description: "While editing it can be picked but not moved, resized, turned or deleted (a fixed bar); also on FloorDecor, FloorArea and FloorWall" },
  ] },
  { name: 'FloorDecor', fields: [
    { name: 'kind', type: "'door' | 'window' | 'plant' | 'column' | 'restroom' | 'kitchen' | 'register' | 'stairs' | 'label' | string", required: true, description: 'A built-in kind or one of decorKinds' },
    { name: 'id / x / y', type: 'string | number / number', required: true, description: 'Its center' },
    { name: 'width / height / rotation / label', type: 'number / string', description: 'Its size (a default per kind), degrees, a label\'s text' },
    { name: 'flip', type: 'boolean', description: 'Mirrored across its length: a door hinged on the other side (the inspector\'s Flip)' },
  ] },
  { name: 'FloorArea', fields: [
    { name: 'id / x / y / width / height', type: 'string | number / number', required: true, description: 'A rectangle; with points, the box around them (kept up to date)' },
    { name: 'points', type: '[number, number][]', description: 'A zone of any shape: its corners (an L-shaped room)' },
    { name: 'label / color', type: 'string', description: 'Its name, an M3 role or a CSS color' },
  ] },
  { name: 'FloorMerge', fields: [{ name: 'id / tables / label', type: 'string | number / ids / string', required: true, description: 'The tables joined' }] },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFloorPlan</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A floor plan of tables, for a restaurant, a bar or an event: arrange them, then run service with each table
        colored by its status (yours, by prop), a badge, chairs from its seats, and merged tables drawn as one group. The
        plan is in its own units and scales to its width, so it fits a phone and a wall screen (with minScale, a phone
        pans a plan too wide to read at its width). Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Service"
      description="Tap a table to move it to the next status. Tables 5 and 6 are merged. MFloorPlanLegend counts the tables per status; pick a status to highlight its tables (the rest dim)."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <MFloorPlanLegend :plan=&quot;plan&quot; interactive />
  <MFloorPlan ref=&quot;plan&quot; v-model:tables=&quot;tables&quot; v-model:highlight=&quot;highlight&quot; :merges=&quot;merges&quot; :statuses=&quot;statuses&quot; @table-click=&quot;open&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, MFloorPlanLegend, type FloorMerge, type FloorStatus, type FloorTable } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const highlight = ref<(string | number)[] | null>(null)

const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 120, y: 110, shape: 'round', seats: 4, status: 'occupied', badge: '35′' },
  { id: 2, label: '2', x: 300, y: 110, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 480, y: 110, shape: 'round', seats: 2, status: 'reserved' },
  { id: 4, label: '4', x: 140, y: 320, shape: 'rect', seats: 6, status: 'bill', badge: '$84' },
  { id: 5, label: '5', x: 380, y: 320, shape: 'square', seats: 4 },
  { id: 6, label: '6', x: 500, y: 320, shape: 'square', seats: 4, status: 'occupied', badge: '12′' },
  { id: 7, label: 'Bar', x: 800, y: 300, shape: 'rect', width: 260, height: 60, seats: 0 },
  { id: 8, label: '8', x: 760, y: 110, shape: 'square', seats: 2 },
  { id: 9, label: '9', x: 880, y: 110, shape: 'square', seats: 2, status: 'free' },
])
const merges = ref<FloorMerge[]>([{ id: 'm1', tables: [5, 6], label: '5 + 6' }])
const statuses: Record<string, FloorStatus> = {
  free: { label: 'Free', color: 'surface' },
  occupied: { label: 'Seated', color: 'primary', icon: 'restaurant' },
  bill: { label: 'Bill requested', color: 'tertiary', icon: 'receipt_long' },
  reserved: { label: 'Reserved', color: 'secondary', icon: 'event' },
}
const order = ['free', 'occupied', 'bill', 'reserved']
// Service: a tap moves a table to its next status
function open(t: FloorTable) {
  const next = order[(order.indexOf(t.status ?? 'free') + 1) % order.length]!
  tables.value = tables.value.map((x) => (x.id === t.id ? { ...x, status: next, badge: next === 'free' ? undefined : x.badge } : x))
}`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <MFloorPlanLegend :plan="service" interactive />
        <MFloorPlan ref="service" v-model:tables="tables" v-model:highlight="serviceHighlight" :merges="merges" :statuses="statuses" @table-click="open" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Finding a Table, Quick Actions"
      description="Type a table's name: the others dim (highlight). Enter points the first match out: focusTable zooms in on it, pulses it and focuses it. Right-click a table, or hold a finger on it, for its quick actions (table-contextmenu). Outside editing the tables are one tab stop, and the arrows go from table to table (Home / End: the first and the last)."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <MTextField v-model=&quot;query&quot; label=&quot;Find a table&quot; leading-icon=&quot;search&quot; variant=&quot;outlined&quot; class=&quot;max-w-xs&quot; @keydown.enter=&quot;findFirst&quot; />
  <MFloorPlan ref=&quot;plan&quot; v-model:tables=&quot;tables&quot; :highlight=&quot;found&quot; :statuses=&quot;statuses&quot; zoomable @table-contextmenu=&quot;onTableMenu&quot; />
  <MContextMenu ref=&quot;menu&quot;>
    <MMenuItem icon=&quot;restaurant&quot; @click=&quot;setStatus('occupied')&quot;>Seat a party</MMenuItem>
    <MMenuItem icon=&quot;receipt_long&quot; @click=&quot;setStatus('bill')&quot;>Bill requested</MMenuItem>
    <MMenuItem icon=&quot;event&quot; @click=&quot;setStatus('reserved')&quot;>Reserve</MMenuItem>
    <MMenuItem icon=&quot;check_circle&quot; @click=&quot;setStatus(undefined)&quot;>Free</MMenuItem>
  </MContextMenu>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MContextMenu, MFloorPlan, MMenuItem, MTextField, type FloorTable } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const tables = ref<FloorTable[]>([/* … */])
const query = ref('')
// The tables whose name matches: the plan dims the rest
const found = computed(() => {
  const q = query.value.trim().toLowerCase()
  return q ? tables.value.filter((t) => t.label.toLowerCase().includes(q)).map((t) => t.id) : null
})
function findFirst() {
  const id = found.value?.[0]
  if (id !== undefined) plan.value?.focusTable(id)
}
const menu = ref<InstanceType<typeof MContextMenu>>()
const menuTable = ref<FloorTable | null>(null)
function onTableMenu(t: FloorTable, e: MouseEvent) {
  menuTable.value = t
  menu.value?.showAt(e.clientX, e.clientY)
}
function setStatus(status?: string) {
  tables.value = tables.value.map((x) => (x.id === menuTable.value?.id ? { ...x, status, badge: status ? x.badge : undefined } : x))
}`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <MTextField v-model="query" label="Find a table" leading-icon="search" variant="outlined" class="max-w-xs" @keydown.enter="findFirst" />
        <MFloorPlan ref="finder" v-model:tables="findRoom" :highlight="found" :statuses="statuses" zoomable @table-contextmenu="onTableMenu" />
        <MContextMenu ref="menu">
          <MMenuItem icon="restaurant" @click="setStatus('occupied')">Seat a party</MMenuItem>
          <MMenuItem icon="receipt_long" @click="setStatus('bill')">Bill requested</MMenuItem>
          <MMenuItem icon="event" @click="setStatus('reserved')">Reserve</MMenuItem>
          <MMenuItem icon="check_circle" @click="setStatus(undefined)">Free</MMenuItem>
        </MContextMenu>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="On a Phone"
      description="Fitted to a phone's width, a 1000-unit plan is drawn at about 0.3 px per unit: tables too small to read or tap. minScale sets the smallest scale (0.6 suits a phone): below it the plan keeps that size and pans sideways (a drag on empty floor or on a table, a swipe, the wheel), while an upright swipe still scrolls the page; the component is as tall as the plan at that scale. Arrows, Home / End and focusTable bring a table out of view into it. On a touch screen every table (and every seat with seatNumbers, and the editing handles) takes a touch at least 48px wide, M3's minimum touch target; where those of tables close together overlap, the table nearest the finger takes it."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-3&quot;>
  <MSwitch v-model=&quot;min&quot; label=&quot;minScale 0.6&quot; :icon=&quot;false&quot; />
  <MFloorPlanLegend :plan=&quot;plan&quot; interactive />
  <MFloorPlan ref=&quot;plan&quot; v-model:tables=&quot;tables&quot; :statuses=&quot;statuses&quot; :min-scale=&quot;min ? 0.6 : undefined&quot; @table-click=&quot;open&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, MFloorPlanLegend, MSwitch, type FloorTable } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const min = ref(true)
const tables = ref<FloorTable[]>([/* the Service demo's tables */])`"
    >
      <AdaptiveFrame height="560px" initial="phone">
        <div class="h-full overflow-y-auto">
          <div class="flex flex-col gap-3 p-3">
            <MSwitch v-model="phoneMin" label="minScale 0.6" :icon="false" />
            <MFloorPlanLegend :plan="phonePlan" interactive />
            <MFloorPlan ref="phonePlan" v-model:tables="phoneRoom" :statuses="statuses" :min-scale="phoneMin ? 0.6 : undefined" @table-click="openOnPhone" />
            <p class="text-body-medium text-on-surface-variant">Swipe up and down here: the page scrolls; swipe sideways on the plan: it pans.</p>
          </div>
        </div>
      </AdaptiveFrame>
    </ComponentDemo>

    <ComponentDemo
      title="Fitting a Box, Merge Labels and Actions"
      description="fit=&quot;contain&quot; keeps the component's own box (here h-[420px] w-full) and fits the whole plan inside it; maxScale stops it from growing past a size on a wide screen (the plan sits in the middle, the floor goes on around it, and a subtle line marks its real edge), minScale keeps it readable on a phone (it pans). The zoom buttons stay on the box's corner. A merge's label goes on its border, above it (outside) or inside its corner, drawn over the tables and kept in sight while any of the merge is; #merge-label gives its text, #merge-actions its actions, in a floating toolbar beside it (hover or focus it, or tap it)."
      flush
      :code="`<MFloorPlan
  ref=&quot;plan&quot;
  v-model:tables=&quot;tables&quot;
  v-model:merges=&quot;merges&quot;
  :statuses=&quot;statuses&quot;
  fit=&quot;contain&quot;
  :max-scale=&quot;1.25&quot;
  :min-scale=&quot;0.8&quot;
  zoomable
  merge-label-placement=&quot;outside&quot;
  class=&quot;h-[420px] w-full&quot;
>
  <template #merge-label=&quot;{ merge }&quot;>{{ merge.label }}</template>
  <template #merge-actions=&quot;{ merge, close }&quot;>
    <MIconButton icon=&quot;edit&quot; label=&quot;Rename&quot; @click=&quot;rename(merge)&quot; />
    <MIconButton icon=&quot;link_off&quot; label=&quot;Split&quot; @click=&quot;close(); plan?.split(merge.id)&quot; />
  </template>
</MFloorPlan>`"
    >
      <AdaptiveFrame height="620px" initial="desktop">
        <div class="flex h-full flex-col gap-3 overflow-y-auto p-3">
          <div class="flex flex-wrap items-center gap-3">
            <MSegmentedButton v-model="fitMode" :options="fitModes" />
            <MSwitch v-model="fitCap" label="maxScale 1.25 · minScale 0.8" :icon="false" />
            <MSegmentedButton v-model="labelPlace" :options="labelPlaces" />
          </div>
          <MFloorPlan
            ref="fitPlan"
            v-model:tables="fitRoom"
            v-model:merges="fitMerges"
            :statuses="statuses"
            :fit="fitMode"
            :max-scale="fitCap ? 1.25 : undefined"
            :min-scale="fitCap ? 0.8 : undefined"
            zoomable
            :merge-label-placement="labelPlace"
            :class="fitMode === 'contain' && 'h-[420px]'"
            class="w-full"
          >
            <template #merge-label="{ merge }">{{ merge.label }}</template>
            <template #merge-actions="{ merge, close }">
              <MIconButton icon="edit" label="Rename" @click="renameMerge(merge)" />
              <MIconButton icon="link_off" label="Split" @click="splitMerge(merge, close)" />
            </template>
          </MFloorPlan>
        </div>
      </AdaptiveFrame>
    </ComponentDemo>

    <ComponentDemo
      title="Arranging the Room"
      description="editable: drag a table (or several: Shift-click to select them), nudge it with the arrows; move fires with the new positions to save."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <MSwitch v-model=&quot;grid&quot; label=&quot;Snap to a 20-unit grid&quot; :icon=&quot;false&quot; />
  <MFloorPlan v-model:tables=&quot;layout&quot; v-model:selection=&quot;selection&quot; editable :grid=&quot;grid ? 20 : 0&quot; @move=&quot;toast.info(\`Moved \${$event.map((m) => \`#\${m.id}\`).join(', ')}\`)&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSwitch, useToast } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, type FloorTable } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const tables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 120, y: 110, shape: 'round', seats: 4, status: 'occupied', badge: '35′' },
  { id: 2, label: '2', x: 300, y: 110, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 480, y: 110, shape: 'round', seats: 2, status: 'reserved' },
  { id: 4, label: '4', x: 140, y: 320, shape: 'rect', seats: 6, status: 'bill', badge: '$84' },
  { id: 5, label: '5', x: 380, y: 320, shape: 'square', seats: 4 },
  { id: 6, label: '6', x: 500, y: 320, shape: 'square', seats: 4, status: 'occupied', badge: '12′' },
  { id: 7, label: 'Bar', x: 800, y: 300, shape: 'rect', width: 260, height: 60, seats: 0 },
  { id: 8, label: '8', x: 760, y: 110, shape: 'square', seats: 2 },
  { id: 9, label: '9', x: 880, y: 110, shape: 'square', seats: 2, status: 'free' },
])
// Editing
const layout = ref<FloorTable[]>(tables.value.map(({ status: _, badge: __, ...t }) => t))
const selection = ref<(string | number)[]>([])
const grid = ref(true)`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <MSwitch v-model="grid" label="Snap to a 20-unit grid" :icon="false" />
        <MFloorPlan v-model:tables="layout" v-model:selection="selection" editable :grid="grid ? 20 : 0" @move="toast.info(`Moved ${$event.map((m) => `#${m.id}`).join(', ')}`)" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Lining Up, Copying and Locking"
      description="guides: drag a table near another one's edge or middle and a guide line snaps it there. Select several (drag a box over them, Ctrl+A for all; Ctrl / ⌘ + drag toggles) and line them up or space them evenly from the toolbar's Arrange menu (align / distribute). Ctrl+C / Ctrl+V pastes at the pointer, R turns 15° (Shift+R back), Escape lets go. The bar is locked: it can be picked, but not moved, turned or deleted (the inspector's Locked)."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <MFloorPlanToolbar :plan=&quot;plan&quot; :tools=&quot;false&quot; class=&quot;self-start&quot; />
  <MFloorPlan ref=&quot;plan&quot; v-model:tables=&quot;tables&quot; v-model:selection=&quot;selection&quot; editable guides :grid=&quot;10&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, MFloorPlanToolbar, type FloorTable } from '@m3ui-vue/m3ui-vue'

const plan = ref<InstanceType<typeof MFloorPlan>>()
const tables = ref<FloorTable[]>([
  { id: 'a', label: '1', x: 150, y: 130, shape: 'round', seats: 4 },
  { id: 'b', label: '2', x: 330, y: 160, shape: 'round', seats: 4 },
  { id: 'c', label: '3', x: 470, y: 120, shape: 'round', seats: 4 },
  { id: 'd', label: '4', x: 160, y: 380, shape: 'square', seats: 4 },
  { id: 'e', label: '5', x: 420, y: 400, shape: 'square', seats: 4 },
  { id: 'bar', label: 'Bar', x: 820, y: 300, shape: 'rect', width: 260, height: 60, seats: 0, locked: true },
])
const selection = ref<(string | number)[]>([])`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <MFloorPlanToolbar :plan="arrangePlan" :tools="false" class="self-start" />
        <MFloorPlan ref="arrangePlan" v-model:tables="lineup" v-model:selection="lineupSel" editable guides :grid="10" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="The Floor as a Canvas"
      description="Zoom in with + (or the + key, or a double-click) and drag the floor to move around, as in a design tool or MFlow; with the whole plan in view there's nothing to pan, and fitDragSelect makes a drag select there instead. Space + drag pans over tables too; Shift + drag (or, with a finger, hold still a moment and then drag) selects tables with a rectangle, and a click on the floor deselects. The zoom buttons and the whole-plan button move the view on a spring. showGrid always keeps the grid when Editing is off, as a room drawn on its tiles."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <div class=&quot;flex flex-wrap items-center gap-x-6 gap-y-3&quot;>
    <div class=&quot;flex items-center gap-2&quot;>
      <span class=&quot;text-label-large text-on-surface-variant&quot;>floorDrag</span>
      <MSegmentedButton v-model=&quot;canvasDrag&quot; :options=&quot;[{ value: 'select', label: 'select' }, { value: 'pan', label: 'pan' }]&quot; />
    </div>
    <MSwitch v-model=&quot;canvasFitSelect&quot; label=&quot;fitDragSelect&quot; :icon=&quot;false&quot; />
    <MSwitch v-model=&quot;canvasEditing&quot; label=&quot;Editing&quot; :icon=&quot;false&quot; />
    <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ canvasSelection.length }} selected</span>
  </div>
  <MFloorPlan
    v-model:tables=&quot;canvasTables&quot;
    v-model:selection=&quot;canvasSelection&quot;
    :editable=&quot;canvasEditing&quot;
    :floor-drag=&quot;canvasDrag&quot;
    :fit-drag-select=&quot;canvasFitSelect&quot;
    zoomable
    :grid=&quot;60&quot;
    :subgrid=&quot;2&quot;
    show-grid=&quot;always&quot;
    :rotatable=&quot;false&quot;
    label=&quot;A room to move around&quot;
    class=&quot;border border-outline-variant&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, type FloorTable } from '@m3ui-vue/m3ui-vue'

const canvasDrag = ref<'select' | 'pan'>('pan')
const canvasFitSelect = ref(false)
const canvasEditing = ref(true)
const canvasSelection = ref<(string | number)[]>([])
const canvasTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 150, y: 150, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 330, y: 150, shape: 'square', seats: 4 },
  { id: 3, label: '3', x: 510, y: 150, shape: 'square', seats: 4 },
  { id: 4, label: '4', x: 150, y: 390, shape: 'rect', seats: 6 },
  { id: 5, label: '5', x: 390, y: 390, shape: 'rect', seats: 6 },
  { id: 6, label: '6', x: 750, y: 270, shape: 'round', seats: 8 },
  { id: 7, label: '7', x: 870, y: 480, shape: 'square', seats: 2 },
])`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div class="flex items-center gap-2">
            <span class="text-label-large text-on-surface-variant">floorDrag</span>
            <MSegmentedButton v-model="canvasDrag" :options="[{ value: 'select', label: 'select' }, { value: 'pan', label: 'pan' }]" />
          </div>
          <MSwitch v-model="canvasFitSelect" label="fitDragSelect" :icon="false" />
          <MSwitch v-model="canvasEditing" label="Editing" :icon="false" />
          <span class="text-body-medium text-on-surface-variant">{{ canvasSelection.length }} selected</span>
        </div>
        <MFloorPlan
          v-model:tables="canvasTables"
          v-model:selection="canvasSelection"
          :editable="canvasEditing"
          :floor-drag="canvasDrag"
          :fit-drag-select="canvasFitSelect"
          zoomable
          :grid="60"
          :subgrid="2"
          show-grid="always"
          :rotatable="false"
          label="A room to move around"
          class="border border-outline-variant"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A Plan of Cells"
      description="Play with how tables snap and how they're picked while editing. tableSnap cell puts a table's middle in the middle of a grid square (the wall still snaps to the points), so tables step a square at a time; point puts it on a point. subgrid 2 lets the wall (and zones and decor) also stop halfway between the points, drawn as smaller dots, while tables keep to the grid. resizeSnap makes a table's corner handle (pick one table with selectable none) step by grid squares, subgrid steps, or freely. selectable multiple keeps a click toggling tables in and out of the selection while editing, and a drag moves the table pressed on its own: tap a few, bring them together, then Merge."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <div class=&quot;flex flex-wrap items-center gap-x-6 gap-y-3&quot;>
    <div class=&quot;flex items-center gap-2&quot;>
      <span class=&quot;text-label-large text-on-surface-variant&quot;>Grid</span>
      <MSegmentedButton v-model=&quot;cellSize&quot; :options=&quot;[{ value: 30, label: '30' }, { value: 60, label: '60' }, { value: 120, label: '120' }]&quot; />
    </div>
    <div class=&quot;flex items-center gap-2&quot;>
      <span class=&quot;text-label-large text-on-surface-variant&quot;>tableSnap</span>
      <MSegmentedButton v-model=&quot;cellSnap&quot; :options=&quot;[{ value: 'point', label: 'point' }, { value: 'cell', label: 'cell' }]&quot; />
    </div>
    <div class=&quot;flex items-center gap-2&quot;>
      <span class=&quot;text-label-large text-on-surface-variant&quot;>selectable</span>
      <MSegmentedButton v-model=&quot;cellPick&quot; :options=&quot;[{ value: 'none', label: 'none' }, { value: 'multiple', label: 'multiple' }]&quot; @update:model-value=&quot;cellSelection = []&quot; />
    </div>
    <div class=&quot;flex items-center gap-2&quot;>
      <span class=&quot;text-label-large text-on-surface-variant&quot;>subgrid</span>
      <MSegmentedButton v-model=&quot;cellSub&quot; :options=&quot;[{ value: 1, label: '1' }, { value: 2, label: '2' }]&quot; />
    </div>
    <div class=&quot;flex items-center gap-2&quot;>
      <span class=&quot;text-label-large text-on-surface-variant&quot;>resizeSnap</span>
      <MSegmentedButton v-model=&quot;cellResize&quot; :options=&quot;[{ value: 'grid', label: 'grid' }, { value: 'subgrid', label: 'subgrid' }, { value: 'free', label: 'free' }]&quot; />
    </div>
    <MSwitch v-model=&quot;cellDots&quot; label=&quot;Grid dots&quot; :icon=&quot;false&quot; />
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; icon=&quot;link&quot; :disabled=&quot;cellSelection.length < 2&quot; @click=&quot;mergeCells&quot;>Merge {{ cellSelection.length || '' }}</MButton>
  </div>
  <MFloorPlan
    ref=&quot;cellPlan&quot;
    v-model:tables=&quot;cellTables&quot;
    v-model:selection=&quot;cellSelection&quot;
    v-model:merges=&quot;cellMerges&quot;
    v-model:walls=&quot;cellWalls&quot;
    :width=&quot;600&quot;
    :height=&quot;360&quot;
    editable
    :grid=&quot;cellSize&quot;
    :table-snap=&quot;cellSnap&quot;
    :subgrid=&quot;cellSub&quot;
    :resize-snap=&quot;cellResize&quot;
    :selectable=&quot;cellPick&quot;
    :show-grid=&quot;cellDots&quot;
    :rotatable=&quot;false&quot;
    label=&quot;A plan of cells&quot;
    class=&quot;border border-outline-variant&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, type FloorMerge, type FloorTable, type FloorWall } from '@m3ui-vue/m3ui-vue'

const cellPlan = ref<InstanceType<typeof MFloorPlan>>()
const cellSize = ref(60)
const cellSnap = ref<'point' | 'cell'>('cell')
const cellPick = ref<'none' | 'multiple'>('multiple')
const cellDots = ref(true)
const cellSub = ref(1)
const cellResize = ref<'grid' | 'subgrid' | 'free'>('grid')
const cellSelection = ref<(string | number)[]>([])
const cellMerges = ref<FloorMerge[]>([])
const cellWalls = ref<FloorWall[]>([{ id: 'w', points: [[0, 240], [240, 240], [240, 360]], thickness: 6 }])
// Tables start in the middle of the cells of a 60 grid; change the grid or the snap and drag them to see where they land
const cellTables = ref<FloorTable[]>([
  { id: 'A', label: 'A', x: 90, y: 90, shape: 'square', seats: 0, width: 48, height: 48 },
  { id: 'B', label: 'B', x: 210, y: 90, shape: 'square', seats: 0, width: 48, height: 48 },
  { id: 'C', label: 'C', x: 390, y: 150, shape: 'square', seats: 0, width: 48, height: 48 },
  { id: 'D', label: 'D', x: 510, y: 270, shape: 'round', seats: 0, width: 48, height: 48 },
])
function mergeCells() {
  const m = cellPlan.value?.merge(cellSelection.value)
  if (m) cellSelection.value = []
}`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div class="flex items-center gap-2">
            <span class="text-label-large text-on-surface-variant">Grid</span>
            <MSegmentedButton v-model="cellSize" :options="[{ value: 30, label: '30' }, { value: 60, label: '60' }, { value: 120, label: '120' }]" />
          </div>
          <div class="flex items-center gap-2">
            <span class="text-label-large text-on-surface-variant">tableSnap</span>
            <MSegmentedButton v-model="cellSnap" :options="[{ value: 'point', label: 'point' }, { value: 'cell', label: 'cell' }]" />
          </div>
          <div class="flex items-center gap-2">
            <span class="text-label-large text-on-surface-variant">selectable</span>
            <MSegmentedButton v-model="cellPick" :options="[{ value: 'none', label: 'none' }, { value: 'multiple', label: 'multiple' }]" @update:model-value="cellSelection = []" />
          </div>
          <div class="flex items-center gap-2">
            <span class="text-label-large text-on-surface-variant">subgrid</span>
            <MSegmentedButton v-model="cellSub" :options="[{ value: 1, label: '1' }, { value: 2, label: '2' }]" />
          </div>
          <div class="flex items-center gap-2">
            <span class="text-label-large text-on-surface-variant">resizeSnap</span>
            <MSegmentedButton v-model="cellResize" :options="[{ value: 'grid', label: 'grid' }, { value: 'subgrid', label: 'subgrid' }, { value: 'free', label: 'free' }]" />
          </div>
          <MSwitch v-model="cellDots" label="Grid dots" :icon="false" />
          <MButton variant="tonal" size="sm" icon="link" :disabled="cellSelection.length < 2" @click="mergeCells">Merge {{ cellSelection.length || '' }}</MButton>
        </div>
        <MFloorPlan
          ref="cellPlan"
          v-model:tables="cellTables"
          v-model:selection="cellSelection"
          v-model:merges="cellMerges"
          v-model:walls="cellWalls"
          :width="600"
          :height="360"
          editable
          :grid="cellSize"
          :table-snap="cellSnap"
          :subgrid="cellSub"
          :resize-snap="cellResize"
          :selectable="cellPick"
          :show-grid="cellDots"
          :rotatable="false"
          label="A plan of cells"
          class="border border-outline-variant"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Moving a Party, Seat by Seat"
      description="In service, carry a table onto another to move its party there (with a mouse drag it; with a finger hold it down first): transfer hands you both tables, canTransfer refuses a table that isn't free. seatNumbers numbers the chairs from the top-left, clockwise; activeSeats colors the taken ones, and a click on a chair emits seat-click."
      flush
      :code="`<div class=&quot;p-4 sm:p-6&quot;>
  <MFloorPlan v-model:tables=&quot;party&quot; :height=&quot;320&quot; :statuses=&quot;statuses&quot; transferable :can-transfer=&quot;canTransfer&quot; seat-numbers @transfer=&quot;onTransfer&quot; @transfer-refused=&quot;(_f, _t, reason) => toast.error(reason)&quot; @seat-click=&quot;onSeat&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { useToast } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, type FloorTable } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const statuses: Record<string, FloorStatus> = {
  free: { label: 'Free', color: 'surface' },
  occupied: { label: 'Seated', color: 'primary', icon: 'restaurant' },
  bill: { label: 'Bill requested', color: 'tertiary', icon: 'receipt_long' },
  reserved: { label: 'Reserved', color: 'secondary', icon: 'event' },
}
const party = ref<FloorTable[]>([
  { id: 'a', label: 'A', x: 140, y: 150, shape: 'rect', seats: 6, status: 'occupied', badge: '$48', activeSeats: [1, 2, 4] },
  { id: 'b', label: 'B', x: 400, y: 150, shape: 'round', seats: 4 },
  { id: 'c', label: 'C', x: 620, y: 150, shape: 'round', seats: 4, status: 'reserved' },
  { id: 'd', label: 'D', x: 860, y: 150, shape: 'square', seats: 4 },
])
function onTransfer(from: FloorTable, to: FloorTable) {
  party.value = party.value.map((t) =>
    t.id === to.id ? { ...t, status: from.status, badge: from.badge, activeSeats: from.activeSeats?.filter((n) => n <= (t.seats ?? 0)) }
    : t.id === from.id ? { ...t, status: undefined, badge: undefined, activeSeats: [] } : t)
  toast.success(\`Table \${from.label}'s party moved to \${to.label}\`)
}
function onSeat(t: FloorTable, seat: number) {
  party.value = party.value.map((x) => (x.id === t.id ? { ...x, activeSeats: x.activeSeats?.includes(seat) ? x.activeSeats.filter((n) => n !== seat) : [...(x.activeSeats ?? []), seat] } : x))
}
const canTransfer = (_: FloorTable, to: FloorTable) => (to.status ? \`Table \${to.label} isn't free\` : true)`"
    >
      <div class="p-4 sm:p-6">
        <MFloorPlan v-model:tables="party" :height="320" :statuses="statuses" transferable :can-transfer="canTransfer" seat-numbers @transfer="onTransfer" @transfer-refused="(_f, _t, reason) => toast.error(reason)" @seat-click="onSeat" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Zoom, Shapes, Measures and Export"
      description="A 12 × 8 m room in centimeters (measure: 100 units a meter), over a blueprint to trace. Ctrl + wheel or a pinch zooms, the wheel or two fingers pan, and so do the buttons. The dining room is a zone of any shape: draw one with the shape tool (click its corners, then its first corner), or double-click a zone's edge for a new corner; corners join walls' corners nearby. Pick a wall or a zone to see its sides measured, drag on empty floor to select tables, and resize a table by its corner. Tables 3 and 4 overlap, so they're outlined. Then download it as SVG or PNG, or take the whole block fullscreen with the button under the zoom (v-model:fullscreen with useFullscreen)."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot; :class=&quot;bigFull && 'fixed inset-0 z-100 bg-surface'&quot;>
  <div class=&quot;flex flex-wrap items-center gap-3&quot;>
    <MFloorPlanToolbar :plan=&quot;bigPlan&quot; :tables=&quot;[]&quot; />
    <MSwitch v-model=&quot;showBlueprint&quot; label=&quot;Blueprint&quot; :icon=&quot;false&quot; />
    <span class=&quot;text-label-large text-on-surface-variant&quot;>Zoom {{ bigZoom.toFixed(1) }}×</span>
    <span class=&quot;flex-1&quot; />
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; icon=&quot;download&quot; @click=&quot;exportSvg&quot;>SVG</MButton>
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; icon=&quot;image&quot; @click=&quot;exportPng&quot;>PNG</MButton>
  </div>
  <MFloorPlan
    ref=&quot;bigPlan&quot;
    v-model:tables=&quot;bigTables&quot;
    v-model:areas=&quot;bigAreas&quot;
    v-model:walls=&quot;bigWalls&quot;
    v-model:decor=&quot;bigDecor&quot;
    v-model:tool=&quot;bigTool&quot;
    v-model:zoom=&quot;bigZoom&quot;
    v-model:fullscreen=&quot;bigFull&quot;
    :fit=&quot;bigFull ? 'contain' : 'width'&quot;
    :width=&quot;1200&quot;
    :height=&quot;800&quot;
    :grid=&quot;20&quot;
    editable
    zoomable
    :measure=&quot;{ unit: 'm', per: 100 }&quot;
    :background-image=&quot;showBlueprint ? blueprint : undefined&quot;
    :background-opacity=&quot;0.35&quot;
    label=&quot;A room in meters&quot;
    class=&quot;border border-outline-variant&quot;
    :class=&quot;bigFull && 'min-h-0 flex-1'&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MSwitch, useFullscreen } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, MFloorPlanToolbar, type FloorArea, type FloorDecor, type FloorTable, type FloorWall } from '@m3ui-vue/m3ui-vue'

const bigPlan = ref<InstanceType<typeof MFloorPlan>>()
const bigTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 200, y: 200, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 380, y: 200, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 230, y: 470, shape: 'rect', seats: 6 },
  { id: 4, label: '4', x: 300, y: 500, shape: 'square', seats: 4 },
  { id: 5, label: '5', x: 1000, y: 260, shape: 'square', seats: 2 },
])
// An L-shaped dining room and a terrace, in centimeters
const bigAreas = ref<FloorArea[]>([
  { id: 'hall', label: 'Dining', x: 80, y: 80, width: 700, height: 600, color: 'secondary', points: [[80, 80], [780, 80], [780, 340], [480, 340], [480, 680], [80, 680]] },
  { id: 'terrace', label: 'Terrace', x: 860, y: 80, width: 340, height: 360, color: 'tertiary' },
])
const bigWalls = ref<FloorWall[]>([{ id: 'w', points: [[60, 60], [800, 60], [800, 360], [500, 360], [500, 700], [60, 700], [60, 60]] }])
const bigDecor = ref<FloorDecor[]>([{ id: 'd', kind: 'door', x: 280, y: 700 }, { id: 'v', kind: 'window', x: 60, y: 300, rotation: 90, width: 120 }])
const bigTool = ref<'select' | 'wall' | 'area' | 'polygon'>('select')
const bigZoom = ref(1)
// The plan's fullscreen button: the whole page goes fullscreen and this block covers it, its toolbar included
const { isFullscreen: bigFull } = useFullscreen()
// A faint blueprint to trace over (any image URL works)
const blueprint = \`data:image/svg+xml;utf8,\${encodeURIComponent('<svg xmlns=&quot;http://www.w3.org/2000/svg&quot; width=&quot;1200&quot; height=&quot;800&quot; viewBox=&quot;0 0 1200 800&quot;><g fill=&quot;none&quot; stroke=&quot;#3b6ea5&quot; stroke-width=&quot;2&quot;><path d=&quot;M60 60H800V360H500V700H60Z&quot;/><path d=&quot;M840 60H1180V460H840Z&quot; stroke-dasharray=&quot;10 6&quot;/><path d=&quot;M60 300h-30M60 420h-30&quot; /></g><g fill=&quot;#3b6ea5&quot; font-family=&quot;sans-serif&quot; font-size=&quot;22&quot;><text x=&quot;120&quot; y=&quot;120&quot;>DINING 7.4 × 6.4 m</text><text x=&quot;880&quot; y=&quot;110&quot;>TERRACE</text></g></svg>')}\`
const showBlueprint = ref(true)
function download(name: string, blob: Blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
const exportSvg = () => download('floor-plan.svg', new Blob([bigPlan.value!.toSVG()], { type: 'image/svg+xml' }))
const exportPng = async () => download('floor-plan.png', await bigPlan.value!.toPNG(2))`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6" :class="bigFull && 'fixed inset-0 z-100 bg-surface'">
        <div class="flex flex-wrap items-center gap-3">
          <MFloorPlanToolbar :plan="bigPlan" :tables="[]" />
          <MSwitch v-model="showBlueprint" label="Blueprint" :icon="false" />
          <span class="text-label-large text-on-surface-variant">Zoom {{ bigZoom.toFixed(1) }}×</span>
          <span class="flex-1" />
          <MButton variant="tonal" size="sm" icon="download" @click="exportSvg">SVG</MButton>
          <MButton variant="tonal" size="sm" icon="image" @click="exportPng">PNG</MButton>
        </div>
        <MFloorPlan
          ref="bigPlan"
          v-model:tables="bigTables"
          v-model:areas="bigAreas"
          v-model:walls="bigWalls"
          v-model:decor="bigDecor"
          v-model:tool="bigTool"
          v-model:zoom="bigZoom"
          v-model:fullscreen="bigFull"
          :fit="bigFull ? 'contain' : 'width'"
          :width="1200"
          :height="800"
          :grid="20"
          editable
          zoomable
          :measure="{ unit: 'm', per: 100 }"
          :background-image="showBlueprint ? blueprint : undefined"
          :background-opacity="0.35"
          label="A room in meters"
          class="border border-outline-variant"
          :class="bigFull && 'min-h-0 flex-1'"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="In Your Own Units"
      description="Many systems keep a table as a cell of a grid, not as a point. With cellSize the tables you hand in and get back are a column and a row (whole numbers from 0): the plan draws each in the middle of its cell, a drag steps a cell at a time, and move, update:tables, the events and the slots all speak cells. tableOrigin corner is the other common case, a table's top-left corner. Drag the tables and watch the data."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:flex-row sm:p-6&quot;>
  <MFloorPlan v-model:tables=&quot;cellsTables&quot; :cell-size=&quot;80&quot; :grid=&quot;80&quot; :width=&quot;480&quot; :height=&quot;240&quot; editable :rotatable=&quot;false&quot; class=&quot;max-w-120 border border-outline-variant&quot; label=&quot;Tables by cell&quot; />
  <pre class=&quot;flex-1 overflow-auto rounded-md bg-surface-container-highest p-3 font-mono text-body-small&quot;>{{ cellsTables.map((t) => ({ id: t.id, x: t.x, y: t.y })) }}</pre>
</div>`"
      :script="`import { ref } from 'vue'
import { MFloorPlan, type FloorTable } from '@m3ui-vue/m3ui-vue'

const cellsTables = ref<FloorTable[]>([
  { id: 'x', label: 'X', x: 0, y: 0, shape: 'square', seats: 0, width: 60, height: 60 },
  { id: 'y', label: 'Y', x: 3, y: 1, shape: 'round', seats: 0, width: 60, height: 60 },
])`"
    >
      <div class="flex flex-col gap-3 p-4 sm:flex-row sm:p-6">
        <MFloorPlan v-model:tables="cellsTables" :cell-size="80" :grid="80" :width="480" :height="240" editable :rotatable="false" class="max-w-120 border border-outline-variant" label="Tables by cell" />
        <pre class="flex-1 overflow-auto rounded-md bg-surface-container-highest p-3 font-mono text-body-small">{{ cellsTables.map((t) => ({ id: t.id, x: t.x, y: t.y })) }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="The Whole Room"
      description="Zones, walls and decor around the tables. A door is drawn with its leaf and swing, a window with its pane, and both cut the wall they sit on; a turned one resizes along its own length. Editing: pick the wall tool and click corners (double-click ends), or the zone tool and drag; arrows move a picked zone, wall corner or decor, Delete removes it."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <div class=&quot;flex flex-wrap items-center gap-3&quot;>
    <MSwitch v-model=&quot;editRoom&quot; label=&quot;Edit&quot; :icon=&quot;false&quot; />
    <MSegmentedButton v-if=&quot;editRoom&quot; v-model=&quot;tool&quot; :options=&quot;[{ value: 'select', label: 'Select', icon: 'arrow_selector_tool' }, { value: 'wall', label: 'Wall', icon: 'timeline' }, { value: 'area', label: 'Zone', icon: 'crop_square' }]&quot; density=&quot;compact&quot; />
  </div>
  <MFloorPlan v-model:tables=&quot;room&quot; v-model:areas=&quot;areas&quot; v-model:walls=&quot;walls&quot; v-model:decor=&quot;decor&quot; v-model:tool=&quot;tool&quot; :editable=&quot;editRoom&quot; :statuses=&quot;statuses&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, type FloorArea, type FloorDecor, type FloorTable, type FloorWall } from '@m3ui-vue/m3ui-vue'

const statuses: Record<string, FloorStatus> = {
  free: { label: 'Free', color: 'surface' },
  occupied: { label: 'Seated', color: 'primary', icon: 'restaurant' },
  bill: { label: 'Bill requested', color: 'tertiary', icon: 'receipt_long' },
  reserved: { label: 'Reserved', color: 'secondary', icon: 'event' },
}
// The whole room: zones, walls and decor
const room = ref<FloorTable[]>([
  { id: 1, label: '1', x: 160, y: 170, shape: 'round', seats: 4, status: 'occupied' },
  { id: 2, label: '2', x: 330, y: 170, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 250, y: 420, shape: 'rect', seats: 6, status: 'reserved' },
  { id: 4, label: '4', x: 720, y: 170, shape: 'square', seats: 2 },
  { id: 5, label: '5', x: 860, y: 170, shape: 'square', seats: 2, status: 'bill' },
])
const areas = ref<FloorArea[]>([
  { id: 'hall', label: 'Main hall', x: 40, y: 60, width: 520, height: 480, color: 'secondary' },
  { id: 'terrace', label: 'Terrace', x: 620, y: 60, width: 340, height: 260, color: 'tertiary' },
])
const walls = ref<FloorWall[]>([
  { id: 'w1', points: [[30, 30], [580, 30], [580, 560], [30, 560], [30, 30]] },
  { id: 'w2', points: [[580, 340], [980, 340]], thickness: 4 },
])
const decor = ref<FloorDecor[]>([
  { id: 'door', kind: 'door', x: 300, y: 560 },
  { id: 'win', kind: 'window', x: 300, y: 30 },
  { id: 'win2', kind: 'window', x: 30, y: 300, rotation: 90 },
  { id: 'door2', kind: 'door', x: 580, y: 450, rotation: 90, flip: true },
  { id: 'p1', kind: 'plant', x: 520, y: 100 },
  { id: 'col', kind: 'column', x: 400, y: 300 },
  { id: 'reg', kind: 'register', x: 700, y: 460 },
  { id: 'wc', kind: 'restroom', x: 880, y: 460 },
  { id: 'kit', kind: 'kitchen', x: 790, y: 460 },
  { id: 'lbl', kind: 'label', x: 790, y: 520, label: 'Back of house' },
])
const tool = ref<'select' | 'wall' | 'area'>('select')
const editRoom = ref(true)`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-3">
          <MSwitch v-model="editRoom" label="Edit" :icon="false" />
          <MSegmentedButton v-if="editRoom" v-model="tool" :options="[{ value: 'select', label: 'Select', icon: 'arrow_selector_tool' }, { value: 'wall', label: 'Wall', icon: 'timeline' }, { value: 'area', label: 'Zone', icon: 'crop_square' }]" density="compact" />
        </div>
        <MFloorPlan v-model:tables="room" v-model:areas="areas" v-model:walls="walls" v-model:decor="decor" v-model:tool="tool" :editable="editRoom" :statuses="statuses" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your Own Decor, Slots and Merging"
      description="Two decor kinds of yours (a TV, and an aquarium drawn by the #decor slot), a waiter on #overlay, the walls restyled by a custom property. Pick tables (selectable multiple) and Merge: canMerge refuses table 3."
      flush
      :code="`<div class=&quot;flex flex-col gap-3 p-4 sm:p-6&quot;>
  <div class=&quot;flex flex-wrap items-center gap-2&quot;>
    <MButton icon=&quot;join&quot; :disabled=&quot;customSelection.length < 2&quot; @click=&quot;custom?.merge()&quot;>Merge{{ customSelection.length ? \` \${customSelection.length}\` : '' }}</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;call_split&quot; :disabled=&quot;!customMerges.length&quot; @click=&quot;customMerges.forEach((m) => custom?.split(m.id))&quot;>Split all</MButton>
  </div>
  <MFloorPlan
    ref=&quot;custom&quot;
    v-model:tables=&quot;customTables&quot;
    v-model:decor=&quot;customDecor&quot;
    v-model:merges=&quot;customMerges&quot;
    v-model:selection=&quot;customSelection&quot;
    :decor-kinds=&quot;customKinds&quot;
    :walls=&quot;customWalls&quot;
    selectable=&quot;multiple&quot;
    :can-merge=&quot;refuse3&quot;
    style=&quot;--m3-floor-wall: var(--color-primary)&quot;
    @merge-refused=&quot;(_ids, reason) => toast.error(reason)&quot;
  >
    <template #decor=&quot;{ item, kind }&quot;>
      <span v-if=&quot;item.kind === 'aquarium'&quot; class=&quot;flex size-full items-center justify-center rounded-lg bg-gradient-to-b from-sky-300 to-blue-600 text-xl&quot;>🐟</span>
      <MIcon v-else-if=&quot;kind.icon&quot; :name=&quot;kind.icon&quot; />
    </template>
    <template #overlay=&quot;{ toPx }&quot;>
      <MAvatar name=&quot;Ana&quot; :size=&quot;28&quot; class=&quot;absolute shadow-elevation-2&quot; :style=&quot;{ left: \`\${toPx(560)}px\`, top: \`\${toPx(80)}px\` }&quot; />
    </template>
  </MFloorPlan>
</div>`"
      :script="`import { ref } from 'vue'
import { MAvatar, MButton, MIcon, useToast } from '@m3ui-vue/m3ui-vue'
import { MFloorPlan, type FloorDecor, type FloorMerge, type FloorTable } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
// Your own decor kinds, slots and merging
const custom = ref<InstanceType<typeof MFloorPlan>>()
const customTables = ref<FloorTable[]>([
  { id: 1, label: '1', x: 200, y: 200, shape: 'round', seats: 4 },
  { id: 2, label: '2', x: 380, y: 200, shape: 'round', seats: 4 },
  { id: 3, label: '3', x: 560, y: 200, shape: 'round', seats: 4, status: 'reserved' },
  { id: 4, label: '4', x: 290, y: 420, shape: 'rect', seats: 6 },
])
const customDecor = ref<FloorDecor[]>([
  { id: 'tv', kind: 'tv', x: 500, y: 20 },
  { id: 'aq', kind: 'aquarium', x: 800, y: 300 },
  { id: 'door', kind: 'door', x: 500, y: 580 },
])
const customMerges = ref<FloorMerge[]>([])
const customSelection = ref<(string | number)[]>([])
const customKinds = {
  tv: { label: 'TV', icon: 'tv', width: 90, height: 14, shape: 'bar' as const, color: '#263238' },
  aquarium: { label: 'Aquarium', width: 120, height: 50 },
}
const refuse3 = (ids: (string | number)[]) => (ids.includes(3) ? 'Table 3 is booked' : true)
const customWalls = [{ id: 'w', points: [[20, 20], [980, 20], [980, 580], [20, 580], [20, 20]] as [number, number][] }]`"
    >
      <div class="flex flex-col gap-3 p-4 sm:p-6">
        <div class="flex flex-wrap items-center gap-2">
          <MButton icon="join" :disabled="customSelection.length < 2" @click="custom?.merge()">Merge{{ customSelection.length ? ` ${customSelection.length}` : '' }}</MButton>
          <MButton variant="text" icon="call_split" :disabled="!customMerges.length" @click="customMerges.forEach((m) => custom?.split(m.id))">Split all</MButton>
        </div>
        <MFloorPlan
          ref="custom"
          v-model:tables="customTables"
          v-model:decor="customDecor"
          v-model:merges="customMerges"
          v-model:selection="customSelection"
          :decor-kinds="customKinds"
          :walls="customWalls"
          selectable="multiple"
          :can-merge="refuse3"
          style="--m3-floor-wall: var(--color-primary)"
          @merge-refused="(_ids, reason) => toast.error(reason)"
        >
          <template #decor="{ item, kind }">
            <span v-if="item.kind === 'aquarium'" class="flex size-full items-center justify-center rounded-lg bg-gradient-to-b from-sky-300 to-blue-600 text-xl">🐟</span>
            <MIcon v-else-if="kind.icon" :name="kind.icon" />
          </template>
          <template #overlay="{ toPx }">
            <MAvatar name="Ana" :size="28" class="absolute shadow-elevation-2" :style="{ left: `${toPx(560)}px`, top: `${toPx(80)}px` }" />
          </template>
        </MFloorPlan>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Exposed</h3>
    <PropsTable :props="exposed" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Gestures and Keys</h3>
    <PropsTable :props="gestures" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Restyling</h3>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Custom properties on the plan (or any parent): <code>--m3-floor-wall</code>, <code>--m3-floor-wall-picked</code>,
      <code>--m3-floor-chair</code>, <code>--m3-floor-merge</code>, <code>--m3-floor-merge-label</code>. Shapes scale
      with the plan, so a table looks the same at any zoom: <code>--m3-floor-table-round</code> (a share of a table's
      shorter side, 0.3), <code>--m3-floor-zone-radius</code> (20), <code>--m3-floor-merge-radius</code> (30) and
      <code>--m3-floor-chair-radius</code> (6), in plan units. What's picked wears a ring that stays 2px on screen:
      <code>--m3-floor-sel</code> (its color) and <code>--m3-floor-sel-width</code>. Its own background, corners and size
      are plain CSS on the root; your classes win.
    </p>
    <h3 class="mt-6 mb-3 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MFloorPlan" />
  </div>
</template>
