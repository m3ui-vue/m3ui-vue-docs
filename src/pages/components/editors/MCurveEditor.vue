<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MCard, MCurveEditor, MSlider, curveValueAt, formatCubicBezier, sampleCurve, springToLinear } from '@m3ui-vue/m3ui-vue'
import type { BezierPoints, CurvePoint, CurvePreset, SpringSpec } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const easing = ref<BezierPoints>([0.2, 0, 0, 1])
const open = ref(false)

const spring = ref<SpringSpec>({ dampingRatio: 0.6, stiffness: 800 })
const big = ref(false)
const motion = computed(() => springToLinear(spring.value))

const tone = ref<CurvePoint[]>([{ x: 0, y: 0 }, { x: 64, y: 44 }, { x: 192, y: 214 }, { x: 255, y: 255 }])
// 33 samples of the curve, as an SVG filter takes them (0 to 1)
const table = computed(() => sampleCurve(tone.value, 33, { domain: [0, 255] }).map((v) => (v / 255).toFixed(3)).join(' '))
// How many pixels of each brightness the picture has
const levels = Array.from({ length: 32 }, (_, i) => 100 * (0.7 * Math.exp(-(((i - 9) / 5) ** 2)) + 0.95 * Math.exp(-(((i - 22) / 4) ** 2))))

const volume = ref<CurvePoint[]>([{ x: 0, y: 0 }, { x: 2, y: 80 }, { x: 9, y: 80 }, { x: 12, y: 0 }])
const time = ref(1)
const level = computed(() => Math.round(curveValueAt(volume.value, time.value, 'linear')))

const saved = ref<BezierPoints>([0.4, 0, 0.2, 1])
const draft = ref<BezierPoints>([0.4, 0, 0.2, 1])
const changed = computed(() => formatCubicBezier(draft.value) !== formatCubicBezier(saved.value))

const curve = ref<BezierPoints>([0.3, 0, 0.8, 0.15])
const house: CurvePreset<'bezier'>[] = [
  { label: 'Enter', value: [0.05, 0.7, 0.1, 1] },
  { label: 'Exit', value: [0.3, 0, 0.8, 0.15] },
  { label: 'Bounce in', value: [0.34, 1.36, 0.64, 1] },
]

const keys = [
  ['Tab', 'Go through the handles or points.'],
  ['Arrow keys', 'Move it one step (with snap, one snap step).'],
  ['Shift + arrow keys', 'Move it ten steps.'],
  ['Page Up / Page Down', 'Ten steps up or down.'],
  ['Home / End', 'As far left or right as it goes.'],
  ['Delete / Backspace', 'Remove the point.'],
  ['Escape', 'Cancel a drag and put everything back.'],
]

