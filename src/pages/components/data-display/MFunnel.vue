<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MChip, MFunnel, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { FunnelShape, FunnelStage } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── A checkout ──
const checkout: FunnelStage[] = [
  { label: 'Visits', value: 12400, icon: 'visibility' },
  { label: 'Product page', value: 7300, icon: 'storefront' },
  { label: 'Cart', value: 2600, icon: 'shopping_cart' },
  { label: 'Payment', value: 1500, icon: 'credit_card' },
  { label: 'Order', value: 1180, icon: 'package_2' },
]
const code0 = `<MFunnel :stages="checkout" label="Checkout this week" class="w-full max-w-lg" />`
const script0 = `import { MFunnel } from '@m3ui-vue/m3ui-vue'
import type { FunnelStage } from '@m3ui-vue/m3ui-vue'

const checkout: FunnelStage[] = [
  { label: 'Visits', value: 12400, icon: 'visibility' },
  { label: 'Product page', value: 7300, icon: 'storefront' },
  { label: 'Cart', value: 2600, icon: 'shopping_cart' },
  { label: 'Payment', value: 1500, icon: 'credit_card' },
  { label: 'Order', value: 1180, icon: 'package_2' },
]`

// ── Three shapes ──
const shape = ref<FunnelShape>('smooth')
const shapes: { value: FunnelShape; label: string }[] = [
  { value: 'tapered', label: 'Tapered' },
  { value: 'smooth', label: 'Smooth' },
  { value: 'bars', label: 'Bars' },
]
const signup: FunnelStage[] = [
  { label: 'Opened the app', value: 5200 },
  { label: 'Made an account', value: 3100 },
  { label: 'Added a friend', value: 1700 },
  { label: 'Back next week', value: 1250 },
]
const code1 = `<div class="flex w-full flex-col items-center gap-5">
  <MSegmentedButton v-model="shape" :options="shapes" />
  <MFunnel :stages="signup" :shape="shape" color="tertiary" class="w-full max-w-lg" />
</div>`
const script1 = `import { ref } from 'vue'
import { MFunnel, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { FunnelShape, FunnelStage } from '@m3ui-vue/m3ui-vue'

const shape = ref<FunnelShape>('smooth')
const shapes: { value: FunnelShape; label: string }[] = [
  { value: 'tapered', label: 'Tapered' },
  { value: 'smooth', label: 'Smooth' },
  { value: 'bars', label: 'Bars' },
]
const signup: FunnelStage[] = [
  { label: 'Opened the app', value: 5200 },
  { label: 'Made an account', value: 3100 },
  { label: 'Added a friend', value: 1700 },
  { label: 'Back next week', value: 1250 },
]`

// ── Horizontal when it fits ──
const hiring: FunnelStage[] = [
  { label: 'Applied', value: 340 },
  { label: 'Screening', value: 120 },
  { label: 'Interview', value: 46 },
  { label: 'Offer', value: 11 },
  { label: 'Hired', value: 8 },
]
const code2 = `<MFunnel :stages="hiring" orientation="auto" shape="smooth" conversion="previous" :drop-off="false" class="w-full" />`
const script2 = `import { MFunnel } from '@m3ui-vue/m3ui-vue'
import type { FunnelStage } from '@m3ui-vue/m3ui-vue'

const hiring: FunnelStage[] = [
  { label: 'Applied', value: 340 },
  { label: 'Screening', value: 120 },
  { label: 'Interview', value: 46 },
  { label: 'Offer', value: 11 },
  { label: 'Hired', value: 8 },
]`

// ── Split into segments ──
const picked = ref('')
const devices = (phone: number, computer: number, tablet: number) => [
  { label: 'Phone', value: phone },
  { label: 'Computer', value: computer },
  { label: 'Tablet', value: tablet },
]
const byDevice: FunnelStage[] = [
  { label: 'Searched', segments: devices(4200, 2100, 700) },
  { label: 'Chose a room', segments: devices(1900, 1400, 320) },
  { label: 'Booked', segments: devices(520, 760, 90) },
]
const code3 = `<div class="flex w-full max-w-lg flex-col gap-3">
  <MFunnel :stages="byDevice" selectable class="h-80 w-full" @select="(stage, _, segment) => (picked = segment ? \`\${stage.label}, \${segment.label}: \${segment.value}\` : \`\${stage.label}, all devices\`)" />
  <p class="text-center text-body-medium text-on-surface-variant">{{ picked || 'Pick a stage or a segment' }}</p>
</div>`
const script3 = `import { ref } from 'vue'
import { MFunnel } from '@m3ui-vue/m3ui-vue'
import type { FunnelStage } from '@m3ui-vue/m3ui-vue'

const picked = ref('')
const devices = (phone: number, computer: number, tablet: number) => [
  { label: 'Phone', value: phone },
  { label: 'Computer', value: computer },
  { label: 'Tablet', value: tablet },
]
const byDevice: FunnelStage[] = [
  { label: 'Searched', segments: devices(4200, 2100, 700) },
  { label: 'Chose a room', segments: devices(1900, 1400, 320) },
  { label: 'Booked', segments: devices(520, 760, 90) },
]`

