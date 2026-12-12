<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const n = ref(3)
const twoThirds = ref(0)
const threeFifths = ref(0)
const checked = ref(false)
const verdict = computed(() => {
  if (twoThirds.value !== 2 || threeFifths.value !== 3) return 'Shade 2/3 and 3/5 first.'
  return 'Right: 2/3 is bigger than 3/5 (10/15 against 9/15).'
})
const pie = ref(5)
const improper = ref(7)
const free = ref([true, false, true, false, false, true, false, true])

const props: PropDef[] = [
  { name: 'modelValue', type: 'number | boolean[]', default: '0', description: 'The numerator (v-model), or which parts are shaded, one boolean per part' },
  { name: 'denominator', type: 'number', default: '4', description: 'How many equal parts a whole is cut into' },
  { name: 'wholes', type: 'number', default: '1', description: 'How many wholes are drawn, for fractions greater than one' },
  { name: 'shape', type: "'bar' | 'circle'", default: "'bar'", description: 'Bars or circles (pie)' },
  { name: 'label', type: "'fraction' | 'mixed' | 'decimal' | 'percent' | 'none'", default: "'fraction'", description: 'The label beside it' },
  { name: 'simplify', type: 'boolean', default: 'false', description: 'Adds the reduced form to a fraction label (6/8 = 3/4)' },
  { name: 'partLabels', type: 'boolean', default: 'false', description: 'Writes 1/d in each part' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: "'primary'", description: 'Color of the shaded parts and the label' },
  { name: 'readonly', type: 'boolean', default: 'false', description: "Shows it without letting parts be tapped" },
  { name: 'size', type: 'number', default: '160', description: 'Size of a circle in px (bars take the width)' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number | boolean[]', description: 'The numerator, or the shaded parts with an array model' },
]
const slots: SlotDef[] = [
  { name: 'label', scope: '{ numerator, denominator, simplified, value }', description: 'Replaces the label beside it' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFractionBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A fraction drawn for teaching: a bar or a circle cut into equal parts, the numerator's parts shaded. Tapping a
        part shades up to it (tap the last shaded one to take it back); arrow keys move between parts. Stack bars of the
        same width to compare fractions or show equivalent ones. From <code>/math</code>, no dependencies.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Tap to Shade"
      description="The model is the numerator."
      :code="`<MFractionBar v-model=&quot;n&quot; :denominator=&quot;5&quot; part-labels class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'

const n = ref(3)`"
    >
      <MFractionBar v-model="n" :denominator="5" part-labels class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Equivalent Fractions"
      description="Bars of the same width line up: one half, two quarters, four eighths."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MFractionBar :model-value=&quot;1&quot; :denominator=&quot;2&quot; readonly />
  <MFractionBar :model-value=&quot;2&quot; :denominator=&quot;4&quot; readonly simplify color=&quot;secondary&quot; />
  <MFractionBar :model-value=&quot;4&quot; :denominator=&quot;8&quot; readonly simplify color=&quot;tertiary&quot; />
</div>`"
      :script="`import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'`"
    >
      <div class="flex w-full flex-col gap-3">
        <MFractionBar :model-value="1" :denominator="2" readonly />
        <MFractionBar :model-value="2" :denominator="4" readonly simplify color="secondary" />
        <MFractionBar :model-value="4" :denominator="8" readonly simplify color="tertiary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Which Is Bigger?"
      description="An exercise: shade both fractions, then check. The bars make the comparison visible."
      :code="`<MFractionBar v-model=&quot;twoThirds&quot; :denominator=&quot;3&quot; />
<MFractionBar v-model=&quot;threeFifths&quot; :denominator=&quot;5&quot; color=&quot;tertiary&quot; />
<MButton variant=&quot;tonal&quot; @click=&quot;checked = true&quot;>Check</MButton>
<p v-if=&quot;checked&quot;>{{ verdict }}</p>`"
      :script="`import { computed, ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'

const twoThirds = ref(0)
const threeFifths = ref(0)
const checked = ref(false)
const verdict = computed(() => twoThirds.value !== 2 || threeFifths.value !== 3
  ? 'Shade 2/3 and 3/5 first.'
  : 'Right: 2/3 is bigger than 3/5 (10/15 against 9/15).')`"
    >
      <div class="flex w-full flex-col gap-3">
        <p class="text-body-large text-on-surface">Shade 2/3 on the first bar and 3/5 on the second.</p>
        <MFractionBar v-model="twoThirds" :denominator="3" />
        <MFractionBar v-model="threeFifths" :denominator="5" color="tertiary" />
        <div class="flex items-center gap-3">
          <MButton variant="tonal" @click="checked = true">Check</MButton>
          <p v-if="checked" class="text-body-large text-on-surface">{{ verdict }}</p>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Circles and Wholes"
      description="shape circle cuts a pie; wholes draws more than one for fractions over one, with a mixed-number label."
      :code="`<MFractionBar v-model=&quot;pie&quot; :denominator=&quot;8&quot; shape=&quot;circle&quot; part-labels label=&quot;percent&quot; />
<MFractionBar v-model=&quot;improper&quot; :denominator=&quot;4&quot; :wholes=&quot;2&quot; shape=&quot;circle&quot; :size=&quot;120&quot; label=&quot;mixed&quot; color=&quot;secondary&quot; />`"
      :script="`import { ref } from 'vue'
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'

const pie = ref(5)
const improper = ref(7)`"
    >
      <div class="flex w-full flex-wrap items-center justify-around gap-6">
        <MFractionBar v-model="pie" :denominator="8" shape="circle" part-labels label="percent" />
        <MFractionBar v-model="improper" :denominator="4" :wholes="2" shape="circle" :size="120" label="mixed" color="secondary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Shade Any Part"
      description="With an array model each part toggles on its own; simplify reduces the count."
      :code="`<MFractionBar v-model=&quot;free&quot; :denominator=&quot;8&quot; simplify class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MFractionBar } from '@m3ui-vue/m3ui-vue/math'

const free = ref([true, false, true, false, false, true, false, true])`"
    >
      <MFractionBar v-model="free" :denominator="8" simplify class="w-full" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MFractionBar" />
  </div>
</template>
