<script setup lang="ts">
import { computed, ref } from 'vue'
import { MThermostatDial, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, ThermostatMode } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// ── Modes ──
const target = ref(22)
const mode = ref<ThermostatMode>('heat')
const modes: ButtonGroupOption<ThermostatMode>[] = [
  { value: 'heat', label: 'Heat', icon: 'local_fire_department' },
  { value: 'cool', label: 'Cool', icon: 'ac_unit' },
  { value: 'auto', label: 'Auto', icon: 'hdr_auto' },
  { value: 'off', label: 'Off', icon: 'power_settings_new' },
]
const log = ref<string[]>([])
function saved(v: number) {
  log.value = [`PUT /api/thermostat {"target": ${v}}`, ...log.value].slice(0, 3)
}
const modesCode = `<template>
  <div class="flex flex-col items-center gap-6">
    <MThermostatDial v-model="target" :current="19.5" :mode="mode" @change="saved" />
    <MButtonGroup v-model="mode" :options="modes" variant="connected" aria-label="Mode" />
  </div>
</template>`
const modesScript = `import { ref } from 'vue'
import { MThermostatDial, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, ThermostatMode } from '@m3ui-vue/m3ui-vue'

const target = ref(22)
const mode = ref<ThermostatMode>('heat')
const modes: ButtonGroupOption<ThermostatMode>[] = [
  { value: 'heat', label: 'Heat', icon: 'local_fire_department' },
  { value: 'cool', label: 'Cool', icon: 'ac_unit' },
  { value: 'auto', label: 'Auto', icon: 'hdr_auto' },
  { value: 'off', label: 'Off', icon: 'power_settings_new' },
]
// change fires once a drag ends (or after a key / wheel step): save there
function saved(v: number) { /* PUT /api/thermostat */ }`

// ── Fahrenheit, flat ──
const f = ref(68)
const fCode = `<template>
  <div class="flex flex-wrap items-center justify-center gap-8">
    <MThermostatDial v-model="f" unit="fahrenheit" :min="50" :max="90" :step="1" :current="72" mode="auto" :size="220" />
    <MThermostatDial v-model="f" unit="fahrenheit" :min="50" :max="90" :step="1" :current="72" mode="auto" variant="flat" :size="220" />
  </div>
</template>`

// ── Custom center ──
const fan = ref(3)
const centerCode = `<template>
  <MThermostatDial v-model="fan" :min="0" :max="5" :step="1" mode="cool" cool-color="tertiary" :size="220" label="Fan speed">
    <template #center="{ value }">
      <span class="text-label-large">Fan</span>
      <span class="text-display-small">{{ value === 0 ? 'Off' : value }}</span>
    </template>
  </MThermostatDial>
</template>`

const indoor = computed(() => (mode.value === 'off' ? 'System off' : `Indoor 19.5 °C`))

const props: PropDef[] = [
  { name: 'modelValue', type: 'number', description: 'The target temperature (v-model), in unit.' },
  { name: 'current', type: 'number | null', default: 'null', description: 'The measured temperature: a dot on the ring and a line under the target.' },
  { name: 'mode', type: "'heat' | 'cool' | 'auto' | 'off'", default: "'heat'", description: 'Auto heats or cools toward the target from current; off greys the ring (the dial still turns).' },
  { name: 'min', type: 'number', default: '10', description: 'Lowest target.' },
  { name: 'max', type: 'number', default: '32', description: 'Highest target.' },
  { name: 'step', type: 'number', default: '0.5', description: 'Step the target snaps to (and how many decimals it shows).' },
  { name: 'unit', type: "'celsius' | 'fahrenheit'", default: "'celsius'", description: 'The unit the values are in, formatted with Intl in the app\'s language.' },
  { name: 'size', type: 'number', default: '280', description: 'Diameter in px.' },
  { name: 'variant', type: "'wavy' | 'flat'", default: "'wavy'", description: 'The active track: M3 Expressive\'s wave, or a plain arc.' },
  { name: 'heatColor', type: 'color role', default: "'warning'", description: 'Color role while heating.' },
  { name: 'coolColor', type: 'color role', default: "'info'", description: 'Color role while cooling.' },
  { name: 'autoColor', type: 'color role', default: "'primary'", description: 'Color role in auto when neither heating nor cooling.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Read-only, greyed.' },
  { name: 'label', type: 'string', description: 'Accessible name; defaults to the locale\'s "Target temperature".' },
  { name: 'locale', type: 'string', description: 'BCP-47 tag for the numbers; defaults to the app\'s locale.' },
]
const slots: SlotDef[] = [
  { name: 'center', scope: '{ value, formatted, mode, activeMode, current }', description: 'Replaces the text in the middle.' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number', description: 'The new target, while dragging and on every key or wheel step.' },
  { name: 'change', payload: 'number', description: 'The target once a drag ends, or after a key or wheel step: the moment to save it.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MThermostatDial</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A smart thermostat's dial. Drag around the ring, turn the mouse wheel over it or use the arrow keys to set the
        target; the current temperature sits on the ring as a dot. Each mode has its own color, and the shape behind the
        number morphs with it: a sun to heat, a flower to cool. Not an M3 component, but built from M3 parts: a wavy
        Expressive track, the slider's narrow handle with gaps around it, and an <code>MShape</code>. Numbers and units
        follow the app's language.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Heat, cool, auto, off"
      description="Auto heats or cools toward the target from the current temperature, and takes that color. The value springs from step to step; change fires once a drag ends."
      :code="modesCode"
      :script="modesScript"
    >
      <div class="flex flex-col items-center gap-6">
        <MThermostatDial v-model="target" :current="19.5" :mode="mode" @change="saved" />
        <MButtonGroup v-model="mode" :options="modes" variant="connected" aria-label="Mode" />
        <div class="w-full max-w-md rounded-2xl bg-surface-container px-4 py-3 font-mono text-body-small text-on-surface-variant">
          <div>{{ indoor }} · target {{ target }} °C</div>
          <div v-for="(l, i) in log" :key="i">{{ l }}</div>
          <div v-if="!log.length">Drag the ring, scroll over it or use the arrow keys</div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Fahrenheit, wavy or flat"
      description="unit formats °F; whole-degree steps show no decimals. variant flat draws a plain arc."
      :code="fCode"
    >
      <div class="flex flex-wrap items-center justify-center gap-8">
        <MThermostatDial v-model="f" unit="fahrenheit" :min="50" :max="90" :step="1" :current="72" mode="auto" :size="220" />
        <MThermostatDial v-model="f" unit="fahrenheit" :min="50" :max="90" :step="1" :current="72" mode="auto" variant="flat" :size="220" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own center"
      description="The center slot takes over the middle: here the dial is a fan speed knob."
      :code="centerCode"
    >
      <div class="flex justify-center">
        <MThermostatDial v-model="fan" :min="0" :max="5" :step="1" mode="cool" cool-color="tertiary" :size="220" label="Fan speed">
          <template #center="{ value }">
            <span class="text-label-large">Fan</span>
            <span class="text-display-small">{{ value === 0 ? 'Off' : value }}</span>
          </template>
        </MThermostatDial>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MThermostatDial" />
  </div>
</template>
