<script setup lang="ts">
import { ref } from 'vue'
import { MActivityRings, MButton } from '@m3ui-vue/m3ui-vue'
import type { ActivityRing } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Three goals for a day ──
const day: ActivityRing[] = [
  { label: 'Steps', value: 6240, goal: 8000, icon: 'footprint' },
  { label: 'Reading', value: 25, goal: 30, unit: 'min', icon: 'menu_book' },
  { label: 'Water', value: 5, goal: 8, unit: 'glasses', icon: 'water_drop' },
]
const code0 = `<MActivityRings :rings="day" legend="end" label="Today" />`
const script0 = `import { MActivityRings } from '@m3ui-vue/m3ui-vue'
import type { ActivityRing } from '@m3ui-vue/m3ui-vue'

const day: ActivityRing[] = [
  { label: 'Steps', value: 6240, goal: 8000, icon: 'footprint' },
  { label: 'Reading', value: 25, goal: 30, unit: 'min', icon: 'menu_book' },
  { label: 'Water', value: 5, goal: 8, unit: 'glasses', icon: 'water_drop' },
]`

// ── Past the goal ──
const minutes = ref(45)
const done = ref(0)
const code1 = `<div class="flex flex-col items-center gap-4">
  <MActivityRings :rings="[{ label: 'Focus', value: minutes, goal: 60, unit: 'min', icon: 'timer', color: 'tertiary' }]" size="lg" :thickness="28" @complete="done++">
    <span class="text-display-small font-medium tabular-nums">{{ minutes }}</span>
    <span class="text-body-medium text-on-surface-variant">of 60 min</span>
  </MActivityRings>
  <div class="flex gap-2">
    <MButton variant="tonal" icon="add" @click="minutes += 15">15 minutes</MButton>
    <MButton variant="text" @click="minutes = 0">Start over</MButton>
  </div>
  <p class="text-body-medium text-on-surface-variant">Goal reached {{ done }} {{ done === 1 ? 'time' : 'times' }}</p>
</div>`
const script1 = `import { ref } from 'vue'
import { MActivityRings, MButton } from '@m3ui-vue/m3ui-vue'

const minutes = ref(45)
const done = ref(0)`

// ── One ring, in any size ──
const upload: ActivityRing[] = [{ label: 'Upload', value: 38 }]
const storage: ActivityRing[] = [{ label: 'Storage', value: 71, color: 'secondary' }]
const battery: ActivityRing[] = [{ label: 'Battery health', value: 92, color: 'success' }]
const code2 = `<div class="flex flex-wrap items-center justify-center gap-8">
  <MActivityRings :rings="upload" :size="56" show-value />
  <MActivityRings :rings="storage" size="sm" show-value />
  <MActivityRings :rings="battery" size="md" :thickness="10" show-value />
</div>`
const script2 = `import { MActivityRings } from '@m3ui-vue/m3ui-vue'
import type { ActivityRing } from '@m3ui-vue/m3ui-vue'

const upload: ActivityRing[] = [{ label: 'Upload', value: 38 }]
const storage: ActivityRing[] = [{ label: 'Storage', value: 71, color: 'secondary' }]
const battery: ActivityRing[] = [{ label: 'Battery health', value: 92, color: 'success' }]`

// ── Gradients ──
const laps: ActivityRing[] = [
  { label: 'Swim', value: 130 },
  { label: 'Bike', value: 84 },
  { label: 'Run', value: 62 },
]
const sunset: ActivityRing[] = [{ label: 'Daylight', value: 78, color: 'tertiary', gradient: 'primary' }]
const code3 = `<div class="flex flex-wrap items-center justify-center gap-8">
  <MActivityRings :rings="laps" gradient size="lg" />
  <MActivityRings :rings="sunset" size="md" :thickness="24" />
</div>`
const script3 = `import { MActivityRings } from '@m3ui-vue/m3ui-vue'
import type { ActivityRing } from '@m3ui-vue/m3ui-vue'

const laps: ActivityRing[] = [
  { label: 'Swim', value: 130 },
  { label: 'Bike', value: 84 },
  { label: 'Run', value: 62 },
]
const sunset: ActivityRing[] = [{ label: 'Daylight', value: 78, color: 'tertiary', gradient: 'primary' }]`

