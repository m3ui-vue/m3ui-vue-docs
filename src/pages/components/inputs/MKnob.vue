<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCard, MIcon, MKnob } from '@m3ui-vue/m3ui-vue'
import type { KnobTick } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

// ── Channel strip ──
const gain = ref(4.5)
const pan = ref(-20)
const level = ref(72)
const panTicks: KnobTick[] = [{ value: -50, label: 'L' }, { value: 0, label: 'C' }, { value: 50, label: 'R' }]
const decibels = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}`
const stripCode = `<template>
  <MCard variant="filled" class="flex w-full max-w-lg flex-wrap items-end justify-center gap-x-8 gap-y-6 p-6">
    <MKnob v-model="gain" label="Gain" :min="-12" :max="12" :step="0.5" :origin="0" :default-value="0" :format="decibels" />
    <MKnob v-model="pan" label="Pan" :min="-50" :max="50" origin="center" :default-value="0" :ticks="panTicks" detents color="tertiary" />
    <MKnob v-model="level" label="Level" :default-value="70" :ticks="10" />
  </MCard>
</template>`
const stripScript = `import { ref } from 'vue'
import { MCard, MKnob } from '@m3ui-vue/m3ui-vue'
import type { KnobTick } from '@m3ui-vue/m3ui-vue'

const gain = ref(4.5)
const pan = ref(-20)
const level = ref(72)
const panTicks: KnobTick[] = [{ value: -50, label: 'L' }, { value: 0, label: 'C' }, { value: 50, label: 'R' }]
const decibels = (v: number) => \`\${v > 0 ? '+' : ''}\${v.toFixed(1)}\``

// ── Drag modes ──
const both = ref(40)
const vertical = ref(40)
const horizontal = ref(40)
const circular = ref(40)
const dragCode = `<template>
  <div class="flex flex-wrap justify-center gap-8">
    <MKnob v-model="both" label="Both" />
    <MKnob v-model="vertical" label="Vertical" drag="vertical" />
    <MKnob v-model="horizontal" label="Horizontal" drag="horizontal" />
    <MKnob v-model="circular" label="Circular" drag="circular" />
  </div>
</template>`
const dragScript = `import { ref } from 'vue'
import { MKnob } from '@m3ui-vue/m3ui-vue'

const both = ref(40)
const vertical = ref(40)
const horizontal = ref(40)
const circular = ref(40)`

// ── Selector ──
const program = ref(1)
const programs: KnobTick[] = [
  { value: 0, label: 'Off' }, { value: 1, label: 'Low' }, { value: 2, label: 'Medium' }, { value: 3, label: 'High' }, { value: 4, label: 'Max' },
]
const selectorCode = `<template>
  <MKnob v-model="program" label="Burner" size="lg" :min="0" :max="4" :ticks="programs" drag="circular" color="error" />
</template>`
const selectorScript = `import { ref } from 'vue'
import { MKnob } from '@m3ui-vue/m3ui-vue'
import type { KnobTick } from '@m3ui-vue/m3ui-vue'

const program = ref(1)
const programs: KnobTick[] = [
  { value: 0, label: 'Off' }, { value: 1, label: 'Low' }, { value: 2, label: 'Medium' }, { value: 3, label: 'High' }, { value: 4, label: 'Max' },
]`

// ── Endless ──
const hue = ref(265)
const heading = ref(40)
const bar = ref(12)
const hueColor = computed(() => `hsl(${hue.value} 65% 50%)`)
const compass: KnobTick[] = [{ value: 0, label: 'N' }, { value: 90, label: 'E' }, { value: 180, label: 'S' }, { value: 270, label: 'W' }]
const degrees = (v: number) => `${v}°`
const endlessCode = `<template>
  <div class="flex flex-wrap items-end justify-center gap-8">
    <MKnob v-model="hue" label="Hue" size="lg" endless :max="360" drag="circular" :color="hueColor" :format="degrees" />
    <MKnob v-model="heading" label="Heading" size="lg" endless :max="360" drag="circular" :ticks="compass" :minor-ticks="2" detents :format="degrees" />
    <MKnob v-model="bar" label="Jump to bar" size="lg" endless="free" :max="16" drag="circular" color="tertiary" />
  </div>
</template>`
const endlessScript = `import { computed, ref } from 'vue'
import { MKnob } from '@m3ui-vue/m3ui-vue'
import type { KnobTick } from '@m3ui-vue/m3ui-vue'

const hue = ref(265)
const heading = ref(40)
const bar = ref(12)
const hueColor = computed(() => \`hsl(\${hue.value} 65% 50%)\`)
const compass: KnobTick[] = [{ value: 0, label: 'N' }, { value: 90, label: 'E' }, { value: 180, label: 'S' }, { value: 270, label: 'W' }]
const degrees = (v: number) => \`\${v}°\``

