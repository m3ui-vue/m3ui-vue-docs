<script setup lang="ts">
// Book: an MStepper through service → barber → time → confirm, with what's been picked so far beside it on wide
// screens. The times come from MSlotPicker, which asks `availability` for each day (an async function, like an
// API: a loading state shows meanwhile). Booking ends on an MResult with a calendar file to download.
import { computed, ref, watch } from 'vue'
import { MAvatar, MButton, MChip, MIcon, MResult, MShape, MSlotPicker, MStepper, MSwitch, MTextField, useConfetti } from '@m3ui-vue/m3ui-vue'
import type { ShapeName, SlotValue, StepItem } from '@m3ui-vue/m3ui-vue'
import { barbers, extras, money, portrait, services, SHOP, toMin, toTime } from '../data'
import type { Appointment } from '../useBooking'
import { useBooking } from '../useBooking'
import TopBar from '../components/TopBar.vue'
import ShopHero from '../components/ShopHero.vue'
import BookingSummary from '../components/BookingSummary.vue'

const { step, draft, service, minutes, price, barber, availability, worksOn, assign, book, reset, view, iso } = useBooking()
const { fire } = useConfetti()

const steps: StepItem[] = [
  { label: 'Service', icon: 'content_cut' },
  { label: 'Barber', icon: 'person' },
  { label: 'Time', icon: 'schedule' },
  { label: 'Confirm', icon: 'check' },
]
// Steps ahead of what's been picked can't be reached from the stepper
const reachable = computed(() => (!draft.service ? 0 : !draft.barber ? 1 : !draft.slot ? 2 : 3))
watch(step, (s) => { if (s > reachable.value && s < 4) step.value = reachable.value })

const shapes: ShapeName[] = ['Cookie9Sided', 'Clover4Leaf', 'Sunny', 'Pentagon', 'Gem', 'Flower']
function toggleExtra(id: string, on: boolean) {
  draft.extras = on ? [...draft.extras, id] : draft.extras.filter((x) => x !== id)
  draft.slot = null // the length changed: pick the time again
}
function pickService(id: string) {
  if (draft.service !== id) draft.slot = null
  draft.service = id
}
function pickBarber(id: string) {
  if (draft.barber !== id) draft.slot = null
  draft.barber = id
  step.value = 2
}

// Today's open days, for the barber cards
const today = new Date().getDay()
const avail = computed(() => availability(draft.barber, minutes.value))
const maxDate = (() => { const d = new Date(); d.setDate(d.getDate() + 45); return iso(d) })()
function onSlot(v: SlotValue) {
  draft.slot = v
  draft.assigned = draft.barber === 'any' ? assign(v.date, v.time) : null
}

// Confirm
const booking = ref(false)
const done = ref<Appointment | null>(null)
const nameError = computed(() => (draft.name.trim().length < 2 ? 'Tell us who to expect' : ''))
function confirm() {
  if (nameError.value) return
  booking.value = true
  setTimeout(() => {
    booking.value = false
    done.value = book()
    step.value = 4
    fire()
  }, 1100)
}
const fmtDay = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
const fmtTime = (t: string) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })

