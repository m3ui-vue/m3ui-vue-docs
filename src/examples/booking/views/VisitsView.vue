<script setup lang="ts">
// My visits: upcoming appointments with a countdown, moved in an MDialog with the barber's free times
// (MSlotPicker, your own appointment left out of the busy ones) or canceled after an MConfirmDialog; past visits
// to rate and book again
import { computed, ref } from 'vue'
import { MAvatar, MButton, MConfirmDialog, MCountdown, MDialog, MEmptyState, MIcon, MRating, MSlotPicker, useDevice, useToast } from '@m3ui-vue/m3ui-vue'
import type { SlotValue } from '@m3ui-vue/m3ui-vue'
import { barbers, extras, money, portrait, services, SHOP, toMin, toTime } from '../data'
import type { Appointment } from '../useBooking'
import { useBooking } from '../useBooking'
import TopBar from '../components/TopBar.vue'

const toast = useToast()
const { isMobile } = useDevice()
const { appointments, availability, worksOn, rebook, view, iso } = useBooking()

const at = (a: Appointment) => new Date(`${a.date}T${a.time}`)
const upcoming = computed(() => appointments.value.filter((a) => a.status === 'upcoming').sort((x, y) => +at(x) - +at(y)))
const past = computed(() => appointments.value.filter((a) => a.status !== 'upcoming').sort((x, y) => +at(y) - +at(x)))

const serviceOf = (a: Appointment) => services.find((s) => s.id === a.service)!
const barberOf = (a: Appointment) => barbers.find((b) => b.id === a.barber)!
const fmtTime = (t: string) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
const month = (a: Appointment) => at(a).toLocaleDateString('en-US', { month: 'short' })
const weekday = (a: Appointment) => at(a).toLocaleDateString('en-US', { weekday: 'long' })
const extrasOf = (a: Appointment) => a.extras.map((id) => extras.find((e) => e.id === id)?.name).filter(Boolean).join(', ')
const soon = (a: Appointment) => +at(a) - Date.now() < 2 * 86_400_000

// Reschedule
const moving = ref<Appointment | null>(null)
const newSlot = ref<SlotValue | null>(null)
const moveAvail = computed(() => (moving.value ? availability(moving.value.barber, moving.value.minutes, moving.value.id) : undefined))
const maxDate = (() => { const d = new Date(); d.setDate(d.getDate() + 45); return iso(d) })()
function startMove(a: Appointment) {
  moving.value = a
  newSlot.value = null
}
const movingOpen = computed({ get: () => !!moving.value, set: (v) => { if (!v) moving.value = null } })
function saveMove() {
  const a = moving.value!
  const before = { date: a.date, time: a.time }
  appointments.value = appointments.value.map((x) => (x.id === a.id ? { ...x, date: newSlot.value!.date, time: newSlot.value!.time } : x))
  moving.value = null
  toast.success(`Moved to ${new Date(`${newSlot.value!.date}T12:00`).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at ${fmtTime(newSlot.value!.time)}`, {
    icon: 'event_repeat',
    action: { label: 'Undo', onClick: () => { appointments.value = appointments.value.map((x) => (x.id === a.id ? { ...x, ...before } : x)) } },
  })
}

// Cancel
const canceling = ref<Appointment | null>(null)
const cancelOpen = computed({ get: () => !!canceling.value, set: (v) => { if (!v) canceling.value = null } })
function doCancel() {
  const id = canceling.value!.id
  appointments.value = appointments.value.map((x) => (x.id === id ? { ...x, status: 'canceled' } : x))
  canceling.value = null
  toast.info('Appointment canceled', { icon: 'event_busy', action: { label: 'Undo', onClick: () => { appointments.value = appointments.value.map((x) => (x.id === id ? { ...x, status: 'upcoming' } : x)) } } })
}