// ── Sizes ──
const synth = ref({ attack: 0.12, decay: 0.4, sustain: 0.65, release: 1.2, cutoff: 0.55 })
const percent = { style: 'percent' } as const
const seconds = { style: 'unit', unit: 'second', unitDisplay: 'narrow', minimumFractionDigits: 2 } as const
const sizesCode = `<template>
  <div class="flex flex-wrap items-end justify-center gap-6">
    <MKnob v-model="synth.attack" label="Attack" size="xs" :max="2" :step="0.01" :format="seconds" value-display="drag" />
    <MKnob v-model="synth.decay" label="Decay" size="sm" :max="2" :step="0.01" :format="seconds" />
    <MKnob v-model="synth.sustain" label="Sustain" size="md" :max="1" :step="0.01" :format="percent" color="secondary" />
    <MKnob v-model="synth.release" label="Release" size="lg" :max="4" :step="0.01" :format="seconds" shape="Cookie12Sided" />
    <MKnob v-model="synth.cutoff" label="Cutoff" size="xl" :max="1" :step="0.01" :format="percent" color="tertiary" shape="Cookie9Sided" />
  </div>
</template>`
const sizesScript = `import { ref } from 'vue'
import { MKnob } from '@m3ui-vue/m3ui-vue'

const synth = ref({ attack: 0.12, decay: 0.4, sustain: 0.65, release: 1.2, cutoff: 0.55 })
const percent = { style: 'percent' } as const
const seconds = { style: 'unit', unit: 'second', unitDisplay: 'narrow', minimumFractionDigits: 2 } as const`

// ── Save on change ──
const brightness = ref(60)
const log = ref<string[]>([])
const save = (v: number) => { log.value = [`PUT /api/lamp {"brightness": ${v}}`, ...log.value].slice(0, 3) }
const saveCode = `<template>
  <MKnob v-model="brightness" size="lg" aria-label="Lamp brightness" color="warning" wheel="hover" @change="save">
    <template #center="{ value, dragging }">
      <MIcon name="lightbulb" :filled="value > 0" />
      <span class="text-label-large">{{ dragging ? 'Setting' : value === 0 ? 'Off' : \`\${value} %\` }}</span>
    </template>
  </MKnob>
</template>`
const saveScript = `import { ref } from 'vue'
import { MIcon, MKnob } from '@m3ui-vue/m3ui-vue'

const brightness = ref(60)
// One request per change, not one per step
function save(v: number) { /* PUT /api/lamp */ }`

