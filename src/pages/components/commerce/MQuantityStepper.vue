<script setup lang="ts">
import { computed, ref } from 'vue'
import { MQuantityStepper } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const a = ref(2)
const b = ref(1)
const c = ref(3)
const line = ref(1)
const removed = ref(0)
const kg = ref(0.5)

const props: PropDef[] = [
  { name: "modelValue", type: "number", description: "Required. The quantity (v-model)" },
  { name: "min", type: "number", default: "1", description: "The lowest quantity" },
  { name: "max", type: "number", default: "Infinity", description: "The highest (the stock)" },
  { name: "step", type: "number", default: "1", description: "What a step adds; a typed number is rounded to it" },
  { name: "removable", type: "boolean", default: "false", description: "At the minimum, the − becomes a delete button that emits remove" },
  { name: "variant", type: "'tonal' | 'outlined' | 'filled'", default: "'tonal'", description: "The pill: secondary container, an outline, or primary" },
  { name: "size", type: "'sm' | 'md'", default: "'md'", description: "32 or 40px tall" },
  { name: "disabled", type: "boolean", default: "false", description: "" },
  { name: "label", type: "string", default: "locale 'Quantity'", description: "What the number is the quantity of, for assistive technology (the product name)" },
]
const events: EventDef[] = [
  { name: "update:modelValue", payload: "number", description: "The new quantity, clamped to min…max and rounded to step" },
  { name: "remove", description: "The delete button at the minimum was pressed (removable)" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MQuantityStepper</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A compact quantity stepper, "− 2 +" in a pill, for cart lines and product cards. The number can be typed: it's a
        spinbutton, so the arrows step, Page Up and Page Down step ten, and Home and End go to the limits. With
        <code>removable</code> the − turns into a delete button at the minimum. Not an M3 spec component: icon buttons
        on a tonal, outlined or filled pill.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Variants and Sizes"
      description="Tonal (secondary container) by default, outlined for a quieter line, filled for emphasis; 40 or 32px tall. max stops the + at the stock."
      :code="`<div class=&quot;flex flex-wrap items-center gap-4&quot;>
  <MQuantityStepper v-model=&quot;a&quot; />
  <MQuantityStepper v-model=&quot;b&quot; variant=&quot;outlined&quot; />
  <MQuantityStepper v-model=&quot;c&quot; variant=&quot;filled&quot; :max=&quot;5&quot; />
  <MQuantityStepper v-model=&quot;a&quot; size=&quot;sm&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MQuantityStepper } from '@m3ui-vue/m3ui-vue'

const a = ref(2)
const b = ref(1)
const c = ref(3)`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MQuantityStepper v-model="a" />
        <MQuantityStepper v-model="b" variant="outlined" />
        <MQuantityStepper v-model="c" variant="filled" :max="5" />
        <MQuantityStepper v-model="a" size="sm" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Removing at the Minimum"
      description="removable turns the − into a delete button at the minimum, which emits remove: the quantity of a cart line never goes to zero by itself."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MQuantityStepper v-model=&quot;line&quot; removable label=&quot;Stoneware mug&quot; @remove=&quot;removed++&quot; />
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>Removed {{ removed }} times</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MQuantityStepper } from '@m3ui-vue/m3ui-vue'

const line = ref(1)
const removed = ref(0)`"
    >
      <div class="flex items-center gap-4">
        <MQuantityStepper v-model="line" removable label="Stoneware mug" @remove="removed++" />
        <span class="text-body-medium text-on-surface-variant">Removed {{ removed }} times</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="By Weight"
      description="A decimal step (a deli counter, fabric by the meter) keeps its own decimals: 0.1 + 0.2 is 0.3 here."
      :code="`<div class=&quot;flex items-center gap-3&quot;>
  <MQuantityStepper v-model=&quot;kg&quot; :min=&quot;0.1&quot; :step=&quot;0.1&quot; :max=&quot;5&quot; label=&quot;Kilograms&quot; />
  <span class=&quot;text-body-large&quot;>kg</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MQuantityStepper } from '@m3ui-vue/m3ui-vue'

const kg = ref(0.5)`"
    >
      <div class="flex items-center gap-3">
        <MQuantityStepper v-model="kg" :min="0.1" :step="0.1" :max="5" label="Kilograms" />
        <span class="text-body-large">kg</span>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MQuantityStepper" />
  </div>
</template>
