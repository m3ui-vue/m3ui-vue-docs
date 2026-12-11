<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSlider, MTextField } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, type PlotFunction, type PlotPoint, type PlotViewport } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// Basic
const basic: PlotFunction[] = [
  { fn: 'sin(x)', label: 'y = sin x' },
  { fn: 'x^2/4 - 2', label: 'y = x²/4 − 2' },
  { fn: 'tan(x)', label: 'y = tan x', dashed: true, color: 'secondary' },
]

// Typed by the user
const typed = ref('x^3/6 - x')
const typedFns = computed<PlotFunction[]>(() => [{ fn: typed.value, label: `y = ${typed.value}` }])

// Parameters
const a = ref(1)
const k = ref(1)
const params = computed<PlotFunction[]>(() => [
  { fn: 'a sin(k x)', scope: { a: a.value, k: k.value }, label: `y = ${a.value} sin(${k.value}x)` },
])

// Area and tangent
const t0 = ref(1)
const calculus = computed<PlotFunction[]>(() => [
  { fn: 'x^3/8 - x/2 + 1', area: [-2, 2], tangentAt: t0.value, label: 'f(x) = x³/8 − x/2 + 1' },
])

// Parametric and polar
const curves: PlotFunction[] = [
  { r: '2 + 2cos(theta)', label: 'r = 2 + 2 cos θ (cardioid)' },
  { x: '3cos(3t)', y: '3sin(2t)', label: 'Lissajous 3:2', color: 'tertiary' },
  { r: '4cos(4θ)', color: 'secondary', label: 'r = 4 cos 4θ (rose)' },
]

// Draggable points: a line through two points
const pts = ref<PlotPoint[]>([
  { x: -3, y: -1, label: 'A', draggable: true },
  { x: 2, y: 3, label: 'B', draggable: true, color: 'tertiary' },
])
const line = computed<PlotFunction[]>(() => {
  const [p, q] = pts.value
  const m = (q!.y - p!.y) / (q!.x - p!.x)
  return [{ fn: (x: number) => p!.y + m * (x - p!.x), color: 'on-surface-variant', width: 1.5 }]
})

// Viewport
const view = ref<PlotViewport>({ xMin: -2 * Math.PI, xMax: 2 * Math.PI, yMin: -2, yMax: 2 })