const props: PropDef[] = [
  { name: 'modelValue', type: 'number', description: 'The value (v-model).' },
  { name: 'min', type: 'number', default: '0', description: 'Lowest value.' },
  { name: 'max', type: 'number', default: '100', description: 'Highest value. On a looping knob it is the same position as min, and min is what you get there.' },
  { name: 'step', type: 'number', default: '1', description: 'Step the value snaps to, floats included; 0 for a continuous value.' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | number", default: "'md'", description: 'Diameter: 40, 56, 80, 120 or 168px, or any number of px. Ticks and their labels go outside it.' },
  { name: 'label', type: 'string', description: 'Label under the knob, and its accessible name. Without one, pass aria-label.' },
  { name: 'origin', type: "number | 'center'", description: 'Where the fill starts: a value, or the middle of the scale. Defaults to min.' },
  { name: 'sweep', type: 'number', default: '270', description: 'Degrees the scale covers, 10 to 360.' },
  { name: 'startAngle', type: 'number', description: 'Where the scale starts, in degrees clockwise from 12 o\'clock. By default the scale is centered at the top.' },
  { name: 'endless', type: "boolean | 'free'", default: 'false', description: 'No ends: true loops from max back to min; free keeps counting, one turn being max - min.' },
  { name: 'ticks', type: 'number | (number | KnobTick)[]', description: 'Marks around it: how many equal parts, or the values to mark, each { value, label? }. At a labelled tick the knob shows and reads its label, unless there is a format.' },
  { name: 'minorTicks', type: 'number', default: '0', description: 'Small marks between each two ticks.' },
  { name: 'detents', type: 'boolean | number[]', default: 'false', description: 'Values that hold the knob for a moment while dragging past them; true for its ticks. Shift goes through.' },
  { name: 'drag', type: "'both' | 'vertical' | 'horizontal' | 'circular'", default: "'both'", description: 'How a drag turns it: up or right, one axis only, or pointing where the finger is.' },
  { name: 'dragDistance', type: 'number', default: '200', description: 'Pixels of a straight drag that cover the whole scale.' },
  { name: 'wheel', type: "'focus' | 'hover' | 'none'", default: "'focus'", description: 'When the mouse wheel turns it. focus leaves page scrolling alone; hover also works without the focus, unless the page is being scrolled.' },
  { name: 'defaultValue', type: 'number', description: 'What a double click, a double tap or Delete goes back to.' },
  { name: 'format', type: 'Intl.NumberFormatOptions | (value: number) => string', description: 'Writes the value, on the knob and for screen readers. Options are formatted in the app\'s language.' },
  { name: 'valueDisplay', type: "'auto' | 'center' | 'below' | 'drag' | 'none'", default: "'auto'", description: 'Where the value shows. drag puts it in the label\'s place while turning; auto picks the center from 72px up, below under that.' },
  { name: 'color', type: 'string', default: "'primary'", description: 'The fill and the pointer: an M3 color role or any CSS color.' },
  { name: 'trackColor', type: 'string', description: 'The rest of the ring. Defaults to the container of color.' },
  { name: 'shape', type: 'ShapeName', description: 'One of MShape\'s shapes for the body, turning with the value. A circle without it.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Greyed out, no input.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Keeps its look and the focus, but can\'t be changed.' },
  { name: 'locale', type: 'string', description: 'BCP-47 language for the number; defaults to the app\'s locale.' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number', description: 'The new value, while dragging and on every key or wheel step.' },
  { name: 'change', payload: 'number', description: 'The value once the user is done: a drag released, a key let go, the wheel at rest, a reset.' },
  { name: 'dragging', payload: 'boolean', description: 'A drag started or ended.' },
]
const slots: SlotDef[] = [
  { name: 'center', scope: '{ value, formatted, fraction, dragging }', description: 'What the middle shows, in place of the value. Not interactive: a press there turns the knob.' },
  { name: 'label', description: 'The label under the knob.' },
]
const keys = [
  ['Arrow Up, Arrow Right', 'One step up'],
  ['Arrow Down, Arrow Left', 'One step down'],
  ['Page Up, Page Down', 'A tenth of the scale'],
  ['Home, End', 'Lowest and highest value'],
  ['Delete, Backspace', 'Back to defaultValue'],
  ['Escape', 'Undoes the drag in progress'],
  ['Shift while dragging', 'Ten times finer, and past the detents'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MKnob</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A rotary knob for a number, as on a mixer or an oven. Drag it up or right, turn it with the finger, or use the
        keyboard; double-click to go back to its default. The fill can start anywhere on the scale, ticks can carry
        labels, detents hold the values that matter, and an endless knob has no ends. Not an M3 component, but built from
        M3 parts: a progress ring with its gaps around a tonal body.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A channel strip"
      description="Gain fills from 0 and pan from the center, where a detent holds it for a moment. Hold Shift to move finely, double-click a knob to reset it."
      :code="stripCode"
      :script="stripScript"
    >
      <MCard variant="filled" class="flex w-full max-w-lg flex-wrap items-end justify-center gap-x-8 gap-y-6 p-6">
        <MKnob v-model="gain" label="Gain" :min="-12" :max="12" :step="0.5" :origin="0" :default-value="0" :format="decibels" />
        <MKnob v-model="pan" label="Pan" :min="-50" :max="50" origin="center" :default-value="0" :ticks="panTicks" detents color="tertiary" />
        <MKnob v-model="level" label="Level" :default-value="70" :ticks="10" />
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Four ways to drag"
      description="Up or right raises it by default, as in audio apps. One axis alone leaves the other to page scrolling on touch screens. Circular points the knob where the finger is, and stops at the ends instead of jumping across the gap."
      :code="dragCode"
      :script="dragScript"
    >
      <div class="flex flex-wrap justify-center gap-8">
        <MKnob v-model="both" label="Both" />
        <MKnob v-model="vertical" label="Vertical" drag="vertical" />
        <MKnob v-model="horizontal" label="Horizontal" drag="horizontal" />
        <MKnob v-model="circular" label="Circular" drag="circular" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A selector"
      description="A few steps with a labelled tick each make a switch with positions. The knob shows the label it is on, and screen readers read it."
      :code="selectorCode"
      :script="selectorScript"
    >
      <div class="flex justify-center">
        <MKnob v-model="program" label="Burner" size="lg" :min="0" :max="4" :ticks="programs" drag="circular" color="error" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Without ends"
      description="endless loops: 359° is next to 0°. endless=&quot;free&quot; keeps counting past the scale, here 16 bars per turn."
      :code="endlessCode"
      :script="endlessScript"
    >
      <div class="flex flex-wrap items-end justify-center gap-8">
        <MKnob v-model="hue" label="Hue" size="lg" endless :max="360" drag="circular" :color="hueColor" :format="degrees" />
        <MKnob v-model="heading" label="Heading" size="lg" endless :max="360" drag="circular" :ticks="compass" :minor-ticks="2" detents :format="degrees" />
        <MKnob v-model="bar" label="Jump to bar" size="lg" endless="free" :max="16" drag="circular" color="tertiary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes, shapes and formats"
      description="Five sizes, or any number of pixels. The smallest one here shows its value in the label's place while it turns; the largest two take a shape from MShape, which turns with the value."
      :code="sizesCode"
      :script="sizesScript"
    >
      <div class="flex flex-wrap items-end justify-center gap-6">
        <MKnob v-model="synth.attack" label="Attack" size="xs" :max="2" :step="0.01" :format="seconds" value-display="drag" />
        <MKnob v-model="synth.decay" label="Decay" size="sm" :max="2" :step="0.01" :format="seconds" />
        <MKnob v-model="synth.sustain" label="Sustain" size="md" :max="1" :step="0.01" :format="percent" color="secondary" />
        <MKnob v-model="synth.release" label="Release" size="lg" :max="4" :step="0.01" :format="seconds" shape="Cookie12Sided" />
        <MKnob v-model="synth.cutoff" label="Cutoff" size="xl" :max="1" :step="0.01" :format="percent" color="tertiary" shape="Cookie9Sided" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Save once, show your own middle"
      description="change fires when the user is done, so one gesture is one request. The center slot draws the middle, and wheel=&quot;hover&quot; turns it without a click first."
      :code="saveCode"
      :script="saveScript"
    >
      <div class="flex flex-col items-center gap-4">
        <MKnob v-model="brightness" size="lg" aria-label="Lamp brightness" color="warning" wheel="hover" @change="save">
          <template #center="{ value, dragging }">
            <MIcon name="lightbulb" :filled="value > 0" />
            <span class="text-label-large">{{ dragging ? 'Setting' : value === 0 ? 'Off' : `${value} %` }}</span>
          </template>
        </MKnob>
        <div class="w-full max-w-sm rounded-2xl bg-surface-container px-4 py-3 font-mono text-body-small text-on-surface-variant">
          <div v-for="(l, i) in log" :key="i">{{ l }}</div>
          <div v-if="!log.length">Turn the knob to save</div>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <dl class="grid gap-x-6 gap-y-2 text-body-medium sm:grid-cols-[auto_1fr]">
      <template v-for="[key, what] in keys" :key="key">
        <dt class="font-medium">{{ key }}</dt>
        <dd class="mb-2 text-on-surface-variant sm:mb-0">{{ what }}</dd>
      </template>
    </dl>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Clockwise raises the value in right-to-left pages too, like a real knob. A template ref exposes
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reset()</code>.
    </p>

    <ComponentPager current="MKnob" />
  </div>
</template>
