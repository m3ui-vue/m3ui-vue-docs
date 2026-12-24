<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import AppShell from '@/components/layout/AppShell.vue'
import BamboEasterEgg from '@/components/BamboEasterEgg.vue'
import { palettes, useColorPalette, MPageProgress, MTourHost, MSpotlightSearch } from '@m3ui-vue/m3ui-vue'
import type { SpotlightResult } from '@m3ui-vue/m3ui-vue'
import { pageProgressPosition, pageProgressThickness, pageProgressColor } from '@/composables/usePageProgressDemo'
import { spotlightOpen } from '@/composables/useSpotlightSearch'
import { searchIndex } from '@/nav/sections'
import '@/tours'

const route = useRoute()
const router = useRouter()
const { set } = useColorPalette()

onMounted(() => {
  const random = palettes[Math.floor(Math.random() * palettes.length)]!.id
  set(random)
})

const spotlightResults = ref<SpotlightResult[]>([])

function onSpotlightSearch(query: string) {
  const q = query.trim().toLowerCase()
  spotlightResults.value = q
    ? searchIndex.filter(r => r.title.toLowerCase().includes(q) || r.category?.toLowerCase().includes(q))
    : []
}

function onSpotlightSelect(result: SpotlightResult) {
  router.push(result.id as string)
}
</script>

<template>
  <MPageProgress :position="pageProgressPosition" :thickness="pageProgressThickness" :color="pageProgressColor" />
  <MSpotlightSearch
    v-model="spotlightOpen"
    :results="spotlightResults"
    placeholder="Search components, composables, pages…"
    @search="onSpotlightSearch"
    @select="onSpotlightSelect"
  />
  <!-- Example apps (src/examples) take the whole screen, without the docs chrome. -->
  <RouterView v-if="route.meta.fullscreen" />
  <AppShell v-else>
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </AppShell>
  <!-- Tours started with useTour() (src/tours.ts): out here so they go on while the pages change -->
  <MTourHost />
  <!-- Bambo hides here: not in the example apps, which take the keyboard for themselves -->
  <BamboEasterEgg v-if="!route.meta.fullscreen" />
</template>

<style>
/* Page change: M3's emphasized decelerate in (a short rise), accelerate out. Opacity and transform only, so the
   compositor runs it; nothing at all with reduced motion */
.page-enter-active {
  transition: opacity 250ms cubic-bezier(0.05, 0.7, 0.1, 1), transform 400ms cubic-bezier(0.05, 0.7, 0.1, 1);
}
.page-leave-active {
  transition: opacity 120ms cubic-bezier(0.3, 0, 0.8, 0.15), transform 120ms cubic-bezier(0.3, 0, 0.8, 0.15);
}
.page-enter-from {
  opacity: 0;
  transform: translateY(24px);
}
.page-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
@media (prefers-reduced-motion: reduce) {
  .page-enter-active,
  .page-leave-active {
    transition: none;
  }
  .page-enter-from,
  .page-leave-to {
    transform: none;
  }
}
</style>
