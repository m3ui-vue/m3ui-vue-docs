<script setup lang="ts">
import { computed, ref } from 'vue'
import { MWeatherStrip, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, WeatherDay, WeatherHour } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// Made-up forecast starting at the current hour
const start = new Date()
start.setMinutes(0, 0, 0)
const icons = ['sunny', 'sunny', 'partly_cloudy_day', 'cloud', 'rainy', 'rainy', 'thunderstorm', 'cloud', 'partly_cloudy_day', 'sunny', 'bedtime', 'bedtime']
const hours: WeatherHour[] = Array.from({ length: 24 }, (_, i) => ({
  time: new Date(start.getTime() + i * 3600_000),
  icon: icons[i % icons.length]!,
  temp: Math.round(18 + 6 * Math.sin((i - 2) / 4)),
  precip: [0, 0, 10, 20, 60, 80, 90, 40, 20, 0, 0, 0][i % 12],
}))
const day = (i: number) => new Date(start.getTime() + i * 86_400_000)
const days: WeatherDay[] = [
  { date: day(0), icon: 'partly_cloudy_day', condition: 'Partly cloudy', min: 12, max: 24, precip: 20 },
  { date: day(1), icon: 'rainy', condition: 'Rain', min: 14, max: 19, precip: 80 },
  { date: day(2), icon: 'thunderstorm', condition: 'Thunderstorms', min: 16, max: 22, precip: 90 },
  { date: day(3), icon: 'cloud', condition: 'Cloudy', min: 11, max: 17 },
  { date: day(4), icon: 'sunny', condition: 'Sunny', min: 9, max: 21 },
  { date: day(5), icon: 'sunny', condition: 'Sunny', min: 13, max: 27 },
  { date: day(6), icon: 'air', condition: 'Windy', min: 6, max: 14, precip: 30 },
]

// ── Hourly, pickable ──
const picked = ref(0)
const pickedHour = computed(() => hours[picked.value]!)
const hourlyCode = `<template>
  <MWeatherStrip :hours="hours" selectable v-model:selected="picked" />
  <p>{{ pickedHour.temp }}° at {{ pickedHour.time.toLocaleTimeString([], { hour: 'numeric' }) }}</p>
</template>`
const hourlyScript = `import { computed, ref } from 'vue'
import { MWeatherStrip } from '@m3ui-vue/m3ui-vue'
import type { WeatherHour } from '@m3ui-vue/m3ui-vue'

const hours: WeatherHour[] = [
  { time: new Date('2026-12-12T14:00'), icon: 'sunny', temp: 21, precip: 0 },
  { time: new Date('2026-12-12T15:00'), icon: 'rainy', condition: 'Rain', temp: 19, precip: 60 },
  // …
]
const picked = ref(0)
const pickedHour = computed(() => hours[picked.value])`

// ── Daily ──
const unit = ref<'celsius' | 'fahrenheit'>('celsius')
const units: ButtonGroupOption<'celsius' | 'fahrenheit'>[] = [{ value: 'celsius', label: '°C' }, { value: 'fahrenheit', label: '°F' }]
const dailyCode = `<template>
  <MButtonGroup v-model="unit" :options="units" variant="connected" size="xs" aria-label="Units" />
  <MWeatherStrip :days="days" :current="17" :display-unit="unit" />
</template>`
const dailyScript = `import { ref } from 'vue'
import { MWeatherStrip, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { WeatherDay } from '@m3ui-vue/m3ui-vue'

const days: WeatherDay[] = [
  { date: new Date('2026-12-12'), icon: 'partly_cloudy_day', condition: 'Partly cloudy', min: 12, max: 24, precip: 20 },
  { date: new Date('2026-12-13'), icon: 'rainy', condition: 'Rain', min: 14, max: 19, precip: 80 },
  // …
]
// Temperatures are given in °C (unit) and shown in °F on demand
const unit = ref<'celsius' | 'fahrenheit'>('celsius')
const units = [{ value: 'celsius', label: '°C' }, { value: 'fahrenheit', label: '°F' }]`

// ── Both, in a card ──
const bothCode = `<template>
  <section class="rounded-[32px] bg-surface-container px-2 py-4">
    <MWeatherStrip :hours="hours.slice(0, 12)" :days="days.slice(0, 5)" :current="17" :bar-colors="['secondary', 'error']" />
  </section>
</template>`