// ── Against last month ──
const may = [9000, 4100, 1500, 620]
const steps = ['Sent', 'Opened', 'Clicked', 'Bought']
const june = ref([9800, 5200, 1350, 810])
const campaign = computed<FunnelStage[]>(() => steps.map((label, i) => ({ label, value: june.value[i]!, previous: may[i]! })))
function refresh() {
  const opened = 3500 + Math.round(Math.random() * 4500)
  const clicked = Math.round(opened * (0.2 + Math.random() * 0.3))
  june.value = [9800, opened, clicked, Math.round(clicked * (0.3 + Math.random() * 0.4))]
}
const code4 = `<div class="flex w-full max-w-lg flex-col gap-4">
  <MFunnel :stages="campaign" shape="bars" current-label="June" previous-label="May" class="h-80 w-full" />
  <MButton variant="tonal" icon="sync" class="self-center" @click="refresh">Refresh June</MButton>
</div>`
const script4 = `import { computed, ref } from 'vue'
import { MButton, MFunnel } from '@m3ui-vue/m3ui-vue'
import type { FunnelStage } from '@m3ui-vue/m3ui-vue'

const may = [9000, 4100, 1500, 620]
const steps = ['Sent', 'Opened', 'Clicked', 'Bought']
const june = ref([9800, 5200, 1350, 810])
const campaign = computed<FunnelStage[]>(() => steps.map((label, i) => ({ label, value: june.value[i]!, previous: may[i]! })))
function refresh() {
  const opened = 3500 + Math.round(Math.random() * 4500)
  const clicked = Math.round(opened * (0.2 + Math.random() * 0.3))
  june.value = [9800, opened, clicked, Math.round(clicked * (0.3 + Math.random() * 0.4))]
}`

// ── Your own words between stages ──
const course: FunnelStage[] = [
  { label: 'Enrolled', value: 860 },
  { label: 'Lesson 1', value: 790 },
  { label: 'Lesson 5', value: 410 },
  { label: 'Final project', value: 330 },
]
const code5 = `<MFunnel :stages="course" conversion="previous" color="secondary" class="w-full max-w-lg">
  <template #conversion="{ fromPrevious, dropOff }">
    <MChip v-if="fromPrevious !== null && fromPrevious < 0.6" tone="error" icon="warning">{{ dropOff }} left here</MChip>
  </template>
</MFunnel>`
const script5 = `import { MChip, MFunnel } from '@m3ui-vue/m3ui-vue'
import type { FunnelStage } from '@m3ui-vue/m3ui-vue'

const course: FunnelStage[] = [
  { label: 'Enrolled', value: 860 },
  { label: 'Lesson 1', value: 790 },
  { label: 'Lesson 5', value: 410 },
  { label: 'Final project', value: 330 },
]`

