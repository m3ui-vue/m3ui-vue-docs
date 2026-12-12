<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSegmentedButton, MTextField } from '@m3ui-vue/m3ui-vue'
import { MComplexPlane, type ComplexOperation, type ComplexPoint } from '@m3ui-vue/m3ui-vue/math'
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

// Operations
const pts = ref<ComplexPoint[]>([
  { re: 2, im: 1, label: 'z', draggable: true },
  { re: 0.5, im: 1.5, label: 'w', draggable: true },
])
const op = ref<'add' | 'sub' | 'mul' | 'div'>('add')
const ops = [
  { value: 'add', label: 'z + w' },
  { value: 'sub', label: 'z − w' },
  { value: 'mul', label: 'z · w' },
  { value: 'div', label: 'z / w' },
]
const operations = computed<ComplexOperation[]>(() => [
  { op: op.value, a: 'z', b: 'w', label: ops.find((o) => o.value === op.value)!.label, color: 'tertiary' },
])

// Roots of unity, in polar form
const roots = Array.from({ length: 5 }, (_, k): ComplexPoint => ({
  re: Math.cos((2 * Math.PI * k) / 5), im: Math.sin((2 * Math.PI * k) / 5), label: `ω${'₀₁₂₃₄'[k]}`, color: 'primary',
}))

// Domain coloring
const fz = ref('(z^2 - 1)/(z^2 + 1)')