const props: PropDef[] = [
  { name: 'hours', type: 'WeatherHour[]', description: 'The hourly strip (scrolls sideways).' },
  { name: 'days', type: 'WeatherDay[]', description: 'The daily list; every day\'s bar is drawn on one shared scale.' },
  { name: 'unit', type: "'celsius' | 'fahrenheit'", default: "'celsius'", description: 'The unit the temperatures are given in.' },
  { name: 'displayUnit', type: "'celsius' | 'fahrenheit'", description: 'The unit to show them in (converted); defaults to unit.' },
  { name: 'current', type: 'number | null', default: 'null', description: 'The temperature now: a dot on the first day\'s bar.' },
  { name: 'startsNow', type: 'boolean', default: 'true', description: 'The first hour reads "Now" (unless it has a label).' },
  { name: 'precipThreshold', type: 'number', default: '30', description: 'Chances of precipitation below this (%) are left out; 0 shows them all.' },
  { name: 'selectable', type: 'boolean', default: 'false', description: 'The hours become a listbox you pick from (click or arrow keys).' },
  { name: 'selected', type: 'number', default: '0', description: 'The picked hour (v-model:selected).' },
  { name: 'barColors', type: '[string, string]', default: "['tertiary', 'primary']", description: 'The bars\' colors, cold to warm: M3 roles or CSS colors.' },
  { name: 'timeZone', type: 'string', description: 'Time zone for times and weekdays (Intl).' },
  { name: 'locale', type: 'string', description: 'BCP-47 tag for times and numbers; defaults to the app\'s locale.' },
  { name: 'hoursLabel', type: 'string', description: 'Accessible name of the strip; defaults to "Hourly forecast".' },
  { name: 'daysLabel', type: 'string', description: 'Accessible name of the list; defaults to "Daily forecast".' },
]
const f = (name: string, type: string, description: string, required = false) => ({ name, type, description, required })
const types: TypeDef[] = [
  {
    name: 'WeatherHour',
    description: 'An hour of the strip.',
    fields: [
      f('time', 'Date | number | string', 'When; formatted as an hour in the app\'s language. Ignored with label.'),
      f('label', 'string', 'Text instead of the formatted time.'),
      f('icon', 'string', 'Material Symbols icon of the condition.', true),
      f('condition', 'string', 'The condition in words, read out instead of the icon.'),
      f('temp', 'number', 'Temperature, in unit.', true),
      f('precip', 'number', 'Chance of precipitation, 0–100.'),
    ],
  },
  {
    name: 'WeatherDay',
    description: 'A day of the list.',
    fields: [
      f('date', 'Date | number | string', 'The day; a short weekday, the first one reads "Today". Ignored with label.'),
      f('label', 'string', 'Text instead of the formatted day.'),
      f('icon', 'string', 'Material Symbols icon of the condition.', true),
      f('condition', 'string', 'The condition in words, read out instead of the icon.'),
      f('min', 'number', 'Low, in unit.', true),
      f('max', 'number', 'High, in unit.', true),
      f('precip', 'number', 'Chance of precipitation, 0–100.'),
    ],
  },
]
const events: EventDef[] = [
  { name: 'update:selected', payload: 'number', description: 'The index of the hour picked (with selectable).' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MWeatherStrip</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A forecast the way weather apps show it: an hourly strip that scrolls sideways (time, icon, temperature, chance
        of rain), and a daily list with low–high bars. The bars share one scale across all the days, so a warm day sits
        further along than a cold one, and their colors follow the temperature. Times, weekdays and numbers follow the
        app's language, and °C / °F convert. Not an M3 component; built from M3 colors, type and shapes.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Hourly, pickable"
      description="With selectable the hours become a listbox: click one or use the arrow keys, and the picked hour scrolls into view."
      :code="hourlyCode"
      :script="hourlyScript"
    >
      <div class="flex min-w-0 flex-col gap-3">
        <MWeatherStrip :hours="hours" selectable v-model:selected="picked" />
        <p class="px-2 text-body-medium text-on-surface-variant">
          {{ pickedHour.temp }}° at {{ (pickedHour.time as Date).toLocaleTimeString([], { hour: 'numeric' }) }}
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Daily ranges on one scale"
      description="The dot on today's bar is the current temperature. displayUnit converts the given °C to °F."
      :code="dailyCode"
      :script="dailyScript"
    >
      <div class="flex max-w-lg flex-col gap-3">
        <MButtonGroup v-model="unit" :options="units" variant="connected" size="xs" aria-label="Units" class="self-end" />
        <MWeatherStrip :days="days" :current="17" :display-unit="unit" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Both, in a card"
      description="Give hours and days together for the strip above the list; barColors recolors the ranges."
      :code="bothCode"
    >
      <section class="max-w-lg rounded-[32px] bg-surface-container px-2 py-4">
        <MWeatherStrip :hours="hours.slice(0, 12)" :days="days.slice(0, 5)" :current="17" :bar-colors="['secondary', 'error']" />
      </section>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MWeatherStrip" />
  </div>
</template>
