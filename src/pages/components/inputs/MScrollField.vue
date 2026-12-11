<script setup lang="ts">
import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const hour = ref(12)
const minute = ref(30)
const bounce = ref(7)
const spin = ref(42)

const year = ref(2026)

const amount = ref(2.7)
const unit = ref('L')

const weight = ref(70)

const scrollFieldProps: PropDef[] = [
  { name: 'modelValue', type: 'number | string', description: 'The selected item (v-model): its index with count, its value with items, the number itself with min/max' },
  { name: 'count', type: 'number', description: 'Number of items; v-model is the index, 0 to count - 1 (as in Compose). Not needed with items or min/max' },
  { name: 'items', type: '(string | number | { value, label? })[]', description: 'The options; v-model is the selected item\'s value. Labels default to String(value)' },
  { name: 'min', type: 'number', description: 'With max, a numeric range: v-model is the number (min, min + step, … max)' },
  { name: 'max', type: 'number', description: 'Last value of the numeric range' },
  { name: 'step', type: 'number', default: '1', description: 'Distance between values of the range; its decimals set the decimals shown (0.1 → one)' },
  { name: 'formatOptions', type: 'Intl.NumberFormatOptions', description: 'How the range\'s numbers are shown, in the app\'s locale (grouping off unless set)' },
  { name: 'label', type: 'string', description: 'Accessible name. Include the range when it isn\'t obvious, since the wheel wraps' },
  { name: 'format', type: '(index: number, value) => string', default: 'two-digit index / item label / localized number', description: 'Text for each item, also what screen readers announce' },
  { name: 'suffix', type: 'string', description: 'A unit shown after the wheel, fixed in the middle, and announced with the value. Plus, not in Compose' },
  { name: 'wrap', type: 'boolean', default: 'true', description: 'The wheel wraps around after the last item, as Compose\'s always does. false stops at the first and last items (short lists like units). Plus' },
  { name: 'height', type: 'number', default: '120', description: 'Height in px. The default shows the selected item with its neighbors cut off; a taller field shows more items' },
  { name: 'itemHeight', type: 'number', default: '52', description: 'Distance between the centers of adjacent items in px; the default leaves a 16px gap between them (200 / 3 gives the spacing before 1.10)' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'maxFlingItems', type: 'number', default: '1', description: "How many items a fling can travel at most (Compose's ScrollFieldDefaults.flingBehavior(maxFlingItems), PagerSnapDistance.atMost). 1 moves a flick on by one item; more lets a fast flick spin through several, as far as Android's spline decay carries it" },
  { name: 'snapSpring', type: 'Partial<SpringSpec>', default: '{ stiffness: 400, dampingRatio: 1 }', description: "The spring that settles the wheel on an item after a drag or fling (Compose's snapAnimationSpec, StiffnessMediumLow by default)" },
  { name: 'overshoot', type: 'boolean', default: 'false', description: "The selected item grows past its selected size and settles back (Compose's ScrollFieldDefaults.overshootSelectionAnimationSpec: spring, damping 0.4, StiffnessMediumLow) instead of the default FastSpatial spring" },
]

const scrollFieldEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'number | string', description: 'The centered item\'s value (its index with count), as it changes while scrolling' },
]

const scrollFieldSlots: SlotDef[] = [
  { name: '#item', description: 'Custom content for each item instead of the formatted text. Receives { index, value, label, selected }. Give the field a width when you use it' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MScrollField</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3 Expressive's scroll field: an endless wheel where the centered item is the selected one, shown
        larger and bolder. Drag it, flick it, use the mouse wheel or the arrow keys, or click an item to bring it to
        the center (Home and End jump to the first and last). It wraps around after the last item, so 59 is followed
        by 00. It holds a count of items (v-model is the index), a list of options, or a numeric range with decimals.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Time"
      description="Two fields side by side for hours and minutes."
      :code="`<div class=&quot;flex flex-col items-center gap-3&quot;>
  <div class=&quot;flex items-center gap-2 rounded-[28px] bg-surface-container-highest p-3&quot;>
    <MScrollField v-model=&quot;hour&quot; :count=&quot;24&quot; :height=&quot;120&quot; label=&quot;Hour&quot; />
    <span class=&quot;-mt-1 text-display-large text-on-surface-variant&quot; aria-hidden=&quot;true&quot;>:</span>
    <MScrollField v-model=&quot;minute&quot; :count=&quot;60&quot; :height=&quot;120&quot; label=&quot;Minute&quot; />
  </div>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ String(hour).padStart(2, '0') }}:{{ String(minute).padStart(2, '0') }}</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const hour = ref(12)
