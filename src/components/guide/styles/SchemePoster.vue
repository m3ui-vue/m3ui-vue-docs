<script setup lang="ts">
/**
 * A color scheme as a small poster: primary, secondary and tertiary as big shapes with their on- colors, the
 * surface containers as a ramp, and a caption. It paints with whatever scheme it sits in: the site's, or an MScheme
 * around it (a palette tile, the seed preview).
 */
import { MShape } from '@m3ui-vue/m3ui-vue'

defineProps<{ title?: string; caption?: string }>()

const ramp = ['lowest', 'low', '', 'high', 'highest'].map((s) => (s ? `surface-container-${s}` : 'surface-container'))
</script>

<template>
  <div class="scheme-poster flex min-w-0 flex-col gap-2 rounded-[2rem] bg-surface p-2.5 text-on-surface shadow-elevation-2">
    <div class="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-2">
      <div class="relative flex aspect-square min-w-0 flex-col justify-between overflow-hidden rounded-[1.5rem] bg-primary p-3 text-on-primary">
        <span class="text-label-large">Primary</span>
        <span class="text-display-small font-medium leading-none tracking-[-0.03em]">Aa</span>
        <MShape shape="Flower" :animate="false" class="absolute -end-6 -top-6 h-20 w-20 opacity-25" aria-hidden="true" />
      </div>
      <div class="grid min-w-0 grid-rows-2 gap-2">
        <div class="flex min-w-0 items-end rounded-full bg-secondary-container px-3 pb-2.5 text-on-secondary-container">
          <span class="truncate text-label-medium">Secondary</span>
        </div>
        <MShape shape="Cookie4Sided" :animate="false" class="min-h-0 w-full">
          <span class="grid h-full w-full place-items-center bg-tertiary text-label-medium text-on-tertiary">Tertiary</span>
        </MShape>
      </div>
    </div>
    <div class="flex h-9 overflow-hidden rounded-full border border-outline-variant" aria-hidden="true">
      <span v-for="r in ramp" :key="r" class="flex-1" :style="{ background: `var(--color-${r})` }" />
    </div>
    <div v-if="title || caption" class="flex min-w-0 items-center justify-between gap-2 px-1.5 pb-0.5">
      <span v-if="title" class="min-w-0 truncate text-title-medium font-medium">{{ title }}</span>
      <span v-if="caption" class="shrink-0 rounded-full bg-tertiary-container px-2.5 py-0.5 text-label-medium text-on-tertiary-container">{{ caption }}</span>
    </div>
  </div>
</template>
