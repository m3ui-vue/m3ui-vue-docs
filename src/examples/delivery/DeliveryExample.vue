<script setup lang="ts">
/*
 * Delivery example (Morsel): a food-delivery app, built only with m3ui-vue. Phone first: your orders, then one order
 * full screen; from 840px the list and the order sit side by side (MListDetail).
 * - views/OrdersView.vue       orders on their way (live progress), past orders (rate, open), the demo speed
 * - views/OrderView.vue        MMapRoute on real streets, MTrackingTimeline with the arrival time, the courier,
 *                              the receipt, rating at the end; map over the panel, or beside it when wide
 * - components/ChatSheet.vue   the chat with the courier (MChatBubble, quick replies)
 * - components/CallDialog.vue  a pretend call (MDialog)
 * - components/RateCard.vue    food and courier stars, a tip, a note
 * - useDelivery.ts             the orders and the story that moves them along, shared by every view
 * - routes.json                the real routes, fetched once from the OSRM demo server
 */
import { onBeforeUnmount, onMounted } from 'vue'
import { MEmptyState, MListDetail } from '@m3ui-vue/m3ui-vue'
import { startStory, stopStory, useDelivery } from './useDelivery'
import OrdersView from './views/OrdersView.vue'
import OrderView from './views/OrderView.vue'

const { selected, showDetail } = useDelivery()
onMounted(startStory)
onBeforeUnmount(stopStory)
</script>

<template>
  <MListDetail v-model:show-detail="showDetail" class="h-dvh bg-surface text-on-surface">
    <template #list="{ twoPane }">
      <OrdersView :two-pane="twoPane" />
    </template>
    <template #detail="{ twoPane, back }">
      <OrderView v-if="selected" :key="selected.id" :two-pane="twoPane" @back="back" />
      <div v-else class="grid h-full place-items-center">
        <MEmptyState icon="takeout_dining" title="Pick an order" description="Its courier, map and receipt show up here." />
      </div>
    </template>
  </MListDetail>
</template>

<style>
/* An order card answers the press with a little squish */
.morsel-card {
  transition: transform 300ms cubic-bezier(0.34, 1.4, 0.64, 1), background-color 200ms ease;
}
.morsel-card:active {
  transform: scale(0.98);
}
/* Rings around the courier while the call is ringing */
.morsel-ripple-on::before,
.morsel-ripple-on::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  background: var(--color-primary);
  opacity: 0;
  animation: morsel-ring 1.6s cubic-bezier(0.2, 0, 0, 1) infinite;
}
.morsel-ripple-on::after {
  animation-delay: 0.8s;
}
@keyframes morsel-ring {
  from { transform: scale(0.9); opacity: 0.35; }
  to { transform: scale(1.5); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .morsel-card { transition: none; }
  .morsel-ripple-on::before,
  .morsel-ripple-on::after { animation: none; }
}
</style>