const componentProps: PropDef[] = [
  { name: 'modelValue', type: 'BezierPoints | SpringSpec | CurvePoint[]', description: 'The curve (v-model), by mode: [x1, y1, x2, y2], { dampingRatio, stiffness } or { x, y }[]. Without it the editor keeps its own.' },
  { name: 'mode', type: "'bezier' | 'spring' | 'points'", default: "'bezier'", description: 'What it edits: a CSS easing, a spring, or a curve through points.' },
  { name: 'presets', type: '{ label, value }[] | false', description: 'Shapes to start from; by default a set for the mode (M3 easings and springs). false hides them.' },
  { name: 'inputs', type: 'boolean', default: 'true', description: 'The fields and sliders for exact values.' },
  { name: 'preview', type: 'boolean', description: 'The motion preview with its play button. On by default for bezier and spring.' },
  { name: 'playOnChange', type: 'boolean', default: 'true', description: 'Play the preview once after each change, unless the user asks for reduced motion.' },
  { name: 'loop', type: 'boolean', default: 'false', description: 'Repeat the preview until stopped.' },
  { name: 'duration', type: 'number', default: '600', description: 'How long the preview takes, in ms. A spring takes its own time.' },
  { name: 'showCss', type: 'boolean', description: 'The value as CSS with a copy button; in bezier mode you can also type or paste it. On by default for bezier and spring.' },
  { name: 'reference', type: 'same as modelValue', description: 'Another value drawn dashed behind the curve, to compare with.' },
  { name: 'height', type: 'number', default: '240', description: 'Height of the plot in px.' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Color of the curve and its handles: an M3 role or any CSS color.' },
  { name: 'grid', type: 'number', default: '4', description: 'Divisions of the grid; 0 for none.' },
  { name: 'axes', type: 'boolean', default: 'true', description: 'Numbers at the ends of the axes.' },
  { name: 'snap', type: 'number | [number, number]', description: "Snap to multiples of this, in the value's units: one step for both axes or [x, y]. Alt while dragging ignores it." },
  { name: 'overshoot', type: 'number', default: '0.4', description: 'bezier: how far under 0 and over 1 a handle can be dragged. 0 keeps y inside 0 to 1.' },
  { name: 'interpolation', type: "'monotone' | 'linear'", default: "'monotone'", description: 'points: a smooth curve that never passes the heights of its points, or straight lines.' },
  { name: 'xDomain', type: '[number, number]', default: '[0, 1]', description: 'points: the range of x.' },
  { name: 'yDomain', type: '[number, number]', default: '[0, 1]', description: 'points: the range of y.' },
  { name: 'fixedEnds', type: 'boolean', default: 'true', description: 'points: the first and last points only move up and down, and cannot be removed.' },
  { name: 'maxPoints', type: 'number', default: '16', description: 'points: the most points it takes.' },
  { name: 'decimals', type: 'number', description: 'Decimals the values are rounded to; by default about a hundred steps across the range.' },
  { name: 'xLabel', type: 'string', description: 'Name of the x axis, for its field and screen readers.' },
  { name: 'yLabel', type: 'string', description: 'Name of the y axis.' },
  { name: 'formatX', type: '(value: number) => string', description: 'Writes an x value on the axis and for screen readers.' },
  { name: 'formatY', type: '(value: number) => string', description: 'Writes a y value.' },
  { name: 'label', type: 'string', description: 'Accessible name; defaults to "Curve editor" in the app language.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Shows the curve without letting it change; the preview still plays.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables everything.' },
]
const componentSlots: SlotDef[] = [
  { name: 'backdrop', scope: '{ width, height }', description: 'Drawn behind the curve, filling the plot area: a histogram, a waveform.' },
  { name: 'preview', scope: '{ value, progress, playing }', description: 'What moves in the preview, instead of the dot. value is the eased position (0 to 1, and past it), progress the time.' },
]
const componentEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'same as modelValue', description: 'The new value, live while dragging (v-model).' },
  { name: 'change', payload: 'same as modelValue', description: 'The value once an edit is done: a drag released, a key, a field, a preset. The one to save.' },
  { name: 'select', payload: 'number | null', description: 'The index of the handle or point that got selected.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCurveEditor</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Shape a curve by hand: a CSS easing with two handles, a spring by damping and stiffness, or a curve through points for
        photo tones, volume automation or anything that maps one value to another. Presets, exact numbers, snapping and a
        preview that plays the motion. Every handle works from the keyboard. Not an M3 component, but it speaks M3's easings and
        springs.
      </p>
    </PageHeader>

    <ComponentDemo
      title="An easing for a transition"
      description="Two handles, as in a CSS cubic-bezier(). Drag them (they can go past the top and the bottom, to overshoot), type the numbers, or paste a CSS easing into the field. The dot plays every change, and the sheet below really uses the result."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MCurveEditor v-model=&quot;easing&quot; />
  <div class=&quot;h-32 overflow-hidden rounded-lg bg-surface-container-highest&quot;>
    <div
      class=&quot;flex h-full flex-col gap-1 rounded-t-xl bg-primary-container p-4 text-on-primary-container transition-transform duration-500&quot;
      :style=&quot;{ transitionTimingFunction: formatCubicBezier(easing), transform: open ? 'none' : 'translateY(70%)' }&quot;
    >
      <span class=&quot;text-title-medium&quot;>Now playing</span>
      <span class=&quot;text-body-medium&quot;>Slides up with your easing</span>
    </div>
  </div>
  <MButton class=&quot;self-start&quot; variant=&quot;tonal&quot; @click=&quot;open = !open&quot;>{{ open ? 'Close the sheet' : 'Open the sheet' }}</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MCurveEditor, formatCubicBezier } from '@m3ui-vue/m3ui-vue'
import type { BezierPoints } from '@m3ui-vue/m3ui-vue'

