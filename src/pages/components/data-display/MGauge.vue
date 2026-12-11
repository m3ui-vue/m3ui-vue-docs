<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MGauge, MCard, MButton, MIcon, MSlider } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Arc with thresholds ──
const temps: GaugeRange[] = [
  { to: 60, color: 'success', label: 'Normal' },
  { to: 85, color: 'warning', label: 'Hot' },
  { color: 'error', label: 'Critical' },
]
const cpu = ref(48)
const arcCode = `<template>
  <div class="flex flex-wrap items-center gap-8">
    <MGauge :value="cpu" :ranges="temps" :ticks="5" :minor-ticks="3" unit="°C" label="CPU" />
    <MGauge :value="cpu" :ranges="temps" rangeDisplay="track" :size="160" unit="°C" label="CPU" />
    <MButton variant="tonal" icon="local_fire_department" @click="cpu = Math.round(20 + Math.random() * 80)">New reading</MButton>
  </div>
</template>`
const arcScript = `import { ref } from 'vue'
import { MGauge, MButton } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'

const temps: GaugeRange[] = [
  { to: 60, color: 'success', label: 'Normal' },
  { to: 85, color: 'warning', label: 'Hot' },
  { color: 'error', label: 'Critical' },
]
const cpu = ref(48)`

// ── Speedometer ──
const speed = ref(72)
const zones: GaugeRange[] = [{ to: 120, color: 'primary' }, { to: 180, color: 'warning' }, { color: 'error' }]
const speedCode = `<template>
  <div class="flex flex-col items-center gap-4">
    <MGauge
      :value="speed" :max="240" variant="semicircle" indicator="needle"
      :ranges="zones" rangeDisplay="track" :ticks="8" :minor-ticks="1"
      unit="km/h" label="Speed" :size="260" motionScheme="expressive"
    />
    <div class="flex gap-2">
      <MButton variant="tonal" icon="remove" @click="speed = Math.max(0, speed - 40)">Brake</MButton>
      <MButton icon="add" @click="speed = Math.min(240, speed + 40)">Accelerate</MButton>
    </div>
  </div>
</template>`
const speedScript = `import { ref } from 'vue'
import { MGauge, MButton } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'

const speed = ref(72)
const zones: GaugeRange[] = [{ to: 120, color: 'primary' }, { to: 180, color: 'warning' }, { color: 'error' }]`

// ── Variants ──
const variantsCode = `<template>
  <div class="flex flex-wrap items-end justify-center gap-10">
    <MGauge :value="64" indicator="both" :ticks="4" label="Arc + needle" :size="180" />
    <MGauge :value="30" variant="semicircle" unit="%" label="Battery" color="tertiary" :size="180" />
    <MGauge :value="7400" :max="10000" variant="full" label="Steps" :size="160" />
    <MGauge :value="62" variant="arc" :start-angle="-135" :sweep="270" wavy label="Wavy" :size="160" />
  </div>
</template>`

// ── Linear, thermometer, signal ──
const body = ref(36.6)
const fever: GaugeRange[] = [{ to: 37.5, color: 'primary', label: 'Normal' }, { color: 'error', label: 'Fever' }]
const disk: GaugeRange[] = [{ to: 70, color: 'primary' }, { to: 90, color: 'warning' }, { color: 'error' }]
const linearCode = `<template>
  <div class="flex flex-wrap items-center justify-center gap-12">
    <div class="flex flex-col gap-6">
      <MGauge :value="64" variant="linear" :ranges="disk" :ticks="4" :minor-ticks="4" unit="%" label="Disk" :size="280" />
      <MGauge :value="64" variant="linear" :ranges="disk" rangeDisplay="track" unit="%" label="Disk (segments)" :size="280" />
      <MGauge :value="40" variant="linear" wavy label="Upload" unit="%" :size="280" />
      <div class="flex items-center gap-6">
        <MGauge :value="1" :max="4" variant="signal" label="Wi-Fi" :ranges="[{ to: 1, color: 'error' }, { color: 'primary' }]" />
        <MGauge :value="4" :max="4" variant="signal" label="5G" />
      </div>
    </div>
    <MGauge
      :value="body" :min="34" :max="42" variant="linear" orientation="vertical" bulb
      :ticks="4" :ranges="fever" unit="°C" label="Body" :size="200"
    />
    <MButton variant="tonal" @click="body = Math.round((35.5 + Math.random() * 4) * 10) / 10">Measure</MButton>
  </div>
</template>`
const linearScript = `import { ref } from 'vue'
import { MGauge, MButton } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'

const body = ref(36.6)
const fever: GaugeRange[] = [{ to: 37.5, color: 'primary', label: 'Normal' }, { color: 'error', label: 'Fever' }]
const disk: GaugeRange[] = [{ to: 70, color: 'primary' }, { to: 90, color: 'warning' }, { color: 'error' }]`

