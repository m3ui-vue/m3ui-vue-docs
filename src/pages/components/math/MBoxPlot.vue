<script setup lang="ts">
import { ref } from 'vue'
import { MBoxPlot, type BoxPlotGroup } from '@m3ui-vue/m3ui-vue/math'
import { MButton, MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// Minutes from order to table, per station, with the odd slow plate
function station(n: number, base: number, spread: number, slow = 0.06) {
  return Array.from({ length: n }, () => Math.round(base + (Math.random() + Math.random() + Math.random() - 1.5) * spread + (Math.random() < slow ? spread * 3 : 0)))
}
function service(): BoxPlotGroup[] {
  return [
    { label: 'Grill', data: station(60, 14, 6) },
    { label: 'Pasta', data: station(60, 11, 4) },
    { label: 'Salads', data: station(60, 6, 3), color: 'tertiary' },
    { label: 'Desserts', data: station(60, 8, 4, 0.1), color: 'secondary' },
  ]
}
const stations = ref(service())
const orientation = ref<'vertical' | 'horizontal'>('vertical')
const minmax = ref(false)
const showMean = ref(true)
const orientationOptions = [
  { value: 'vertical', label: 'Vertical', icon: 'bar_chart' },
  { value: 'horizontal', label: 'Horizontal', icon: 'align_horizontal_left' },
] as const

const scores = [52, 58, 61, 63, 64, 66, 68, 70, 71, 72, 74, 75, 77, 79, 81, 84, 88, 97]
const quarters: BoxPlotGroup[] = [
  { label: 'Q1', data: [3.1, 3.4, 3.6, 3.9, 4.0, 4.2, 4.4, 5.8] },
  { label: 'Q2', data: [3.6, 3.9, 4.1, 4.3, 4.6, 4.7, 5.0, 5.1] },
  { label: 'Q3', data: [2.4, 4.2, 4.5, 4.8, 5.1, 5.3, 5.6, 5.9] },
  { label: 'Q4', data: [4.4, 4.9, 5.2, 5.5, 5.8, 6.0, 6.3, 6.9] },
]

const props: PropDef[] = [
  { name: 'data', type: 'number[] | BoxPlotGroup[]', description: 'One sample (a single box) or several groups { label, data, color? }' },
  { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'Boxes standing up (values on the vertical axis) or lying down' },
  { name: 'whisker', type: "number | 'minmax'", default: '1.5', description: "Tukey's factor for the whiskers, or minmax to reach the extremes with no outliers" },
  { name: 'showMean', type: 'boolean', default: 'true', description: 'A diamond at the mean' },
  { name: 'showOutliers', type: 'boolean', default: 'true', description: 'Draw the values beyond the whiskers' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Box color: an M3 role or any CSS color; groups can set their own' },
  { name: 'min / max', type: 'number', description: 'Fix the ends of the value axis' },
  { name: 'axes', type: 'boolean', default: 'true', description: 'Value and group labels' },
  { name: 'grid', type: 'boolean', default: 'true', description: 'Grid lines at the value ticks' },
  { name: 'boxWidth', type: 'number', default: '0.5', description: "A box's thickness, as a fraction of the space each group gets" },
  { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Intl.NumberFormat options for the values (axis and tooltip)' },
  { name: 'locale', type: 'string', description: "BCP-47 language for the numbers; defaults to the app's locale" },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Hover and keyboard tooltips, hover / select events' },
  { name: 'label', type: 'string', description: 'Accessible name; defaults to "Box plot"' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Spring the boxes to new data; false (or reduced motion) jumps' },
]
const slots: SlotDef[] = [
  { name: '#tooltip', scope: '{ group, stats, index }', description: 'The hovered box’s tooltip; stats has n, q1, median, q3, the whisker ends, mean and outliers' },
]
const events: EventDef[] = [
  { name: 'hover', payload: '(group: BoxPlotGroup | null, index: number | null)', description: 'The box under the pointer or the keyboard focus, or null when it leaves' },
  { name: 'select', payload: '(group: BoxPlotGroup, index: number)', description: 'A box was clicked or chosen with Enter' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MBoxPlot</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Box-and-whisker plots to compare samples side by side, as SVG with no chart library. The box spans the
        quartiles with the median across it, whiskers reach the farthest values within 1.5 × IQR, what lies beyond is
        drawn as outliers, and a diamond marks the mean. Hover a box, or focus the chart and use the arrow keys, for
        its numbers. From <code>/math</code>, with <code>boxPlotStats</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Several Groups"
      description="Ticket times per kitchen station. Groups can have their own color; turn it on its side, stretch the whiskers to the extremes, or serve another lunch."
      :code="`<MBoxPlot
  :data=&quot;stations&quot;
  :orientation=&quot;orientation&quot;
  :whisker=&quot;minmax ? 'minmax' : 1.5&quot;
  :show-mean=&quot;showMean&quot;
  :format=&quot;{ style: 'unit', unit: 'minute', unitDisplay: 'narrow' }&quot;
  class=&quot;h-80&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MBoxPlot, type BoxPlotGroup } from '@m3ui-vue/m3ui-vue/math'

const stations = ref<BoxPlotGroup[]>([
  { label: 'Grill', data: [/* minutes */] },
  { label: 'Pasta', data: [/* … */] },
  { label: 'Salads', data: [/* … */], color: 'tertiary' },
  { label: 'Desserts', data: [/* … */], color: 'secondary' },
])
const orientation = ref('vertical')
const minmax = ref(false)
const showMean = ref(true)`"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
          <MSegmentedButton v-model="orientation" :options="[...orientationOptions]" density="compact" />
          <label class="flex items-center gap-2 text-body-medium"><MSwitch v-model="minmax" /> Min–max whiskers</label>
          <label class="flex items-center gap-2 text-body-medium"><MSwitch v-model="showMean" /> Mean</label>
          <MButton variant="tonal" icon="restaurant" @click="stations = service()">Another service</MButton>
        </div>
        <MBoxPlot
          :data="stations"
          :orientation="orientation"
          :whisker="minmax ? 'minmax' : 1.5"
          :show-mean="showMean"
          :format="{ style: 'unit', unit: 'minute', unitDisplay: 'narrow' }"
          class="h-80"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="One Sample, Horizontal"
      description="A plain array draws one box. A slim horizontal one fits under a heading."
      :code="`<MBoxPlot :data=&quot;scores&quot; orientation=&quot;horizontal&quot; :box-width=&quot;0.7&quot; color=&quot;success&quot; class=&quot;h-24&quot; />`"
      :script="`import { MBoxPlot } from '@m3ui-vue/m3ui-vue/math'

const scores = [52, 58, 61, 63, 64, 66, 68, 70, 71, 72, 74, 75, 77, 79, 81, 84, 88, 97]`"
    >
      <div class="w-full max-w-md">
        <p class="mb-1 text-title-small">Exam scores</p>
        <MBoxPlot :data="scores" orientation="horizontal" :box-width="0.7" color="success" class="h-24" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Tooltip"
      description="#tooltip gets the box's numbers from boxPlotStats."
      :code="`<MBoxPlot :data=&quot;quarters&quot; color=&quot;tertiary&quot;>
  <template #tooltip=&quot;{ group, stats }&quot;>
    <div class=&quot;whitespace-nowrap rounded-sm bg-tertiary-container px-3 py-2 text-body-small text-on-tertiary-container shadow-elevation-2&quot;>
      <b>{{ group.label }}</b> · median {{ stats.median.toFixed(2) }} % · {{ stats.outliers.length }} outliers
    </div>
  </template>
</MBoxPlot>`"
      :script="`import { MBoxPlot, type BoxPlotGroup } from '@m3ui-vue/m3ui-vue/math'

// Monthly growth (%) by quarter
const quarters: BoxPlotGroup[] = [
  { label: 'Q1', data: [3.1, 3.4, 3.6, 3.9, 4.0, 4.2, 4.4, 5.8] },
  // …
]`"
    >
      <MBoxPlot :data="quarters" color="tertiary" class="w-full">
        <template #tooltip="{ group, stats }">
          <div class="whitespace-nowrap rounded-sm bg-tertiary-container px-3 py-2 text-body-small text-on-tertiary-container shadow-elevation-2">
            <b>{{ group.label }}</b> · median {{ stats.median.toFixed(2) }} % · {{ stats.outliers.length }} outliers
          </div>
        </template>
      </MBoxPlot>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MBoxPlot" />
  </div>
</template>