// ── Pick a ring ──
const team = ref<string | number | null>('Support')
const quarter: ActivityRing[] = [
  { label: 'Sales', value: 412, goal: 400 },
  { label: 'Support', value: 88, goal: 95 },
  { label: 'Design', value: 14, goal: 20 },
]
const code4 = `<MActivityRings v-model:selected="team" :rings="quarter" size="lg" selectable label="This quarter by team">
  <template #default="{ ring, percent }">
    <span class="text-title-large font-medium">{{ percent }}</span>
    <span class="text-label-medium text-on-surface-variant">{{ ring.label }}</span>
  </template>
</MActivityRings>`
const script4 = `import { ref } from 'vue'
import { MActivityRings } from '@m3ui-vue/m3ui-vue'
import type { ActivityRing } from '@m3ui-vue/m3ui-vue'

const team = ref<string | number | null>('Support')
const quarter: ActivityRing[] = [
  { label: 'Sales', value: 412, goal: 400 },
  { label: 'Support', value: 88, goal: 95 },
  { label: 'Design', value: 14, goal: 20 },
]`

// ── As many as you need ──
const week: ActivityRing[] = [
  { label: 'Monday', value: 30, goal: 30 },
  { label: 'Tuesday', value: 22, goal: 30 },
  { label: 'Wednesday', value: 41, goal: 30 },
  { label: 'Thursday', value: 12, goal: 30 },
  { label: 'Friday', value: 27, goal: 30 },
]
const code5 = `<MActivityRings :rings="week" size="lg" legend="end" :colors="['primary', 'tertiary']" label="Practice by day">
  <template #legend="{ ring, percent, color }">
    <span class="size-3 rounded-full" :style="{ backgroundColor: color }" />
    <span class="text-body-medium">{{ ring.label }}</span>
    <span class="text-body-medium tabular-nums text-on-surface-variant">{{ percent }}</span>
  </template>
</MActivityRings>`
const script5 = `import { MActivityRings } from '@m3ui-vue/m3ui-vue'
import type { ActivityRing } from '@m3ui-vue/m3ui-vue'

const week: ActivityRing[] = [
  { label: 'Monday', value: 30, goal: 30 },
  { label: 'Tuesday', value: 22, goal: 30 },
  { label: 'Wednesday', value: 41, goal: 30 },
  { label: 'Thursday', value: 12, goal: 30 },
  { label: 'Friday', value: 27, goal: 30 },
]`