// ── Live ──
const load = ref(42)
const rpm = ref(2400)
const memory = ref(5.1)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    const walk = (v: number, lo: number, hi: number, step: number) => Math.min(hi, Math.max(lo, v + (Math.random() - 0.5) * step))
    load.value = Math.round(walk(load.value, 0, 100, 30))
    rpm.value = Math.round(walk(rpm.value, 800, 7000, 1500) / 50) * 50
    memory.value = Math.round(walk(memory.value, 1, 16, 2) * 10) / 10
  }, 1200)
})
onBeforeUnmount(() => clearInterval(timer))
const rpmZones: GaugeRange[] = [{ to: 5500, color: 'primary' }, { color: 'error', label: 'Redline' }]
const liveCode = `<template>
  <div class="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
    <MCard variant="filled" class="flex flex-col items-center p-4">
      <MGauge :value="load" :ranges="temps" unit="%" label="Load" :size="160" />
    </MCard>
    <MCard variant="filled" class="flex flex-col items-center p-4">
      <MGauge
        :value="rpm" :max="7000" indicator="both" :ranges="rpmZones" rangeDisplay="track"
        :ticks="7" :tick-format="(v) => String(v / 1000)" label="RPM" :size="160"
      />
    </MCard>
    <MCard variant="filled" class="flex flex-col items-center p-4">
      <MGauge :value="memory" :max="16" variant="full" unit="GB" label="Memory" :size="150" color="tertiary" />
    </MCard>
  </div>
</template>`
const liveScript = `import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MGauge, MCard } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'

const temps: GaugeRange[] = [{ to: 60, color: 'success' }, { to: 85, color: 'warning' }, { color: 'error' }]
const rpmZones: GaugeRange[] = [{ to: 5500, color: 'primary' }, { color: 'error', label: 'Redline' }]

const load = ref(42)
const rpm = ref(2400)
const memory = ref(5.1)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  timer = setInterval(() => {
    const walk = (v: number, lo: number, hi: number, step: number) => Math.min(hi, Math.max(lo, v + (Math.random() - 0.5) * step))
    load.value = Math.round(walk(load.value, 0, 100, 30))
    rpm.value = Math.round(walk(rpm.value, 800, 7000, 1500) / 50) * 50
    memory.value = Math.round(walk(memory.value, 1, 16, 2) * 10) / 10
  }, 1200)
})
onBeforeUnmount(() => clearInterval(timer))`

// ── Custom value slot ──
const budget = ref(1840)
const eur = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const
const slotCode = `<template>
  <div class="flex flex-wrap items-center gap-10">
    <MGauge :value="budget" :max="2500" :format="eur" variant="full" :size="180" :ranges="spend" label="Spent">
      <template #value="{ formatted, fraction, range }">
        <div class="flex flex-col items-center gap-1">
          <MIcon :name="range?.label === 'Over' ? 'warning' : 'savings'" :size="20" />
          <span class="text-headline-small font-medium">{{ formatted }}</span>
          <span class="text-label-medium text-on-surface-variant">{{ Math.round(fraction * 100) }}% of budget</span>
        </div>
      </template>
    </MGauge>
    <MButton variant="tonal" icon="shopping_cart" @click="budget = Math.round(800 + Math.random() * 1800)">Shop</MButton>
  </div>
</template>`
const spend: GaugeRange[] = [{ to: 2000, color: 'primary', label: 'Within' }, { color: 'error', label: 'Over' }]
const slotScript = `import { ref } from 'vue'
import { MGauge, MButton, MIcon } from '@m3ui-vue/m3ui-vue'
import type { GaugeRange } from '@m3ui-vue/m3ui-vue'

const budget = ref(1840)
const eur = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const
const spend: GaugeRange[] = [{ to: 2000, color: 'primary', label: 'Within' }, { color: 'error', label: 'Over' }]`

