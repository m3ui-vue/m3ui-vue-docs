<script setup lang="ts">
/*
 * The docs chrome, adaptive by M3 window size class (useWindowSizeClass, androidx breakpoints):
 *   compact  (< 600)   top bar with a menu button, navigation in a modal drawer
 *   medium / expanded  wide rail; a rail destination opens its pages in a modal panel
 *   large+   (≥ 1200)  wide rail + the destination's panel docked beside it (hideable, remembered)
 * From medium up the page sits on a rounded surface sheet over the surface-container backdrop that holds the
 * navigation, the expressive "content pane" look of current Google apps.
 */
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useWindowSizeClass } from '@m3ui-vue/m3ui-vue'
import TopAppBar from './TopAppBar.vue'
import SideNav from './SideNav.vue'
import TranslationNote from './TranslationNote.vue'
import { lang } from '@/i18n'

const PANEL_KEY = 'm3ui-docs-panel'

const route = useRoute()
const { widthClass } = useWindowSizeClass()
const layout = computed<'compact' | 'rail' | 'docked'>(() =>
  widthClass.value === 'compact'
    ? 'compact'
    : widthClass.value === 'medium' || widthClass.value === 'expanded'
      ? 'rail'
      : 'docked',
)

function storedPanel() {
  try { return localStorage.getItem(PANEL_KEY) !== 'hidden' } catch { return true }
}
const panelOpen = ref(storedPanel())
watch(panelOpen, (open) => {
  try { localStorage.setItem(PANEL_KEY, open ? 'shown' : 'hidden') } catch { /* storage blocked */ }
})
const modalOpen = ref(false)
watch(layout, () => { modalOpen.value = false })

function onMenu() {
  if (layout.value === 'docked') panelOpen.value = true
  else modalOpen.value = true
}

const mainEl = ref<HTMLElement>()
watch(() => route.path, () => mainEl.value?.scrollTo(0, 0))
</script>

<template>
  <div
    class="flex h-dvh w-full overflow-hidden text-on-surface"
    :class="layout === 'compact' ? 'bg-surface' : 'bg-surface-container'"
  >
    <SideNav
      v-model:panel-open="panelOpen"
      v-model:modal-open="modalOpen"
      :layout="layout"
    />

    <div
      class="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-surface"
      :class="layout !== 'compact' && 'my-2 me-2 rounded-[2rem]'"
    >
      <TopAppBar :layout="layout" :panel-open="panelOpen" @menu-click="onMenu" />
      <main ref="mainEl" class="min-h-0 flex-1 overflow-y-auto">
        <div class="mx-auto w-full max-w-5xl px-4 pb-16 pt-4 sm:px-6 lg:px-10">
          <slot />
          <TranslationNote v-if="lang !== 'en'" />
        </div>
      </main>
    </div>
  </div>
</template>
