<script setup lang="ts">
// Docs-only: MCalendar's views, density and day detail on a restaurant's bookings, inside a resizable frame so
// view="auto" (agenda on a phone) and the detail's side panel / bottom sheet can be seen switching
import { computed, ref } from 'vue'
import { MCalendar, MSegmentedButton, MSwitch, MChip, MIcon } from '@m3ui-vue/m3ui-vue'
import type { CalendarEvent, CalendarRange, CalendarEventColor } from '@m3ui-vue/m3ui-vue'
import AdaptiveFrame from './AdaptiveFrame.vue'

type Booking = CalendarEvent & { people: number; table: string; status: string }

const STATUS: { status: string; color: CalendarEventColor }[] = [
  { status: 'Confirmed', color: 'success' },
  { status: 'Seated', color: 'primary' },
  { status: 'Pending', color: 'warning' },
  { status: 'Cancelled', color: 'neutral' },
]
const NAMES = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elena', 'Facu', 'Gala', 'Hugo', 'Inés', 'Juan', 'Lola', 'Mateo']

// Bookings around today, the same on every visit (a small seeded generator), more on Fridays and Saturdays
function seeded(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
}
const rand = seeded(42)
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const bookings: Booking[] = []
const today = new Date()
for (let off = -40; off <= 40; off++) {
  const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + off)
  const weekend = d.getDay() === 5 || d.getDay() === 6
  const n = Math.floor(rand() * (weekend ? 9 : 4))
  for (let i = 0; i < n; i++) {
    const hour = rand() < 0.4 ? 13 + Math.floor(rand() * 2) : 20 + Math.floor(rand() * 3)
    const min = rand() < 0.5 ? '00' : '30'
    const s = STATUS[Math.floor(rand() * (off < 0 ? 2 : 4))]!
    bookings.push({
      id: `${off}-${i}`,
      title: NAMES[Math.floor(rand() * NAMES.length)]!,
      date: iso(d),
      start: `${hour}:${min}`,
      end: `${hour + 1}:${min}`,
      color: s.color,
      status: s.status,
      people: 2 + Math.floor(rand() * 7),
      table: `T${1 + Math.floor(rand() * 14)}`,
    })
  }
}
bookings.push({ id: 'holiday', title: 'Private event', date: iso(new Date(today.getFullYear(), today.getMonth(), 24)), color: 'tertiary', icon: 'celebration', status: 'Confirmed', people: 40, table: 'All' })

const variant = ref<'standard' | 'expressive'>('expressive')
const density = ref<'events' | 'count'>('events')
const loadTone = ref(true)
const view = ref<'auto' | 'month' | 'week' | 'day' | 'agenda'>('auto')
const selected = ref<string | null>(null)
const range = ref<CalendarRange | null>(null)
const people = (events: CalendarEvent[]) => (events as Booking[]).reduce((n, b) => n + (b.status === 'Cancelled' ? 0 : b.people), 0)
const asBooking = (e: CalendarEvent) => e as Booking
const loaded = computed(() => (range.value ? bookings.filter((b) => b.date >= range.value!.start && b.date <= range.value!.end).length : 0))
</script>

<template>
  <div class="flex w-full min-w-0 flex-col gap-4">
    <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
      <MSegmentedButton
        v-model="variant"
        :options="[{ value: 'standard', label: 'Standard' }, { value: 'expressive', label: 'Expressive' }]"
        density="compact"
      />
      <MSegmentedButton
        v-model="density"
        :options="[{ value: 'events', label: 'Events' }, { value: 'count', label: 'Count' }]"
        density="compact"
      />
      <label class="flex items-center gap-2 text-label-large text-on-surface"><MSwitch v-model="loadTone" /> Load tone</label>
      <span class="text-label-medium text-on-surface-variant tabular-nums">
        range-change: {{ range?.start }} → {{ range?.end }} · {{ loaded }} bookings fetched
      </span>
    </div>

    <AdaptiveFrame height="760px">
      <MCalendar
        v-model:view="view"
        v-model:selected-date="selected"
        :variant="variant"
        :views="['month', 'week', 'day', 'agenda']"
        :events="bookings"
        :density="density"
        :load-tone="loadTone"
        :max-events="2"
        :max-columns="3"
        :start-hour="12"
        :end-hour="24"
        class="h-full"
        @range-change="range = $event"
      >
        <template #count="{ events }">
          <span class="text-title-medium font-medium text-on-surface">{{ events.length }}</span>
          <span class="text-label-small text-on-surface-variant"> · {{ people(events) }} p.</span>
        </template>

        <template #day-detail="{ events }">
          <div class="flex flex-col gap-3">
            <p class="text-label-large text-on-surface-variant">
              {{ events.length }} bookings · {{ people(events) }} people
            </p>
            <div
              v-for="e in events"
              :key="e.id"
              class="flex items-center gap-3 rounded-2xl bg-surface-container-high p-3"
            >
              <div class="flex w-14 shrink-0 flex-col items-center">
                <span class="text-title-medium tabular-nums text-on-surface">{{ e.start ?? '—' }}</span>
                <span class="text-label-small text-on-surface-variant">{{ asBooking(e).table }}</span>
              </div>
              <div class="flex min-w-0 flex-1 flex-col">
                <span class="truncate text-body-large text-on-surface">{{ e.title }}</span>
                <span class="flex items-center gap-1 text-label-medium text-on-surface-variant">
                  <MIcon name="group" :size="16" /> {{ asBooking(e).people }}
                </span>
              </div>
              <MChip type="assist" :class="asBooking(e).status === 'Cancelled' && 'opacity-60'">{{ asBooking(e).status }}</MChip>
            </div>
          </div>
        </template>
      </MCalendar>
    </AdaptiveFrame>
  </div>
</template>
