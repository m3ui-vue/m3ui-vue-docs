<script setup lang="ts">
import { ref } from 'vue'
import { MUnitCircle } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const angle = ref(60)
const theta = ref(Math.PI / 4)
const plain = ref(150)

const props: PropDef[] = [
  { name: 'modelValue', type: 'number', default: '0', description: 'The angle (v-model), in unit' },
  { name: 'unit', type: "'deg' | 'rad'", default: "'deg'", description: 'Degrees or radians, for the model and the readout' },
  { name: 'projections', type: "('sin' | 'cos' | 'tan')[]", default: "['sin', 'cos']", description: 'Which segments to draw: cosine on the x axis, sine up to the point, tangent on the line x = 1' },
  { name: 'specialAngles', type: 'boolean', default: 'true', description: 'Marks the multiples of 30° and 45°' },
  { name: 'labels', type: "'deg' | 'rad' | 'both' | 'none'", default: "'deg'", description: 'How the special angles are labeled (radians as multiples of π)' },
  { name: 'step', type: 'number', default: '1', description: 'Degrees per arrow key, and what a drag rounds to (0 for none)' },
  { name: 'magnet', type: 'number', default: '3', description: 'A drag within this many degrees of a special angle lands on it (0 to turn off)' },
  { name: 'showValues', type: 'boolean', default: 'true', description: 'The angle and its sin, cos and tan under the figure, exact for special angles (√3/2)' },
  { name: 'size', type: 'number', default: '360', description: 'Largest width in px; it shrinks with its container' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No dragging or keys' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number', description: 'While dragging and on each key press' },
  { name: 'change', payload: 'number', description: 'Once a drag or a key press ends' },
]
const slots: SlotDef[] = [
  { name: 'readout', scope: '{ degrees, radians, sin, cos, tan, exact }', description: 'Replaces the values under the figure (tan is null at 90° and 270°)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MUnitCircle</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The unit circle for trigonometry lessons: drag the point to set an angle and watch its sine, cosine and tangent
        as segments, with the special angles marked and their exact values in the readout. The point is a slider for
        the keyboard: arrows step by a degree (Shift for 15°), Page Up/Down jump between special angles, Home goes back
        to 0. From <code>/math</code>, no dependencies.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Sine, Cosine and Tangent"
      description="Drag anywhere on the figure: near a special angle it lands on it, and the readout shows the exact values."
      :code="`<MUnitCircle v-model=&quot;angle&quot; :projections=&quot;['sin', 'cos', 'tan']&quot; />`"
      :script="`import { ref } from 'vue'
import { MUnitCircle } from '@m3ui-vue/m3ui-vue/math'

const angle = ref(60)`"
    >
      <MUnitCircle v-model="angle" :projections="['sin', 'cos', 'tan']" />
    </ComponentDemo>

    <ComponentDemo
      title="In Radians"
      description="unit rad makes the model and the readout radians; labels rad writes the special angles as multiples of π."
      :code="`<MUnitCircle v-model=&quot;theta&quot; unit=&quot;rad&quot; labels=&quot;rad&quot; />
<p>θ = {{ theta.toFixed(4) }} rad</p>`"
      :script="`import { ref } from 'vue'
import { MUnitCircle } from '@m3ui-vue/m3ui-vue/math'

const theta = ref(Math.PI / 4)`"
    >
      <div class="flex flex-col items-center gap-2">
        <MUnitCircle v-model="theta" unit="rad" labels="rad" />
        <p class="text-body-large text-on-surface-variant">θ = {{ theta.toFixed(4) }} rad</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your Own Readout"
      description="The readout slot gets the values; here a single line under a smaller circle without labels."
      :code="`<MUnitCircle v-model=&quot;plain&quot; labels=&quot;none&quot; :projections=&quot;['cos']&quot; :size=&quot;240&quot; :step=&quot;5&quot;>
  <template #readout=&quot;{ degrees, cos }&quot;>
    <p class=&quot;col-span-full text-center text-title-medium&quot;>cos {{ degrees }}° = {{ cos.toFixed(3) }}</p>
  </template>
</MUnitCircle>`"
      :script="`import { ref } from 'vue'
import { MUnitCircle } from '@m3ui-vue/m3ui-vue/math'

const plain = ref(150)`"
    >
      <MUnitCircle v-model="plain" labels="none" :projections="['cos']" :size="240" :step="5">
        <template #readout="{ degrees, cos }">
          <p class="col-span-full text-center text-title-medium text-on-surface">cos {{ degrees }}° = {{ cos.toFixed(3) }}</p>
        </template>
      </MUnitCircle>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MUnitCircle" />
  </div>
</template>