// ── Fills its container (size="fill") ──
const panelWidth = ref(100)
const fillCode = `<template>
  <div class="flex w-full flex-col gap-4">
    <MSlider v-model="width" :min="60" :max="100" :step="5" label="Panel width" show-value />
    <MCard variant="filled" class="flex gap-4 p-4" :style="{ width: \`\${width}%\` }">
      <div class="grid min-w-0 flex-1 grid-cols-2 gap-4">
        <!-- Circular: the diameter is the container's width -->
        <MGauge :value="72" size="fill" :ticks="4" unit="%" label="CPU" />
        <MGauge :value="11.2" :max="16" variant="full" size="fill" unit="GB" label="Memory" color="tertiary" />
        <!-- A bar: its length is the container's width -->
        <MGauge :value="64" variant="linear" size="fill" unit="%" label="Disk" class="col-span-2" />
      </div>
      <!-- A vertical bar is as tall as its container: give the container a height -->
      <div class="h-56 shrink-0">
        <MGauge :value="38.2" :min="34" :max="42" variant="linear" orientation="vertical" bulb size="fill" unit="°C" label="Body" />
      </div>
    </MCard>
  </div>
</template>`
const fillScript = `import { ref } from 'vue'
import { MCard, MGauge, MSlider } from '@m3ui-vue/m3ui-vue'

const width = ref(100)`

// ── Concentric rings ──
const rings = ref({ move: 420, exercise: 24, stand: 9 })
function nextDay() {
  rings.value = {
    move: Math.round(150 + Math.random() * 450),
    exercise: Math.round(5 + Math.random() * 30),
    stand: Math.round(3 + Math.random() * 9),
  }
}
const ringsCode = `<template>
  <div class="flex flex-wrap items-center justify-center gap-8">
    <!-- Three full rings in one grid cell, each smaller than the last -->
    <div class="grid place-items-center">
      <MGauge
        :value="move" :max="600" variant="full" wavy :amplitude="2" :thickness="14"
        :size="220" color="error" :show-value="false" label="Move, kcal" hide-label class="[grid-area:1/1]"
      />
      <MGauge
        :value="exercise" :max="30" variant="full" wavy :amplitude="2" :thickness="14"
        :size="172" color="success" :show-value="false" label="Exercise, min" hide-label class="[grid-area:1/1]"
      />
      <MGauge
        :value="stand" :max="12" variant="full" wavy :amplitude="2" :thickness="14"
        :size="124" color="info" :show-value="false" label="Stand, h" hide-label class="[grid-area:1/1]"
      />
    </div>
    <ul class="flex flex-col gap-2 text-body-large">
      <li class="flex items-center gap-2"><span class="size-3 rounded-full bg-error" />Move {{ move }}/600 kcal</li>
      <li class="flex items-center gap-2"><span class="size-3 rounded-full bg-success" />Exercise {{ exercise }}/30 min</li>
      <li class="flex items-center gap-2"><span class="size-3 rounded-full bg-info" />Stand {{ stand }}/12 h</li>
      <li><MButton variant="tonal" icon="today" @click="nextDay">Next day</MButton></li>
    </ul>
  </div>
</template>`
const ringsScript = `import { ref } from 'vue'
import { MButton, MGauge } from '@m3ui-vue/m3ui-vue'

const move = ref(420)
const exercise = ref(24)
const stand = ref(9)
function nextDay() {
  move.value = Math.round(150 + Math.random() * 450)
  exercise.value = Math.round(5 + Math.random() * 30)
  stand.value = Math.round(3 + Math.random() * 9)
}`

