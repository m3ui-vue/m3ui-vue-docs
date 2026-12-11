<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MFloorPlan', description: 'Tables (with chairs, statuses, badges, merges), zones, walls and decor, scaled to its width; arrange it or run service on it.' },
  { name: 'MFloorPlanToolbar', description: 'Move, draw walls and zones, add tables and decor, align and distribute, duplicate, delete, undo and redo.' },
  { name: 'MFloorPlanInspector', description: 'Edits what is picked, with a slot per kind for fields of your own.' },
  { name: 'MFloorPlanLegend', description: 'The statuses with their colors and counts, and the seats taken; pick one to highlight its tables.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Floor plan</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Rooms of tables for restaurants, bars and events: arrange them with a toolbar and an inspector, draw walls and
        zones, place decor (built-in kinds or your own), then run service with each table colored by a status of yours,
        merged tables and anything else you lay over it. Undo and redo built in. From the main entry point, with no
        dependencies; useFloorPlan() builds controls of your own.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/floorplan" />
  </div>
</template>
