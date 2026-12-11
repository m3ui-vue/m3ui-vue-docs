<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MFlow', description: 'A node editor: drag nodes, connect handles, pan and zoom, select, undo, copy and paste, groups and automatic layouts.' },
  { name: 'MFlowNode', description: 'The default node: an M3 card with an icon, a label, a subtitle and its handles.' },
  { name: 'MFlowHandle', description: 'A connection point on a node, for nodes of your own.' },
  { name: 'MFlowControls', description: 'Zoom, fit, lock, undo and redo as a floating toolbar over the canvas.' },
  { name: 'MFlowMinimap', description: 'An overview of the whole flow that moves the view when dragged.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Flow</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A node editor for workflows, automations, pipelines, org charts and diagrams: nodes you drag on a canvas that
        pans and zooms, joined by edges you draw between handles. From the /flow entry point, with no dependencies.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/flow" />
  </div>
</template>
