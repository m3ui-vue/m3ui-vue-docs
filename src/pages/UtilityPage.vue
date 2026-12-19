<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MScheme', description: 'Paints its content with its own color scheme, from a seed color or an image\'s dominant color.' },
  { name: 'MFileUpload', description: 'Drag-and-drop file upload zone with previews and progress tracking.' },
  { name: 'MImageCropper', description: 'Crop a picture to a frame you drag and resize, at an aspect or free, square or round; rotate, flip and export.' },
  { name: 'MDragDropList', description: 'Reorder a list of items via native HTML5 drag-and-drop.' },
  { name: 'MSwipeToDismiss', description: 'Swipe content left or right to dismiss it, uncovering actions behind.' },
  { name: 'MSwipeActions', description: 'A row that reveals actions when swiped sideways, also reachable by keyboard.' },
  { name: 'MSelectionBox', description: 'Rubber-band selection over any items, with Shift to add and Ctrl / ⌘ to toggle.' },
  { name: 'MZoomable', description: 'A zoom and pan container: pinch, wheel, drag and fling, keyboard, bounds and fit.' },
  { name: 'MInfiniteCanvas', description: 'An endless surface to pan and zoom: positioned items, grid, snap, marquee selection, minimap.' },
  { name: 'MConnectionLayer', description: 'Wires between ports on any element: drag, tap or keyboard to connect, with rules and v-model.' },
  { name: 'MTransition', description: 'Material 3 navigation transitions: shared axis and fade through.' },
  { name: 'MRouteTransition', description: 'Animated page changes for vue-router: 23 presets switchable at runtime, playing backward when you go back mid-way.' },
  { name: 'MContainerTransform', description: 'Whatever you tap (a card, a list item, a FAB) grows into the view it opens, and shrinks back.' },
  { name: 'MTransferList', description: 'Move items between two panels with optional per-panel search.' },
  { name: 'MHotkeys', description: 'Registers global keyboard shortcuts, with an optional on-screen overlay.' },
  { name: 'MInfiniteScroll', description: 'Emits an event to load more content as the user scrolls near the bottom.' },
  { name: 'MTour', description: 'A guided, step-by-step walkthrough that highlights elements on the page.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Utility</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Interactive utilities for file handling, drag-and-drop, keyboard shortcuts, and more.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/utility" />
  </div>
</template>
