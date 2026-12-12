<script setup lang="ts">
import { MCalendar } from '@m3ui-vue/m3ui-vue'
import type { CalendarEvent } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import CalendarExpressiveDemo from '@/components/demos/CalendarExpressiveDemo.vue'

const calendarEvents: CalendarEvent[] = [
  { id: '1', title: 'Team Meeting', date: '2026-06-05', color: 'primary', icon: 'groups' },
  { id: '2', title: 'Release v2', date: '2026-06-12', color: 'success', icon: 'rocket_launch' },
  { id: '3', title: 'Code Review', date: '2026-06-18', color: 'tertiary', icon: 'code' },
  { id: '4', title: 'Bug Bash', date: '2026-06-25', color: 'error', icon: 'bug_report' },
]

const calendarProps: PropDef[] = [
  { name: 'events', type: 'CalendarEvent[]', default: '[]', description: 'Array of events to render on the grid (see the type below)' },
  { name: 'locale', type: 'string', description: "Locale for month/weekday names, via Intl.DateTimeFormat. Falls back to the app's configured locale (createM3UI({ locale })) — same pattern as MRelativeTime" },
  { name: 'todayLabel', type: 'string', description: "Label for the Today button — falls back to the locale's own string when unset" },
  { name: 'prevMonthLabel', type: 'string', description: "Aria label for the previous-month button — falls back to the locale's own string when unset" },
  { name: 'nextMonthLabel', type: 'string', description: "Aria label for the next button — falls back to the locale's own string when unset" },
  { name: 'variant', type: "'standard' | 'expressive'", default: "'standard'", description: 'expressive: tonal day tiles, today and the selected day as filled shapes (the selected one morphing in), the month sliding in on a spring' },
  { name: 'view', type: "'month' | 'week' | 'day' | 'agenda' | 'auto'", default: "'month'", description: 'The view; auto is the agenda when the calendar is compact (under 600px) and the month otherwise. v-model:view' },
  { name: 'views', type: 'CalendarView[]', default: "['month']", description: "Views offered in the header's switcher (none with one view)" },
  { name: 'date', type: 'string', description: 'A date in the period shown (YYYY-MM-DD), today by default. v-model:date follows navigation' },
  { name: 'selectedDate', type: 'string | null', description: 'The picked day (YYYY-MM-DD), whose #day-detail opens. v-model:selected-date' },
  { name: 'maxEvents', type: 'number', default: '2', description: 'Events shown in a month cell before a "+N" pill (which emits moreClick)' },
  { name: 'density', type: "'events' | 'count'", default: "'events'", description: 'count: month cells show how many events a day has (#count to draw more, like "12 · 38 p.") instead of the pills' },
  { name: 'loadTone', type: 'boolean', default: 'false', description: 'Tint each month cell by how many events it has against the busiest day shown, to spot loaded days' },
  { name: 'weekStartsOn', type: '0 | 1', default: '1', description: 'First day of the week: 0 = Sunday, 1 = Monday' },
  { name: 'startHour', type: 'number', default: '7', description: 'Week/day views: first hour shown' },
  { name: 'endHour', type: 'number', default: '22', description: 'Week/day views: hour the grid ends at' },
  { name: 'hourHeight', type: 'number', default: '56', description: 'Week/day views: height of an hour, in px' },
  { name: 'maxColumns', type: 'number', description: 'Week/day views: more overlapping events than this become one group block ("4 events · 21:00") that emits moreClick' },
  { name: 'detail', type: "'auto' | 'side' | 'sheet'", default: "'auto'", description: 'Where the day detail opens: a side panel, a bottom sheet, or auto (side panel from 840px wide)' },
]

const calendarSlots: SlotDef[] = [
  { name: '#event', scope: '{ event, view }', description: "An event's content: a month pill, a week/day block, an agenda row" },
  { name: '#count', scope: '{ date, events }', description: "A day's content with density=\"count\" (the number of events by default)" },
  { name: '#day-detail', scope: '{ date, events, close }', description: "The selected day's detail: a side panel when there's room, a bottom sheet on a phone" },
]

const calendarEventsTable: EventDef[] = [
  { name: 'dateClick', payload: 'string (YYYY-MM-DD)', description: 'Emitted when an empty part of a day cell is clicked' },
  { name: 'eventClick', payload: 'CalendarEvent', description: 'Emitted when an event is clicked' },
  { name: 'moreClick', payload: '(date: string, events: CalendarEvent[])', description: 'A day\'s "+N" pill, or a week/day group of overlapping events, was clicked (it also selects the day)' },
  { name: 'rangeChange', payload: '{ start, end }', description: 'The days on screen changed (on mount too), inclusive YYYY-MM-DD: fetch just those' },
  { name: 'update:view', payload: 'CalendarView', description: 'The view changed (the switcher, a day header in the week view)' },
  { name: 'update:date', payload: 'string', description: 'Navigation changed the date shown' },
  { name: 'update:selectedDate', payload: 'string | null', description: 'A day was picked, or its detail closed' },
]

