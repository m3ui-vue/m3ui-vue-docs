<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MIcon, MSankey } from '@m3ui-vue/m3ui-vue'
import type { SankeyLink, SankeyNode } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Where energy goes ──
const energy: SankeyLink[] = [
  { source: 'Gas', target: 'Heating', value: 18 },
  { source: 'Gas', target: 'Electricity', value: 22 },
  { source: 'Hydro', target: 'Electricity', value: 30 },
  { source: 'Solar', target: 'Electricity', value: 12 },
  { source: 'Wind', target: 'Electricity', value: 16 },
  { source: 'Oil', target: 'Transport', value: 35 },
  { source: 'Oil', target: 'Industry', value: 9 },
  { source: 'Heating', target: 'Homes', value: 14 },
  { source: 'Heating', target: 'Losses', value: 4 },
  { source: 'Electricity', target: 'Homes', value: 28 },
  { source: 'Electricity', target: 'Industry', value: 30 },
  { source: 'Electricity', target: 'Transport', value: 4 },
  { source: 'Electricity', target: 'Losses', value: 18 },
]
const code0 = `<MSankey :links="energy" :format="(v) => \`\${v} TWh\`" label="Energy by source and use" class="h-90 w-full" />`
const script0 = `import { MSankey } from '@m3ui-vue/m3ui-vue'
import type { SankeyLink } from '@m3ui-vue/m3ui-vue'

const energy: SankeyLink[] = [
  { source: 'Gas', target: 'Heating', value: 18 },
  { source: 'Gas', target: 'Electricity', value: 22 },
  { source: 'Hydro', target: 'Electricity', value: 30 },
  { source: 'Solar', target: 'Electricity', value: 12 },
  { source: 'Wind', target: 'Electricity', value: 16 },
  { source: 'Oil', target: 'Transport', value: 35 },
  { source: 'Oil', target: 'Industry', value: 9 },
  { source: 'Heating', target: 'Homes', value: 14 },
  { source: 'Heating', target: 'Losses', value: 4 },
  { source: 'Electricity', target: 'Homes', value: 28 },
  { source: 'Electricity', target: 'Industry', value: 30 },
  { source: 'Electricity', target: 'Transport', value: 4 },
  { source: 'Electricity', target: 'Losses', value: 18 },
]`

// ── A month of money ──
const dollars = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const
const accounts: SankeyNode[] = [
  { id: 'salary', label: 'Salary', color: 'primary' },
  { id: 'side', label: 'Side jobs', color: 'primary' },
  { id: 'income', label: 'Income', color: 'primary' },
  { id: 'rent', label: 'Rent', color: 'error' },
  { id: 'food', label: 'Food', color: 'tertiary' },
  { id: 'fun', label: 'Going out', color: 'secondary' },
  { id: 'saved', label: 'Saved', color: 'success' },
]
const monthOf = (side: number, food: number, fun: number): SankeyLink[] => [
  { source: 'salary', target: 'income', value: 3200 },
  { source: 'side', target: 'income', value: side },
  { source: 'income', target: 'rent', value: 1200 },
  { source: 'income', target: 'food', value: food },
  { source: 'income', target: 'fun', value: fun },
  { source: 'income', target: 'saved', value: 3200 + side - 1200 - food - fun },
]
const months = [monthOf(600, 640, 420), monthOf(1500, 520, 980), monthOf(150, 710, 260)]
const month = ref(0)
const money = computed(() => months[month.value]!)
const nextMonth = () => { month.value = (month.value + 1) % months.length }
const code1 = `<div class="flex w-full flex-col gap-4">
  <MSankey :links="money" :nodes="accounts" link-color="target" :format="dollars" label="Where this month went" class="w-full" />
  <MButton variant="tonal" icon="calendar_month" class="self-center" @click="nextMonth">Next month</MButton>
</div>`
const script1 = `import { computed, ref } from 'vue'
import { MButton, MSankey } from '@m3ui-vue/m3ui-vue'
import type { SankeyLink, SankeyNode } from '@m3ui-vue/m3ui-vue'

const dollars = { style: 'currency', currency: 'USD', maximumFractionDigits: 0 } as const
const accounts: SankeyNode[] = [
  { id: 'salary', label: 'Salary', color: 'primary' },
  { id: 'side', label: 'Side jobs', color: 'primary' },
  { id: 'income', label: 'Income', color: 'primary' },
  { id: 'rent', label: 'Rent', color: 'error' },
  { id: 'food', label: 'Food', color: 'tertiary' },
  { id: 'fun', label: 'Going out', color: 'secondary' },
  { id: 'saved', label: 'Saved', color: 'success' },
]
const monthOf = (side: number, food: number, fun: number): SankeyLink[] => [
  { source: 'salary', target: 'income', value: 3200 },
  { source: 'side', target: 'income', value: side },
  { source: 'income', target: 'rent', value: 1200 },
  { source: 'income', target: 'food', value: food },
  { source: 'income', target: 'fun', value: fun },
  { source: 'income', target: 'saved', value: 3200 + side - 1200 - food - fun },
]
const months = [monthOf(600, 640, 420), monthOf(1500, 520, 980), monthOf(150, 710, 260)]
const month = ref(0)
const money = computed(() => months[month.value]!)
const nextMonth = () => { month.value = (month.value + 1) % months.length }`

