<script setup lang="ts">
import { ref } from 'vue'
import { MIcon, MSunburst } from '@m3ui-vue/m3ui-vue'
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

// A monthly budget
const shown = ref<string | number | null>(null)
const budget: HierarchyNode = {
  label: 'March',
  children: [
    { id: 'home', label: 'Home', children: [
      { label: 'Rent', value: 980 },
      { label: 'Utilities', children: [{ label: 'Power', value: 74 }, { label: 'Water', value: 31 }, { label: 'Internet', value: 40 }] },
      { label: 'Repairs', value: 90 },
    ] },
    { id: 'food', label: 'Food', children: [
      { label: 'Groceries', children: [{ label: 'Market', value: 260 }, { label: 'Bakery', value: 58 }] },
      { label: 'Eating out', value: 175 },
    ] },
    { id: 'transport', label: 'Transport', children: [{ label: 'Train', value: 120 }, { label: 'Bike', value: 35 }] },
    { id: 'fun', label: 'Fun', children: [{ label: 'Concerts', value: 85 }, { label: 'Games', value: 45 }, { label: 'Books', value: 38 }] },
    { id: 'savings', label: 'Savings', value: 400 },
  ],
}

// Test coverage by folder
const files: HierarchyNode[] = [
  { label: 'cart', children: [{ label: 'total.ts', value: 320, metric: 98 }, { label: 'coupon.ts', value: 210, metric: 91 }, { label: 'Cart.vue', value: 450, metric: 72 }] },
  { label: 'search', children: [{ label: 'index.ts', value: 610, metric: 64 }, { label: 'rank.ts', value: 280, metric: 88 }] },
  { label: 'account', children: [{ label: 'login.ts', value: 240, metric: 95 }, { label: 'Profile.vue', value: 380, metric: 43 }] },
  { label: 'utils', children: [{ label: 'date.ts', value: 170, metric: 100 }, { label: 'money.ts', value: 130, metric: 100 }] },
]

// A flavor wheel
const flavor = ref<string | number | null>(null)
const wheel = { Fruity: ['Berry', 'Citrus', 'Peach', 'Apple'], Floral: ['Jasmine', 'Rose'], Sweet: ['Honey', 'Caramel', 'Vanilla'], Nutty: ['Almond', 'Cocoa', 'Hazelnut'], Spicy: ['Clove', 'Pepper'] }
const flavors: HierarchyNode[] = Object.entries(wheel).map(([label, names]) => ({ label, children: names.map((name) => ({ id: name, label: name, value: 1 })) }))

// Your own middle
const sources: Record<string, string> = { Solar: 'solar_power', Wind: 'wind_power', Hydro: 'water_drop', Gas: 'local_fire_department' }
const power: HierarchyNode = {
  label: 'Power today',
  children: [
    { label: 'Solar', value: 41, color: 'warning' }, { label: 'Wind', value: 29, color: 'info' },
    { label: 'Hydro', value: 18, color: 'success' }, { label: 'Gas', value: 12, color: 'outline' },
  ],
}