const props: PropDef[] = [
  { name: 'points', type: 'ComplexPoint[]', default: '[]', description: 'The numbers (v-model:points when some are draggable)' },
  { name: 'operations', type: 'ComplexOperation[]', default: '[]', description: 'Results drawn with their construction, live while points move' },
  { name: 'domainColoring', type: 'string | (z) => [re, im]', description: 'Paints the plane by w = f(z): hue is arg w, lightness |w| (dark zeros, light poles)' },
  { name: 'scope', type: 'Record<string, number>', description: 'Values (real) for the expression\'s other names' },
  { name: 'format', type: "'cartesian' | 'polar'", default: "'cartesian'", description: 'How numbers are written: a + bi, or r∠θ' },
  { name: 'unitCircle', type: 'boolean', default: 'true', description: 'The unit circle' },
  { name: 'snap', type: 'number', description: 'Round dragged points to multiples of this; also the arrow keys\' step (default 0.1)' },
  { name: 'trace', type: 'boolean', default: 'true', description: 'z (and f(z)) under the pointer' },
  { name: 'viewport / defaultViewport', type: 'PlotViewport', default: 're −4..4', description: 'The visible window (v-model:viewport) and where it starts / resets to' },
  { name: 'grid / axes', type: 'boolean', default: 'true', description: 'Grid lines; axes with their numbers (the imaginary one in i)' },
  { name: 'xLabel / yLabel', type: 'string', default: "'Re' / 'Im'", description: 'Axis names' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Pan, pinch, Ctrl + wheel and keys' },
  { name: 'wheel', type: "'zoom' | 'ctrl'", default: "'ctrl'", description: 'What the mouse wheel does' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'Zoom and reset buttons' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible description (by default the numbers)' },
]
const types: TypeDef[] = [
  { name: 'ComplexPoint', fields: [
    { name: 're / im', type: 'number', required: true, description: 'Real and imaginary parts' },
    { name: 'label', type: 'string', description: 'Its name; operations can refer to it by this' },
    { name: 'color', type: 'string', description: 'An M3 role or a CSS color' },
    { name: 'draggable', type: 'boolean', description: 'Drag it, or focus it and use the arrow keys (Shift: ten times as far)' },
    { name: 'vector', type: 'boolean', description: 'Drawn as an arrow from the origin (default true)' },
  ] },
  { name: 'ComplexOperation', fields: [
    { name: 'op', type: "'add' | 'sub' | 'mul' | 'div' | 'conj'", required: true, description: 'add: the parallelogram; sub: b to a, head to tail; mul / div: the angles adding / subtracting at the origin; conj: the mirror' },
    { name: 'a / b', type: 'number | string', required: true, description: 'Operands: point indexes or labels (conj takes only a)' },
    { name: 'label / color', type: 'string', description: 'Name and color of the result' },
  ] },
]
const events: EventDef[] = [
  { name: 'update:points', payload: 'ComplexPoint[]', description: 'While a point is dragged or moved with the keys' },
  { name: 'update:viewport', payload: 'PlotViewport', description: 'After any pan or zoom' },
]
const slots: SlotDef[] = [
  { name: 'trace', description: 'Replaces the label under the pointer: { z: [re, im], w: [re, im] | null }' },
  { name: 'default', description: 'Drawn over the plane; its gestures leave it alone' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MComplexPlane</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The complex plane: numbers as vectors you drag (or move with the arrow keys), operations drawn with their
        construction, and domain coloring of f(z). Pans and zooms like
        <router-link to="/components/math/mfunctionplot">MFunctionPlot</router-link>. From <code>/math</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Operations"
      description="Drag z and w. A sum shows its parallelogram; a product shows the arguments adding up at the origin while the moduli multiply."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MSegmentedButton v-model=&quot;op&quot; :options=&quot;ops&quot; />
  <MComplexPlane v-model:points=&quot;pts&quot; :operations=&quot;operations&quot; :snap=&quot;0.25&quot; :default-viewport=&quot;{ xMin: -3, xMax: 5, yMin: -1.5, yMax: 4 }&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MComplexPlane, type ComplexOperation, type ComplexPoint } from '@m3ui-vue/m3ui-vue/math'

const pts = ref<ComplexPoint[]>([
  { re: 2, im: 1, label: 'z', draggable: true },
  { re: 0.5, im: 1.5, label: 'w', draggable: true },
])
const op = ref<'add' | 'sub' | 'mul' | 'div'>('add')
const ops = [
  { value: 'add', label: 'z + w' },
  { value: 'sub', label: 'z − w' },
  { value: 'mul', label: 'z · w' },
  { value: 'div', label: 'z / w' },
]
const operations = computed<ComplexOperation[]>(() => [
  { op: op.value, a: 'z', b: 'w', label: ops.find((o) => o.value === op.value)!.label, color: 'tertiary' },
])`"
    >
      <div class="flex w-full flex-col gap-3">
        <MSegmentedButton v-model="op" :options="ops" />
        <MComplexPlane v-model:points="pts" :operations="operations" :snap="0.25" :default-viewport="{ xMin: -3, xMax: 5, yMin: -1.5, yMax: 4 }" class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Polar Form"
      description="format=&quot;polar&quot; writes modulus∠argument; points with vector: false are plain dots. The fifth roots of unity on the unit circle."
      :code="`<MComplexPlane :points=&quot;roots.map((p) => ({ ...p, vector: false }))&quot; format=&quot;polar&quot; :default-viewport=&quot;{ xMin: -2, xMax: 2, yMin: -1.5, yMax: 1.5 }&quot; class=&quot;w-full&quot; />`"
      :script="`import { MComplexPlane, type ComplexPoint } from '@m3ui-vue/m3ui-vue/math'

const roots = Array.from({ length: 5 }, (_, k): ComplexPoint => ({
  re: Math.cos((2 * Math.PI * k) / 5), im: Math.sin((2 * Math.PI * k) / 5), label: \`ω\${'₀₁₂₃₄'[k]}\`, color: 'primary',
}))`"
    >
      <MComplexPlane :points="roots.map((p) => ({ ...p, vector: false }))" format="polar" :default-viewport="{ xMin: -2, xMax: 2, yMin: -1.5, yMax: 1.5 }" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Domain Coloring"
      description="Each point z is painted by f(z): the hue goes round once around a zero, the other way around a pole; bands mark every doubling of |f(z)|. Hover for z and f(z)."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MTextField v-model=&quot;fz&quot; label=&quot;f(z) =&quot; class=&quot;font-mono&quot; />
  <MComplexPlane :domain-coloring=&quot;fz&quot; :unit-circle=&quot;false&quot; class=&quot;h-[380px] w-full&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { MComplexPlane } from '@m3ui-vue/m3ui-vue/math'

const fz = ref('(z^2 - 1)/(z^2 + 1)')`"
    >
      <div class="flex w-full flex-col gap-3">
        <MTextField v-model="fz" label="f(z) =" class="font-mono" />
        <MComplexPlane :domain-coloring="fz" :unit-circle="false" class="h-[380px] w-full" />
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
      Expressions take <code>z</code>, <code>i</code>, + − × ÷ ^ and <code>sin cos tan sinh cosh tanh exp ln sqrt abs
      arg conj Re Im</code>. A template ref exposes <code>zoom(factor)</code>, <code>reset()</code> and
      <code>showViewport(viewport)</code>.
    </p>

    <ComponentPager current="MComplexPlane" />
  </div>
</template>