// ── Vertical, with a selection ──
const page = ref<string | number | null>('Pricing')
const visits: SankeyLink[] = [
  { source: 'Search', target: 'Home', value: 420 },
  { source: 'Search', target: 'Blog', value: 260 },
  { source: 'Social', target: 'Blog', value: 180 },
  { source: 'Home', target: 'Pricing', value: 240 },
  { source: 'Home', target: 'Left', value: 180 },
  { source: 'Blog', target: 'Pricing', value: 110 },
  { source: 'Blog', target: 'Left', value: 330 },
  { source: 'Pricing', target: 'Sign-up', value: 130 },
  { source: 'Pricing', target: 'Left', value: 220 },
]
const code2 = `<div class="flex w-full max-w-md flex-col gap-3">
  <MSankey v-model:selected="page" :links="visits" orientation="vertical" align="start" selectable label="Paths through the site" class="w-full" />
  <p class="text-center text-body-medium text-on-surface-variant">{{ page ? \`Showing the visits through \${page}\` : 'Pick a page' }}</p>
</div>`
const script2 = `import { ref } from 'vue'
import { MSankey } from '@m3ui-vue/m3ui-vue'
import type { SankeyLink } from '@m3ui-vue/m3ui-vue'

const page = ref<string | number | null>('Pricing')
const visits: SankeyLink[] = [
  { source: 'Search', target: 'Home', value: 420 },
  { source: 'Search', target: 'Blog', value: 260 },
  { source: 'Social', target: 'Blog', value: 180 },
  { source: 'Home', target: 'Pricing', value: 240 },
  { source: 'Home', target: 'Left', value: 180 },
  { source: 'Blog', target: 'Pricing', value: 110 },
  { source: 'Blog', target: 'Left', value: 330 },
  { source: 'Pricing', target: 'Sign-up', value: 130 },
  { source: 'Pricing', target: 'Left', value: 220 },
]`

// ── Flows that come back ──
const loops = ref<SankeyLink[]>([])
const parcels: SankeyLink[] = [
  { source: 'Warehouse', target: 'Sorting', value: 90 },
  { source: 'Shops', target: 'Sorting', value: 40 },
  { source: 'Sorting', target: 'Courier', value: 95 },
  { source: 'Sorting', target: 'Lockers', value: 45 },
  { source: 'Courier', target: 'Delivered', value: 85 },
  { source: 'Lockers', target: 'Delivered', value: 40 },
  { source: 'Courier', target: 'Sorting', value: 10 },
]
const code3 = `<div class="flex w-full flex-col gap-3">
  <MSankey :links="parcels" link-color="source" label="Parcels" class="w-full" @cycle="(links) => (loops = links)" />
  <p class="text-body-medium text-on-surface-variant">Coming back: {{ loops.map((l) => \`\${l.source} to \${l.target}\`).join(', ') }}</p>
</div>`
const script3 = `import { ref } from 'vue'
import { MSankey } from '@m3ui-vue/m3ui-vue'
import type { SankeyLink } from '@m3ui-vue/m3ui-vue'

const loops = ref<SankeyLink[]>([])
const parcels: SankeyLink[] = [
  { source: 'Warehouse', target: 'Sorting', value: 90 },
  { source: 'Shops', target: 'Sorting', value: 40 },
  { source: 'Sorting', target: 'Courier', value: 95 },
  { source: 'Sorting', target: 'Lockers', value: 45 },
  { source: 'Courier', target: 'Delivered', value: 85 },
  { source: 'Lockers', target: 'Delivered', value: 40 },
  { source: 'Courier', target: 'Sorting', value: 10 },
]`