const props: PropDef[] = [
  { name: 'functions', type: 'PlotFunction[]', default: '[]', description: 'The curves: y = f(x), parametric or polar, as expressions or JS functions' },
  { name: 'points', type: 'PlotPoint[]', default: '[]', description: 'Marked points; v-model:points when some are draggable' },
  { name: 'viewport', type: '{ xMin, xMax, yMin, yMax }', description: 'The visible window (v-model:viewport). With equalAxes its y range is fitted to the plot\'s shape' },
  { name: 'defaultViewport', type: 'PlotViewport', default: 'x −10..10', description: 'Where the view starts and what the reset button returns to, when viewport isn\'t bound' },
  { name: 'equalAxes', type: 'boolean', default: 'true', description: 'One unit is as long on both axes (a circle stays round)' },
  { name: 'grid', type: 'boolean', default: 'true', description: 'Grid lines, with a lighter minor grid' },
  { name: 'axes', type: 'boolean', default: 'true', description: 'The axes with their numbers' },
  { name: 'piTicks', type: 'boolean', default: 'false', description: 'Number the x axis in multiples of π' },
  { name: 'xLabel / yLabel', type: 'string', description: 'Axis names' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Pan (drag, one finger), pinch, Ctrl + wheel, keys; off for a fixed figure' },
  { name: 'wheel', type: "'zoom' | 'ctrl'", default: "'ctrl'", description: 'What the mouse wheel does: zoom, or zoom only with Ctrl so the page still scrolls' },
  { name: 'trace', type: 'boolean', default: 'true', description: 'Trace the curve under the pointer (or a tap) with its coordinates' },
  { name: 'keyPoints', type: 'boolean', default: 'false', description: 'Mark roots, extremes, y intercepts and intersections of y = f(x) curves; the trace snaps to them' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'Zoom and reset buttons' },
  { name: 'legend', type: 'boolean', default: 'true', description: 'The legend, when any curve has a label' },
  { name: 'pointSnap', type: 'number', description: 'Round dragged points to multiples of this' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible description (by default, the curves\' labels)' },
]
const slots: SlotDef[] = [
  { name: 'legend', description: 'Replaces the legend: { items: { label, color, integral }[] } (typeset with MMath, for instance)' },
  { name: 'trace', description: 'Replaces the trace label: { x, y, label, color }' },
  { name: 'default', description: 'Drawn over the plot; its gestures leave it alone' },
]
const events: EventDef[] = [
  { name: 'update:viewport', payload: 'PlotViewport', description: 'After any pan or zoom (and once with the fitted window)' },
  { name: 'update:points', payload: 'PlotPoint[]', description: 'While a point is dragged' },
]
const types: TypeDef[] = [
  {
    name: 'PlotFunction',
    fields: [
      { name: 'fn', type: 'string | (x) => number', description: 'y = f(x)' },
      { name: 'x / y', type: 'string | (t) => number', description: 'A parametric curve of t' },
      { name: 'r', type: 'string | (θ) => number', description: 'A polar curve of θ (write theta, θ or t)' },
      { name: 'range', type: '[number, number]', description: 'Where it\'s drawn: x for fn, t or θ (default 0..2π) for the others' },
      { name: 'color', type: 'string', description: 'An M3 role (primary, tertiary…) or any CSS color; by default primary, tertiary, secondary, error in turn' },
      { name: 'width / dashed', type: 'number / boolean', description: 'Stroke (default 2.5px, solid)' },
      { name: 'label', type: 'string', description: 'Name in the legend' },
      { name: 'area', type: '[a, b]', description: 'Shade between the curve and the x axis; the legend shows the integral' },
      { name: 'tangentAt', type: 'number', description: 'Draw the tangent at this x' },
      { name: 'scope', type: 'Record<string, number>', description: 'Values for the expression\'s other names (a, k…), e.g. from sliders' },
      { name: 'hidden', type: 'boolean', description: 'Hide it without removing it' },
    ],
  },
  {
    name: 'PlotPoint',
    fields: [
      { name: 'x / y', type: 'number', required: true, description: 'Position' },
      { name: 'label / color', type: 'string', description: 'Name drawn next to it, and its color' },
      { name: 'draggable', type: "boolean | 'x' | 'y'", description: 'Let people drag it (along one axis only with x or y)' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFunctionPlot</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A function plotter. Drag to pan (one finger on a phone), pinch or Ctrl + wheel to zoom, arrow keys and + / −
        with the focus on it. Hover a curve (or tap it) to trace it. Plain SVG, no dependencies: from
        <code>/math</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Curves"
      description="Expressions as people type them. tan x breaks at its poles instead of drawing vertical lines; hover a curve to trace it."
      :code="`<MFunctionPlot :functions=&quot;basic&quot; class=&quot;w-full&quot; />`"
      :script="`import { MFunctionPlot } from '@m3ui-vue/m3ui-vue/math'

// Basic
const basic: PlotFunction[] = [
  { fn: 'sin(x)', label: 'y = sin x' },
  { fn: 'x^2/4 - 2', label: 'y = x²/4 − 2' },
  { fn: 'tan(x)', label: 'y = tan x', dashed: true, color: 'secondary' },
]`"
    >
      <MFunctionPlot :functions="basic" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Typed by the User"
      description="Bind an expression from a field. With keyPoints the roots, extremes and y intercept are marked, and the trace snaps to them. MMathField (from /math-tex) adds a preview and a symbol keyboard."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MTextField v-model=&quot;typed&quot; label=&quot;y =&quot; class=&quot;font-mono&quot; />
  <MFunctionPlot :functions=&quot;typedFns&quot; key-points class=&quot;w-full&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, type PlotFunction } from '@m3ui-vue/m3ui-vue/math'

// Typed by the user
const typed = ref('x^3/6 - x')
const typedFns = computed<PlotFunction[]>(() => [{ fn: typed.value, label: \`y = \${typed.value}\` }])`"
    >
      <div class="flex w-full flex-col gap-3">
        <MTextField v-model="typed" label="y =" class="font-mono" />
        <MFunctionPlot :functions="typedFns" key-points class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Parameters"
      description="scope gives values to the expression's other names; tie them to sliders."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;grid grid-cols-1 gap-4 sm:grid-cols-2&quot;>
    <MSlider v-model=&quot;a&quot; :min=&quot;-3&quot; :max=&quot;3&quot; :step=&quot;0.5&quot; label=&quot;a&quot; show-value />
    <MSlider v-model=&quot;k&quot; :min=&quot;0.5&quot; :max=&quot;4&quot; :step=&quot;0.5&quot; label=&quot;k&quot; show-value />
  </div>
  <MFunctionPlot :functions=&quot;params&quot; pi-ticks :default-viewport=&quot;{ xMin: -2 * Math.PI, xMax: 2 * Math.PI, yMin: -4, yMax: 4 }&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, type PlotFunction } from '@m3ui-vue/m3ui-vue/math'

// Parameters
const a = ref(1)
const k = ref(1)
const params = computed<PlotFunction[]>(() => [
  { fn: 'a sin(k x)', scope: { a: a.value, k: k.value }, label: \`y = \${a.value} sin(\${k.value}x)\` },
])`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MSlider v-model="a" :min="-3" :max="3" :step="0.5" label="a" show-value />
          <MSlider v-model="k" :min="0.5" :max="4" :step="0.5" label="k" show-value />
        </div>
        <MFunctionPlot :functions="params" pi-ticks :default-viewport="{ xMin: -2 * Math.PI, xMax: 2 * Math.PI, yMin: -4, yMax: 4 }" class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Area and Tangent"
      description="area shades between the curve and the x axis (its integral goes in the legend); tangentAt draws the tangent."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MSlider v-model=&quot;t0&quot; :min=&quot;-4&quot; :max=&quot;4&quot; :step=&quot;0.1&quot; label=&quot;Tangent at x&quot; show-value />
  <MFunctionPlot :functions=&quot;calculus&quot; :default-viewport=&quot;{ xMin: -5, xMax: 5, yMin: -3, yMax: 4 }&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, type PlotFunction } from '@m3ui-vue/m3ui-vue/math'

// Area and tangent
const t0 = ref(1)
const calculus = computed<PlotFunction[]>(() => [
  { fn: 'x^3/8 - x/2 + 1', area: [-2, 2], tangentAt: t0.value, label: 'f(x) = x³/8 − x/2 + 1' },
])`"
    >
      <div class="flex w-full flex-col gap-3">
        <MSlider v-model="t0" :min="-4" :max="4" :step="0.1" label="Tangent at x" show-value />
        <MFunctionPlot :functions="calculus" :default-viewport="{ xMin: -5, xMax: 5, yMin: -3, yMax: 4 }" class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Parametric and Polar"
      description="x and y of t for a parametric curve, r of θ for a polar one."
      :code="`<MFunctionPlot :functions=&quot;curves&quot; :default-viewport=&quot;{ xMin: -6, xMax: 6, yMin: -5, yMax: 5 }&quot; class=&quot;h-[400px] w-full&quot; />`"
      :script="`import { MFunctionPlot } from '@m3ui-vue/m3ui-vue/math'

// Parametric and polar
const curves: PlotFunction[] = [
  { r: '2 + 2cos(theta)', label: 'r = 2 + 2 cos θ (cardioid)' },
  { x: '3cos(3t)', y: '3sin(2t)', label: 'Lissajous 3:2', color: 'tertiary' },
  { r: '4cos(4θ)', color: 'secondary', label: 'r = 4 cos 4θ (rose)' },
]`"
    >
      <MFunctionPlot :functions="curves" :default-viewport="{ xMin: -6, xMax: 6, yMin: -5, yMax: 5 }" class="h-[400px] w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Draggable Points"
      description="v-model:points; pointSnap rounds them. Here a line follows the two points."
      :code="`<div class=&quot;flex w-full flex-col gap-2&quot;>
  <MFunctionPlot v-model:points=&quot;pts&quot; :functions=&quot;line&quot; :point-snap=&quot;0.5&quot; class=&quot;w-full&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>A ({{ pts[0]!.x }}, {{ pts[0]!.y }}) · B ({{ pts[1]!.x }}, {{ pts[1]!.y }})</p>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MFunctionPlot, type PlotFunction, type PlotPoint } from '@m3ui-vue/m3ui-vue/math'

// Draggable points: a line through two points
const pts = ref<PlotPoint[]>([
  { x: -3, y: -1, label: 'A', draggable: true },
  { x: 2, y: 3, label: 'B', draggable: true, color: 'tertiary' },
])
const line = computed<PlotFunction[]>(() => {
  const [p, q] = pts.value
  const m = (q!.y - p!.y) / (q!.x - p!.x)
  return [{ fn: (x: number) => p!.y + m * (x - p!.x), color: 'on-surface-variant', width: 1.5 }]
})`"
    >
      <div class="flex w-full flex-col gap-2">
        <MFunctionPlot v-model:points="pts" :functions="line" :point-snap="0.5" class="w-full" />
        <p class="text-body-medium text-on-surface-variant">A ({{ pts[0]!.x }}, {{ pts[0]!.y }}) · B ({{ pts[1]!.x }}, {{ pts[1]!.y }})</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Viewport"
      description="v-model:viewport holds the visible window; equalAxes off stretches y to fill it."
      :code="`<div class=&quot;flex w-full flex-col gap-2&quot;>
  <MFunctionPlot v-model:viewport=&quot;view&quot; :equal-axes=&quot;false&quot; pi-ticks :functions=&quot;[{ fn: 'sin(x)/x' }]&quot; class=&quot;h-[260px] w-full&quot; />
  <p class=&quot;font-mono text-body-small text-on-surface-variant&quot;>
    x {{ view.xMin.toFixed(2) }}..{{ view.xMax.toFixed(2) }} · y {{ view.yMin.toFixed(2) }}..{{ view.yMax.toFixed(2) }}
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MFunctionPlot, type PlotViewport } from '@m3ui-vue/m3ui-vue/math'

// Viewport
const view = ref<PlotViewport>({ xMin: -2 * Math.PI, xMax: 2 * Math.PI, yMin: -2, yMax: 2 })`"
    >
      <div class="flex w-full flex-col gap-2">
        <MFunctionPlot v-model:viewport="view" :equal-axes="false" pi-ticks :functions="[{ fn: 'sin(x)/x' }]" class="h-[260px] w-full" />
        <p class="font-mono text-body-small text-on-surface-variant">
          x {{ view.xMin.toFixed(2) }}..{{ view.xMax.toFixed(2) }} · y {{ view.yMin.toFixed(2) }}..{{ view.yMax.toFixed(2) }}
        </p>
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
      A template ref exposes <code>zoom(factor)</code>, <code>reset()</code> and <code>showViewport(viewport)</code>,
      animated.
    </p>

    <ComponentPager current="MFunctionPlot" />
  </div>
</template>
