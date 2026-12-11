<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MGantt', description: 'A Gantt chart: tasks in a tree beside bars you drag, resize and link, with auto scheduling, the critical path and baselines.' },
  { name: 'MResourceTimeline', description: 'People, tables or rooms in rows with their bookings along the time: shifts, reservations, overlaps and conflicts.' },
  { name: 'MGanttControls', description: 'The scale, zoom, today, fold and undo toolbar for either.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Gantt</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Planning on a timeline that zooms from hours to years: a Gantt chart for tasks and the order they depend on,
        and a resource timeline for who or what is busy when. With scheduling, the critical path, and import and
        export to CSV, JSON and Microsoft Project. From the /gantt entry point, with no dependencies.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/gantt" />
  </div>
</template>
