<script setup lang="ts">
import { ref } from 'vue'
import { MSwitch, MSlider } from '@m3ui-vue/m3ui-vue'
import { MVectorField, type VectorFieldSeed } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// Streamlines through draggable seeds
const seeds = ref<VectorFieldSeed[]>([
  { x: 1, y: 0, draggable: true, color: 'primary' },
  { x: 2.5, y: 0, draggable: true, color: 'tertiary' },
])

// Particles
const flow = ref(true)
const mu = ref(1)

const props: PropDef[] = [
  { name: 'fx / fy', type: 'string | (x, y) => number', description: 'The field\'s components u(x, y) and v(x, y)' },
  { name: 'scope', type: 'Record<string, number>', description: 'Values for the expressions\' other names' },
  { name: 'spacing', type: 'number', default: '32', description: 'About how far apart the arrows are, px (they sit on a grid fixed to the plane)' },
  { name: 'normalize', type: 'boolean', default: 'true', description: 'All arrows the same length, strength shown by color; off, length follows strength too' },
  { name: 'arrows', type: 'boolean', default: 'true', description: 'Arrows at all (off to show only streamlines or particles)' },
  { name: 'colors', type: 'string[]', default: "['secondary', 'primary', 'tertiary']", description: 'The color ramp from weak to strong: M3 roles or CSS colors' },
  { name: 'streamlines', type: 'VectorFieldSeed[]', default: '[]', description: 'Seeds of streamlines (v-model:streamlines when some are draggable)' },
  { name: 'particles', type: 'boolean | number', default: 'false', description: 'Particles flowing along the field: true (400) or how many. Paused at first with reduced motion' },
  { name: 'speed', type: 'number', default: '1', description: 'Particle speed factor' },
  { name: 'trace', type: 'boolean', default: 'true', description: 'The vector under the pointer (or a tap)' },
  { name: 'viewport / defaultViewport', type: 'PlotViewport', default: 'x −5..5', description: 'The visible window (v-model:viewport) and where it starts / resets to' },
  { name: 'equalAxes', type: 'boolean', default: 'true', description: 'One unit is as long on both axes' },
  { name: 'grid / axes', type: 'boolean', default: 'true', description: 'Grid lines; axes with their numbers' },
  { name: 'xLabel / yLabel', type: 'string', description: 'Axis names' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Pan, pinch, Ctrl + wheel and keys' },
  { name: 'wheel', type: "'zoom' | 'ctrl'", default: "'ctrl'", description: 'What the mouse wheel does' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'Zoom, reset, and play / pause with particles' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible description (by default F(x, y) = (fx, fy))' },
]
const types: TypeDef[] = [{ name: 'VectorFieldSeed', fields: [
  { name: 'x / y', type: 'number', required: true, description: 'Where the streamline goes through' },
  { name: 'color', type: 'string', description: 'An M3 role or a CSS color (default on-surface)' },
  { name: 'draggable', type: 'boolean', description: 'Let people drag the seed, and the streamline with it' },
] }]
const events: EventDef[] = [
  { name: 'update:viewport', payload: 'PlotViewport', description: 'After any pan or zoom' },
  { name: 'update:streamlines', payload: 'VectorFieldSeed[]', description: 'While a seed is dragged' },
]
const slots: SlotDef[] = [
  { name: 'trace', description: 'Replaces the vector label: { x, y, u, v }' },
  { name: 'default', description: 'Drawn over the plot; its gestures leave it alone' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MVectorField</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A vector field F(x, y) = (u, v): arrows colored by strength, streamlines and flowing particles, on the same
        plane as <router-link to="/components/math/mfunctionplot">MFunctionPlot</router-link> (drag to pan, pinch or
        Ctrl + wheel to zoom, keys). Hover (or tap) for the vector at a point. From <code>/math</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Arrows"
      description="Expressions in x and y. Arrows sit on a grid fixed to the plane, so they don't swim while you pan; their color goes from weak to strong."
      :code="`<MVectorField fx=&quot;y&quot; fy=&quot;sin(x)&quot; class=&quot;w-full&quot; />`"
      :script="`import { MVectorField } from '@m3ui-vue/m3ui-vue/math'`"
    >
      <MVectorField fx="y" fy="sin(x)" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Streamlines"
      description="Each seed draws the curve that follows the field through it, both ways. Drag the seeds (v-model:streamlines): around a center the curves close into orbits."
      :code="`<MVectorField v-model:streamlines=&quot;seeds&quot; fx=&quot;-y&quot; fy=&quot;x&quot; :normalize=&quot;false&quot; class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MVectorField, type VectorFieldSeed } from '@m3ui-vue/m3ui-vue/math'

const seeds = ref<VectorFieldSeed[]>([
  { x: 1, y: 0, draggable: true, color: 'primary' },
  { x: 2.5, y: 0, draggable: true, color: 'tertiary' },
])`"
    >
      <MVectorField v-model:streamlines="seeds" fx="-y" fy="x" :normalize="false" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Particles"
      description="particles sends dots flowing along the field, faster where it's stronger. The Van der Pol oscillator settles onto its limit cycle; μ comes from a slider through scope."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-6&quot;>
    <label class=&quot;flex items-center gap-3 text-body-large&quot;><MSwitch v-model=&quot;flow&quot; /> Particles</label>
    <MSlider v-model=&quot;mu&quot; :min=&quot;0&quot; :max=&quot;3&quot; :step=&quot;0.1&quot; label=&quot;μ&quot; show-value class=&quot;min-w-48 flex-1&quot; />
  </div>
  <MVectorField fx=&quot;y&quot; fy=&quot;mu (1 - x^2) y - x&quot; :scope=&quot;{ mu }&quot; :particles=&quot;flow && 600&quot; :arrows=&quot;!flow&quot; class=&quot;h-[380px] w-full&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MVectorField } from '@m3ui-vue/m3ui-vue/math'

const flow = ref(true)
const mu = ref(1)`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-6">
          <label class="flex items-center gap-3 text-body-large"><MSwitch v-model="flow" /> Particles</label>
          <MSlider v-model="mu" :min="0" :max="3" :step="0.1" label="μ" show-value class="min-w-48 flex-1" />
        </div>
        <MVectorField fx="y" fy="mu (1 - x^2) y - x" :scope="{ mu }" :particles="flow && 600" :arrows="!flow" class="h-[380px] w-full" />
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code>zoom(factor)</code>, <code>reset()</code>, <code>showViewport(viewport)</code>,
      <code>play()</code> and <code>pause()</code>.
    </p>

    <ComponentPager current="MVectorField" />
  </div>
</template>
