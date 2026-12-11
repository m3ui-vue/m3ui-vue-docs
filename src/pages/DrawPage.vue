<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MDrawCanvas', description: 'A drawing surface: pens with stylus pressure, an eraser that cuts strokes, shapes, text, lasso selection, layers, undo; infinite or in pages.' },
  { name: 'MDrawToolbar', description: 'The floating toolbar: tools, colors, sizes, undo and redo.' },
  { name: 'MDrawLayers', description: 'The layers panel: pick, show, lock, rename, reorder, add and delete.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Drawing</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Sketching and handwriting: pens that follow a stylus' pressure (and its eraser end), shapes, text, layers and a
        lasso, on an endless canvas or on pages. The drawing is plain data you keep with v-model and export as SVG or
        PNG. From the /draw entry point, with no dependencies.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/draw" />
  </div>
</template>