// ── Nodes you can move ──
const places = ref<Record<string, number>>({})
const staff: SankeyLink[] = [
  { source: 'Design', target: 'App', value: 3 },
  { source: 'Design', target: 'Website', value: 2 },
  { source: 'Engineering', target: 'App', value: 8 },
  { source: 'Engineering', target: 'Platform', value: 5 },
  { source: 'Support', target: 'Website', value: 2 },
  { source: 'Support', target: 'Platform', value: 1 },
]
const code4 = `<div class="flex w-full flex-col gap-4">
  <MSankey v-model:positions="places" :links="staff" draggable label="People by team and project" class="w-full" />
  <MButton variant="text" icon="restart_alt" class="self-center" :disabled="!Object.keys(places).length" @click="places = {}">Reset</MButton>
</div>`
const script4 = `import { ref } from 'vue'
import { MButton, MSankey } from '@m3ui-vue/m3ui-vue'
import type { SankeyLink } from '@m3ui-vue/m3ui-vue'

const places = ref<Record<string, number>>({})
const staff: SankeyLink[] = [
  { source: 'Design', target: 'App', value: 3 },
  { source: 'Design', target: 'Website', value: 2 },
  { source: 'Engineering', target: 'App', value: 8 },
  { source: 'Engineering', target: 'Platform', value: 5 },
  { source: 'Support', target: 'Website', value: 2 },
  { source: 'Support', target: 'Platform', value: 1 },
]`

// ── Your own nodes and labels ──
const icons: Record<string, string> = { mains: 'water_drop', shower: 'shower', kitchen: 'countertops', garden: 'yard' }
const basins: SankeyNode[] = [
  { id: 'mains', label: 'Mains' },
  { id: 'shower', label: 'Shower', color: 'primary' },
  { id: 'kitchen', label: 'Kitchen', color: 'primary' },
  { id: 'garden', label: 'Garden', color: 'primary' },
]
const water: SankeyLink[] = [
  { source: 'mains', target: 'shower', value: 120 },
  { source: 'mains', target: 'kitchen', value: 45 },
  { source: 'mains', target: 'garden', value: 70 },
]
const code5 = `<MSankey :links="water" :nodes="basins" link-color="outline-variant" :node-width="6" :label-width="150" class="w-full" label="Water through the house">
  <template #node="{ x, y, width, height, color }">
    <rect :x="x" :y="y" :width="width" :height="height" :rx="width / 2" :fill="color" />
  </template>
  <template #label="{ node, formatted }">
    <div class="flex items-center gap-1.5">
      <MIcon :name="icons[node.id]!" :size="18" class="shrink-0 text-primary" />
      <span class="truncate">{{ node.label }}, {{ formatted }} L</span>
    </div>
  </template>
</MSankey>`
const script5 = `import { MIcon, MSankey } from '@m3ui-vue/m3ui-vue'
import type { SankeyLink, SankeyNode } from '@m3ui-vue/m3ui-vue'

const icons: Record<string, string> = { mains: 'water_drop', shower: 'shower', kitchen: 'countertops', garden: 'yard' }
const basins: SankeyNode[] = [
  { id: 'mains', label: 'Mains' },
  { id: 'shower', label: 'Shower', color: 'primary' },
  { id: 'kitchen', label: 'Kitchen', color: 'primary' },
  { id: 'garden', label: 'Garden', color: 'primary' },
]
const water: SankeyLink[] = [
  { source: 'mains', target: 'shower', value: 120 },
  { source: 'mains', target: 'kitchen', value: 45 },
  { source: 'mains', target: 'garden', value: 70 },
]`

