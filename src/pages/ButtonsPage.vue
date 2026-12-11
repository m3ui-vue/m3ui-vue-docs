<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MButton', description: 'The standard M3 button — five variants, five expressive size tiers.' },
  { name: 'MIconButton', description: 'A button that shows only an icon, same sizing system as MButton.' },
  { name: 'MFab', description: 'Floating Action Button — extended, speed-dial, or a fully custom panel.' },
  { name: 'MFabMenu', description: 'A FAB that expands into a labeled action list.' },
  { name: 'MSplitButton', description: 'A main action plus a dropdown of alternatives.' },
  { name: 'MButtonGroup', description: 'A set of buttons sharing selection state, standard or connected.' },
  { name: 'MSegmentedButton', description: 'Joined segments for choosing between a small set of options.' },
  { name: 'MToggleButton', description: 'A standalone toggle button that morphs shape and color on check.' },
  { name: 'MCopyButton', description: 'Copies a value to the clipboard, swaps to a checkmark on success.' },
  { name: 'MExportButton', description: 'Serializes data and triggers a real CSV/JSON download.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Buttons</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Buttons let users take actions and make choices with a single tap.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/buttons" />
  </div>
</template>
