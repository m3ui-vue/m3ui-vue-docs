<script setup lang="ts">
// Each view's top bar: Hearth's mark, the view's title, theme, and the way back to the docs
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { MIconButton, MShape, MTooltip, useTheme } from '@m3ui-vue/m3ui-vue'
import { exampleSource } from '@/examples/registry'

defineProps<{ title: string; subtitle?: string }>()

const router = useRouter()
const { theme, cycle } = useTheme()
const themeIcon = computed(() => ({ light: 'light_mode', dark: 'dark_mode', system: 'brightness_auto' })[theme.value])
const openSource = () => window.open(exampleSource('smarthome'), '_blank', 'noopener')
</script>

<template>
  <header class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-1 bg-surface/90 ps-4 pe-2 backdrop-blur">
    <span class="relative me-2 grid h-10 w-10 shrink-0 place-items-center text-on-primary" aria-hidden="true">
      <MShape shape="Cookie6Sided" class="absolute inset-0 text-primary" />
      <svg viewBox="0 0 24 24" class="relative h-5 w-5" fill="currentColor">
        <!-- A house with a flame for a door -->
        <path d="M12 3 3 10v10h6v-5.5c0-1.7 1.3-3.5 3-4.5 1.7 1 3 2.8 3 4.5V20h6V10z" />
      </svg>
    </span>
    <div class="min-w-0 flex-1">
      <h1 class="truncate text-title-large font-semibold tracking-tight">{{ title }}</h1>
      <p v-if="subtitle" class="truncate text-body-small text-on-surface-variant">{{ subtitle }}</p>
    </div>
    <MTooltip :text="`Theme: ${theme}`" placement="bottom"><MIconButton :icon="themeIcon" :label="`Theme: ${theme}`" @click="cycle" /></MTooltip>
    <MTooltip text="Back to the docs" placement="bottom"><MIconButton icon="menu_book" label="Back to the docs" @click="router.push('/examples')" /></MTooltip>
    <MTooltip text="View source on GitHub" placement="bottom"><MIconButton icon="code" label="View source on GitHub" @click="openSource" /></MTooltip>
  </header>
</template>
