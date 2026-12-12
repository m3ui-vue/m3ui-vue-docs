<script setup lang="ts">
import { ref } from 'vue'
import { MSlotPicker, MButton, MCard } from '@m3ui-vue/m3ui-vue'
import type { SlotValue, SlotEntry } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const pad = (n: number) => String(n).padStart(2, '0')
const key = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

// Weekdays for the next six weeks: mornings and afternoons, a few times already booked
const hours: Record<string, SlotEntry[]> = {}
for (let i = 0; i < 42; i++) {
  const d = new Date()
  d.setDate(d.getDate() + i)
  if (d.getDay() === 0 || d.getDay() === 6) continue
  hours[key(d)] = [
    { from: '09:00', to: '12:00' },
    { from: '14:00', to: '17:30' },
    { time: i % 3 ? '10:00' : '15:00', booked: true },
    { time: '11:30', booked: i % 2 === 0 },
  ]
}
const meeting = ref<SlotValue | null>(null)

// A clinic's API: answers after a moment, fewer times late in the week
function fetchTimes(date: string): Promise<SlotEntry[]> {
  const day = new Date(`${date}T00:00:00`).getDay()
  return new Promise((resolve) => setTimeout(() => {
    if (day === 0) resolve([])
    else resolve(day >= 4 ? ['08:30', '09:15', '16:00'] : [{ from: '08:30', to: '13:00' }])
  }, 700))
}
const visit = ref<SlotValue | null>(null)

const call = ref<SlotValue | null>(null)
const confirmed = ref('')
function confirm() {
  if (call.value) confirmed.value = `Booked for ${call.value.date} at ${call.value.time}`
}

