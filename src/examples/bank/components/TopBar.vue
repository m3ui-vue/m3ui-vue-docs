<script setup lang="ts">
// Each view's top bar: Kestrel's mark, the view's title, hide balances, theme, and the way back to the docs
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { MIconButton, MShape, MTooltip, useTheme } from '@m3ui-vue/m3ui-vue'
import { exampleSource } from '@/examples/registry'
import { useBank } from '../useBank'

defineProps<{ title: string }>()

const router = useRouter()
const { theme, cycle } = useTheme()
const themeIcon = computed(() => ({ light: 'light_mode', dark: 'dark_mode', system: 'brightness_auto' })[theme.value])
const { hideBalances } = useBank()
const openSource = () => window.open(exampleSource('bank'), '_blank', 'noopener')
</script>

<template>
  <header class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-1 bg-surface/90 ps-4 pe-2 backdrop-blur">
    <span class="relative me-2 grid h-10 w-10 shrink-0 place-items-center text-on-primary" aria-hidden="true">
      <MShape shape="Slanted" class="absolute inset-0 text-primary" />
      <svg viewBox="0 0 24 24" class="relative h-5 w-5" fill="currentColor">
        <!-- A kestrel's wing, stroke by stroke -->
        <path d="M3 15c4-1 7-4 9-9 1 4 0 7-2 9 3-1 6-1 11 1-5 1-9 2-13 2-2 0-4-1-5-3z" />
      </svg>
    </span>
    <h1 class="min-w-0 flex-1 truncate text-title-large font-semibold tracking-tight">{{ title }}</h1>
    <MTooltip :text="hideBalances ? 'Show balances' : 'Hide balances'" placement="bottom">
      <MIconButton :icon="hideBalances ? 'visibility' : 'visibility_off'" :label="hideBalances ? 'Show balances' : 'Hide balances'" @click="hideBalances = !hideBalances" />
    </MTooltip>
    <MTooltip :text="`Theme: ${theme}`" placement="bottom"><MIconButton :icon="themeIcon" :label="`Theme: ${theme}`" @click="cycle" /></MTooltip>
    <MTooltip text="Back to the docs" placement="bottom"><MIconButton icon="menu_book" label="Back to the docs" @click="router.push('/examples')" /></MTooltip>
    <MTooltip text="View source on GitHub" placement="bottom"><MIconButton icon="code" label="View source on GitHub" @click="openSource" /></MTooltip>
  </header>
</template>
