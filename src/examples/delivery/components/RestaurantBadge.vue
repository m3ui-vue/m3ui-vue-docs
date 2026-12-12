<script setup lang="ts">
// A restaurant's badge: its icon on its own expressive shape, in its color role
import { MShape } from '@m3ui-vue/m3ui-vue'
import type { Restaurant } from '../data'

withDefaults(defineProps<{ restaurant: Restaurant; size?: number }>(), { size: 48 })

const tones = {
  primary: ['text-primary-container', 'text-on-primary-container'],
  secondary: ['text-secondary-container', 'text-on-secondary-container'],
  tertiary: ['text-tertiary-container', 'text-on-tertiary-container'],
} as const
</script>

<template>
  <span class="relative grid shrink-0 place-items-center" :class="tones[restaurant.tone][1]" :style="{ width: `${size}px`, height: `${size}px` }">
    <MShape :shape="restaurant.shape" :animate="false" class="absolute inset-0" :class="tones[restaurant.tone][0]" />
    <span class="material-symbols-outlined relative" :style="{ fontSize: `${Math.round(size / 2)}px` }" aria-hidden="true">{{ restaurant.icon }}</span>
  </span>
</template>
