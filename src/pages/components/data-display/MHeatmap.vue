<script setup lang="ts">
import { ref } from 'vue'
import { MHeatmap, MIcon } from '@m3ui-vue/m3ui-vue'
import type { HeatmapMatrixCell, HeatmapPoint } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

// Visits by weekday and hour
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hours = Array.from({ length: 24 }, (_, h) => h)
// Two peaks, at noon and in the evening; later and quieter on weekends
const visits = days.map((_, d) =>
  hours.map((h) => {
    const weekend = d > 4
    const peak = (at: number, width: number) => Math.exp(-(((h - at) / width) ** 2))
    return Math.round((peak(weekend ? 14 : 12, 3) * 60 + peak(20, 2.5) * 90) * (weekend ? 0.7 : 1) + ((d * 7 + h * 3) % 9))
  }),
)

// Correlations
const measures = ['Price', 'Size', 'Rooms', 'Age', 'Distance']
const correlations = [
  [1, 0.82, 0.64, -0.31, -0.58],
  [0.82, 1, 0.77, -0.12, 0.21],
  [0.64, 0.77, 1, -0.05, 0.18],
  [-0.31, -0.12, -0.05, 1, -0.44],
  [-0.58, 0.21, 0.18, -0.44, 1],
]

// Retention by cohort
const cohorts = ['January', 'February', 'March', 'April', 'May', 'June']
const retention = [
  [1, 0.62, 0.48, 0.41, 0.38, 0.36],
  [1, 0.65, 0.51, 0.45, 0.42],
  [1, 0.59, 0.44, 0.4],
  [1, 0.71, 0.58],
  [1, 0.74],
  [1],
]

// A confusion matrix
const cell = ref<{ x: string | number; y: string | number } | null>(null)
const picked = ref<HeatmapMatrixCell | null>(null)
const counts = { cat: { cat: 88, dog: 7, fox: 5 }, dog: { cat: 9, dog: 79, fox: 12 }, fox: { cat: 3, dog: 24, fox: 73 } }
const predictions: HeatmapPoint[] = Object.entries(counts).flatMap(([y, row]) => Object.entries(row).map(([x, value]) => ({ x, y, value })))

// Ten thousand cells
const field = Array.from({ length: 100 }, (_, y) =>
  Array.from({ length: 100 }, (_, x) => Math.round(50 + 30 * Math.sin(x / 11) * Math.cos(y / 9) + 20 * Math.sin((x + y) / 17))),
)

// Your own cells
const free = [[2, 6, 5, 1], [4, 3, 6, 2], [6, 5, 3, 0]]

