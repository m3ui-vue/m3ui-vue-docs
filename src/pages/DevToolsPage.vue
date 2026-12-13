<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MGitGraph', description: 'A commit history with its graph: lanes, branch and merge curves in accent colors, refs as chips, dates by Intl. Virtualized.' },
  { name: 'MHexEditor', description: 'Binary data in hex and ASCII side by side: nibble editing, go to offset, byte groups and a data inspector, little or big endian.' },
  { name: 'MFileExplorer', description: 'A file manager view: folder tree, list or grid, breadcrumbs, file-type icons, multi-select, rename in place and drag to move.' },
  { name: 'MDockLayout', description: 'An IDE workspace of dockable tabbed panels: drag a tab to split or join groups, maximize, and save the layout as JSON.' },
  { name: 'MEditorTabs', description: 'Editor tabs: dirty dot that turns into close, pinned tabs, drag to reorder, middle-click close, overflow and context menus.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">DevTools</h1>
      <p class="mb-4 text-body-large text-on-surface-variant">
        Components for developer tools, IDEs and admin consoles, built from Material 3 parts (none of them is an M3 spec
        component). No dependency: the commit graph's lanes, the dock tree and the byte inspector are the library's own
        small engines, exported as plain functions too.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/devtools" />
  </div>
</template>
