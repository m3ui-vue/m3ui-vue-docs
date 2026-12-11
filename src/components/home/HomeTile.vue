<script setup lang="ts">
// One live tile of the home's 2.0 playground: a bold container block with the component's name, a short headline
// and a link to its docs page; the live demo goes in the default slot.
import { MIconButton } from '@m3ui-vue/m3ui-vue'

export type TileTone = 'primary' | 'secondary' | 'tertiary' | 'low' | 'surface' | 'high' | 'highest'

withDefaults(defineProps<{
  /** Component name, shown as the tile's overline */
  name: string
  /** Its docs page */
  to: string
  /** A short headline */
  title: string
  tone?: TileTone
}>(), { tone: 'surface' })

const toneClass: Record<TileTone, string> = {
  primary: 'bg-primary-container text-on-primary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
  low: 'bg-surface-container-low text-on-surface',
  surface: 'bg-surface-container text-on-surface',
  high: 'bg-surface-container-high text-on-surface',
  highest: 'bg-surface-container-highest text-on-surface',
}
</script>

<template>
  <article class="flex min-w-0 flex-col gap-5 rounded-[32px] p-5 md:p-6" :class="toneClass[tone]">
    <header class="flex items-start justify-between gap-3" style="--m3-content-color: currentColor">
      <div class="min-w-0">
        <p class="text-label-large opacity-75">{{ name }}</p>
        <h3 class="mt-1 text-headline-small font-medium tracking-[-0.01em]">{{ title }}</h3>
      </div>
      <MIconButton icon="arrow_outward" variant="outlined" :to="to" :label="`${name} documentation`" class="shrink-0" />
    </header>
    <div class="flex min-w-0 flex-1 flex-col justify-center">
      <slot />
    </div>
  </article>
</template>
