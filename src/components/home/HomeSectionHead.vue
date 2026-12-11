<script setup lang="ts">
// A home section's heading: an M3 shape as the marker, an overline and an emphasized headline.
import { MShape } from '@m3ui-vue/m3ui-vue'
import type { ShapeName } from '@m3ui-vue/m3ui-vue'

withDefaults(defineProps<{
  overline: string
  title: string
  shape?: ShapeName
  /** Tailwind text color class for the marker shape */
  color?: string
}>(), { shape: 'Cookie9Sided', color: 'text-primary' })
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-3">
      <MShape :shape="shape" class="h-8 w-8 shrink-0" :class="color" aria-hidden="true" />
      <p class="text-title-medium text-on-surface-variant">{{ overline }}</p>
    </div>
    <h2 class="max-w-3xl text-display-small font-medium tracking-[-0.025em] text-on-surface md:text-display-medium">
      {{ title }}
    </h2>
    <p v-if="$slots.default" class="max-w-2xl text-body-large text-on-surface-variant">
      <slot />
    </p>
  </div>
</template>
