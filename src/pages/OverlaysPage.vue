<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MBottomSheet', description: 'A sheet that slides up from the bottom, with drag-to-dismiss.' },
  { name: 'MBottomSheetScaffold', description: 'A standard bottom sheet that stays over the screen, peeking until dragged up.' },
  { name: 'MSideSheet', description: 'A panel that slides in from the right edge of the screen.' },
  { name: 'MLoadingOverlay', description: 'A spinner overlay layered on content, or covering the whole viewport.' },
  { name: 'MWindow', description: 'A floating, draggable, resizable window for desktop-style multi-window UIs.' },
  { name: 'MBar', description: 'A draggable Electron title bar for frameless windows.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Overlays</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Panels, sheets, and overlays that appear above the main content.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/overlays" />
  </div>
</template>