const easing = ref<BezierPoints>([0.2, 0, 0, 1])
const open = ref(false)`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MCurveEditor v-model="easing" />
        <div class="h-32 overflow-hidden rounded-lg bg-surface-container-highest">
          <div
            class="flex h-full flex-col gap-1 rounded-t-xl bg-primary-container p-4 text-on-primary-container transition-transform duration-500"
            :style="{ transitionTimingFunction: formatCubicBezier(easing), transform: open ? 'none' : 'translateY(70%)' }"
          >
            <span class="text-title-medium">Now playing</span>
            <span class="text-body-medium">Slides up with your easing</span>
          </div>
        </div>
        <MButton class="self-start" variant="tonal" @click="open = !open">{{ open ? 'Close the sheet' : 'Open the sheet' }}</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A spring, for CSS too"
      description="mode=&quot;spring&quot; tunes a damping ratio and a stiffness, with M3's own springs as presets. The curve is the one useSpring plays. springToLinear() turns it into a CSS linear() easing and its duration, which is what moves the tile."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MCurveEditor v-model=&quot;spring&quot; mode=&quot;spring&quot; />
  <div class=&quot;flex items-center gap-6&quot;>
    <MButton variant=&quot;tonal&quot; @click=&quot;big = !big&quot;>Toggle</MButton>
    <div
      class=&quot;size-16 rounded-lg bg-tertiary&quot;
      :style=&quot;{ transition: \`transform \${motion.duration}ms \${motion.easing}\`, transform: big ? 'translateX(120px) rotate(90deg)' : 'none' }&quot;
    />
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MButton, MCurveEditor, springToLinear } from '@m3ui-vue/m3ui-vue'
import type { SpringSpec } from '@m3ui-vue/m3ui-vue'

const spring = ref<SpringSpec>({ dampingRatio: 0.6, stiffness: 800 })
const big = ref(false)
const motion = computed(() => springToLinear(spring.value))`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MCurveEditor v-model="spring" mode="spring" />
        <div class="flex items-center gap-6">
          <MButton variant="tonal" @click="big = !big">Toggle</MButton>
          <div
            class="size-16 rounded-lg bg-tertiary"
            :style="{ transition: `transform ${motion.duration}ms ${motion.easing}`, transform: big ? 'translateX(120px) rotate(90deg)' : 'none' }"
          />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A photo's tone curve"
      description="mode=&quot;points&quot;: press the curve to add a point, drag it, press Delete to remove it. The #backdrop slot holds the histogram, and sampleCurve() makes the table an SVG filter applies to the picture."
      :code="`<div class=&quot;grid w-full gap-4 md:grid-cols-2&quot;>
  <svg viewBox=&quot;0 0 320 240&quot; class=&quot;w-full rounded-lg&quot; role=&quot;img&quot; aria-label=&quot;Hills at dusk&quot;>
    <defs>
      <linearGradient id=&quot;tone-sky&quot; x2=&quot;0&quot; y2=&quot;1&quot;>
        <stop offset=&quot;0&quot; stop-color=&quot;#40587c&quot; /><stop offset=&quot;0.7&quot; stop-color=&quot;#d79a86&quot; /><stop offset=&quot;1&quot; stop-color=&quot;#eccfa2&quot; />
      </linearGradient>
      <filter id=&quot;tone-filter&quot; color-interpolation-filters=&quot;sRGB&quot;>
        <feComponentTransfer>
          <feFuncR type=&quot;table&quot; :tableValues=&quot;table&quot; />
          <feFuncG type=&quot;table&quot; :tableValues=&quot;table&quot; />
          <feFuncB type=&quot;table&quot; :tableValues=&quot;table&quot; />
        </feComponentTransfer>
      </filter>
    </defs>
    <g filter=&quot;url(#tone-filter)&quot;>
      <rect width=&quot;320&quot; height=&quot;240&quot; fill=&quot;url(#tone-sky)&quot; />
      <circle cx=&quot;226&quot; cy=&quot;118&quot; r=&quot;20&quot; fill=&quot;#f3dfb8&quot; />
      <path d=&quot;M0 150 L60 104 L112 146 L176 92 L250 152 L320 112 V240 H0Z&quot; fill=&quot;#6d6a86&quot; />
      <path d=&quot;M0 184 Q80 142 168 182 T320 170 V240 H0Z&quot; fill=&quot;#47506a&quot; />
      <path d=&quot;M0 216 Q110 182 214 212 T320 204 V240 H0Z&quot; fill=&quot;#2b3448&quot; />
    </g>
  </svg>
  <MCurveEditor v-model=&quot;tone&quot; mode=&quot;points&quot; :x-domain=&quot;[0, 255]&quot; :y-domain=&quot;[0, 255]&quot; label=&quot;Tone curve&quot;>
    <template #backdrop>
      <div class=&quot;flex h-full items-end&quot;>
        <span v-for=&quot;(h, i) in levels&quot; :key=&quot;i&quot; class=&quot;flex-1 bg-on-surface/12&quot; :style=&quot;{ height: \`\${h}%\` }&quot; />
      </div>
    </template>
  </MCurveEditor>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MCurveEditor, sampleCurve } from '@m3ui-vue/m3ui-vue'
import type { CurvePoint } from '@m3ui-vue/m3ui-vue'

const tone = ref<CurvePoint[]>([{ x: 0, y: 0 }, { x: 64, y: 44 }, { x: 192, y: 214 }, { x: 255, y: 255 }])
// 33 samples of the curve, as an SVG filter takes them (0 to 1)
const table = computed(() => sampleCurve(tone.value, 33, { domain: [0, 255] }).map((v) => (v / 255).toFixed(3)).join(' '))
// How many pixels of each brightness the picture has
const levels = Array.from({ length: 32 }, (_, i) => 100 * (0.7 * Math.exp(-(((i - 9) / 5) ** 2)) + 0.95 * Math.exp(-(((i - 22) / 4) ** 2))))`"
    >
      <div class="grid w-full gap-4 md:grid-cols-2">
        <svg viewBox="0 0 320 240" class="w-full rounded-lg" role="img" aria-label="Hills at dusk">
          <defs>
            <linearGradient id="tone-sky" x2="0" y2="1">
              <stop offset="0" stop-color="#40587c" /><stop offset="0.7" stop-color="#d79a86" /><stop offset="1" stop-color="#eccfa2" />
            </linearGradient>
            <filter id="tone-filter" color-interpolation-filters="sRGB">
              <feComponentTransfer>
                <feFuncR type="table" :tableValues="table" />
                <feFuncG type="table" :tableValues="table" />
                <feFuncB type="table" :tableValues="table" />
              </feComponentTransfer>
            </filter>
          </defs>
          <g filter="url(#tone-filter)">
            <rect width="320" height="240" fill="url(#tone-sky)" />
            <circle cx="226" cy="118" r="20" fill="#f3dfb8" />
            <path d="M0 150 L60 104 L112 146 L176 92 L250 152 L320 112 V240 H0Z" fill="#6d6a86" />
            <path d="M0 184 Q80 142 168 182 T320 170 V240 H0Z" fill="#47506a" />
            <path d="M0 216 Q110 182 214 212 T320 204 V240 H0Z" fill="#2b3448" />
          </g>
        </svg>
        <MCurveEditor v-model="tone" mode="points" :x-domain="[0, 255]" :y-domain="[0, 255]" label="Tone curve">
          <template #backdrop>
            <div class="flex h-full items-end">
              <span v-for="(h, i) in levels" :key="i" class="flex-1 bg-on-surface/12" :style="{ height: `${h}%` }" />
            </div>
          </template>
        </MCurveEditor>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Volume automation"
      description="Points in your own units, seconds and percent, joined by straight lines and snapped to half seconds and steps of 5%. Hold Alt while dragging to place one freely. curveValueAt() gives the level at the playhead."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MCurveEditor
    v-model=&quot;volume&quot;
    mode=&quot;points&quot;
    interpolation=&quot;linear&quot;
    color=&quot;tertiary&quot;
    label=&quot;Volume automation&quot;
    :x-domain=&quot;[0, 12]&quot;
    :y-domain=&quot;[0, 100]&quot;
    :snap=&quot;[0.5, 5]&quot;
    x-label=&quot;Time&quot;
    y-label=&quot;Volume&quot;
    :format-x=&quot;(v: number) => \`\${v} s\`&quot;
    :format-y=&quot;(v: number) => \`\${v}%\`&quot;
    :presets=&quot;false&quot;
  />
  <MSlider v-model=&quot;time&quot; :label=&quot;\`Playhead at \${time} s: volume \${level}%\`&quot; :min=&quot;0&quot; :max=&quot;12&quot; :step=&quot;0.1&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MCurveEditor, MSlider, curveValueAt } from '@m3ui-vue/m3ui-vue'
import type { CurvePoint } from '@m3ui-vue/m3ui-vue'

const volume = ref<CurvePoint[]>([{ x: 0, y: 0 }, { x: 2, y: 80 }, { x: 9, y: 80 }, { x: 12, y: 0 }])
const time = ref(1)
const level = computed(() => Math.round(curveValueAt(volume.value, time.value, 'linear')))`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MCurveEditor
          v-model="volume"
          mode="points"
          interpolation="linear"
          color="tertiary"
          label="Volume automation"
          :x-domain="[0, 12]"
          :y-domain="[0, 100]"
          :snap="[0.5, 5]"
          x-label="Time"
          y-label="Volume"
          :format-x="(v: number) => `${v} s`"
          :format-y="(v: number) => `${v}%`"
          :presets="false"
        />
        <MSlider v-model="time" :label="`Playhead at ${time} s: volume ${level}%`" :min="0" :max="12" :step="0.1" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Compare with the saved one"
      description="reference draws another value dashed behind the curve, so you can see how far you have moved from it."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MCurveEditor v-model=&quot;draft&quot; :reference=&quot;saved&quot; :presets=&quot;false&quot; :show-css=&quot;false&quot; />
  <div class=&quot;flex gap-2&quot;>
    <MButton :disabled=&quot;!changed&quot; @click=&quot;saved = draft&quot;>Save</MButton>
    <MButton variant=&quot;text&quot; :disabled=&quot;!changed&quot; @click=&quot;draft = saved&quot;>Reset</MButton>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MButton, MCurveEditor, formatCubicBezier } from '@m3ui-vue/m3ui-vue'
import type { BezierPoints } from '@m3ui-vue/m3ui-vue'

const saved = ref<BezierPoints>([0.4, 0, 0.2, 1])
const draft = ref<BezierPoints>([0.4, 0, 0.2, 1])
const changed = computed(() => formatCubicBezier(draft.value) !== formatCubicBezier(saved.value))`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MCurveEditor v-model="draft" :reference="saved" :presets="false" :show-css="false" />
        <div class="flex gap-2">
          <MButton :disabled="!changed" @click="saved = draft">Save</MButton>
          <MButton variant="text" :disabled="!changed" @click="draft = saved">Reset</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Small, with your own presets"
      description="For an inspector panel: a lower plot with less room to overshoot, no numbers, fields or CSS, and the easings your team uses as presets."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-xs p-4&quot;>
  <MCurveEditor v-model=&quot;curve&quot; :presets=&quot;house&quot; :height=&quot;150&quot; :overshoot=&quot;0.2&quot; :inputs=&quot;false&quot; :show-css=&quot;false&quot; :axes=&quot;false&quot; />
</MCard>`"
      :script="`import { ref } from 'vue'
import { MCard, MCurveEditor } from '@m3ui-vue/m3ui-vue'
import type { BezierPoints, CurvePreset } from '@m3ui-vue/m3ui-vue'

const curve = ref<BezierPoints>([0.3, 0, 0.8, 0.15])
const house: CurvePreset<'bezier'>[] = [
  { label: 'Enter', value: [0.05, 0.7, 0.1, 1] },
  { label: 'Exit', value: [0.3, 0, 0.8, 0.15] },
  { label: 'Bounce in', value: [0.34, 1.36, 0.64, 1] },
]`"
    >
      <MCard variant="outlined" class="w-full max-w-xs p-4">
        <MCurveEditor v-model="curve" :presets="house" :height="150" :overshoot="0.2" :inputs="false" :show-css="false" :axes="false" />
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <div class="overflow-hidden rounded-lg border border-outline-variant">
      <table class="w-full text-body-medium">
        <tbody>
          <tr v-for="[k, what] in keys" :key="k" class="border-b border-outline-variant last:border-0">
            <td class="w-32 px-4 py-2 font-mono text-label-large sm:w-72">{{ k }}</td>
            <td class="px-4 py-2 text-on-surface-variant">{{ what }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <p class="mb-2 text-body-medium text-on-surface-variant">
      The value is plain data you can store, and these exported functions use it anywhere, a server included:
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">parseCubicBezier()</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">formatCubicBezier()</code> go from and to CSS,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">springToLinear()</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">easingToLinear()</code> write a CSS linear() easing,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">curveValueAt()</code> reads a curve at any x,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">createCurve()</code> returns it as a function to call many times, and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">sampleCurve()</code> makes a lookup table.
    </p>
    <p class="text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">play()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">stop()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">toCss()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">valueAt(x)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">addPoint(x?, y?)</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">removePoint(index)</code>.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="componentProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="componentSlots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="componentEvents" />

    <ComponentPager current="MCurveEditor" />
  </div>
</template>