function rate(a: Appointment, v: number) {
  appointments.value = appointments.value.map((x) => (x.id === a.id ? { ...x, rating: v } : x))
  toast.success(`Thanks! ${barberOf(a).name.split(' ')[0]} will see your ${v} stars`, { icon: 'star' })
}
const endOf = (a: Appointment) => fmtTime(toTime(toMin(a.time) + a.minutes))
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="My visits" />
    <main class="@container mx-auto w-full max-w-4xl flex-1 px-4 pb-10">
      <section aria-labelledby="notch-up">
        <h2 id="notch-up" class="mb-3 text-title-small text-on-surface-variant">Coming up</h2>
        <div v-if="upcoming.length" class="flex flex-col gap-3">
          <article
            v-for="a in upcoming"
            :key="a.id"
            class="flex flex-col gap-4 rounded-[32px] p-5 @xl:flex-row @xl:items-center"
            :class="soon(a) ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface'"
          >
            <div class="flex items-center gap-4 @xl:flex-1">
              <div class="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-[24px]" :class="soon(a) ? 'bg-primary text-on-primary' : 'bg-surface-container-highest'">
                <span class="text-label-large uppercase">{{ month(a) }}</span>
                <span class="text-headline-medium font-semibold leading-none">{{ at(a).getDate() }}</span>
              </div>
              <div class="min-w-0 flex-1">
                <p class="text-title-large">{{ serviceOf(a).name }}</p>
                <p class="text-body-medium opacity-80">{{ weekday(a) }}, {{ fmtTime(a.time) }} – {{ endOf(a) }}</p>
                <p v-if="a.extras.length" class="text-body-small opacity-70">+ {{ extrasOf(a) }}</p>
                <p class="mt-2 flex items-center gap-2 text-label-large">
                  <MAvatar :name="barberOf(a).name" :src="portrait(barberOf(a))" :size="24" /> {{ barberOf(a).name }} · {{ money(a.price) }}
                </p>
              </div>
            </div>
            <div class="flex flex-col gap-3 @xl:items-end">
              <MCountdown :to="at(a)" variant="inline" :units="['days', 'hours', 'minutes']" hide-empty locale="en-US" class="text-title-medium" />
              <div class="flex flex-wrap gap-2">
                <MButton :variant="soon(a) ? 'filled' : 'tonal'" icon="event_repeat" @click="startMove(a)">Reschedule</MButton>
                <MButton variant="text" icon="close" @click="canceling = a">Cancel</MButton>
              </div>
            </div>
          </article>
          <p class="flex items-center gap-2 px-1 text-body-small text-on-surface-variant">
            <MIcon name="location_on" :size="16" /> {{ SHOP.name }}, {{ SHOP.address }} · {{ SHOP.phone }}
          </p>
        </div>
        <MEmptyState v-else icon="event_available" title="Nothing booked" description="Your next cut is a few taps away.">
          <template #actions><MButton icon="add" @click="view = 'book'">Book a visit</MButton></template>
        </MEmptyState>
      </section>

      <section class="mt-8" aria-labelledby="notch-past">
        <h2 id="notch-past" class="mb-3 text-title-small text-on-surface-variant">Past visits</h2>
        <div class="flex flex-col gap-2">
          <article v-for="a in past" :key="a.id" class="flex flex-wrap items-center gap-4 rounded-[24px] bg-surface-container-low p-4">
            <MAvatar :name="barberOf(a).name" :src="portrait(barberOf(a))" :size="48" />
            <div class="min-w-0 flex-1">
              <p class="text-title-medium" :class="{ 'line-through opacity-60': a.status === 'canceled' }">{{ serviceOf(a).name }}</p>
              <p class="text-body-medium text-on-surface-variant">
                {{ at(a).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) }} · {{ barberOf(a).name.split(' ')[0] }}{{ a.status === 'canceled' ? ' · Canceled' : ` · ${money(a.price)}` }}
              </p>
              <MRating v-if="a.status === 'done'" :model-value="a.rating ?? 0" :size="22" class="mt-1" @update:model-value="(v) => rate(a, v)" />
            </div>
            <MButton variant="tonal" icon="replay" @click="rebook(a)">Book again</MButton>
          </article>
        </div>
      </section>
    </main>

    <MDialog v-model="movingOpen" :fullscreen="isMobile" title="Pick a new time" max-width="820px">
      <template v-if="moving">
        <p class="mb-3 text-body-medium text-on-surface-variant">
          {{ serviceOf(moving).name }} with {{ barberOf(moving).name.split(' ')[0] }} · {{ moving.minutes }} min. Now {{ weekday(moving) }} at {{ fmtTime(moving.time) }}.
        </p>
        <MSlotPicker
          v-model="newSlot"
          :availability="moveAvail"
          :duration="moving.minutes"
          :max="maxDate"
          :selectable-dates="worksOn(moving.barber)"
          calendar="strip"
          :strip-days="7"
          locale="en-US"
        />
      </template>
      <template #actions>
        <MButton variant="text" @click="moving = null">Keep it</MButton>
        <MButton :disabled="!newSlot" icon="event_repeat" @click="saveMove">Move</MButton>
      </template>
    </MDialog>

    <MConfirmDialog
      v-model="cancelOpen"
      icon="event_busy"
      title="Cancel this visit?"
      :message="canceling ? `${serviceOf(canceling).name} with ${barberOf(canceling).name.split(' ')[0]}, ${weekday(canceling)} at ${fmtTime(canceling.time)}. Free up to 2 hours before.` : ''"
      confirm-label="Cancel visit"
      cancel-label="Keep it"
      danger
      @confirm="doCancel"
    />
  </div>
</template>
