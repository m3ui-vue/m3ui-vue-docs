<script setup lang="ts">
import { ref } from 'vue'
import { MHistogram } from '@m3ui-vue/m3ui-vue/math'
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

// A normal sample from Box–Muller, rounded to one decimal
function normalSample(n: number, mean: number, sd: number) {
  return Array.from({ length: n }, () => {
    const u = 1 - Math.random()
    const v = Math.random()
    return Math.round((mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)) * 10) / 10
  })
}
const heights = ref(normalSample(400, 170, 8))
const reroll = () => (heights.value = normalSample(400, 170, 8))
const binning = ref<'auto' | 'sturges' | 'scott' | 'fd'>('auto')
const measure = ref<'count' | 'percent' | 'density'>('count')
const curve = ref(true)
const markers = ref(true)
const binningOptions = [
  { value: 'auto', label: 'Auto' },
  { value: 'sturges', label: 'Sturges' },
  { value: 'scott', label: 'Scott' },
  { value: 'fd', label: 'FD' },
] as const
const measureOptions = [
  { value: 'count', label: 'Count' },
  { value: 'percent', label: 'Percent' },
  { value: 'density', label: 'Density' },
] as const

// Order totals of a day: right-skewed, put in explicit price bands
const orders = [12, 14, 15, 15, 16, 18, 18, 19, 21, 22, 22, 23, 24, 25, 26, 27, 29, 31, 33, 35, 38, 42, 47, 55, 61, 74, 88, 96, 118]
const picked = ref('')

