<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MTable', description: 'A simple table — sortable columns, search, pagination, optional selection.' },
  { name: 'MDataTable', description: 'Feature-rich table: resize/pin/toggle columns, grouping, density, expandable rows, CSV export.' },
  { name: 'MTreeTable', description: 'Hierarchical table with expandable rows for nested data like file systems.' },
  { name: 'MVirtualTable', description: 'Virtualized rendering for smooth scrolling through thousands of rows.' },
  { name: 'MSpreadsheet', description: 'Editable cells like a small Excel: formulas, fill handle, copy and paste with Excel, frozen rows.' },
  { name: 'MFilterBuilder', description: 'Visual filters (field · operator · value, all / any, groups) and filterRows() to apply them to any table.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Tables</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Components for displaying tabular data with sorting, searching, and pagination.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/tables" />
  </div>
</template>
