<script setup lang="ts">
// What's been picked so far: service and extras, barber, day and time, the total. Beside the steps on wide screens,
// at the top of the last step on phones. Each line jumps back to its step.
import { computed } from 'vue'
import { MAvatar, MIcon } from '@m3ui-vue/m3ui-vue'
import { extras, money, portrait, toMin, toTime } from '../data'
import { useBooking } from '../useBooking'

const { draft, service, minutes, price, barber, step } = useBooking()
const when = computed(() => {
  if (!draft.slot) return null
  const d = new Date(`${draft.slot.date}T12:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  const fmt = (t: string) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return { day: d, time: `${fmt(draft.slot.time)} – ${fmt(toTime(toMin(draft.slot.time) + minutes.value))}` }
})
const picked = computed(() => extras.filter((e) => draft.extras.includes(e.id)))
</script>

<template>
  <section class="flex flex-col gap-1 rounded-[28px] bg-surface-container p-2" aria-label="Your booking">
    <button type="button" class="notch-line" :disabled="!service" @click="step = 0">
      <MIcon :name="service?.icon ?? 'content_cut'" class="text-primary" />
      <span class="min-w-0 flex-1">
        <span class="block truncate text-title-small">{{ service?.name ?? 'Pick a service' }}</span>
        <span v-if="picked.length" class="block truncate text-body-small text-on-surface-variant">+ {{ picked.map((e) => e.name).join(', ') }}</span>
      </span>
      <span v-if="service" class="text-label-large text-on-surface-variant">{{ minutes }} min</span>
    </button>
    <button type="button" class="notch-line" :disabled="!draft.barber" @click="step = 1">
      <MAvatar v-if="barber" :name="barber.name" :src="portrait(barber)" :size="28" />
      <MIcon v-else name="groups" class="text-primary" />
      <span class="min-w-0 flex-1 truncate text-title-small">{{ barber?.name ?? (draft.barber === 'any' ? 'Any barber' : 'Pick a barber') }}</span>
    </button>
    <button type="button" class="notch-line" :disabled="!draft.slot" @click="step = 2">
      <MIcon name="event" class="text-primary" />
      <span class="min-w-0 flex-1">
        <span class="block truncate text-title-small">{{ when?.day ?? 'Pick a time' }}</span>
        <span v-if="when" class="block text-body-small text-on-surface-variant">{{ when.time }}</span>
      </span>
    </button>
    <div class="mt-1 flex items-baseline justify-between rounded-[20px] bg-primary-container px-4 py-3 text-on-primary-container">
      <span class="text-title-small">Total · pay at the shop</span>
      <span class="text-headline-small font-semibold tabular-nums">{{ money(price) }}</span>
    </div>
  </section>
</template>

<style>
.notch-line {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  border-radius: 1.25rem;
  padding: 0.625rem 0.75rem;
  text-align: start;
  transition: background-color 150ms ease;
}
.notch-line:not(:disabled):hover { background: color-mix(in srgb, var(--color-on-surface) 8%, transparent); }
.notch-line:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
.notch-line:disabled { cursor: default; opacity: 0.6; }
</style>
