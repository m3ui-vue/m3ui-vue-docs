<script setup lang="ts">
/*
 * Booking example (Notch): a barbershop's booking app, built only with m3ui-vue. MNavigationSuite gives it a bottom
 * bar on phones and a rail from tablets up.
 * - views/BookView.vue              MStepper: service (+ extras), barber, time (MSlotPicker, async availability),
 *                                   confirm; MResult with an .ics file at the end
 * - views/VisitsView.vue            upcoming (MCountdown, reschedule in an MDialog, cancel), past (rate, book again)
 * - components/ShopHero.vue         the storefront in SVG, open now or not
 * - components/BookingSummary.vue   what's been picked, each line jumps back to its step
 * - useBooking.ts / data.ts         the booking in progress, your appointments, availability; services, barbers
 *                                   with generated portraits, opening hours, seeded busy blocks
 */
import { computed, ref } from 'vue'
import { MNavigationSuite } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem } from '@m3ui-vue/m3ui-vue'
import { useBooking } from './useBooking'
import type { View } from './useBooking'
import BookView from './views/BookView.vue'
import VisitsView from './views/VisitsView.vue'

const { view, appointments } = useBooking()
const items = computed<NavigationSuiteItem[]>(() => [
  { value: 'book', label: 'Book', icon: 'content_cut' },
  { value: 'visits', label: 'My visits', icon: 'event_note', badge: appointments.value.filter((a) => a.status === 'upcoming').length || undefined },
])
const views: Record<View, unknown> = { book: BookView, visits: VisitsView }

const page = ref<HTMLElement>()
const toTop = () => page.value?.parentElement?.scrollTo({ top: 0 })
</script>

<template>
  <MNavigationSuite v-model="view" :items="items" fill-selected class="h-dvh bg-surface text-on-surface">
    <div ref="page" class="min-h-full">
      <Transition name="notch-page" mode="out-in" @after-leave="toTop">
        <component :is="views[view]" :key="view" />
      </Transition>
    </div>
  </MNavigationSuite>
</template>

<style>
.notch-page-enter-active,
.notch-page-leave-active,
.notch-step-enter-active,
.notch-step-leave-active {
  transition: opacity 180ms cubic-bezier(0.2, 0, 0, 1), transform 300ms cubic-bezier(0.05, 0.7, 0.1, 1);
}
.notch-page-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.notch-page-leave-to,
.notch-step-leave-to {
  opacity: 0;
}
/* Steps slide in from the end (the start in right-to-left pages) */
.notch-step-enter-from {
  opacity: 0;
  transform: translateX(24px);
}
[dir='rtl'] .notch-step-enter-from {
  transform: translateX(-24px);
}
/* A picked card rounds out, its shape turns */
.notch-card {
  transition: background-color 200ms ease, border-radius 400ms cubic-bezier(0.34, 1.4, 0.64, 1), transform 300ms cubic-bezier(0.34, 1.4, 0.64, 1);
}
.notch-card:active {
  transform: scale(0.98);
}
.notch-card-shape {
  transition: transform 600ms cubic-bezier(0.34, 1.4, 0.64, 1);
}
.notch-card[aria-checked='true'] .notch-card-shape {
  transform: rotate(45deg);
}
@media (prefers-reduced-motion: reduce) {
  .notch-page-enter-active,
  .notch-page-leave-active,
  .notch-step-enter-active,
  .notch-step-leave-active,
  .notch-card,
  .notch-card-shape { transition: none; }
}
</style>
