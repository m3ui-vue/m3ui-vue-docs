<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MIcon, MTreemap, useFormat } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

// Disk usage
const f = useFormat()
const GB = 1024 ** 3
const folder = ref<string | number | null>(null)
const disk: HierarchyNode[] = [
  { id: 'media', label: 'Media', children: [
    { id: 'photos', label: 'Photos', children: [
      { label: '2026', value: 38 * GB }, { label: '2025', value: 31 * GB }, { label: '2024', value: 17 * GB },
    ] },
    { id: 'videos', label: 'Videos', value: 64 * GB },
    { id: 'music', label: 'Music', value: 22 * GB },
  ] },
  { id: 'apps', label: 'Applications', children: [
    { label: 'Games', value: 48 * GB }, { label: 'Design tools', value: 19 * GB }, { label: 'Browsers', value: 4 * GB },
    { label: 'Office', value: 7 * GB },
  ] },
  { id: 'system', label: 'System', value: 27 * GB },
  { id: 'code', label: 'Projects', children: [
    { label: 'node_modules', value: 21 * GB }, { label: 'Sources', value: 5 * GB }, { label: 'Builds', value: 8 * GB },
  ] },
  { id: 'docs', label: 'Documents', value: 9 * GB },
]

// A portfolio, by its change today
const holding = ref<string | number | null>('solar')
const portfolio: HierarchyNode[] = [
  { label: 'Technology', children: [
    { id: 'chips', label: 'Chip maker', value: 18200, metric: 2.4 }, { id: 'cloud', label: 'Cloud host', value: 12400, metric: -0.8 },
    { id: 'phones', label: 'Phones', value: 7600, metric: 0.3 }, { id: 'robots', label: 'Robotics', value: 3900, metric: -2.6 },
  ] },
  { label: 'Energy', children: [
    { id: 'solar', label: 'Solar', value: 9800, metric: 3.1 }, { id: 'wind', label: 'Wind', value: 5200, metric: 1.2 },
    { id: 'grid', label: 'Grid', value: 3100, metric: -0.4 },
  ] },
  { label: 'Health', children: [
    { id: 'labs', label: 'Labs', value: 6700, metric: -1.7 }, { id: 'devices', label: 'Devices', value: 5400, metric: 0.9 },
  ] },
  { label: 'Bonds', children: [{ id: 'bonds', label: 'Bond fund', value: 8900, metric: 0.1 }] },
]

// One level, with the small ones together
const visits: HierarchyNode[] = [
  { label: 'Germany', value: 4210 }, { label: 'United States', value: 3980 }, { label: 'Japan', value: 2350 },
  { label: 'Brazil', value: 1870 }, { label: 'France', value: 1540 }, { label: 'India', value: 1490 },
  { label: 'Poland', value: 620 }, { label: 'Argentina', value: 540 }, { label: 'Korea', value: 480 },
  { label: 'Spain', value: 450 }, { label: 'Italy', value: 390 }, { label: 'Kenya', value: 210 }, { label: 'Norway', value: 150 },
]

// Your own tiles
const icons: Record<string, string> = { Pizza: 'local_pizza', Coffee: 'local_cafe', Ramen: 'ramen_dining', 'Ice cream': 'icecream', Cake: 'cake', Breakfast: 'egg_alt' }
const menu: HierarchyNode[] = [
  { label: 'Pizza', value: 184 }, { label: 'Coffee', value: 142 }, { label: 'Ramen', value: 96 },
  { label: 'Ice cream', value: 61 }, { label: 'Cake', value: 48 }, { label: 'Breakfast', value: 37 },
]

// New data
const teams = { Support: ['Billing', 'Shipping', 'Returns', 'Accounts'], Product: ['Bugs', 'Ideas', 'Research'], Sales: ['Leads', 'Renewals'] }
const roll = (): HierarchyNode[] =>
  Object.entries(teams).map(([label, names]) => ({ label, children: names.map((name) => ({ label: name, value: 10 + Math.round(Math.random() * 90) })) }))
const queues = ref(roll())
function shuffle() {
  queues.value = roll()
}

