<script setup lang="ts">
/*
 * Smart home example (Hearth): a home app, built only with m3ui-vue. MNavigationSuite gives it a bottom bar on
 * phones and a rail from tablets up.
 * - views/HomeView.vue          weather outside (MWeatherStrip), scenes (MButtonGroup), the porch camera, every
 *                               device as an MDeviceTile, room by room
 * - views/ClimateView.vue       MThermostatDial per zone, modes, a schedule, the week outside
 * - views/EnergyView.vue        the live draw (MHeroStat), today (MStatCard, MSparkline), by room (MMeterGroup)
 * - components/CameraFeed.vue   a generated SVG porch scene with a live timestamp (no video)
 * - components/CameraDialog.vue the camera, bigger, with talk / unlock / siren and today's events
 * - useHome.ts                  rooms, devices, scenes, zones, the energy meter and the weather, shared
 */
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MNavigationSuite } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem } from '@m3ui-vue/m3ui-vue'
import { useHome } from './useHome'
import type { View } from './useHome'
import HomeView from './views/HomeView.vue'
import ClimateView from './views/ClimateView.vue'
import EnergyView from './views/EnergyView.vue'
import CameraDialog from './components/CameraDialog.vue'

const { view, startMeter, stopMeter } = useHome()
const items: NavigationSuiteItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'climate', label: 'Climate', icon: 'thermostat' },
  { value: 'energy', label: 'Energy', icon: 'bolt' },
]
const views: Record<View, unknown> = { home: HomeView, climate: ClimateView, energy: EnergyView }

onMounted(startMeter)
onBeforeUnmount(stopMeter)

const page = ref<HTMLElement>()
const toTop = () => page.value?.parentElement?.scrollTo({ top: 0 })
</script>

<template>
  <MNavigationSuite v-model="view" :items="items" fill-selected class="h-dvh bg-surface text-on-surface">
    <div ref="page" class="min-h-full">
      <Transition name="hearth-page" mode="out-in" @after-leave="toTop">
        <component :is="views[view]" :key="view" />
      </Transition>
    </div>
  </MNavigationSuite>
  <CameraDialog />
</template>

<style>
.hearth-page-enter-active,
.hearth-page-leave-active {
  transition: opacity 180ms cubic-bezier(0.2, 0, 0, 1), transform 260ms cubic-bezier(0.05, 0.7, 0.1, 1);
}
.hearth-page-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.hearth-page-leave-to {
  opacity: 0;
}
/* The sun behind the weather turns slowly */
.hearth-sun {
  animation: hearth-turn 40s linear infinite;
}
@keyframes hearth-turn {
  to { transform: rotate(360deg); }
}
/* Rooms rise in when the filter changes (the ones leaving go at once) */
.hearth-room-enter-active {
  transition: opacity 200ms ease, transform 300ms cubic-bezier(0.05, 0.7, 0.1, 1);
}
.hearth-room-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
@media (prefers-reduced-motion: reduce) {
  .hearth-page-enter-active,
  .hearth-page-leave-active,
  .hearth-room-enter-active { transition: none; }
  .hearth-sun { animation: none; }
}
</style>
