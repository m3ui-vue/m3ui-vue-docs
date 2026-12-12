<script setup lang="ts">
import { computed, ref } from 'vue'
import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const x = ref(3)
const range = ref([-1, 2])
const share = ref(0.75)

const inequality = computed(() => {
  const [a, b] = range.value as [number, number]
  return `${a} < x ≤ ${b}`
})
const quarters = (v: number) => {
  const map: Record<number, string> = { 0: '0', 0.25: '¼', 0.5: '½', 0.75: '¾', 1: '1' }
  return map[v] ?? String(v)
}

const props: PropDef[] = [
  { name: 'modelValue', type: 'number | number[]', description: 'Draggable points: a number, or an array for several (v-model)' },
  { name: 'min / max', type: 'number', default: '-5 / 5', description: 'The ends of the line' },
  { name: 'step', type: 'number', default: '1', description: 'Distance between labeled (major) ticks' },
  { name: 'minorTicks', type: 'number', default: '0', description: 'Unlabeled ticks between two major ones' },
  { name: 'labelEvery', type: 'number', default: '1', description: 'Labels every nth major tick (0 for none)' },
  { name: 'snap', type: 'number', description: 'What dragged points snap to; defaults to the smallest tick, 0 for none' },
  { name: 'points', type: 'NumberLinePoint[]', description: 'Fixed points: { value, label?, open?, color? }' },
  { name: 'intervals', type: 'NumberLineInterval[]', description: 'Intervals and rays: { from, to, openStart?, openEnd?, color?, label? }; ±Infinity for a ray' },
  { name: 'range', type: 'boolean', default: 'false', description: 'With two points: draws the stretch between them and keeps them in order' },
  { name: 'open', type: 'boolean[]', description: 'Which draggable points are hollow (excluded ends), by index' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: "'primary'", description: 'Color of the draggable points and the range' },
  { name: 'showValues', type: 'boolean', default: 'true', description: "Each draggable point's value above it" },
  { name: 'arrows', type: 'boolean', default: 'true', description: 'Arrowheads at both ends' },
  { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Intl options for labels and values ({ style: \'percent\' })' },
  { name: 'locale', type: 'string', description: "BCP-47 language for the labels; defaults to the app's" },
  { name: 'formatLabel', type: '(value: number) => string', description: 'Your own label text' },
  { name: 'disabled', type: 'boolean', default: 'false', description: "Points can't be moved" },
  { name: 'label', type: 'string', description: 'Accessible name of the figure' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number | number[]', description: 'While dragging and on each key press' },
  { name: 'change', payload: 'number | number[]', description: 'Once a drag or a key press ends' },
]
const slots: SlotDef[] = [
  { name: 'label', scope: '{ value, text }', description: 'Replaces a tick label' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MNumberLine</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A number line for lessons and for picking values: ticks labeled in the app's language, fixed points, open and
        closed intervals and rays, and points you drag that snap to the ticks. Each draggable point is a slider for
        keyboards and screen readers (arrows, Page Up/Down, Home/End). Always left to right, as number lines are drawn
        in right-to-left languages too. From <code>/math</code>, no dependencies.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Drag a Point"
      description="Drag the point or press the line: it snaps to the half ticks. Focus it and use the arrow keys."
      :code="`<MNumberLine v-model=&quot;x&quot; :min=&quot;-10&quot; :max=&quot;10&quot; :step=&quot;2&quot; :minor-ticks=&quot;3&quot; class=&quot;w-full&quot; />
<p>x = {{ x }}</p>`"
      :script="`import { ref } from 'vue'
import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'

const x = ref(3)`"
    >
      <div class="w-full">
        <MNumberLine v-model="x" :min="-10" :max="10" :step="2" :minor-ticks="3" class="w-full" />
        <p class="text-center text-body-large text-on-surface-variant">x = {{ x }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Intervals and Rays"
      description="A hollow end is excluded, a filled one included; ±Infinity draws a ray to the arrow."
      :code="`<MNumberLine
  :min=&quot;-6&quot;
  :max=&quot;6&quot;
  :intervals=&quot;[
    { from: -4, to: 1, openStart: true, label: '(−4, 1]' },
    { from: 3, to: Infinity, color: 'tertiary', label: 'x ≥ 3' },
  ]&quot;
  :points=&quot;[{ value: -5, label: 'a', color: 'error', open: true }]&quot;
  class=&quot;w-full&quot;
/>`"
      :script="`import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'`"
    >
      <MNumberLine
        :min="-6"
        :max="6"
        :intervals="[
          { from: -4, to: 1, openStart: true, label: '(−4, 1]' },
          { from: 3, to: Infinity, color: 'tertiary', label: 'x ≥ 3' },
        ]"
        :points="[{ value: -5, label: 'a', color: 'error', open: true }]"
        class="w-full"
      />
    </ComponentDemo>

    <ComponentDemo
      title="A Range"
      description="Two points with range draw the stretch between them and never cross; open makes the first end hollow."
      :code="`<MNumberLine v-model=&quot;range&quot; range :open=&quot;[true, false]&quot; color=&quot;secondary&quot; class=&quot;w-full&quot; />
<p>{{ inequality }}</p>`"
      :script="`import { computed, ref } from 'vue'
import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'

const range = ref([-1, 2])
const inequality = computed(() => \`\${range.value[0]} < x ≤ \${range.value[1]}\`)`"
    >
      <div class="w-full">
        <MNumberLine v-model="range" range :open="[true, false]" color="secondary" class="w-full" />
        <p class="text-center text-title-medium text-on-surface">{{ inequality }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Fractions and Formats"
      description="formatLabel writes your own labels (here quarters); format takes Intl options (a percent line)."
      :code="`<MNumberLine v-model=&quot;share&quot; :min=&quot;0&quot; :max=&quot;1&quot; :step=&quot;0.25&quot; :format-label=&quot;quarters&quot; class=&quot;w-full&quot; />
<MNumberLine v-model=&quot;share&quot; :min=&quot;0&quot; :max=&quot;1&quot; :step=&quot;0.1&quot; :label-every=&quot;2&quot; :snap=&quot;0.05&quot; :format=&quot;{ style: 'percent' }&quot; class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MNumberLine } from '@m3ui-vue/m3ui-vue/math'

const share = ref(0.75)
const quarters = (v) => ({ 0: '0', 0.25: '¼', 0.5: '½', 0.75: '¾', 1: '1' })[v] ?? String(v)`"
    >
      <div class="flex w-full flex-col gap-2">
        <MNumberLine v-model="share" :min="0" :max="1" :step="0.25" :format-label="quarters" class="w-full" />
        <MNumberLine v-model="share" :min="0" :max="1" :step="0.1" :label-every="2" :snap="0.05" :format="{ style: 'percent' }" class="w-full" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MNumberLine" />
  </div>
</template>