const minute = ref(30)`"
    >
      <div class="flex flex-col items-center gap-3">
        <div class="flex items-center gap-2 rounded-[28px] bg-surface-container-highest p-3">
          <MScrollField v-model="hour" :count="24" :height="120" label="Hour" />
          <span class="-mt-1 text-display-large text-on-surface-variant" aria-hidden="true">:</span>
          <MScrollField v-model="minute" :count="60" :height="120" label="Minute" />
        </div>
        <span class="text-body-medium text-on-surface-variant">{{ String(hour).padStart(2, '0') }}:{{ String(minute).padStart(2, '0') }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Overshoot selection"
      description="With overshoot, the number that lands in the middle grows a little past its selected size and settles back, as Compose's ScrollField with overshootSelectionAnimationSpec."
      :code="`<MScrollField v-model=&quot;bounce&quot; :count=&quot;100&quot; overshoot label=&quot;Value&quot; />`"
      :script="`import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const bounce = ref(7)`"
    >
      <MScrollField v-model="bounce" :count="100" overshoot label="Value" />
    </ComponentDemo>

    <ComponentDemo
      title="Fling through many items"
      description="maxFlingItems lets a fast flick spin the wheel through several items (up to 25 here) instead of one, and a softer snapSpring settles it more slowly, as Compose's FlingScrollFieldSample."
      :code="`<MScrollField v-model=&quot;spin&quot; :count=&quot;100&quot; :max-fling-items=&quot;25&quot; :snap-spring=&quot;{ stiffness: 200 }&quot; label=&quot;Value&quot; />`"
      :script="`import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const spin = ref(42)`"
    >
      <MScrollField v-model="spin" :count="100" :max-fling-items="25" :snap-spring="{ stiffness: 200 }" label="Value" />
    </ComponentDemo>

    <ComponentDemo
      title="Numeric Range"
      description="With min and max, v-model is the number itself, not an index. Say the range in label, since the wheel never ends."
      :code="`<div class=&quot;flex flex-col items-center gap-3&quot;>
  <div class=&quot;rounded-[28px] bg-surface-container-highest p-3&quot;>
    <MScrollField v-model=&quot;year&quot; :min=&quot;2000&quot; :max=&quot;2050&quot; label=&quot;Year, from 2000 to 2050&quot; />
  </div>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ year }}</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const year = ref(2026)`"
    >
      <div class="flex flex-col items-center gap-3">
        <div class="rounded-[28px] bg-surface-container-highest p-3">
          <MScrollField v-model="year" :min="2000" :max="2050" label="Year, from 2000 to 2050" />
        </div>
        <span class="text-body-medium text-on-surface-variant">{{ year }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Amount and Unit"
      description="Compose's units sample: a decimal amount (step 0.1, shown in the app's locale) beside a wheel of options. items takes strings, numbers or { value, label } and v-model gets the value; wrap=false stops a short list at its ends instead of repeating it."
      :code="`<div class=&quot;flex flex-col items-center gap-3&quot;>
  <div class=&quot;flex items-center gap-2 rounded-[28px] bg-surface-container-highest p-3&quot;>
    <MScrollField v-model=&quot;amount&quot; :min=&quot;0.1&quot; :max=&quot;10&quot; :step=&quot;0.1&quot; label=&quot;Amount&quot; class=&quot;w-[120px]&quot; />
    <MScrollField v-model=&quot;unit&quot; :items=&quot;['L', 'oz']&quot; :wrap=&quot;false&quot; label=&quot;Unit&quot; class=&quot;w-[120px]&quot; />
  </div>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ amount }} {{ unit }}</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const amount = ref(2.7)
const unit = ref('L')`"
    >
      <div class="flex flex-col items-center gap-3">
        <div class="flex items-center gap-2 rounded-[28px] bg-surface-container-highest p-3">
          <MScrollField v-model="amount" :min="0.1" :max="10" :step="0.1" label="Amount" class="w-[120px]" />
          <MScrollField v-model="unit" :items="['L', 'oz']" :wrap="false" label="Unit" class="w-[120px]" />
        </div>
        <span class="text-body-medium text-on-surface-variant">{{ amount }} {{ unit }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Suffix"
      description="A fixed unit after the wheel, announced with the value (&quot;70 kg&quot;)."
      :code="`<div class=&quot;rounded-[28px] bg-surface-container-highest p-3&quot;>
  <MScrollField v-model=&quot;weight&quot; :min=&quot;30&quot; :max=&quot;200&quot; suffix=&quot;kg&quot; label=&quot;Weight&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MScrollField } from '@m3ui-vue/m3ui-vue'

const weight = ref(70)`"
    >
      <div class="rounded-[28px] bg-surface-container-highest p-3">
        <MScrollField v-model="weight" :min="30" :max="200" suffix="kg" label="Weight" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="scrollFieldProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="scrollFieldEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="scrollFieldSlots" />

    <ComponentPager current="MScrollField" />
  </div>
</template>