const props: PropDef[] = [
  { name: 'data', type: 'HierarchyNode | HierarchyNode[]', description: 'The tree: a root node, or its first level as an array. Leaves need a value; negative and zero ones are left out' },
  { name: 'modelValue', type: 'string | number | null', description: 'The node shown (v-model): its id, or its path of labels ("Europe/Spain") when it has none. Null is the whole' },
  { name: 'selected', type: 'string | number | null', description: 'The highlighted node (v-model:selected)' },
  { name: 'depth', type: 'number', default: '3', description: 'Rings drawn at once; deeper levels wait for the zoom' },
  { name: 'minShare', type: 'number', default: '0.01', description: 'Children under this fraction of their parent are grouped in "Other", which opens like any node. 0 draws them all' },
  { name: 'maxItems', type: 'number', description: 'At most this many children per node, "Other" included' },
  { name: 'sort', type: 'boolean', default: 'true', description: 'Largest first, clockwise from the top; false keeps the data\'s order' },
  { name: 'colorBy', type: '\'branch\' | \'metric\'', default: '\'branch\'', description: 'branch: each first-level node has a color, lighter in the outer rings. metric: each arc\'s metric on a color scale' },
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
  { name: 'gap', type: 'number', default: '2', description: 'Space between arcs, px' },
  { name: 'labels', type: '\'auto\' | \'curved\' | \'radial\' | \'none\'', default: '\'auto\'', description: 'auto runs along the arc or across the ring, whichever fits; curved and radial use only that one; none' },
  { name: 'hole', type: 'number', default: '0.3', description: 'Radius of the middle, as a fraction of the chart\'s (0 to 0.8). With one or two rings it grows by itself' },
  { name: 'rootLabel', type: 'string', description: 'Name of the whole; the root node\'s label, or "All"' },
  { name: 'drillable', type: 'boolean', default: 'true', description: 'Opening an arc with children zooms into it; false only selects' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Hover, focus and events; false draws a still picture' },
  { name: 'tooltip', type: 'boolean', default: 'true', description: 'Path, value and share on hover and focus' },
  { name: 'format', type: 'ChartNumberFormat', description: 'Values: Intl.NumberFormat options, or a function (bytes, durations)' },
  { name: 'metricFormat', type: 'ChartNumberFormat', description: 'Metrics: Intl.NumberFormat options, or a function' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the numbers; defaults to the app\'s locale' },
  { name: 'label', type: 'string', description: 'Accessible name; "Sunburst chart" in the app\'s language by default' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Spring to new data and between nodes; false (or reduced motion) jumps' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | number | null', description: 'The node now shown: its id, or its path of labels. Null for the whole.' },
  { name: 'update:selected', payload: 'string | number | null', description: 'The node picked without opening it: a leaf, or any node with drillable off.' },
  { name: 'select', payload: 'HierarchyEntry', description: 'A node was clicked or chosen with Enter, whether it opened or not.' },
  { name: 'hover', payload: 'HierarchyEntry | null', description: 'The node under the pointer or the keyboard focus, or null.' },
]
const slots: SlotDef[] = [
  { name: 'center', scope: '{ entry, current, zoomed, back }', description: 'Replaces the content of the middle. entry is the hovered node, or current (the node shown) without one.' },
  { name: 'tooltip', scope: '{ entry }', description: 'Replaces the content of the tooltip.' },
  { name: 'empty', description: 'What shows without data.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSunburst</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A hierarchy as rings: each arc is as wide as its value, and each level is one ring further out. It shows how a total is
        built up, where MTreemap (same data) is better at comparing sizes. Click an arc to zoom in until it is the whole
        circle, and the middle to go back. Hovering lights up the path from the first ring to the arc.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A monthly budget"
      description="Three levels of spending. Open Home or Food, then click the middle to go back. The middle tells the total, or the arc you point at."
      :code="`<MSunburst v-model=&quot;shown&quot; :data=&quot;budget&quot; :format=&quot;{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }&quot; class=&quot;h-96 w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MSunburst } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const shown = ref<string | number | null>(null)
const budget: HierarchyNode = {
  label: 'March',
  children: [
    { id: 'home', label: 'Home', children: [
      { label: 'Rent', value: 980 },
      { label: 'Utilities', children: [{ label: 'Power', value: 74 }, { label: 'Water', value: 31 }, { label: 'Internet', value: 40 }] },
      { label: 'Repairs', value: 90 },
    ] },
    { id: 'food', label: 'Food', children: [
      { label: 'Groceries', children: [{ label: 'Market', value: 260 }, { label: 'Bakery', value: 58 }] },
      { label: 'Eating out', value: 175 },
    ] },
    { id: 'transport', label: 'Transport', children: [{ label: 'Train', value: 120 }, { label: 'Bike', value: 35 }] },
    { id: 'fun', label: 'Fun', children: [{ label: 'Concerts', value: 85 }, { label: 'Games', value: 45 }, { label: 'Books', value: 38 }] },
    { id: 'savings', label: 'Savings', value: 400 },
  ],
}`"
    >
      <MSunburst v-model="shown" :data="budget" :format="{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }" class="h-96 w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Test coverage by folder"
      description="The width is the lines of code and the color is how many are covered, on a scale from 40% to 100%. A folder gets the average of its files, weighted by size."
      :code="`<MSunburst
  :data=&quot;files&quot;
  color-by=&quot;metric&quot;
  scale=&quot;sequential&quot;
  :min=&quot;40&quot;
  :max=&quot;100&quot;
  low-color=&quot;error-container&quot;
  high-color=&quot;success&quot;
  :metric-format=&quot;(v: number) => \`\${Math.round(v)}%\`&quot;
  root-label=&quot;src&quot;
  label=&quot;Test coverage&quot;
  class=&quot;h-96 w-full&quot;
/>`"
      :script="`import { MSunburst } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const files: HierarchyNode[] = [
  { label: 'cart', children: [{ label: 'total.ts', value: 320, metric: 98 }, { label: 'coupon.ts', value: 210, metric: 91 }, { label: 'Cart.vue', value: 450, metric: 72 }] },
  { label: 'search', children: [{ label: 'index.ts', value: 610, metric: 64 }, { label: 'rank.ts', value: 280, metric: 88 }] },
  { label: 'account', children: [{ label: 'login.ts', value: 240, metric: 95 }, { label: 'Profile.vue', value: 380, metric: 43 }] },
  { label: 'utils', children: [{ label: 'date.ts', value: 170, metric: 100 }, { label: 'money.ts', value: 130, metric: 100 }] },
]`"
    >
      <MSunburst
        :data="files"
        color-by="metric"
        scale="sequential"
        :min="40"
        :max="100"
        low-color="error-container"
        high-color="success"
        :metric-format="(v: number) => `${Math.round(v)}%`"
        root-label="src"
        label="Test coverage"
        class="h-96 w-full"
      />
    </ComponentDemo>

    <ComponentDemo
      title="A flavor wheel"
      description="Every flavor weighs the same, in the order of the data, with labels across the ring. There is nothing to zoom into, so clicking only selects."
      :code="`<div class=&quot;flex w-full flex-col items-center gap-3&quot;>
  <MSunburst v-model:selected=&quot;flavor&quot; :data=&quot;flavors&quot; :sort=&quot;false&quot; :drillable=&quot;false&quot; :min-share=&quot;0&quot; labels=&quot;radial&quot; :hole=&quot;0.2&quot; :tooltip=&quot;false&quot; label=&quot;Coffee flavors&quot; class=&quot;h-104 w-full&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Tasted: {{ flavor ?? 'nothing yet' }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MSunburst } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const flavor = ref<string | number | null>(null)
const wheel = { Fruity: ['Berry', 'Citrus', 'Peach', 'Apple'], Floral: ['Jasmine', 'Rose'], Sweet: ['Honey', 'Caramel', 'Vanilla'], Nutty: ['Almond', 'Cocoa', 'Hazelnut'], Spicy: ['Clove', 'Pepper'] }
const flavors: HierarchyNode[] = Object.entries(wheel).map(([label, names]) => ({ label, children: names.map((name) => ({ id: name, label: name, value: 1 })) }))`"
    >
      <div class="flex w-full flex-col items-center gap-3">
        <MSunburst v-model:selected="flavor" :data="flavors" :sort="false" :drillable="false" :min-share="0" labels="radial" :hole="0.2" :tooltip="false" label="Coffee flavors" class="h-104 w-full" />
        <p class="text-body-medium text-on-surface-variant">Tasted: {{ flavor ?? 'nothing yet' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own middle"
      description="The center slot gets the hovered node, or the one shown when there is none. With a single level the middle takes the room of the missing rings."
      :code="`<MSunburst :data=&quot;power&quot; :tooltip=&quot;false&quot; class=&quot;h-80 w-full&quot;>
  <template #center=&quot;{ entry }&quot;>
    <MIcon :name=&quot;sources[entry.label] ?? 'bolt'&quot; :size=&quot;32&quot; class=&quot;text-primary&quot; />
    <span class=&quot;text-headline-small tabular-nums&quot;>{{ Math.round(entry.share * 100) }}%</span>
    <span class=&quot;text-label-medium text-on-surface-variant&quot;>{{ entry.label }}</span>
  </template>
</MSunburst>`"
      :script="`import { MIcon, MSunburst } from '@m3ui-vue/m3ui-vue'
import type { HierarchyNode } from '@m3ui-vue/m3ui-vue'

const sources: Record<string, string> = { Solar: 'solar_power', Wind: 'wind_power', Hydro: 'water_drop', Gas: 'local_fire_department' }
const power: HierarchyNode = {
  label: 'Power today',
  children: [
    { label: 'Solar', value: 41, color: 'warning' }, { label: 'Wind', value: 29, color: 'info' },
    { label: 'Hydro', value: 18, color: 'success' }, { label: 'Gas', value: 12, color: 'outline' },
  ],
}`"
    >
      <MSunburst :data="power" :tooltip="false" class="h-80 w-full">
        <template #center="{ entry }">
          <MIcon :name="sources[entry.label] ?? 'bolt'" :size="32" class="text-primary" />
          <span class="text-headline-small tabular-nums">{{ Math.round(entry.share * 100) }}%</span>
          <span class="text-label-medium text-on-surface-variant">{{ entry.label }}</span>
        </template>
      </MSunburst>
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
      Tab reaches the chart. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Left</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Right</code> move around the ring, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Down</code> goes to the first child and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Up</code> to the parent. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Space</code> opens or selects, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Escape</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Backspace</code> goes back a level, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Home</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">End</code> go to the first and last arc. When zoomed in, the middle is a button too.
    </p>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomTo(id)</code> (null for the whole), <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomOut()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code>.
    </p>

    <ComponentPager current="MSunburst" />
  </div>
</template>