const props: PropDef[] = [
  { name: 'modelValue', type: '{ date, time } | null', default: 'null', description: 'The picked slot: the day (YYYY-MM-DD) and its start (HH:mm), v-model' },
  { name: 'availability', type: 'Record<string, SlotEntry[]> | (date) => SlotEntry[] | Promise<SlotEntry[]>', description: "Each day's slots. An entry is a start time ('09:30'), a slot ({ time, booked?, disabled?, label?, data? }) or a range ({ from, to }) split into slots. With a record, days without a free slot can't be picked; a function may return a promise (loading state meanwhile)" },
  { name: 'duration', type: 'number', default: '30', description: 'Slot length in minutes: splits ranges, shown beside the date and in showEndTime' },
  { name: 'interval', type: 'number', default: 'duration', description: 'Minutes between slot starts when splitting a range' },
  { name: 'timezone', type: 'string', default: "the device's", description: 'IANA zone the times are in, shown above them with its offset' },
  { name: 'showTimezone', type: 'boolean', default: 'true', description: 'Shows the time zone line' },
  { name: 'showEndTime', type: 'boolean', default: 'false', description: 'Shows each slot as start – end' },
  { name: 'calendar', type: "'month' | 'strip'", default: "'month'", description: "The date picker's month grid, or a strip of days paged a week at a time" },
  { name: 'stripDays', type: 'number', default: '7', description: 'Days in the strip' },
  { name: 'min', type: 'string', default: 'today', description: 'First bookable day' },
  { name: 'max', type: 'string', description: 'Last bookable day' },
  { name: 'selectableDates', type: '(date) => boolean', description: 'Days that can be picked, on top of min/max; the way to disable days with a function availability' },
  { name: 'hidePast', type: 'boolean', default: 'true', description: "Hides today's times that have already started" },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Shows the loading state whatever availability does' },
  { name: 'hour12', type: 'boolean', default: "the locale's", description: '12-hour clock' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Nothing can be picked' },
  { name: 'locale', type: 'string', default: "the app's", description: 'BCP 47 language for dates and times' },
]

const slots: SlotDef[] = [
  { name: 'timezone', description: 'Replaces the time zone line, e.g. with an MTimezoneSelect', scope: '{ zone, label }' },
  { name: 'time', description: "Replaces a time button's content", scope: '{ item, selected, label, end }' },
  { name: 'empty', description: 'Replaces the "no times" message', scope: '{ date }' },
  { name: 'footer', description: 'Under the times, e.g. a confirm button', scope: '{ date, time }' },
]

const events: EventDef[] = [
  { name: 'update:modelValue', payload: '{ date, time }', description: 'A time was picked' },
  { name: 'date-change', payload: 'string', description: 'A day was picked (before any time)' },
  { name: 'month-change', payload: 'string', description: 'The month on view moved (YYYY-MM), to fetch its availability' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSlotPicker</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An appointment picker in the manner of Calendly or a clinic's booking page: a calendar and the free times of the
        chosen day, with the slot length and the time zone they're in. Booked times stay visible but struck through, and
        today's past times are left out. Narrower than about 42rem (its own width, not the window's) the times stack
        under the calendar. Arrow keys move between days and between times.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Book a meeting"
      description="A record of ranges split into 30-minute slots. Weekends have no entries, so they can't be picked; a few times are already booked."
      :code="`<template>
  <MSlotPicker v-model=&quot;meeting&quot; :availability=&quot;hours&quot; class=&quot;w-full&quot; />
  <p>{{ meeting ? \`\${meeting.date} at \${meeting.time}\` : 'Nothing picked yet' }}</p>
</template>`"
      :script="`import { ref } from 'vue'
import { MSlotPicker } from '@m3ui-vue/m3ui-vue'
import type { SlotValue, SlotEntry } from '@m3ui-vue/m3ui-vue'

const pad = (n: number) => String(n).padStart(2, '0')
const key = (d: Date) => \`\${d.getFullYear()}-\${pad(d.getMonth() + 1)}-\${pad(d.getDate())}\`

// Weekdays for the next six weeks: mornings and afternoons, a few times already booked
const hours: Record<string, SlotEntry[]> = {}
for (let i = 0; i < 42; i++) {
  const d = new Date()
  d.setDate(d.getDate() + i)
  if (d.getDay() === 0 || d.getDay() === 6) continue
  hours[key(d)] = [
    { from: '09:00', to: '12:00' },
    { from: '14:00', to: '17:30' },
    { time: i % 3 ? '10:00' : '15:00', booked: true },
    { time: '11:30', booked: i % 2 === 0 },
  ]
}
const meeting = ref<SlotValue | null>(null)`"
    >
      <div class="flex w-full flex-col gap-4">
        <MSlotPicker v-model="meeting" :availability="hours" class="w-full" />
        <p class="text-body-medium text-on-surface-variant">{{ meeting ? `${meeting.date} at ${meeting.time}` : 'Nothing picked yet' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A strip of days, times from an API"
      description="calendar=&quot;strip&quot; shows a week at a time. The availability function returns a promise, so each day shows a loading state first; Sundays come back empty. 45-minute visits with their end times, in a fixed time zone."
      :code="`<MSlotPicker
  v-model=&quot;visit&quot;
  :availability=&quot;fetchTimes&quot;
  calendar=&quot;strip&quot;
  :duration=&quot;45&quot;
  show-end-time
  timezone=&quot;Europe/Madrid&quot;
  class=&quot;w-full&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MSlotPicker } from '@m3ui-vue/m3ui-vue'
import type { SlotValue, SlotEntry } from '@m3ui-vue/m3ui-vue'

// A clinic's API: answers after a moment, fewer times late in the week
function fetchTimes(date: string): Promise<SlotEntry[]> {
  const day = new Date(\`\${date}T00:00:00\`).getDay()
  return new Promise((resolve) => setTimeout(() => {
    if (day === 0) resolve([])
    else resolve(day >= 4 ? ['08:30', '09:15', '16:00'] : [{ from: '08:30', to: '13:00' }])
  }, 700))
}
const visit = ref<SlotValue | null>(null)`"
    >
      <MSlotPicker
        v-model="visit"
        :availability="fetchTimes"
        calendar="strip"
        :duration="45"
        show-end-time
        timezone="Europe/Madrid"
        class="w-full"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Phone-sized, with a confirm button"
      description="In a narrow card the times stack under the calendar. The footer slot gets the picked time."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-sm p-4&quot;>
  <MSlotPicker v-model=&quot;call&quot; :availability=&quot;hours&quot; :duration=&quot;60&quot; :interval=&quot;30&quot;>
    <template #footer=&quot;{ time }&quot;>
      <MButton :disabled=&quot;!time&quot; class=&quot;self-end&quot; @click=&quot;confirm&quot;>Confirm</MButton>
    </template>
  </MSlotPicker>
  <p v-if=&quot;confirmed&quot; class=&quot;mt-3 text-body-medium text-primary&quot;>{{ confirmed }}</p>
</MCard>`"
      :script="`import { ref } from 'vue'
import { MSlotPicker, MButton, MCard } from '@m3ui-vue/m3ui-vue'
import type { SlotValue } from '@m3ui-vue/m3ui-vue'

// hours: as in the first demo
const call = ref<SlotValue | null>(null)
const confirmed = ref('')
function confirm() {
  if (call.value) confirmed.value = \`Booked for \${call.value.date} at \${call.value.time}\`
}`"
    >
      <MCard variant="outlined" class="w-full max-w-sm p-4">
        <MSlotPicker v-model="call" :availability="hours" :duration="60" :interval="30">
          <template #footer="{ time }">
            <MButton :disabled="!time" class="self-end" @click="confirm">Confirm</MButton>
          </template>
        </MSlotPicker>
        <p v-if="confirmed" class="mt-3 text-body-medium text-primary">{{ confirmed }}</p>
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MSlotPicker" />
  </div>
</template>