/** An .ics file for the appointment, built in the page */
function calendarFile(a: Appointment) {
  const stamp = (date: string, time: string) => `${date.replaceAll('-', '')}T${time.replace(':', '')}00`
  const s = services.find((x) => x.id === a.service)!
  const b = barbers.find((x) => x.id === a.barber)!
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Notch//Booking example//EN', 'BEGIN:VEVENT',
    `UID:notch-${a.id}-${a.date}@m3ui.dev`, `DTSTART:${stamp(a.date, a.time)}`, `DTEND:${stamp(a.date, toTime(toMin(a.time) + a.minutes))}`,
    `SUMMARY:${s.name} with ${b.name.split(' ')[0]} at ${SHOP.name}`, `LOCATION:${SHOP.address}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: 'notch-appointment.ics' })
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function again() {
  done.value = null
  reset()
}
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="Notch" />
    <main class="@container mx-auto w-full max-w-6xl flex-1 px-4 pb-10">
      <!-- Booked -->
      <div v-if="step === 4 && done" class="mx-auto flex max-w-lg flex-col gap-4 py-6">
        <MResult status="success" title="You're booked" :description="`${fmtDay(done.date)} at ${fmtTime(done.time)}. We'll text ${draft.phone} the day before.`">
          <template #actions>
            <MButton variant="tonal" icon="calendar_add_on" @click="calendarFile(done)">Add to calendar</MButton>
            <MButton icon="event_note" @click="(view = 'visits'), again()">My visits</MButton>
          </template>
          <MButton variant="text" class="mt-2" @click="again">Book another</MButton>
        </MResult>
      </div>

      <div v-else class="flex flex-col gap-4">
        <ShopHero v-if="step === 0" />
        <MStepper v-model="step" :steps="steps" :linear="false" class="notch-stepper" />

        <div class="grid gap-6 @4xl:grid-cols-[minmax(0,1fr)_340px]">
          <div class="min-w-0">
            <Transition name="notch-step" mode="out-in">
              <!-- 1. Service -->
              <section v-if="step === 0" key="service" class="flex flex-col gap-4" aria-labelledby="notch-s1">
                <h2 id="notch-s1" class="text-headline-small">What are we doing today?</h2>
                <div class="grid gap-3 @xl:grid-cols-2" role="radiogroup" aria-label="Service">
                  <button
                    v-for="(s, i) in services"
                    :key="s.id"
                    type="button"
                    role="radio"
                    :aria-checked="draft.service === s.id"
                    class="notch-card group flex items-center gap-4 rounded-[24px] p-4 text-start outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                    :class="draft.service === s.id ? 'bg-secondary-container text-on-secondary-container rounded-[40px]' : 'bg-surface-container text-on-surface hover:bg-surface-container-high'"
                    @click="pickService(s.id)"
                  >
                    <span class="relative grid h-14 w-14 shrink-0 place-items-center">
                      <MShape :shape="shapes[i % shapes.length]!" class="notch-card-shape absolute inset-0" :class="draft.service === s.id ? 'text-secondary' : 'text-primary-container'" />
                      <MIcon :name="s.icon" class="relative" :class="draft.service === s.id ? 'text-on-secondary' : 'text-on-primary-container'" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="flex items-center gap-2 text-title-medium">{{ s.name }}<MChip v-if="s.popular" tone="tertiary" class="scale-90">Popular</MChip></span>
                      <span class="block text-body-medium opacity-80">{{ s.description }}</span>
                      <span class="mt-1 block text-label-large opacity-80">{{ s.minutes }} min · {{ money(s.price) }}</span>
                    </span>
                    <MIcon :name="draft.service === s.id ? 'radio_button_checked' : 'radio_button_unchecked'" :class="draft.service === s.id ? 'text-secondary' : 'text-on-surface-variant'" />
                  </button>
                </div>
                <div>
                  <h3 class="mb-2 text-title-small text-on-surface-variant">Add something</h3>
                  <div class="flex flex-wrap gap-2">
                    <MChip
                      v-for="e in extras"
                      :key="e.id"
                      type="filter"
                      :icon="e.icon"
                      :selected="draft.extras.includes(e.id)"
                      @update:selected="(v) => toggleExtra(e.id, v)"
                    >{{ e.name }} · +{{ money(e.price) }}</MChip>
                  </div>
                </div>
                <div class="flex justify-end">
                  <MButton size="md" icon="arrow_forward" icon-pos="trailing" :disabled="!draft.service" @click="step = 1">Choose a barber</MButton>
                </div>
              </section>

              <!-- 2. Barber -->
              <section v-else-if="step === 1" key="barber" class="flex flex-col gap-4" aria-labelledby="notch-s2">
                <h2 id="notch-s2" class="text-headline-small">Who would you like?</h2>
                <div class="grid gap-3 @xl:grid-cols-2">
                  <button
                    type="button"
                    class="notch-card flex items-center gap-4 rounded-[24px] p-4 text-start outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary @xl:col-span-2"
                    :class="draft.barber === 'any' ? 'bg-tertiary-container text-on-tertiary-container rounded-[40px]' : 'bg-surface-container hover:bg-surface-container-high'"
                    :aria-pressed="draft.barber === 'any'"
                    @click="pickBarber('any')"
                  >
                    <span class="flex -space-x-3">
                      <MAvatar v-for="b in barbers.slice(0, 3)" :key="b.id" :name="b.name" :src="portrait(b)" :size="40" class="ring-2 ring-surface-container" />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block text-title-medium">Any barber</span>
                      <span class="block text-body-medium opacity-80">The earliest free time, whoever has it</span>
                    </span>
                    <MIcon name="bolt" />
                  </button>
                  <button
                    v-for="b in barbers"
                    :key="b.id"
                    type="button"
                    class="notch-card flex items-start gap-4 rounded-[24px] p-4 text-start outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                    :class="draft.barber === b.id ? 'bg-secondary-container text-on-secondary-container rounded-[40px]' : 'bg-surface-container hover:bg-surface-container-high'"
                    :aria-pressed="draft.barber === b.id"
                    @click="pickBarber(b.id)"
                  >
                    <MAvatar :name="b.name" :src="portrait(b)" :size="64" />
                    <span class="min-w-0 flex-1">
                      <span class="block text-title-medium">{{ b.name }}</span>
                      <span class="block text-body-medium opacity-80">{{ b.role }}</span>
                      <span class="mt-1 flex items-center gap-1 text-label-large">
                        <MIcon name="star" filled :size="16" class="text-primary" /> {{ b.rating }} <span class="opacity-70">({{ b.reviews }})</span>
                      </span>
                      <span class="mt-2 flex flex-wrap gap-1">
                        <span v-for="sp in b.specialties" :key="sp" class="rounded-full bg-surface-container-highest px-2 py-0.5 text-label-medium text-on-surface">{{ sp }}</span>
                        <span v-if="b.off.includes(today)" class="rounded-full bg-error-container px-2 py-0.5 text-label-medium text-on-error-container">Off today</span>
                      </span>
                    </span>
                  </button>
                </div>
              </section>

              <!-- 3. Time -->
              <section v-else-if="step === 2" key="time" class="flex flex-col gap-4" aria-labelledby="notch-s3">
                <h2 id="notch-s3" class="text-headline-small">When suits you?</h2>
                <div class="rounded-[28px] bg-surface-container-low p-2 @lg:p-4">
                  <MSlotPicker
                    :model-value="draft.slot"
                    :availability="avail"
                    :duration="minutes"
                    :max="maxDate"
                    :selectable-dates="worksOn(draft.barber)"
                    show-end-time
                    locale="en-US"
                    @update:model-value="onSlot"
                  >
                    <template #empty>
                      <p class="py-6 text-center text-body-medium text-on-surface-variant">Fully booked this day. Try another one, or any barber.</p>
                    </template>
                    <template #footer="{ time }">
                      <div class="flex flex-wrap items-center justify-end gap-3 pt-2">
                        <span v-if="time && barber" class="flex items-center gap-2 text-body-medium text-on-surface-variant">
                          <MAvatar :name="barber.name" :src="portrait(barber)" :size="24" /> with {{ barber.name.split(' ')[0] }}
                        </span>
                        <MButton size="md" icon="arrow_forward" icon-pos="trailing" :disabled="!time" @click="step = 3">Continue</MButton>
                      </div>
                    </template>
                  </MSlotPicker>
                </div>
              </section>

              <!-- 4. Confirm -->
              <section v-else-if="step === 3" key="confirm" class="flex max-w-xl flex-col gap-4" aria-labelledby="notch-s4">
                <h2 id="notch-s4" class="text-headline-small">Almost there</h2>
                <BookingSummary class="@4xl:hidden" />
                <MTextField v-model="draft.name" label="Name" leading-icon="person" autocomplete="name" :error="nameError" />
                <MTextField v-model="draft.phone" label="Phone" type="tel" leading-icon="call" autocomplete="tel" hint="Only for a reminder or if we run late" />
                <MTextField v-model="draft.note" label="Anything we should know?" multiline auto-grow :rows="2" placeholder="Reference photo on my phone, sensitive skin…" />
                <MSwitch v-model="draft.reminder" label="Text me the day before" description="One message, no marketing" />
                <p class="text-body-small text-on-surface-variant">Free to cancel or move up to 2 hours before. You pay at the shop.</p>
                <div class="flex justify-end">
                  <MButton size="md" icon="event_available" :loading="booking" :disabled="!!nameError" @click="confirm">
                    {{ booking ? 'Booking…' : `Book for ${money(price)}` }}
                  </MButton>
                </div>
              </section>
            </Transition>
          </div>

          <aside class="hidden @4xl:block">
            <div class="sticky top-20"><BookingSummary /></div>
          </aside>
        </div>
      </div>
    </main>
  </div>
</template>
