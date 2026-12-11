<script setup lang="ts">
import { computed, ref } from 'vue'
import { MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import { useRoute } from 'vue-router'
import { componentPageOrder, groupPageOrders, iconMap } from '@/nav/sections'
import { identityOf, toneVars, prefersReducedMotion } from './docsIdentity'

const props = defineProps<{ current: string }>()
const route = useRoute()

// Components page through each other; a composable or directive pages within its own group. The page is found by
// its path first: two integrations both have an MTitleBar page
const orders = [componentPageOrder, ...groupPageOrders]
const byPath = computed(() => orders.find((o) => o.some((c) => c.to === route.path)))
const order = computed(() => byPath.value ?? orders.find((o) => o.some((c) => c.name === props.current)) ?? componentPageOrder)
const index = computed(() => order.value.findIndex((c) => (byPath.value ? c.to === route.path : c.name === props.current)))
const prev = computed(() => (index.value > 0 ? order.value[index.value - 1] : null))
const next = computed(() =>
  index.value >= 0 && index.value < order.value.length - 1
    ? order.value[index.value + 1]
    : null,
)

// Each card wears its destination's section: its tone and its shape, which morphs while hovered
const prevId = computed(() => (prev.value ? identityOf(prev.value.to) : null))
const nextId = computed(() => (next.value ? identityOf(next.value.to) : null))
const reduced = prefersReducedMotion()
const hovered = ref<'prev' | 'next' | null>(null)
function hover(which: 'prev' | 'next' | null) {
  if (!reduced) hovered.value = which
}
</script>

<template>
  <nav
    v-if="prev || next"
    aria-label="More pages"
    class="mt-16 grid gap-3 sm:grid-cols-2"
  >
    <RouterLink
      v-if="prev && prevId"
      :to="prev.to"
      v-state-layer
      v-ripple
      class="pager-card group relative flex items-center gap-4 overflow-hidden rounded-[2rem] bg-surface-container-high p-5 text-on-surface sm:p-6"
      :style="toneVars(prevId.tone)"
      @pointerenter="hover('prev')"
      @pointerleave="hover(null)"
    >
      <MShape :shape="hovered === 'prev' ? prevId.alt : prevId.shape" class="h-14 w-14 shrink-0" aria-hidden="true">
        <span class="pager-mark"><MIcon :name="iconMap[prev.name] ?? 'arrow_back'" :size="26" /></span>
      </MShape>
      <span class="flex min-w-0 flex-col gap-0.5">
        <span class="flex items-center gap-1 text-label-large text-on-surface-variant">
          <MIcon name="arrow_back" :size="18" class="m3-rtl:-scale-x-100" />
          Previous · {{ prev.section }}
        </span>
        <span class="truncate text-headline-small font-medium tracking-tight">{{ prev.name }}</span>
      </span>
    </RouterLink>
    <div v-else class="hidden sm:block" />

    <RouterLink
      v-if="next && nextId"
      :to="next.to"
      v-state-layer
      v-ripple
      class="pager-card is-next group relative flex flex-row-reverse items-center gap-4 overflow-hidden rounded-[2rem] p-5 text-end sm:p-6"
      :style="toneVars(nextId.tone)"
      @pointerenter="hover('next')"
      @pointerleave="hover(null)"
    >
      <MShape :shape="hovered === 'next' ? nextId.alt : nextId.shape" class="h-14 w-14 shrink-0" aria-hidden="true">
        <span class="pager-mark"><MIcon :name="iconMap[next.name] ?? 'arrow_forward'" :size="26" /></span>
      </MShape>
      <span class="flex min-w-0 flex-1 flex-col items-end gap-0.5">
        <span class="flex items-center gap-1 text-label-large opacity-80">
          Next · {{ next.section }}
          <MIcon name="arrow_forward" :size="18" class="m3-rtl:-scale-x-100" />
        </span>
        <span class="max-w-full truncate text-headline-small font-medium tracking-tight">{{ next.name }}</span>
      </span>
    </RouterLink>
  </nav>
</template>

<style scoped>
.pager-card {
  min-height: 6.5rem;
  text-decoration: none;
}
.pager-card.is-next {
  background: var(--tone-container);
  color: var(--tone-on-container);
}
.pager-card:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
.pager-mark {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  background: var(--tone);
  color: var(--tone-on);
}
</style>