const props: PropDef[] = [
  { name: 'value', type: 'number', description: 'The value; drawn clamped to min–max, shown as it is in the text' },
  { name: 'min', type: 'number', default: '0', description: 'Start of the scale' },
  { name: 'max', type: 'number', default: '100', description: 'End of the scale' },
  { name: 'variant', type: "'arc' | 'semicircle' | 'full' | 'linear' | 'signal'", default: "'arc'", description: 'Arc (240°), semicircle speedometer, full ring, a bar (a thermometer with bulb) or signal-strength bars' },
  { name: 'startAngle', type: 'number', description: 'Circular: where the scale starts, degrees clockwise from 12 o\'clock (arc −120, semicircle −90, full 0)' },
  { name: 'sweep', type: 'number', description: 'Circular: degrees the scale sweeps (arc 240, semicircle 180, full 360)' },
  { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'linear: horizontal fills from the start side (mirrored right to left), vertical from the bottom' },
  { name: 'bulb', type: 'boolean', default: 'false', description: 'linear: a round bulb the indicator grows out of, like a thermometer' },
  { name: 'ranges', type: 'GaugeRange[]', description: '{ from?, to?, color, label? }: each starts where the previous ended; color is an M3 role (success, warning, error, info…) or any CSS color; label is read out with the value' },
  { name: 'rangeDisplay', type: "'indicator' | 'track'", default: "'indicator'", description: 'indicator: the indicator and needle take the color of the range the value is in. track: the scale splits into colored segments (tonal under a fill, full color with a needle alone)' },
  { name: 'indicator', type: "'fill' | 'needle' | 'both'", default: "'fill'", description: 'A filled indicator, a needle, or both (needles on circular variants only)' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Indicator color: an M3 role or any CSS color' },
  { name: 'trackColor', type: 'string', description: "Track color; default secondary-container for primary (the M3 token), else the color's container" },
  { name: 'needleColor', type: 'string', description: "Needle color; defaults to the indicator's color at the value" },
  { name: 'ticks', type: 'number | number[]', description: 'Major ticks: a number of equal steps (5 → 6 ticks) or the values to mark' },
  { name: 'minorTicks', type: 'number', default: '0', description: 'Minor ticks between each pair of major ticks' },
  { name: 'tickLabels', type: 'boolean', default: 'true', description: 'Labels at the major ticks' },
  { name: 'tickFormat', type: '(value: number) => string', description: "Formats a tick label; defaults to the value's format with at most one decimal" },
  { name: 'showValue', type: 'boolean', default: 'true (false for signal)', description: 'Show the value in the center, or beside a bar' },
  { name: 'unit', type: 'string', description: 'Unit after the value (km/h, °C, %)' },
  { name: 'format', type: 'Intl.NumberFormatOptions', description: "Options for the value (currency, decimals…); defaults to the value's own decimals" },
  { name: 'formatValue', type: '(value: number) => string', description: 'Formats the value; overrides format and unit' },
  { name: 'locale', type: 'string', description: "BCP-47 language for numbers; defaults to the app's locale" },
  { name: 'label', type: 'string', description: 'What it measures: shown under the value (above a bar) and the meter\'s accessible name' },
  { name: 'hideLabel', type: 'boolean', default: 'false', description: 'Keep label as the accessible name only, without showing it' },
  { name: 'size', type: "number | 'fill'", default: '200 / 240 / 24', description: "Circular: the diameter. linear: the length. signal: the height (px). 'fill' (circular, linear): as wide as its container, following it as it resizes; a vertical bar takes its container's height instead (give the container one)" },
  { name: 'thickness', type: 'number', description: 'Stroke width (px). Default 7% of the size for circular variants, 12 for a bar; about half when wavy' },
  { name: 'gapSize', type: 'number', default: '4', description: 'Space between the indicator, the track and range segments (M3 TrackActiveSpace)' },
  { name: 'stopSize', type: 'number', default: '4', description: 'Diameter of the stop indicator at the end of the track; 0 hides it' },
  { name: 'wavy', type: 'boolean', default: 'false', description: 'Draw the filled indicator as the M3 Expressive wave' },
  { name: 'wavelength', type: 'number', description: 'wavy: length of one wave (px)' },
  { name: 'amplitude', type: 'number', description: 'wavy: how far the wave swings from the track\'s center line (px). Default 0.6 of the thickness (at least 2); a smaller one keeps concentric wavy rings apart' },
  { name: 'bars', type: 'number', default: '4', description: 'signal: how many bars' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Spring to new values; false, or the system\'s reduced motion, jumps' },
  { name: 'motionScheme', type: "'app' | 'standard' | 'expressive'", default: "'app'", description: "The spring (DefaultSpatial) of the app's motion scheme, or a pinned one; expressive overshoots like a real needle" },
]

const slots: SlotDef[] = [
  { name: 'value', scope: '{ value, displayValue, formatted, fraction, color, range }', description: 'Replaces the value text; displayValue and fraction follow the spring, range is the range the value is in' },
  { name: 'label', description: 'Replaces the label under the value (above a bar)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MGauge</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A value on a scale, for dashboards and engineering screens: an arc, a semicircle speedometer, a ring, a bar or
        a thermometer, and signal-strength bars. Not an M3 component, but built from M3's progress indicators: the same
        tonal track, 4dp gap, round caps and stop indicator, with M3 color roles for its ranges. The value springs to
        each new reading (reduced motion jumps), and screen readers get a <code>meter</code> with its value, unit and
        range.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Arc with thresholds"
      description="Ranges color the indicator by where the value is, or (rangeDisplay track) split the scale into tonal segments."
      :code="arcCode"
      :script="arcScript"
    >
      <div class="flex flex-wrap items-center gap-8">
        <MGauge :value="cpu" :ranges="temps" :ticks="5" :minor-ticks="3" unit="°C" label="CPU" />
        <MGauge :value="cpu" :ranges="temps" range-display="track" :size="160" unit="°C" label="CPU" />
        <MButton variant="tonal" icon="local_fire_department" @click="cpu = Math.round(20 + Math.random() * 80)">New reading</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Speedometer"
      description="A semicircle with a needle over colored zones; the expressive spring lets the needle overshoot a little."
      :code="speedCode"
      :script="speedScript"
    >
      <div class="flex flex-col items-center gap-4">
        <MGauge
          :value="speed" :max="240" variant="semicircle" indicator="needle"
          :ranges="zones" range-display="track" :ticks="8" :minor-ticks="1"
          unit="km/h" label="Speed" :size="260" motion-scheme="expressive"
        />
        <div class="flex gap-2">
          <MButton variant="tonal" icon="remove" @click="speed = Math.max(0, speed - 40)">Brake</MButton>
          <MButton icon="add" @click="speed = Math.min(240, speed + 40)">Accelerate</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Shapes"
      description="Fill and needle together, a semicircle, a ring, a custom 270° sweep with the M3 Expressive wave."
      :code="variantsCode"
      script="import { MGauge } from '@m3ui-vue/m3ui-vue'"
    >
      <div class="flex flex-wrap items-end justify-center gap-10">
        <MGauge :value="64" indicator="both" :ticks="4" label="Arc + needle" :size="180" />
        <MGauge :value="30" variant="semicircle" unit="%" label="Battery" color="tertiary" :size="180" />
        <MGauge :value="7400" :max="10000" variant="full" label="Steps" :size="160" />
        <MGauge :value="62" variant="arc" :start-angle="-135" :sweep="270" wavy label="Wavy" :size="160" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Bars, thermometer and signal"
      description="linear draws a bar (horizontal fills from the start side, so it mirrors in right-to-left pages); vertical with bulb is a thermometer; signal lights bars by level."
      :code="linearCode"
      :script="linearScript"
    >
      <div class="flex flex-wrap items-center justify-center gap-12">
        <div class="flex flex-col gap-6">
          <MGauge :value="64" variant="linear" :ranges="disk" :ticks="4" :minor-ticks="4" unit="%" label="Disk" :size="280" />
          <MGauge :value="64" variant="linear" :ranges="disk" range-display="track" unit="%" label="Disk (segments)" :size="280" />
          <MGauge :value="40" variant="linear" wavy label="Upload" unit="%" :size="280" />
          <div class="flex items-center gap-6">
            <MGauge :value="1" :max="4" variant="signal" label="Wi-Fi" :ranges="[{ to: 1, color: 'error' }, { color: 'primary' }]" />
            <MGauge :value="4" :max="4" variant="signal" label="5G" />
          </div>
        </div>
        <MGauge
          :value="body" :min="34" :max="42" variant="linear" orientation="vertical" bulb
          :ticks="4" :ranges="fever" unit="°C" label="Body" :size="200"
        />
        <MButton variant="tonal" @click="body = Math.round((35.5 + Math.random() * 4) * 10) / 10">Measure</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Live dashboard"
      description="Readings every 1.2s: each change springs from wherever the indicator is, so updates mid-flight stay smooth."
      :code="liveCode"
      :script="liveScript"
    >
      <div class="grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        <MCard variant="filled" class="flex flex-col items-center p-4">
          <MGauge :value="load" :ranges="temps" unit="%" label="Load" :size="160" />
        </MCard>
        <MCard variant="filled" class="flex flex-col items-center p-4">
          <MGauge
            :value="rpm" :max="7000" indicator="both" :ranges="rpmZones" range-display="track"
            :ticks="7" :tick-format="(v: number) => String(v / 1000)" label="RPM" :size="160"
          />
        </MCard>
        <MCard variant="filled" class="flex flex-col items-center p-4">
          <MGauge :value="memory" :max="16" variant="full" unit="GB" label="Memory" :size="150" color="tertiary" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom value"
      description="The #value slot gets the formatted value, the fraction shown and the current range."
      :code="slotCode"
      :script="slotScript"
    >
      <div class="flex flex-wrap items-center gap-10">
        <MGauge :value="budget" :max="2500" :format="eur" variant="full" :size="180" :ranges="spend" label="Spent">
          <template #value="{ formatted, fraction, range }">
            <div class="flex flex-col items-center gap-1">
              <MIcon :name="range?.label === 'Over' ? 'warning' : 'savings'" :size="20" />
              <span class="text-headline-small font-medium">{{ formatted }}</span>
              <span class="text-label-medium text-on-surface-variant">{{ Math.round(fraction * 100) }}% of budget</span>
            </div>
          </template>
        </MGauge>
        <MButton variant="tonal" icon="shopping_cart" @click="budget = Math.round(800 + Math.random() * 1800)">Shop</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Fills its container"
      description="size=&quot;fill&quot;: circular gauges and bars take their container's width and follow it as it resizes, so they fit any card or grid column. A vertical bar takes its container's height instead. Drag the slider to narrow the panel."
      :code="fillCode"
      :script="fillScript"
    >
      <div class="flex w-full flex-col gap-4">
        <MSlider v-model="panelWidth" :min="60" :max="100" :step="5" label="Panel width" show-value />
        <MCard variant="filled" class="flex gap-4 p-4" :style="{ width: `${panelWidth}%` }">
          <div class="grid min-w-0 flex-1 grid-cols-2 gap-4">
            <MGauge :value="72" size="fill" :ticks="4" unit="%" label="CPU" />
            <MGauge :value="11.2" :max="16" variant="full" size="fill" unit="GB" label="Memory" color="tertiary" />
            <MGauge :value="64" variant="linear" size="fill" unit="%" label="Disk" class="col-span-2" />
          </div>
          <div class="h-56 shrink-0">
            <MGauge :value="38.2" :min="34" :max="42" variant="linear" orientation="vertical" bulb size="fill" unit="°C" label="Body" />
          </div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Concentric rings"
      description="Three full wavy rings stacked in one spot, like activity rings: a smaller amplitude keeps the waves apart, and hideLabel leaves each label as the meter's accessible name only, with the legend beside them."
      :code="ringsCode"
      :script="ringsScript"
    >
      <div class="flex flex-wrap items-center justify-center gap-8">
        <div class="grid place-items-center">
          <MGauge
            :value="rings.move" :max="600" variant="full" wavy :amplitude="2" :thickness="14"
            :size="220" color="error" :show-value="false" label="Move, kcal" hide-label class="[grid-area:1/1]"
          />
          <MGauge
            :value="rings.exercise" :max="30" variant="full" wavy :amplitude="2" :thickness="14"
            :size="172" color="success" :show-value="false" label="Exercise, min" hide-label class="[grid-area:1/1]"
          />
          <MGauge
            :value="rings.stand" :max="12" variant="full" wavy :amplitude="2" :thickness="14"
            :size="124" color="info" :show-value="false" label="Stand, h" hide-label class="[grid-area:1/1]"
          />
        </div>
        <ul class="flex flex-col gap-2 text-body-large">
          <li class="flex items-center gap-2"><span class="size-3 rounded-full bg-error" />Move {{ rings.move }}/600 kcal</li>
          <li class="flex items-center gap-2"><span class="size-3 rounded-full bg-success" />Exercise {{ rings.exercise }}/30 min</li>
          <li class="flex items-center gap-2"><span class="size-3 rounded-full bg-info" />Stand {{ rings.stand }}/12 h</li>
          <li><MButton variant="tonal" icon="today" @click="nextDay">Next day</MButton></li>
        </ul>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MGauge" />
  </div>
</template>