const props: PropDef[] = [
  { name: 'stages', type: 'FunnelStage[]', description: 'The stages in order: { label, value, segments?, previous?, color?, icon?, id? }' },
  { name: 'orientation', type: '\'horizontal\' | \'vertical\' | \'auto\'', default: '\'vertical\'', description: 'vertical goes top to bottom with the labels beside it, horizontal along the reading direction with the labels above, auto horizontal from 560px of width' },
  { name: 'shape', type: 'FunnelShape', default: '\'tapered\'', description: 'tapered narrows in straight lines to the next stage, smooth in a curve, bars draws each stage straight' },
  { name: 'color', type: 'string', default: '\'primary\'', description: 'Color of the stages: an M3 role or any CSS color' },
  { name: 'colors', type: 'readonly string[]', description: 'Colors for the stages in order, instead of one for all; with segments, the segments\' colors' },
  { name: 'gap', type: 'number', default: '4', description: 'Space between stages, in px (bars leaves more for the conversion)' },
  { name: 'conversion', type: '\'none\' | \'previous\' | \'both\' | \'first\'', default: '\'both\'', description: 'What to say about conversion: from the previous stage (between stages), from the first (by the value), both or none' },
  { name: 'dropOff', type: 'boolean', default: 'true', description: 'How many were lost between two stages, next to the conversion' },
  { name: 'labels', type: 'boolean', default: 'true', description: 'Names and values of the stages' },
  { name: 'labelSize', type: 'number', description: 'Room for the labels, in px: their width when vertical, their height when horizontal' },
  { name: 'legend', type: 'boolean', default: 'true', description: 'Names the segments, and the two periods when stages have a previous' },
  { name: 'currentLabel', type: 'string', description: 'Name of the period shown, for the legend; "This period" in the app\'s language' },
  { name: 'previousLabel', type: 'string', description: 'Name of the period compared with; "Previous period" in the app\'s language' },
  { name: 'format', type: 'Intl.NumberFormatOptions | (value: number) => string', description: 'Intl.NumberFormat options for the values, or a function' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the numbers; defaults to the app\'s locale' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Tooltips and keyboard focus; without it, it\'s a picture with a text list for screen readers' },
  { name: 'selectable', type: 'boolean', default: 'false', description: 'Stages and segments are buttons: a click, Enter or Space emits select and toggles v-model:selected' },
  { name: 'label', type: 'string', description: 'Accessible name; defaults to the number of stages, in the app\'s language' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Spring to new data; false (or reduced motion) jumps' },
  { name: 'v-model:selected', type: 'string | number | null', default: 'null', description: 'The id (or index, without ids) of the stage that stays highlighted, with selectable' },
]
const events: EventDef[] = [
  { name: 'select', payload: '(stage: FunnelStage, index: number, segment: FunnelSegment | null)', description: 'A stage was picked with a click, Enter or Space (with selectable): (stage, index, segment), the segment when it was one of them' },
  { name: 'hover', payload: '(stage: FunnelStage | null, index: number | null)', description: 'The stage under the pointer or the keyboard focus (stage, index), or null when it leaves' },
]
const slots: SlotDef[] = [
  { name: 'empty', description: 'Shown when there are no stages' },
  { name: 'label', description: 'A stage\'s label (shares as fractions, or null)', scope: '{ stage, index, value, formatted, fromFirst, fromPrevious }' },
  { name: 'conversion', description: 'What\'s between two stages (from the stage before)', scope: '{ stage, index, from, fromPrevious, dropOff }' },
  { name: 'tooltip', description: 'The tooltip\'s content (segment when it\'s about one)', scope: '{ stage, index, segment, value, formatted, fromFirst, fromPrevious, dropOff }' },
]
const typesCode = `interface FunnelStage {
  id?: string | number // by default, its index
  label: string
  value?: number // left out with segments: their sum
  segments?: FunnelSegment[]
  previous?: number // the period it is compared with
  color?: string // an M3 role or any CSS color
  icon?: string
}

interface FunnelSegment {
  label: string // the same label in several stages is the same segment
  value: number
  color?: string
}`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFunnel</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        How many make it from each step to the next: a checkout, a sign-up, a hiring process. Between two stages it says how
        many went on and how many were lost, and next to each value its share of the first one. Stages can be split into
        segments and compared with an earlier period. Plain SVG, with no chart library.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A checkout"
      description="Conversion from the stage before between stages, share of the first one next to the value. Point at a stage for the rest."
      :code="code0"
      :script="script0"
    >
      <MFunnel :stages="checkout" label="Checkout this week" class="w-full max-w-lg" />
    </ComponentDemo>

    <ComponentDemo
      title="Three shapes"
      description="Straight lines, a smooth curve, or bars that leave the drop between them in a lighter tone."
      :code="code1"
      :script="script1"
    >
      <div class="flex w-full flex-col items-center gap-5">
        <MSegmentedButton v-model="shape" :options="shapes" />
        <MFunnel :stages="signup" :shape="shape" color="tertiary" class="w-full max-w-lg" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Horizontal when it fits"
      description="With orientation auto it runs along the page from 560px of width, and top to bottom in less. Try it on a phone."
      :code="code2"
      :script="script2"
    >
      <MFunnel :stages="hiring" orientation="auto" shape="smooth" conversion="previous" :drop-off="false" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Split into segments"
      description="Segments with the same label share a color all the way down. The arrows across the funnel go through them, and selecting one says which it was."
      :code="code3"
      :script="script3"
    >
      <div class="flex w-full max-w-lg flex-col gap-3">
        <MFunnel :stages="byDevice" selectable class="h-80 w-full" @select="(stage, _, segment) => (picked = segment ? `${stage.label}, ${segment.label}: ${segment.value}` : `${stage.label}, all devices`)" />
        <p class="text-center text-body-medium text-on-surface-variant">{{ picked || 'Pick a stage or a segment' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Against last month"
      description="A previous value on the stages draws that period as a dashed outline, with its numbers in the tooltip."
      :code="code4"
      :script="script4"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MFunnel :stages="campaign" shape="bars" current-label="June" previous-label="May" class="h-80 w-full" />
        <MButton variant="tonal" icon="sync" class="self-center" @click="refresh">Refresh June</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own words between stages"
      description="The conversion slot gets the numbers of both stages; here it only speaks up when too many leave."
      :code="code5"
      :script="script5"
    >
      <MFunnel :stages="course" conversion="previous" color="secondary" class="w-full max-w-lg">
        <template #conversion="{ fromPrevious, dropOff }">
          <MChip v-if="fromPrevious !== null && fromPrevious < 0.6" tone="error" icon="warning">{{ dropOff }} left here</MChip>
        </template>
      </MFunnel>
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
      <li>Tab moves to the funnel, and again out of it: it is a single stop.</li>
      <li>The arrows along the funnel go to the next or previous stage, or to the same segment there.</li>
      <li>The arrows across it go through the segments of the stage.</li>
      <li>Home and End go to the first and last stage.</li>
      <li>Enter or Space picks the stage or segment, with <code>selectable</code>. Escape hides the tooltip.</li>
    </ul>

    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focusStage</code>.
    </p>

    <ComponentPager current="MFunnel" />
  </div>
</template>