const props: PropDef[] = [
  { name: 'rings', type: 'ActivityRing[]', description: 'The rings, the first one outside: { label, value, goal?, color?, icon?, unit?, gradient? }' },
  { name: 'size', type: 'number | \'md\' | \'sm\' | \'lg\'', default: '\'md\'', description: 'Diameter in px, or sm (96), md (160), lg (240)' },
  { name: 'thickness', type: 'number', description: 'Thickness of the rings, in px; by default it follows the size and how many there are' },
  { name: 'gap', type: 'number', default: '3', description: 'Space between rings, in px' },
  { name: 'colors', type: 'readonly string[]', default: 'primary, tertiary, secondary', description: 'Colors for the rings without one of their own, in order: M3 roles or CSS colors' },
  { name: 'gradient', type: 'boolean', default: 'false', description: 'Fade every ring from a lighter tone to its color (a ring\'s own gradient wins)' },
  { name: 'legend', type: 'false | \'bottom\' | \'end\'', default: 'false', description: 'Lists the rings with their values: under them (bottom) or beside them (end; it wraps under when there\'s no room)' },
  { name: 'showValue', type: 'boolean', default: 'false', description: 'The percentage in the middle: of the ring being pointed at, the selected one or the first' },
  { name: 'format', type: 'Intl.NumberFormatOptions | (value: number) => string', description: 'Intl.NumberFormat options for the values, or a function' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the numbers; defaults to the app\'s locale' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Tooltips and keyboard focus' },
  { name: 'selectable', type: 'boolean', default: 'false', description: 'Rings are buttons: a click, Enter or Space emits select and toggles v-model:selected' },
  { name: 'label', type: 'string', description: 'Accessible name of the group; "Progress rings" in the app\'s language' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Fill the rings on mount and spring to new values; false (or reduced motion) jumps' },
  { name: 'v-model:selected', type: 'string | number | null', default: 'null', description: 'The id (or label, without ids) of the ring that stays highlighted, with selectable' },
]
const events: EventDef[] = [
  { name: 'select', payload: '(ring: ActivityRing, index: number)', description: 'A ring was picked with a click, Enter or Space (with selectable): (ring, index)' },
  { name: 'hover', payload: '(ring: ActivityRing | null, index: number | null)', description: 'The ring under the pointer or the keyboard focus (ring, index), or null when it leaves' },
  { name: 'complete', payload: '(ring: ActivityRing, index: number)', description: 'A ring\'s value reached its goal (not on mount): (ring, index)' },
]
const slots: SlotDef[] = [
  { name: 'default', description: 'The middle, of the ring being pointed at, the selected one or the first', scope: '{ ring, index, fraction, percent }' },
  { name: 'tooltip', description: 'The tooltip\'s content', scope: '{ formatted, ring, index, fraction, percent }' },
  { name: 'legend', description: 'An entry of the legend', scope: '{ formatted, color, ring, index, fraction, percent }' },
]
const typesCode = `interface ActivityRing {
  id?: string | number // by default, its label
  label: string
  value: number
  goal?: number // a full lap; 100 by default
  color?: string // an M3 role or any CSS color
  trackColor?: string
  icon?: string
  unit?: string // "kcal", "min"
  gradient?: boolean | string // from a lighter tone, or from this color
}`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MActivityRings</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Progress toward several goals at once, as rings one inside another, or a single ring. Past 100% a ring goes on for
        another lap, and the shadow of its end tells it from the first. Good for habits, targets of a team or a day at a
        glance. The rings fill when they appear and spring to new values.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Three goals for a day"
      description="Each ring has a value, a goal and an icon at its start. The legend goes beside them, and under them when there is no room."
      :code="code0"
      :script="script0"
    >
      <MActivityRings :rings="day" legend="end" label="Today" />
    </ComponentDemo>

    <ComponentDemo
      title="Past the goal"
      description="A second lap runs over the first. The complete event fires when a ring gets to its goal."
      :code="code1"
      :script="script1"
    >
      <div class="flex flex-col items-center gap-4">
        <MActivityRings :rings="[{ label: 'Focus', value: minutes, goal: 60, unit: 'min', icon: 'timer', color: 'tertiary' }]" size="lg" :thickness="28" @complete="done++">
          <span class="text-display-small font-medium tabular-nums">{{ minutes }}</span>
          <span class="text-body-medium text-on-surface-variant">of 60 min</span>
        </MActivityRings>
        <div class="flex gap-2">
          <MButton variant="tonal" icon="add" @click="minutes += 15">15 minutes</MButton>
          <MButton variant="text" @click="minutes = 0">Start over</MButton>
        </div>
        <p class="text-body-medium text-on-surface-variant">Goal reached {{ done }} {{ done === 1 ? 'time' : 'times' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="One ring, in any size"
      description="showValue writes the percentage in the middle. Sizes are sm, md, lg or a number of pixels."
      :code="code2"
      :script="script2"
    >
      <div class="flex flex-wrap items-center justify-center gap-8">
        <MActivityRings :rings="upload" :size="56" show-value />
        <MActivityRings :rings="storage" size="sm" show-value />
        <MActivityRings :rings="battery" size="md" :thickness="10" show-value />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Gradients"
      description="A lighter tone that builds up to the ring color, or from any other color you name."
      :code="code3"
      :script="script3"
    >
      <div class="flex flex-wrap items-center justify-center gap-8">
        <MActivityRings :rings="laps" gradient size="lg" />
        <MActivityRings :rings="sunset" size="md" :thickness="24" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Pick a ring"
      description="With selectable the rings are buttons. The middle always gets the ring being pointed at, the selected one or the first."
      :code="code4"
      :script="script4"
    >
      <MActivityRings v-model:selected="team" :rings="quarter" size="lg" selectable label="This quarter by team">
        <template #default="{ ring, percent }">
          <span class="text-title-large font-medium">{{ percent }}</span>
          <span class="text-label-medium text-on-surface-variant">{{ ring.label }}</span>
        </template>
      </MActivityRings>
    </ComponentDemo>

    <ComponentDemo
      title="As many as you need"
      description="The rings get thinner to fit. Give the legend your own entries with its slot."
      :code="code5"
      :script="script5"
    >
      <MActivityRings :rings="week" size="lg" legend="end" :colors="['primary', 'tertiary']" label="Practice by day">
        <template #legend="{ ring, percent, color }">
          <span class="size-3 rounded-full" :style="{ backgroundColor: color }" />
          <span class="text-body-medium">{{ ring.label }}</span>
          <span class="text-body-medium tabular-nums text-on-surface-variant">{{ percent }}</span>
        </template>
      </MActivityRings>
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
      <li>Tab moves to the rings, and again out of them: they are a single stop.</li>
      <li>The arrows go to the next ring inside (down, right) or outside (up, left). Home and End go to the first and last one.</li>
      <li>Enter or Space picks the ring, with <code>selectable</code>. Escape hides the tooltip.</li>
    </ul>

    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focusRing</code>.
    </p>

    <ComponentPager current="MActivityRings" />
  </div>
</template>