const props: PropDef[] = [
  { name: 'data', type: 'HierarchyNode | HierarchyNode[]', description: 'The tree: a root node, or its first level as an array. Leaves need a value; negative and zero ones are left out' },
  { name: 'modelValue', type: 'string | number | null', description: 'The node shown (v-model): its id, or its path of labels ("Europe/Spain") when it has none. Null is the whole' },
  { name: 'selected', type: 'string | number | null', description: 'The highlighted node (v-model:selected)' },
  { name: 'depth', type: 'number', default: '2', description: 'Levels drawn at once; deeper ones wait for the zoom' },
  { name: 'minShare', type: 'number', default: '0.005', description: 'Children under this fraction of their parent are grouped in "Other", which opens like any node. 0 draws them all' },
  { name: 'maxItems', type: 'number', description: 'At most this many children per node, "Other" included' },
  { name: 'sort', type: 'boolean', default: 'true', description: 'Largest first; false keeps the data\'s order (with worse proportions)' },
  { name: 'colorBy', type: '\'branch\' | \'metric\'', default: '\'branch\'', description: 'branch: each first-level node has a color. metric: each tile\'s metric on a color scale' },
  { name: 'palette', type: 'string[]', description: 'Branch colors in order, M3 roles or CSS colors (a node\'s own color wins)' },
  { name: 'scale', type: '\'sequential\' | \'diverging\'', default: '\'diverging\'', description: 'metric: diverging around mid (a change), or sequential from low to high (an amount)' },
  { name: 'min', type: 'number', description: 'metric: the scale\'s low end; from the data by default' },
  { name: 'max', type: 'number', description: 'metric: the scale\'s high end; from the data by default' },
  { name: 'mid', type: 'number', description: 'metric: the neutral value of a diverging scale (0)' },
  { name: 'lowColor', type: 'string', description: 'metric: color of the low end, an M3 role or CSS color (error diverging, surface-container-highest sequential)' },
  { name: 'midColor', type: 'string', description: 'metric: color of the middle of a diverging scale' },
  { name: 'highColor', type: 'string', description: 'metric: color of the high end (info diverging, primary sequential)' },
  { name: 'steps', type: 'number | number[]', description: 'metric: a number of equal steps, or the values where the color changes. Continuous by default' },
  { name: 'legend', type: 'boolean', default: 'true', description: 'The color scale below, with color-by="metric"' },
  { name: 'gap', type: 'number', default: '3', description: 'Space between tiles, px' },
  { name: 'headers', type: 'boolean', default: 'true', description: 'Group names above their tiles' },
  { name: 'labels', type: '\'fit\' | \'truncate\' | \'none\'', default: '\'fit\'', description: 'fit shows a label whole or not at all, truncate cuts it with an ellipsis, none' },
  { name: 'showValues', type: 'boolean', default: 'true', description: 'The value under the label, when it fits' },
  { name: 'breadcrumbs', type: 'boolean', default: 'true', description: 'The path to the node shown, to go back; there when the data has more than one level' },
  { name: 'rootLabel', type: 'string', description: 'Name of the whole in the breadcrumbs; the root node\'s label, or "All"' },
  { name: 'drillable', type: 'boolean', default: 'true', description: 'Opening a node with children zooms into it; false only selects' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Hover, focus and events; false draws a still picture' },
  { name: 'tooltip', type: 'boolean', default: 'true', description: 'Name, value and share on hover and focus' },
  { name: 'format', type: 'ChartNumberFormat', description: 'Values: Intl.NumberFormat options, or a function (bytes, durations)' },
  { name: 'metricFormat', type: 'ChartNumberFormat', description: 'Metrics: Intl.NumberFormat options, or a function' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the numbers; defaults to the app\'s locale' },
  { name: 'label', type: 'string', description: 'Accessible name; "Treemap" in the app\'s language by default' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Spring to new data and between nodes; false (or reduced motion) jumps' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | number | null', description: 'The node now shown: its id, or its path of labels. Null for the whole.' },
  { name: 'update:selected', payload: 'string | number | null', description: 'The node picked without opening it: a leaf, or any node with drillable off.' },
  { name: 'select', payload: 'HierarchyEntry', description: 'A node was clicked or chosen with Enter, whether it opened or not.' },
  { name: 'hover', payload: 'HierarchyEntry | null', description: 'The node under the pointer or the keyboard focus, or null.' },
]
const slots: SlotDef[] = [
  { name: 'tile', scope: '{ entry, width, height, label }', description: 'Replaces the content of a tile. label is how the default one would fit, or null when it is hidden.' },
  { name: 'header', scope: '{ entry, width }', description: 'Replaces the content of a group header.' },
  { name: 'tooltip', scope: '{ entry }', description: 'Replaces the content of the tooltip.' },
  { name: 'breadcrumbs', scope: '{ path, go }', description: 'Replaces the breadcrumbs. path goes from the whole to the node shown, go(id) opens one.' },
  { name: 'empty', description: 'What shows without data.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTreemap</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A hierarchy as nested rectangles, each as large as its value: disk usage, a budget, a portfolio, sales by category.
        Opening a node zooms into it, with breadcrumbs to come back. Color goes by branch, or by a second number such as a
        change. What is too small to read is grouped in "Other", and labels show whole or not at all. For how the parts build
        up level by level, the same data also works in MSunburst.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Disk usage"
      description="Click a folder to zoom into it, then use the breadcrumbs or Escape to go back. Two levels show at once, and the sizes are written by your own function."
      :code="`<div class=&quot;w-full&quot;>
  <MTreemap v-model=&quot;folder&quot; :data=&quot;disk&quot; :format=&quot;(v: number) => f.bytes(v)&quot; root-label=&quot;This computer&quot; class=&quot;h-96&quot; />
  <p class=&quot;mt-3 text-body-medium text-on-surface-variant&quot;>v-model: {{ folder ?? 'null' }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTreemap, useFormat } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const f = useFormat()
const GB = 1024 ** 3
const folder = ref<string | number | null>(null)
const disk: HierarchyNode[] = [
  { id: 'media', label: 'Media', children: [
    { id: 'photos', label: 'Photos', children: [
      { label: '2026', value: 38 * GB }, { label: '2025', value: 31 * GB }, { label: '2024', value: 17 * GB },
    ] },
    { id: 'videos', label: 'Videos', value: 64 * GB },
    { id: 'music', label: 'Music', value: 22 * GB },
  ] },
  { id: 'apps', label: 'Applications', children: [
    { label: 'Games', value: 48 * GB }, { label: 'Design tools', value: 19 * GB }, { label: 'Browsers', value: 4 * GB },
    { label: 'Office', value: 7 * GB },
  ] },
  { id: 'system', label: 'System', value: 27 * GB },
  { id: 'code', label: 'Projects', children: [
    { label: 'node_modules', value: 21 * GB }, { label: 'Sources', value: 5 * GB }, { label: 'Builds', value: 8 * GB },
  ] },
  { id: 'docs', label: 'Documents', value: 9 * GB },
]`"
    >
      <div class="w-full">
        <MTreemap v-model="folder" :data="disk" :format="(v: number) => f.bytes(v)" root-label="This computer" class="h-96" />
        <p class="mt-3 text-body-medium text-on-surface-variant">v-model: {{ folder ?? 'null' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A portfolio, by its change today"
      description="Size is the money in each holding and color is a second number: red down, green up, in five steps from -3% to 3%. Pick a holding to outline it."
      :code="`<MTreemap
  v-model:selected=&quot;holding&quot;
  :data=&quot;portfolio&quot;
  color-by=&quot;metric&quot;
  :min=&quot;-3&quot;
  :max=&quot;3&quot;
  :steps=&quot;5&quot;
  high-color=&quot;success&quot;
  :format=&quot;{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }&quot;
  :metric-format=&quot;(v: number) => \`\${v > 0 ? '+' : ''}\${v.toFixed(1)}%\`&quot;
  :drillable=&quot;false&quot;
  label=&quot;Portfolio&quot;
  class=&quot;h-96 w-full&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MTreemap } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const holding = ref<string | number | null>('solar')
const portfolio: HierarchyNode[] = [
  { label: 'Technology', children: [
    { id: 'chips', label: 'Chip maker', value: 18200, metric: 2.4 }, { id: 'cloud', label: 'Cloud host', value: 12400, metric: -0.8 },
    { id: 'phones', label: 'Phones', value: 7600, metric: 0.3 }, { id: 'robots', label: 'Robotics', value: 3900, metric: -2.6 },
  ] },
  { label: 'Energy', children: [
    { id: 'solar', label: 'Solar', value: 9800, metric: 3.1 }, { id: 'wind', label: 'Wind', value: 5200, metric: 1.2 },
    { id: 'grid', label: 'Grid', value: 3100, metric: -0.4 },
  ] },
  { label: 'Health', children: [
    { id: 'labs', label: 'Labs', value: 6700, metric: -1.7 }, { id: 'devices', label: 'Devices', value: 5400, metric: 0.9 },
  ] },
  { label: 'Bonds', children: [{ id: 'bonds', label: 'Bond fund', value: 8900, metric: 0.1 }] },
]`"
    >
      <MTreemap
        v-model:selected="holding"
        :data="portfolio"
        color-by="metric"
        :min="-3"
        :max="3"
        :steps="5"
        high-color="success"
        :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
        :metric-format="(v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`"
        :drillable="false"
        label="Portfolio"
        class="h-96 w-full"
      />
    </ComponentDemo>

    <ComponentDemo
      title="One level, with the small ones together"
      description="With depth 1 there are no groups. Countries under 4% of the visits go to &quot;Other&quot;, which opens like any other tile."
      :code="`<MTreemap :data=&quot;visits&quot; :depth=&quot;1&quot; :min-share=&quot;0.04&quot; :palette=&quot;['tertiary', 'tertiary-container']&quot; root-label=&quot;All countries&quot; class=&quot;h-72 w-full&quot; />`"
      :script="`import { MTreemap } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const visits: HierarchyNode[] = [
  { label: 'Germany', value: 4210 }, { label: 'United States', value: 3980 }, { label: 'Japan', value: 2350 },
  { label: 'Brazil', value: 1870 }, { label: 'France', value: 1540 }, { label: 'India', value: 1490 },
  { label: 'Poland', value: 620 }, { label: 'Argentina', value: 540 }, { label: 'Korea', value: 480 },
  { label: 'Spain', value: 450 }, { label: 'Italy', value: 390 }, { label: 'Kenya', value: 210 }, { label: 'Norway', value: 150 },
]`"
    >
      <MTreemap :data="visits" :depth="1" :min-share="0.04" :palette="['tertiary', 'tertiary-container']" root-label="All countries" class="h-72 w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Your own tiles"
      description="The tile slot gets the node and the size it has, so the content can change with the room there is."
      :code="`<MTreemap :data=&quot;menu&quot; :depth=&quot;1&quot; :drillable=&quot;false&quot; :gap=&quot;6&quot; class=&quot;h-80 w-full&quot;>
  <template #tile=&quot;{ entry, width, height }&quot;>
    <div class=&quot;flex h-full flex-col justify-between p-1.5&quot;>
      <MIcon :name=&quot;icons[entry.label] ?? 'restaurant'&quot; :size=&quot;width > 140 && height > 110 ? 40 : 24&quot; />
      <div v-if=&quot;width > 72 && height > 72&quot;>
        <div class=&quot;truncate text-title-small&quot;>{{ entry.label }}</div>
        <div class=&quot;text-body-small&quot;>{{ entry.value }} sold</div>
      </div>
    </div>
  </template>
</MTreemap>`"
      :script="`import { MIcon, MTreemap } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const icons: Record<string, string> = { Pizza: 'local_pizza', Coffee: 'local_cafe', Ramen: 'ramen_dining', 'Ice cream': 'icecream', Cake: 'cake', Breakfast: 'egg_alt' }
const menu: HierarchyNode[] = [
  { label: 'Pizza', value: 184 }, { label: 'Coffee', value: 142 }, { label: 'Ramen', value: 96 },
  { label: 'Ice cream', value: 61 }, { label: 'Cake', value: 48 }, { label: 'Breakfast', value: 37 },
]`"
    >
      <MTreemap :data="menu" :depth="1" :drillable="false" :gap="6" class="h-80 w-full">
        <template #tile="{ entry, width, height }">
          <div class="flex h-full flex-col justify-between p-1.5">
            <MIcon :name="icons[entry.label] ?? 'restaurant'" :size="width > 140 && height > 110 ? 40 : 24" />
            <div v-if="width > 72 && height > 72">
              <div class="truncate text-title-small">{{ entry.label }}</div>
              <div class="text-body-small">{{ entry.value }} sold</div>
            </div>
          </div>
        </template>
      </MTreemap>
    </ComponentDemo>

    <ComponentDemo
      title="New data"
      description="Tiles spring to their new place and size, also when their order changes."
      :code="`<div class=&quot;flex w-full flex-col items-start gap-4&quot;>
  <MTreemap :data=&quot;queues&quot; class=&quot;h-72 w-full self-stretch&quot; />
  <MButton variant=&quot;tonal&quot; icon=&quot;shuffle&quot; @click=&quot;shuffle&quot;>New numbers</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MTreemap } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const teams = { Support: ['Billing', 'Shipping', 'Returns', 'Accounts'], Product: ['Bugs', 'Ideas', 'Research'], Sales: ['Leads', 'Renewals'] }
const roll = (): HierarchyNode[] =>
  Object.entries(teams).map(([label, names]) => ({ label, children: names.map((name) => ({ label: name, value: 10 + Math.round(Math.random() * 90) })) }))
const queues = ref(roll())
function shuffle() {
  queues.value = roll()
}`"
    >
      <div class="flex w-full flex-col items-start gap-4">
        <MTreemap :data="queues" class="h-72 w-full self-stretch" />
        <MButton variant="tonal" icon="shuffle" @click="shuffle">New numbers</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Data</h3>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A node of the data is <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">{ id?, label, value?, metric?, color?, children? }</code>. A parent adds up its children; when it brings a larger <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">value</code> of its own, the difference shows as "Unlisted". Without an <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">id</code> a node is known by its path of labels, such as <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Europe/Spain</code>.
    </p>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Slots and events get a node as a <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">HierarchyEntry</code>: <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">id</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">label</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">value</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">metric</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">depth</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">share</code> (of its parent), <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">totalShare</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">path</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">node</code> (yours), <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">kind</code> (<code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">node</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">other</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">rest</code>), <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">grouped</code> (the nodes in an "Other") and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">hasChildren</code>.
    </p>
    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Tab reaches the chart. The arrows move to the tile on that side, a group being its header. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Space</code> opens or selects, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Escape</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Backspace</code> goes back a level, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Home</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">End</code> go to the first and last tile.
    </p>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomTo(id)</code> (null for the whole), <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomOut()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code>.
    </p>

    <ComponentPager current="MTreemap" />
  </div>
</template>
