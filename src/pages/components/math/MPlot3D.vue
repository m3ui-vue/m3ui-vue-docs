<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton, MSlider } from '@m3ui-vue/m3ui-vue'
import { MPlot3D, type Plot3DCamera, type Plot3DSurface } from '@m3ui-vue/m3ui-vue/math'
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

// Modes and parameters
const mode = ref<'shaded' | 'wireframe'>('shaded')
const k = ref(1.5)
const modes = [{ value: 'shaded', label: 'Shaded' }, { value: 'wireframe', label: 'Wireframe' }]

// Parametric: a torus
const torus: Plot3DSurface = {
  x: '(2 + cos(v)) cos(u)',
  y: '(2 + cos(v)) sin(u)',
  z: 'sin(v)',
}

// Camera
const camera = ref<Plot3DCamera>({ yaw: -0.65, pitch: 0.5, zoom: 1 })
const deg = (r: number) => Math.round((r * 180) / Math.PI)
const saddle = 'x^2 - y^2'

const props: PropDef[] = [
  { name: 'fn', type: 'string | (x, y) => number', description: 'z = f(x, y): an expression in x and y, or a function' },
  { name: 'surface', type: 'Plot3DSurface', description: 'A parametric surface { x, y, z } of (u, v) instead of fn' },
  { name: 'xRange / yRange', type: '[number, number]', default: '[-3, 3]', description: 'The x and y intervals of fn' },
  { name: 'uRange / vRange', type: '[number, number]', default: '[0, 2π] / [0, π]', description: 'The u and v intervals of surface' },
  { name: 'zRange', type: '[number, number]', description: 'The z interval shown; by default the values\' own, trimmed when a few spikes dwarf the rest' },
  { name: 'resolution', type: 'number', default: '40', description: 'Samples along each side of the grid' },
  { name: 'mode', type: "'shaded' | 'wireframe'", default: "'shaded'", description: 'Filled and lit, or only the grid lines' },
  { name: 'mesh', type: 'boolean', default: 'true', description: 'Grid lines over the shaded surface' },
  { name: 'colors', type: 'string[]', default: "['secondary', 'primary', 'tertiary']", description: 'The color ramp from low to high: M3 roles or hex / rgb() colors' },
  { name: 'scope', type: 'Record<string, number>', description: 'Values for the expression\'s other names' },
  { name: 'axes', type: 'boolean', default: 'true', description: 'The box\'s back walls with their grid and numbers' },
  { name: 'xLabel / yLabel / zLabel', type: 'string', default: "'x' / 'y' / 'z'", description: 'Axis names' },
  { name: 'camera', type: 'Plot3DCamera', description: 'The camera (v-model:camera)' },
  { name: 'defaultCamera', type: 'Plot3DCamera', description: 'Where the camera starts when camera isn\'t bound, and what reset returns to' },
  { name: 'interactive', type: 'boolean', default: 'true', description: 'Orbit, zoom and keys; off for a fixed figure' },
  { name: 'wheel', type: "'zoom' | 'ctrl'", default: "'ctrl'", description: 'What the mouse wheel does: zoom, or zoom only with Ctrl so the page still scrolls' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'Zoom and reset buttons' },
  { name: 'trace', type: 'boolean', default: 'true', description: 'Coordinates of the point under the pointer (or a tap)' },
  { name: 'autoRotate', type: 'boolean', default: 'false', description: 'Turns slowly until someone touches it (not with reduced motion)' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible description (by default z = fn)' },
]
const types: TypeDef[] = [
  { name: 'Plot3DCamera', fields: [
    { name: 'yaw', type: 'number', required: true, description: 'Turn around the vertical axis, radians' },
    { name: 'pitch', type: 'number', required: true, description: 'Height above the horizon, radians (−π/2..π/2)' },
    { name: 'zoom', type: 'number', required: true, description: '1 fits the box in the view' },
  ] },
  { name: 'Plot3DSurface', fields: [
    { name: 'x / y / z', type: 'string | (u, v) => number', required: true, description: 'The coordinates of a parametric surface' },
  ] },
]
const events: EventDef[] = [{ name: 'update:camera', payload: 'Plot3DCamera', description: 'After people orbit or zoom it' }]
const slots: SlotDef[] = [
  { name: 'trace', description: 'Replaces the coordinates label: { x, y, z }' },
  { name: 'default', description: 'Drawn over the plot; its gestures leave it alone' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPlot3D</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A 3D surface plot, z = f(x, y) or parametric. Drag to orbit (one finger on a phone), pinch or Ctrl + wheel to
        zoom, arrow keys and + / − with the focus on it, 0 to reset. Hover (or tap) the surface for its coordinates.
        Its own small projection on a canvas, no WebGL or three.js: from <code>/math</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Surface"
      description="Colored by height along an M3 ramp and lit from a fixed light, inside a box whose back walls carry the grid and numbers."
      :code="`<MPlot3D fn=&quot;sin(x) cos(y)&quot; class=&quot;w-full&quot; />`"
      :script="`import { MPlot3D } from '@m3ui-vue/m3ui-vue/math'`"
    >
      <MPlot3D fn="sin(x) cos(y)" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Wireframe and Parameters"
      description="mode switches between shaded and wireframe; scope feeds the expression's other names, here from a slider."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-4&quot;>
    <MSegmentedButton v-model=&quot;mode&quot; :options=&quot;modes&quot; />
    <MSlider v-model=&quot;k&quot; :min=&quot;0.5&quot; :max=&quot;3&quot; :step=&quot;0.1&quot; label=&quot;k&quot; show-value class=&quot;min-w-48 flex-1&quot; />
  </div>
  <MPlot3D fn=&quot;exp(-(x^2 + y^2)/4) cos(k sqrt(x^2 + y^2))&quot; :scope=&quot;{ k }&quot; :mode=&quot;mode&quot; :resolution=&quot;48&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton, MSlider } from '@m3ui-vue/m3ui-vue'
import { MPlot3D } from '@m3ui-vue/m3ui-vue/math'

const mode = ref<'shaded' | 'wireframe'>('shaded')
const k = ref(1.5)
const modes = [{ value: 'shaded', label: 'Shaded' }, { value: 'wireframe', label: 'Wireframe' }]`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-4">
          <MSegmentedButton v-model="mode" :options="modes" />
          <MSlider v-model="k" :min="0.5" :max="3" :step="0.1" label="k" show-value class="min-w-48 flex-1" />
        </div>
        <MPlot3D fn="exp(-(x^2 + y^2)/4) cos(k sqrt(x^2 + y^2))" :scope="{ k }" :mode="mode" :resolution="48" class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Parametric Surface"
      description="x, y and z of (u, v). The box keeps the surface's proportions, so a torus stays round. autoRotate turns it until it's touched."
      :code="`<MPlot3D :surface=&quot;torus&quot; :v-range=&quot;[0, 2 * Math.PI]&quot; :colors=&quot;['tertiary', 'primary']&quot; auto-rotate class=&quot;w-full&quot; />`"
      :script="`import { MPlot3D, type Plot3DSurface } from '@m3ui-vue/m3ui-vue/math'

const torus: Plot3DSurface = {
  x: '(2 + cos(v)) cos(u)',
  y: '(2 + cos(v)) sin(u)',
  z: 'sin(v)',
}`"
    >
      <MPlot3D :surface="torus" :v-range="[0, 2 * Math.PI]" :colors="['tertiary', 'primary']" auto-rotate class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Camera"
      description="v-model:camera holds the angles and zoom."
      :code="`<div class=&quot;flex w-full flex-col gap-2&quot;>
  <MPlot3D v-model:camera=&quot;camera&quot; :fn=&quot;saddle&quot; :x-range=&quot;[-2, 2]&quot; :y-range=&quot;[-2, 2]&quot; class=&quot;w-full&quot; />
  <p class=&quot;font-mono text-body-small text-on-surface-variant&quot;>
    yaw {{ deg(camera.yaw) }}° · pitch {{ deg(camera.pitch) }}° · zoom {{ camera.zoom.toFixed(2) }}
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MPlot3D, type Plot3DCamera } from '@m3ui-vue/m3ui-vue/math'

const camera = ref<Plot3DCamera>({ yaw: -0.65, pitch: 0.5, zoom: 1 })
const deg = (r: number) => Math.round((r * 180) / Math.PI)
const saddle = 'x^2 - y^2'`"
    >
      <div class="flex w-full flex-col gap-2">
        <MPlot3D v-model:camera="camera" :fn="saddle" :x-range="[-2, 2]" :y-range="[-2, 2]" class="w-full" />
        <p class="font-mono text-body-small text-on-surface-variant">
          yaw {{ deg(camera.yaw) }}° · pitch {{ deg(camera.pitch) }}° · zoom {{ camera.zoom.toFixed(2) }}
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
      A template ref exposes <code>reset()</code>, <code>zoom(factor)</code> and <code>showCamera({ yaw, pitch, zoom })</code>,
      animated.
    </p>

    <ComponentPager current="MPlot3D" />
  </div>
</template>