const props: PropDef[] = [
  { name: 'data', type: 'number[]', description: 'The sample; non-finite values are ignored' },
  { name: 'bins', type: "number | number[] | 'auto' | 'sturges' | 'scott' | 'fd'", default: "'auto'", description: "A bin count, explicit edges ([0, 10, 20, 50]: n + 1 numbers for n bins) or a rule: auto (NumPy's default, the larger of Sturges and Freedman–Diaconis), sturges, scott, fd" },
  { name: 'min / max', type: 'number', description: 'Start of the first bin / end of the last one (otherwise the data’s range, rounded to the bin width)' },
  { name: 'nice', type: 'boolean', default: 'true', description: 'Round the bin edges to 1, 2 or 5 × 10ⁿ (ignored with explicit edges)' },
  { name: 'measure', type: "'count' | 'percent' | 'density'", default: "'count'", description: 'What the bars measure: how many values, their percent of the sample, or a density (the areas add up to 1)' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Bar color: an M3 role or any CSS color' },
  { name: 'normalCurve', type: 'boolean', default: 'false', description: "The normal curve with the sample's mean and standard deviation, in the bars' units" },
  { name: 'curveColor', type: 'string', default: "'tertiary'", description: "The normal curve's color" },
  { name: 'showMean / showMedian', type: 'boolean', default: 'false', description: 'A dashed line at the mean / the median' },
  { name: 'axes', type: 'boolean', default: 'true', description: 'Value labels under the bars and on the left' },
  { name: 'grid', type: 'boolean', default: 'true', description: 'Horizontal grid lines at the value ticks' },
  { name: 'gap', type: 'number', default: '2', description: 'Gap between bars, px' },
  { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Intl.NumberFormat options for the bin edges (axis and tooltip)' },
  { name: 'locale', type: 'string', description: "BCP-47 language for the numbers; defaults to the app's locale" },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Hover and keyboard tooltips, hover / select events' },
  { name: 'label', type: 'string', description: 'Accessible name; defaults to "Histogram of {n} values"' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Spring the bars to new data; false (or reduced motion) jumps' },
]
const slots: SlotDef[] = [
  { name: '#tooltip', scope: '{ bin, index, value, range }', description: 'The hovered bin’s tooltip: value in the chosen measure, range the formatted “from – to”' },
]
const events: EventDef[] = [
  { name: 'hover', payload: '(bin: HistogramBin | null, index: number | null)', description: 'The bin under the pointer or the keyboard focus, or null when it leaves' },
  { name: 'select', payload: '(bin: HistogramBin, index: number)', description: 'A bin was clicked or chosen with Enter' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MHistogram</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        How a sample is spread out, as SVG with no chart library. Bins come from a rule, a count or your own edges;
        bars show counts, percents or a density, with an optional normal curve and mean / median lines. Hover a bar,
        or focus the chart and use the arrow keys, for its range and count; screen readers get the bins as a list. It
        fills its box (240px tall by default) and springs to new data. From <code>/math</code>, with the engine
        (<code>histogram</code>, <code>histogramEdges</code>, <code>binCount</code>).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Bins, Measure and the Normal Curve"
      description="400 heights in cm. Change the rule, the measure, toggle the curve and markers, or draw a new sample to watch the bars spring."
      :code="`<MHistogram
  :data=&quot;heights&quot;
  :bins=&quot;binning&quot;
  :measure=&quot;measure&quot;
  :normal-curve=&quot;curve&quot;
  :show-mean=&quot;markers&quot;
  :show-median=&quot;markers&quot;
  class=&quot;h-72&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MHistogram } from '@m3ui-vue/m3ui-vue/math'

const heights = ref(sample) // 400 numbers
const binning = ref('auto')
const measure = ref('count')
const curve = ref(true)
const markers = ref(true)`"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <MSegmentedButton v-model="binning" :options="[...binningOptions]" density="compact" />
          <MSegmentedButton v-model="measure" :options="[...measureOptions]" density="compact" />
        </div>
        <div class="flex flex-wrap items-center gap-6">
          <label class="flex items-center gap-2 text-body-medium"><MSwitch v-model="curve" /> Normal curve</label>
          <label class="flex items-center gap-2 text-body-medium"><MSwitch v-model="markers" /> Mean and median</label>
          <MButton variant="tonal" icon="casino" @click="reroll">New sample</MButton>
        </div>
        <MHistogram
          :data="heights"
          :bins="binning"
          :measure="measure"
          :normal-curve="curve"
          :show-mean="markers"
          :show-median="markers"
          class="h-72"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Explicit Edges and Currency"
      description="Your own price bands (unequal widths are fine), as percents of the day’s orders. Click a bar, or focus the chart, move with the arrows and press Enter, to pick it."
      :code="`<MHistogram
  :data=&quot;orders&quot;
  :bins=&quot;[0, 20, 30, 40, 60, 120]&quot;
  measure=&quot;percent&quot;
  color=&quot;secondary&quot;
  :format=&quot;{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }&quot;
  @select=&quot;(bin) => (picked = \`\${bin.count} orders\`)&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MHistogram } from '@m3ui-vue/m3ui-vue/math'

const orders = [12, 14, 15, 15, 16, 18, 18, 19, 21, 22, 22, 23, 24, 25, 26, 27, 29, 31, 33, 35, 38, 42, 47, 55, 61, 74, 88, 96, 118]
const picked = ref('')`"
    >
      <div class="flex w-full flex-col gap-2">
        <MHistogram
          :data="orders"
          :bins="[0, 20, 30, 40, 60, 120]"
          measure="percent"
          color="secondary"
          :format="{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }"
          @select="(bin) => (picked = `${bin.count} orders`)"
        />
        <p class="text-body-medium text-on-surface-variant">Picked: {{ picked || 'nothing yet' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Compact, Custom Tooltip"
      description="No axes or grid for a small card; #tooltip draws the hovered bin your way."
      :code="`<MHistogram :data=&quot;heights&quot; :bins=&quot;24&quot; :axes=&quot;false&quot; :grid=&quot;false&quot; :gap=&quot;1&quot; color=&quot;tertiary&quot; class=&quot;h-24&quot;>
  <template #tooltip=&quot;{ bin, range }&quot;>
    <div class=&quot;rounded-sm bg-tertiary px-2 py-1 text-label-medium text-on-tertiary&quot;>{{ range }} cm · {{ bin.count }}</div>
  </template>
</MHistogram>`"
    >
      <div class="w-full max-w-sm rounded-lg bg-surface-container-low p-4">
        <p class="mb-2 text-title-small">Heights</p>
        <MHistogram :data="heights" :bins="24" :axes="false" :grid="false" :gap="1" color="tertiary" class="h-24">
          <template #tooltip="{ bin, range }">
            <div class="whitespace-nowrap rounded-sm bg-tertiary px-2 py-1 text-label-medium text-on-tertiary">{{ range }} cm · {{ bin.count }}</div>
          </template>
        </MHistogram>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MHistogram" />
  </div>
</template>
