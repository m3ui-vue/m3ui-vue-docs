<script setup lang="ts">
// Every component section as a row with its own M3 shape; the shape morphs while the row is hovered or focused.
import { ref } from 'vue'
import { MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import type { ShapeName } from '@m3ui-vue/m3ui-vue'

export interface HomeCategory { label: string; icon: string; count: number; to: string }
defineProps<{ categories: HomeCategory[] }>()

const shapes: ShapeName[] = [
  'Cookie9Sided', 'Sunny', 'Clover4Leaf', 'Gem', 'Arch', 'Pill', 'Flower', 'Cookie6Sided', 'Pentagon', 'SoftBurst',
  'Puffy', 'Bun', 'Clover8Leaf', 'Oval', 'Ghostish', 'Diamond', 'Cookie12Sided', 'Fan', 'PuffyDiamond', 'Boom', 'Heart',
]
const tones = [
  { shape: 'text-primary', icon: 'text-on-primary' },
  { shape: 'text-secondary', icon: 'text-on-secondary' },
  { shape: 'text-tertiary', icon: 'text-on-tertiary' },
]
const active = ref<number | null>(null)
</script>

<template>
  <div class="@container">
  <div class="grid grid-cols-1 gap-2 @lg:grid-cols-2 @3xl:grid-cols-3">
    <router-link
      v-for="(cat, i) in categories"
      :key="cat.to"
      :to="cat.to"
      class="group flex items-center gap-4 rounded-[28px] bg-surface-container-low py-3 pe-5 ps-3 text-on-surface no-underline outline-offset-2 transition-colors duration-200 hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-primary"
      @pointerenter="active = i"
      @pointerleave="active = null"
      @focus="active = i"
      @blur="active = null"
    >
      <span class="relative h-14 w-14 shrink-0">
        <MShape
          :shape="active === i ? 'Circle' : shapes[i % shapes.length]!"
          class="h-full w-full"
          :class="tones[i % 3]!.shape"
          aria-hidden="true"
        />
        <span class="absolute inset-0 flex items-center justify-center" :class="tones[i % 3]!.icon">
          <MIcon :name="cat.icon" :size="24" />
        </span>
      </span>
      <span class="min-w-0 flex-1 truncate text-title-medium">{{ cat.label }}</span>
      <span class="text-headline-small font-medium tabular-nums text-on-surface-variant group-hover:text-on-surface">{{ cat.count }}</span>
    </router-link>
  </div>
  </div>
</template>