const props: PropDef[] = [
  { name: 'links', type: 'SankeyLink[]', description: 'The flows: { source, target, value } by node id. Links with no positive value are left out' },
  { name: 'nodes', type: 'SankeyNode[]', description: 'The nodes\' labels, colors and fixed columns. Optional: the ones only named by links are added after these' },
  { name: 'orientation', type: '\'horizontal\' | \'vertical\'', default: '\'horizontal\'', description: 'horizontal flows left to right, vertical top to bottom (better on a phone when there are many columns)' },
  { name: 'align', type: 'SankeyAlign', default: '\'justify\'', description: 'Column of the nodes: justify puts the ones nothing leaves in the last column, start keeps every node as early as it can be, end as late as it can be, center moves the first nodes next to what they feed' },
  { name: 'sort', type: '\'input\' | \'auto\'', default: '\'auto\'', description: 'auto orders each column to reduce crossings; input keeps the data\'s order' },
  { name: 'iterations', type: 'number', default: '24', description: 'Relaxation passes: more straighten the links a little further, at a cost with hundreds of nodes' },
  { name: 'nodeWidth', type: 'number', default: '16', description: 'Thickness of the nodes, in px' },
  { name: 'nodeGap', type: 'number', default: '16', description: 'Space between the nodes of a column, in px (less when they wouldn\'t fit)' },
  { name: 'linkColor', type: '\'target\' | \'gradient\' | \'source\' | string', default: '\'gradient\'', description: 'Color of the links: their source\'s, their target\'s, a gradient of both, or one M3 role or CSS color' },
  { name: 'colors', type: 'readonly string[]', default: 'primary, tertiary, secondary, then their containers', description: 'Colors for the nodes without one of their own, in order: M3 roles or CSS colors' },
  { name: 'highlight', type: '\'none\' | \'path\' | \'direct\'', default: '\'path\'', description: 'What gets highlighted with a node or link: the whole path through it, its direct neighbors, or none' },
  { name: 'labels', type: 'boolean', default: 'true', description: 'Names next to the nodes (the ones with no room are left to the tooltip)' },
  { name: 'labelWidth', type: 'number', description: 'Room for the last column\'s labels, in px, when horizontal. By default what the names take, up to a third of the width: set it when the label slot draws more than the name.' },
  { name: 'showValues', type: 'boolean', default: 'true', description: 'Values under the names, where there\'s room' },
  { name: 'format', type: 'Intl.NumberFormatOptions | (value: number) => string', description: 'Intl.NumberFormat options for the values, or a function' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the numbers; defaults to the app\'s locale' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Tooltips, highlight and keyboard focus; without it, it\'s a picture with a text list for screen readers' },
  { name: 'selectable', type: 'boolean', default: 'false', description: 'Nodes and links are buttons: a click, Enter or Space emits select, and a node toggles v-model:selected' },
  { name: 'draggable', type: 'boolean', default: 'false', description: 'Nodes slide across the flow by dragging (a long press on touch) or with Shift + arrows' },
  { name: 'label', type: 'string', description: 'Accessible name; defaults to the number of nodes and links, in the app\'s language' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Spring to new data; false (or reduced motion) jumps' },
  { name: 'v-model:selected', type: 'string | number | null', default: 'null', description: 'The id of the node that stays highlighted, with selectable' },
  { name: 'v-model:positions', type: 'Record<string, number>', default: '{}', description: 'Where the nodes moved by hand are: their center across the flow (0–1) by node id. Save it to restore a layout' },
]
const events: EventDef[] = [
  { name: 'select', payload: '(selection: SankeySelection)', description: 'A node or link was picked with a click, Enter or Space (with selectable): { type, node | link }' },
  { name: 'hover', payload: '(selection: SankeySelection | null)', description: 'The node or link under the pointer or the keyboard focus, or null when it leaves' },
  { name: 'move', payload: '(node: SankeyNode, position: number)', description: 'A node was moved by hand (draggable): the node and where its center is across the flow, 0–1' },
  { name: 'cycle', payload: '(links: SankeyLink[])', description: 'The links that close a cycle, when the data has any' },
]
const slots: SlotDef[] = [
  { name: 'link', description: 'A link\'s shape, as SVG (d outlines a ribbon to fill, or with loop, a line to stroke width wide)', scope: '{ link, value, d, width, color, loop, active, dimmed }' },
  { name: 'node', description: 'A node\'s shape, as SVG', scope: '{ node, value, x, y, width, height, color, active, dimmed }' },
  { name: 'empty', description: 'Shown when there\'s nothing to draw' },
  { name: 'label', description: 'A node\'s label (HTML)', scope: '{ node, value, formatted }' },
  { name: 'tooltip', description: 'The tooltip\'s content (node or link, the other is undefined)', scope: '{ node, link, value, formatted }' },
]
const typesCode = `interface SankeyLink {
  source: string | number // the id of a node
  target: string | number
  value: number
  color?: string // an M3 role or any CSS color
  label?: string // what flows, for the tooltip
}

interface SankeyNode {
  id: string | number
  label?: string
  color?: string
  column?: number // put it in this column
}

type SankeySelection = { type: 'node'; node: SankeyNode } | { type: 'link'; link: SankeyLink }`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSankey</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        How quantities flow from one thing to the next: energy, money, visitors. Each link is as wide as its value, and
        pointing at a node or link lights up everything connected to it, up and down the flow. Nodes are placed in columns
        and ordered to cross as little as possible, and the ones with no room for a label keep it in the tooltip. Plain SVG,
        with no chart library.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Where energy goes"
      description="Links are all it needs: the nodes, their columns and their order come out of them. Point at Electricity, or Tab to the chart and use the arrows."
      :code="code0"
      :script="script0"
    >
      <MSankey :links="energy" :format="(v) => `${v} TWh`" label="Energy by source and use" class="h-90 w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="A month of money"
      description="Nodes with labels and colors of their own, links in the color of where the money ends up, values as currency. New numbers spring into place."
      :code="code1"
      :script="script1"
    >
      <div class="flex w-full flex-col gap-4">
        <MSankey :links="money" :nodes="accounts" link-color="target" :format="dollars" label="Where this month went" class="w-full" />
        <MButton variant="tonal" icon="calendar_month" class="self-center" @click="nextMonth">Next month</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical, with a selection"
      description="Top to bottom reads better on a phone. With selectable, a click or Enter keeps a node lit and tells the app which one it was."
      :code="code2"
      :script="script2"
    >
      <div class="flex w-full max-w-md flex-col gap-3">
        <MSankey v-model:selected="page" :links="visits" orientation="vertical" align="start" selectable label="Paths through the site" class="w-full" />
        <p class="text-center text-body-medium text-on-surface-variant">{{ page ? `Showing the visits through ${page}` : 'Pick a page' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Flows that come back"
      description="A cycle does not break the layout: its smallest link is drawn as a loop, and the cycle event says which ones they are."
      :code="code3"
      :script="script3"
    >
      <div class="flex w-full flex-col gap-3">
        <MSankey :links="parcels" link-color="source" label="Parcels" class="w-full" @cycle="(links) => (loops = links)" />
        <p class="text-body-medium text-on-surface-variant">Coming back: {{ loops.map((l) => `${l.source} to ${l.target}`).join(', ') }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Nodes you can move"
      description="Drag a node along its column (long press on a phone), or focus it and press Shift with the arrows. The rest make room, and v-model:positions is what to save."
      :code="code4"
      :script="script4"
    >
      <div class="flex w-full flex-col gap-4">
        <MSankey v-model:positions="places" :links="staff" draggable label="People by team and project" class="w-full" />
        <MButton variant="text" icon="restart_alt" class="self-center" :disabled="!Object.keys(places).length" @click="places = {}">Reset</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own nodes and labels"
      description="The node and link slots are drawn inside the SVG; the label slot is plain HTML."
      :code="code5"
      :script="script5"
    >
      <MSankey :links="water" :nodes="basins" link-color="outline-variant" :node-width="6" :label-width="150" class="w-full" label="Water through the house">
        <template #node="{ x, y, width, height, color }">
          <rect :x="x" :y="y" :width="width" :height="height" :rx="width / 2" :fill="color" />
        </template>
        <template #label="{ node, formatted }">
          <div class="flex items-center gap-1.5">
            <MIcon :name="icons[node.id]!" :size="18" class="shrink-0 text-primary" />
            <span class="truncate">{{ node.label }}, {{ formatted }} L</span>
          </div>
        </template>
      </MSankey>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Data</h3>
    <pre class="overflow-x-auto rounded-md bg-surface-container p-4 font-mono text-body-small">{{ typesCode }}</pre>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <ul class="list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li>Tab moves to the chart, and again out of it: it is a single stop.</li>
      <li>The arrows along the flow go from a node to its first link and on to the node at its other end. The ones across it go to the next node of the column, or the next link of the same node.</li>
      <li>Home and End go to the first and last node.</li>
      <li>Enter or Space picks the node or link, with <code>selectable</code>.</li>
      <li>Shift with the arrows across the flow moves the node, with <code>draggable</code>.</li>
      <li>Escape hides the tooltip, or puts back a node being dragged.</li>
    </ul>

    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">cycles</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focusNode</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">resetPositions</code>.
    </p>

    <ComponentPager current="MSankey" />
  </div>
</template>