const props: PropDef[] = [
  { name: 'data', type: 'HeatmapMatrix | HeatmapPoint[]', description: 'Rows of values ([[1, 2], [3, null]], named by xs and ys) or a list of { x, y, value }. Of repeated points the last one counts' },
  { name: 'xs', type: '(string | number)[]', description: 'The columns, in order. Left out: 1, 2, 3… for rows of values, or those in the list (as they come, numbers ascending)' },
  { name: 'ys', type: '(string | number)[]', description: 'The rows, top to bottom. Left out: like xs' },
  { name: 'modelValue', type: '{ x: string | number; y: string | number } | null', default: 'null', description: 'The selected cell (v-model)' },
  { name: 'scale', type: '\'sequential\' | \'diverging\'', default: '\'sequential\'', description: 'sequential from low to high, or diverging both ways from mid' },
  { name: 'min', type: 'number', description: 'The scale\'s low end; from the data by default' },
  { name: 'max', type: 'number', description: 'The scale\'s high end; from the data by default' },
  { name: 'mid', type: 'number', description: 'The neutral value of a diverging scale (0)' },
  { name: 'lowColor', type: 'string', description: 'Color of the low end, an M3 role or CSS color (surface-container-highest sequential, error diverging)' },
  { name: 'midColor', type: 'string', description: 'Color of the middle of a diverging scale' },
  { name: 'highColor', type: 'string', description: 'Color of the high end (primary sequential, info diverging)' },
  { name: 'steps', type: 'number | number[]', description: 'A number of equal steps, or the values where the color changes. Continuous by default' },
  { name: 'shape', type: '\'fluid\' | \'square\'', default: '\'fluid\'', description: 'fluid cells share the width (never under cellSize), square ones are cellSize on both sides' },
  { name: 'cellSize', type: 'number', default: '32', description: 'Height of a cell and its smallest width, px. Cells with values grow to fit them' },
  { name: 'gap', type: 'number', default: '2', description: 'Space between cells, px' },
  { name: 'values', type: 'boolean', default: 'false', description: 'The value written in each cell' },
  { name: 'axes', type: 'boolean', default: 'true', description: 'Column and row labels' },
  { name: 'formatX', type: '(x: string | number) => string', description: 'Text of a column\'s label' },
  { name: 'formatY', type: '(y: string | number) => string', description: 'Text of a row\'s label' },
  { name: 'totals', type: 'boolean | \'row\' | \'column\'', default: 'false', description: 'A total per row, per column, or both (true)' },
  { name: 'totalsBy', type: '\'sum\' | \'mean\'', default: '\'sum\'', description: 'What the totals are' },
  { name: 'legend', type: 'boolean', default: 'true', description: 'The color scale below' },
  { name: 'highlight', type: 'boolean', default: 'true', description: 'Mark the row and column of the hovered cell' },
  { name: 'tooltip', type: 'boolean', default: 'true', description: 'Row, column and value on hover and focus' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Hover, focus and events; false draws a still picture' },
  { name: 'format', type: 'ChartNumberFormat', description: 'Values: Intl.NumberFormat options, or a function' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the numbers; defaults to the app\'s locale' },
  { name: 'surface', type: 'string', description: 'Color behind the headers that stay while it scrolls, an M3 role or CSS color; found from the page by default' },
  { name: 'label', type: 'string', description: 'Accessible name; "Heatmap" in the app\'s language by default' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Fade the colors to new data; false, reduced motion or over 1,500 cells jumps' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: '{ x, y }', description: 'The cell picked.' },
  { name: 'select', payload: 'HeatmapMatrixCell', description: 'A cell was clicked or chosen with Enter or Space.' },
  { name: 'hover', payload: 'HeatmapMatrixCell | null', description: 'The cell under the pointer or the keyboard focus, or null.' },
]
const slots: SlotDef[] = [
  { name: 'cell', scope: '{ cell }', description: 'Replaces the content of a cell.' },
  { name: 'tooltip', scope: '{ cell }', description: 'Replaces the content of the tooltip.' },
  { name: 'column', scope: '{ value, index, text }', description: 'Replaces the label of a column.' },
  { name: 'row', scope: '{ value, index, text }', description: 'Replaces the label of a row.' },
  { name: 'empty', description: 'What shows without data.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MHeatmap</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A matrix of values as tinted cells, for any two categories or numbers: visits by weekday and hour, correlations, a
        confusion matrix, retention by cohort. The scale goes one way or both ways from a middle value, continuous or in steps,
        and the text over a cell is always readable. For activity per day of the year, use MCalendarHeatmap.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Visits by weekday and hour"
      description="Point at a cell to mark its row and column. On a phone the cells keep a minimum width and scroll while the weekdays stay."
      :code="`<MHeatmap :data=&quot;visits&quot; :xs=&quot;hours&quot; :ys=&quot;days&quot; :format-x=&quot;(h) => \`\${h}h\`&quot; :cell-size=&quot;28&quot; label=&quot;Visits by weekday and hour&quot; class=&quot;w-full&quot; />`"
      :script="`import { MHeatmap } from '@m3ui-vue/m3ui-vue'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const hours = Array.from({ length: 24 }, (_, h) => h)
// Two peaks, at noon and in the evening; later and quieter on weekends
const visits = days.map((_, d) =>
  hours.map((h) => {
    const weekend = d > 4
    const peak = (at: number, width: number) => Math.exp(-(((h - at) / width) ** 2))
    return Math.round((peak(weekend ? 14 : 12, 3) * 60 + peak(20, 2.5) * 90) * (weekend ? 0.7 : 1) + ((d * 7 + h * 3) % 9))
  }),
)`"
    >
      <MHeatmap :data="visits" :xs="hours" :ys="days" :format-x="(h) => `${h}h`" :cell-size="28" label="Visits by weekday and hour" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Correlations"
      description="A diverging scale around 0, square cells with their value written in them, and the ends fixed at -1 and 1."
      :code="`<MHeatmap
  :data=&quot;correlations&quot;
  :xs=&quot;measures&quot;
  :ys=&quot;measures&quot;
  scale=&quot;diverging&quot;
  :min=&quot;-1&quot;
  :max=&quot;1&quot;
  shape=&quot;square&quot;
  :cell-size=&quot;52&quot;
  values
  :format=&quot;{ minimumFractionDigits: 2, maximumFractionDigits: 2 }&quot;
  label=&quot;Correlations between measures&quot;
  class=&quot;max-w-full&quot;
/>`"
      :script="`import { MHeatmap } from '@m3ui-vue/m3ui-vue'

const measures = ['Price', 'Size', 'Rooms', 'Age', 'Distance']
const correlations = [
  [1, 0.82, 0.64, -0.31, -0.58],
  [0.82, 1, 0.77, -0.12, 0.21],
  [0.64, 0.77, 1, -0.05, 0.18],
  [-0.31, -0.12, -0.05, 1, -0.44],
  [-0.58, 0.21, 0.18, -0.44, 1],
]`"
    >
      <MHeatmap
        :data="correlations"
        :xs="measures"
        :ys="measures"
        scale="diverging"
        :min="-1"
        :max="1"
        shape="square"
        :cell-size="52"
        values
        :format="{ minimumFractionDigits: 2, maximumFractionDigits: 2 }"
        label="Correlations between measures"
        class="max-w-full"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Retention by cohort"
      description="Months that have not come yet are missing cells, hatched so they are not taken for a zero. The last row is the average of each month."
      :code="`<MHeatmap
  :data=&quot;retention&quot;
  :xs=&quot;[0, 1, 2, 3, 4, 5]&quot;
  :ys=&quot;cohorts&quot;
  :format-x=&quot;(m) => \`Month \${m}\`&quot;
  :min=&quot;0&quot;
  :max=&quot;1&quot;
  high-color=&quot;tertiary&quot;
  values
  totals=&quot;column&quot;
  totals-by=&quot;mean&quot;
  :format=&quot;{ style: 'percent' }&quot;
  label=&quot;Retention by cohort&quot;
  class=&quot;w-full&quot;
/>`"
      :script="`import { MHeatmap } from '@m3ui-vue/m3ui-vue'

const cohorts = ['January', 'February', 'March', 'April', 'May', 'June']
const retention = [
  [1, 0.62, 0.48, 0.41, 0.38, 0.36],
  [1, 0.65, 0.51, 0.45, 0.42],
  [1, 0.59, 0.44, 0.4],
  [1, 0.71, 0.58],
  [1, 0.74],
  [1],
]`"
    >
      <MHeatmap
        :data="retention"
        :xs="[0, 1, 2, 3, 4, 5]"
        :ys="cohorts"
        :format-x="(m) => `Month ${m}`"
        :min="0"
        :max="1"
        high-color="tertiary"
        values
        totals="column"
        totals-by="mean"
        :format="{ style: 'percent' }"
        label="Retention by cohort"
        class="w-full"
      />
    </ComponentDemo>

    <ComponentDemo
      title="A confusion matrix"
      description="Data as a list of points, with steps at the values you choose and totals both ways. Pick a cell to read it below."
      :code="`<div class=&quot;flex w-full flex-col gap-4&quot;>
  <MHeatmap v-model=&quot;cell&quot; :data=&quot;predictions&quot; :steps=&quot;[5, 20, 60]&quot; :cell-size=&quot;44&quot; values totals label=&quot;Predicted and actual animals&quot; class=&quot;w-full&quot; @select=&quot;(c) => (picked = c)&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    {{ picked ? \`\${picked.text} photos of a \${picked.y} were labeled \${picked.x}\` : 'Pick a cell' }}
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MHeatmap } from '@m3ui-vue/m3ui-vue'
import type { HeatmapMatrixCell, HeatmapPoint } from '@m3ui-vue/m3ui-vue'

const cell = ref<{ x: string | number; y: string | number } | null>(null)
const picked = ref<HeatmapMatrixCell | null>(null)
const counts = { cat: { cat: 88, dog: 7, fox: 5 }, dog: { cat: 9, dog: 79, fox: 12 }, fox: { cat: 3, dog: 24, fox: 73 } }
const predictions: HeatmapPoint[] = Object.entries(counts).flatMap(([y, row]) => Object.entries(row).map(([x, value]) => ({ x, y, value })))`"
    >
      <div class="flex w-full flex-col gap-4">
        <MHeatmap v-model="cell" :data="predictions" :steps="[5, 20, 60]" :cell-size="44" values totals label="Predicted and actual animals" class="w-full" @select="(c) => (picked = c)" />
        <p class="text-body-medium text-on-surface-variant">
          {{ picked ? `${picked.text} photos of a ${picked.y} were labeled ${picked.x}` : 'Pick a cell' }}
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Ten thousand cells"
      description="A hundred rows by a hundred columns in a box with a maximum height: both headers stay while it scrolls. Pointing at a cell only touches its row."
      :code="`<MHeatmap :data=&quot;field&quot; :cell-size=&quot;14&quot; :gap=&quot;1&quot; low-color=&quot;tertiary-container&quot; high-color=&quot;primary&quot; label=&quot;Height of a field&quot; class=&quot;max-h-112 w-full&quot; />`"
      :script="`import { MHeatmap } from '@m3ui-vue/m3ui-vue'

const field = Array.from({ length: 100 }, (_, y) =>
  Array.from({ length: 100 }, (_, x) => Math.round(50 + 30 * Math.sin(x / 11) * Math.cos(y / 9) + 20 * Math.sin((x + y) / 17))),
)`"
    >
      <MHeatmap :data="field" :cell-size="14" :gap="1" low-color="tertiary-container" high-color="primary" label="Height of a field" class="max-h-112 w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Your own cells"
      description="The cell slot draws the content over the color. Here the number of people free in each slot becomes an icon."
      :code="`<MHeatmap :data=&quot;free&quot; :xs=&quot;['9:00', '10:00', '11:00', '12:00']&quot; :ys=&quot;['Mon', 'Tue', 'Wed']&quot; :min=&quot;0&quot; :max=&quot;6&quot; high-color=&quot;secondary&quot; :cell-size=&quot;48&quot; :legend=&quot;false&quot; label=&quot;People free&quot; class=&quot;w-full max-w-md&quot;>
  <template #cell=&quot;{ cell }&quot;>
    <MIcon v-if=&quot;cell.value === 6&quot; name=&quot;groups&quot; :size=&quot;24&quot; />
    <template v-else>{{ cell.value }}/6</template>
  </template>
</MHeatmap>`"
      :script="`import { MHeatmap, MIcon } from '@m3ui-vue/m3ui-vue'

const free = [[2, 6, 5, 1], [4, 3, 6, 2], [6, 5, 3, 0]]`"
    >
      <MHeatmap :data="free" :xs="['9:00', '10:00', '11:00', '12:00']" :ys="['Mon', 'Tue', 'Wed']" :min="0" :max="6" high-color="secondary" :cell-size="48" :legend="false" label="People free" class="w-full max-w-md">
        <template #cell="{ cell }">
          <MIcon v-if="cell.value === 6" name="groups" :size="24" />
          <template v-else>{{ cell.value }}/6</template>
        </template>
      </MHeatmap>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A cell in the slots and events is a <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">HeatmapMatrixCell</code>: <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">x</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">y</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">value</code> (null when missing), <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">row</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">column</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">text</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">point</code> (yours, when the data is a list). Keep a large matrix in a variable: one written in the template is a new one on every render.
    </p>
    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Tab reaches the grid. The arrows move by cell, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Home</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">End</code> along the row, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Ctrl+Home</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Ctrl+End</code> to the corners, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Page Up</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Page Down</code> by ten rows. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Space</code> selects.
    </p>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focusCell(x, y)</code>, which scrolls to a cell and focuses it.
    </p>

    <ComponentPager current="MHeatmap" />
  </div>
</template>
