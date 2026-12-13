// Notch's state, shared by every view: the booking being made (service, extras, barber, slot, your details),
// your appointments, and the availability MSlotPicker asks for (async, like a real booking API).
import { computed, reactive, ref } from 'vue'
import type { SlotEntry, SlotInfo, SlotValue } from '@m3ui-vue/m3ui-vue'
import { barbers, extras, services, slotsFor, toMin } from './data'

export type View = 'book' | 'visits'

export interface Appointment {
  id: number
  service: string
  extras: string[]
  barber: string
  date: string
  time: string
  minutes: number
  price: number
  status: 'upcoming' | 'done' | 'canceled'
  rating?: number
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const inDays = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return d }
/** The next day from `n` days ahead that the barber works */
function workday(barber: string, n: number) {
  const b = barbers.find((x) => x.id === barber)!
  let d = inDays(n)
  while (d.getDay() === 0 || b.off.includes(d.getDay())) d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)
  return iso(d)
}

const view = ref<View>('book')
const step = ref(0)
const draft = reactive({
  service: null as string | null,
  extras: [] as string[],
  barber: null as string | null, // 'any' or an id
  slot: null as SlotValue | null,
  /** The barber an 'any' slot was given to */
  assigned: null as string | null,
  name: 'Alex Morgan',
  phone: '(555) 019-4471',
  note: '',
  reminder: true,
})

let nextId = 3
const appointments = ref<Appointment[]>([
  { id: 1, service: 'combo', extras: [], barber: 'marco', date: workday('marco', 3), time: '11:00', minutes: 60, price: 52, status: 'upcoming' },
  { id: 2, service: 'fade', extras: ['wash'], barber: 'dani', date: iso(inDays(-24)), time: '17:30', minutes: 55, price: 46, status: 'done', rating: 5 },
  { id: 0, service: 'cut', extras: [], barber: 'theo', date: iso(inDays(-61)), time: '10:00', minutes: 30, price: 32, status: 'done' },
])

const service = computed(() => services.find((s) => s.id === draft.service) ?? null)
const minutes = computed(() => (service.value?.minutes ?? 0) + draft.extras.reduce((s, id) => s + (extras.find((e) => e.id === id)?.minutes ?? 0), 0))
const price = computed(() => (service.value?.price ?? 0) + draft.extras.reduce((s, id) => s + (extras.find((e) => e.id === id)?.price ?? 0), 0))
const barber = computed(() => barbers.find((b) => b.id === (draft.barber === 'any' ? draft.assigned : draft.barber)) ?? null)

/** Your own upcoming appointments as busy blocks of a barber's day (minus the one being moved) */
const mine = (barberId: string, date: string, except?: number): [number, number][] =>
  appointments.value.filter((a) => a.status === 'upcoming' && a.barber === barberId && a.date === date && a.id !== except)
    .map((a) => [toMin(a.time), toMin(a.time) + a.minutes])

/** MSlotPicker's `availability`: a function of the date that answers after a short wait, like an API */
function availability(barberId: string | null, mins: number, except?: number) {
  return (date: string): Promise<SlotEntry[]> => new Promise((resolve) => {
    setTimeout(() => {
      if (!barberId || !mins) return resolve([])
      if (barberId !== 'any') return resolve(slotsFor(barberId, date, mins, mine(barberId, date, except)))
      // Any barber: a time is free when someone is; remember who
      const byTime = new Map<string, SlotInfo>()
      for (const b of barbers) {
        for (const s of slotsFor(b.id, date, mins, mine(b.id, date, except))) {
          const prev = byTime.get(s.time)
          if (!prev || (prev.booked && !s.booked)) byTime.set(s.time, { ...s, data: s.booked ? undefined : b.id })
        }
      }
      resolve([...byTime.values()])
    }, 350 + Math.random() * 300)
  })
}
/** Days a barber works (all but Sunday for 'any') */
const worksOn = (barberId: string | null) => (date: string) => {
  const day = new Date(`${date}T12:00`).getDay()
  if (day === 0) return false
  if (!barberId || barberId === 'any') return true
  return !barbers.find((b) => b.id === barberId)!.off.includes(day)
}

/** Who an 'any barber' slot goes to: the first barber free then */
function assign(date: string, time: string) {
  for (const b of barbers) {
    const s = slotsFor(b.id, date, minutes.value, mine(b.id, date)).find((x) => x.time === time)
    if (s && !s.booked) return b.id
  }
  return barbers[0]!.id
}

function book(): Appointment {
  const a: Appointment = {
    id: nextId++, service: draft.service!, extras: [...draft.extras], barber: barber.value!.id,
    date: draft.slot!.date, time: draft.slot!.time, minutes: minutes.value, price: price.value, status: 'upcoming',
  }
  appointments.value = [...appointments.value, a]
  return a
}
function reset() {
  Object.assign(draft, { service: null, extras: [], barber: null, slot: null, assigned: null, note: '' })
  step.value = 0
}
/** Start a booking from a past appointment: same service, extras and barber, straight to the times */
function rebook(a: Appointment) {
  reset()
  Object.assign(draft, { service: a.service, extras: [...a.extras], barber: a.barber })
  step.value = 2
  view.value = 'book'
}

export function useBooking() {
  return { view, step, draft, appointments, service, minutes, price, barber, availability, worksOn, assign, book, reset, rebook, iso }
}
