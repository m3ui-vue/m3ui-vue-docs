<script setup lang="ts">
/**
 * The preview of a demo that only runs inside the desktop app (Electron or Tauri): a quiet block that says so, with
 * a window icon in a shape, instead of an empty stage. The text goes in the slot (bare <code>, <a> get the guide look).
 */
import { MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import '../guide.css'

withDefaults(defineProps<{ icon?: string }>(), { icon: 'desktop_windows' })
</script>

<template>
  <div class="flex w-full min-w-0 items-center gap-4 rounded-[1.5rem] bg-surface-container-low p-4 sm:p-5">
    <span class="relative grid h-12 w-12 shrink-0 place-items-center" aria-hidden="true">
      <MShape shape="Cookie6Sided" :animate="false" fill="var(--color-secondary-container)" class="absolute inset-0 h-full w-full" />
      <MIcon :name="icon" :size="24" class="relative text-on-secondary-container" />
    </span>
    <div class="guide-prose min-w-0 flex-1">
      <p><slot /></p>
    </div>
  </div>
</template>