const calendarTypes: TypeDef[] = [
  {
    name: 'CalendarEvent',
    fields: [
      { name: 'id', type: 'string | number', required: true, description: 'Unique identifier' },
      { name: 'title', type: 'string', required: true, description: 'Event label' },
      { name: 'date', type: 'string', required: true, description: 'ISO date, YYYY-MM-DD' },
      { name: 'start', type: 'string', description: 'Start time on its day (21:00), or a full datetime. Without one it is an all-day event' },
      { name: 'end', type: 'string', description: 'End time or datetime, exclusive; an hour after the start by default' },
      { name: 'allDay', type: 'boolean', description: 'All day, even with a start time' },
      { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info' | 'neutral'", description: 'Its tone (a status: confirmed, seated, cancelled…) — defaults to primary' },
      { name: 'icon', type: 'string', description: 'Material Symbol icon shown before the title' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCalendar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A calendar of events: a month grid with color-coded, clickable events, week and day views with events at
        their times, and an agenda list. It tells the app which days are on screen, opens a day's detail beside it
        (or in a bottom sheet on a phone), and has an Expressive variant.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Calendar with Events"
      description="Monthly calendar view with color-coded events and icons. Month/weekday names follow the app's configured locale automatically (try the language switcher)."
      :code="`<MCalendar :events=&quot;events&quot; />`"
      :script="`import { MCalendar } from '@m3ui-vue/m3ui-vue'
import type { CalendarEvent } from '@m3ui-vue/m3ui-vue'

const events: CalendarEvent[] = [
  { id: '1', title: 'Team Meeting', date: '2026-06-05', color: 'primary', icon: 'groups' },
  { id: '2', title: 'Release v2', date: '2026-06-12', color: 'success', icon: 'rocket_launch' },
  { id: '3', title: 'Code Review', date: '2026-06-18', color: 'tertiary', icon: 'code' },
  { id: '4', title: 'Bug Bash', date: '2026-06-25', color: 'error', icon: 'bug_report' },
]`"
    >
      <div class="w-full">
        <MCalendar :events="calendarEvents" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive, Views and Day Detail"
      description="A restaurant's bookings. view=&quot;auto&quot; shows the month, or the agenda when the frame is phone-sized; the switcher offers week and day too, where overlapping bookings sit side by side and a busier slot folds into one block (maxColumns). Pick a day for its detail: beside the calendar when there's room, a bottom sheet on a phone. Count density with #count, the load tone, and range-change to fetch only the days on screen."
      :code="`<MCalendar
  v-model:view=&quot;view&quot;
  v-model:selected-date=&quot;selected&quot;
  variant=&quot;expressive&quot;
  :views=&quot;['month', 'week', 'day', 'agenda']&quot;
  :events=&quot;bookings&quot;
  :density=&quot;density&quot;
  load-tone
  :max-events=&quot;2&quot;
  :max-columns=&quot;3&quot;
  :start-hour=&quot;12&quot;
  :end-hour=&quot;24&quot;
  @range-change=&quot;fetchBookings&quot;
>
  <template #count=&quot;{ events }&quot;>
    <span class=&quot;text-title-medium font-medium&quot;>{{ events.length }}</span>
    <span class=&quot;text-label-small text-on-surface-variant&quot;> · {{ people(events) }} p.</span>
  </template>

  <template #day-detail=&quot;{ events }&quot;>
    <div v-for=&quot;e in events&quot; :key=&quot;e.id&quot; class=&quot;flex items-center gap-3 rounded-2xl bg-surface-container-high p-3&quot;>
      <span class=&quot;text-title-medium&quot;>{{ e.start }}</span>
      <span class=&quot;flex-1 truncate&quot;>{{ e.title }} · {{ e.people }} p.</span>
      <MChip type=&quot;assist&quot;>{{ e.status }}</MChip>
    </div>
  </template>
</MCalendar>`"
      :script="`import { ref } from 'vue'
import { MCalendar, MChip } from '@m3ui-vue/m3ui-vue'
import type { CalendarEvent, CalendarRange } from '@m3ui-vue/m3ui-vue'

type Booking = CalendarEvent & { people: number; status: string }

const view = ref('auto')
const selected = ref<string | null>(null)
const density = ref<'events' | 'count'>('events')
const bookings = ref<Booking[]>([])

// The days on screen: fetch just those
async function fetchBookings({ start, end }: CalendarRange) {
  bookings.value = await api.bookings({ from: start, to: end })
}

const people = (events: Booking[]) => events.reduce((n, b) => n + b.people, 0)`"
    >
      <CalendarExpressiveDemo />
    </ComponentDemo>

    <ComponentDemo
      title="Custom Labels"
      description="Override the Today button text and prev/next-month aria labels independently of the active locale."
      :code="`<MCalendar
  :events=&quot;events&quot;
  today-label=&quot;Jump to today&quot;
  prev-month-label=&quot;Go back a month&quot;
  next-month-label=&quot;Go forward a month&quot;
/>`"
      :script="`import { MCalendar } from '@m3ui-vue/m3ui-vue'
import type { CalendarEvent } from '@m3ui-vue/m3ui-vue'

const events: CalendarEvent[] = [
  { id: '1', title: 'Team Meeting', date: '2026-06-05', color: 'primary', icon: 'groups' },
  { id: '2', title: 'Release v2', date: '2026-06-12', color: 'success', icon: 'rocket_launch' },
  { id: '3', title: 'Code Review', date: '2026-06-18', color: 'tertiary', icon: 'code' },
  { id: '4', title: 'Bug Bash', date: '2026-06-25', color: 'error', icon: 'bug_report' },
]`"
    >
      <div class="w-full">
        <MCalendar
          :events="calendarEvents"
          today-label="Jump to today"
          prev-month-label="Go back a month"
          next-month-label="Go forward a month"
        />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="calendarProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="calendarSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="calendarEventsTable" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="calendarTypes" />

    <ComponentPager current="MCalendar" />
  </div>
</template>
