<script setup lang="ts">
/** The foot of a Styles page: the next Styles page as a big tone block whose shape morphs under the pointer. */
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { MIcon, MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import { stylePages, styleToneVars } from './stylesNav'

const route = useRoute()
const index = computed(() => stylePages.findIndex((p) => p.to === route.path.replace(/\/+$/, '')))
const next = computed(() => stylePages[(index.value + 1) % stylePages.length]!)
const prev = computed(() => (index.value > 0 ? stylePages[index.value - 1]! : null))

const hovered = ref(false)
const shape = computed<ShapeName>(() => (hovered.value ? 'Circle' : next.value.shape))
</script>

<template>
  <nav aria-label="Styles pages" class="mt-24 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
    <RouterLink
      v-if="prev"
      :to="prev.to"
      v-state-layer
      class="sn-link relative flex min-w-0 flex-col justify-end gap-1 overflow-hidden rounded-[2rem] bg-surface-container-high p-6 text-on-surface"
    >
      <span class="flex items-center gap-1.5 text-label-large text-on-surface-variant">
        <MIcon name="arrow_back" :size="18" class="m3-rtl:-scale-x-100" />
        Previous
      </span>
      <span class="truncate text-headline-small font-medium">{{ prev.label }}</span>
    </RouterLink>
    <span v-else class="hidden sm:block" />
    <RouterLink
      :to="next.to"
      v-state-layer
      class="sn-link sn-next relative isolate flex min-h-44 min-w-0 flex-col justify-end gap-2 overflow-hidden rounded-[2.5rem] p-6 sm:p-8"
      :style="styleToneVars(next.tone)"
      @pointerenter="hovered = true"
      @pointerleave="hovered = false"
      @focus="hovered = true"
      @blur="hovered = false"
    >
      <MShape :shape="shape" fill="var(--st)" class="sn-shape" aria-hidden="true" />
      <span class="flex items-center gap-1.5 text-label-large opacity-80">
        Next
        <MIcon name="arrow_forward" :size="18" class="m3-rtl:-scale-x-100" />
      </span>
      <span class="text-display-small font-medium tracking-[-0.025em] [overflow-wrap:anywhere]">{{ next.label }}</span>
      <span class="max-w-[40ch] text-body-large opacity-85">{{ next.blurb }}</span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.sn-next {
  background: var(--st-container);
  color: var(--st-on-container);
}
.sn-shape {
  position: absolute;
  z-index: -1;
  inset-block-start: -3rem;
  inset-inline-end: -3rem;
  width: 9.5rem;
  height: 9.5rem;
}
.sn-link:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
</style>
