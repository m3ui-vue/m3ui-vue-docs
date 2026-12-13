<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MGitGraph', description: 'A commit history with its graph: lanes, branch and merge curves in accent colors, refs as chips, dates by Intl. Virtualized.' },
  { name: 'MHexEditor', description: 'Binary data in hex and ASCII side by side: nibble editing, go to offset, byte groups and a data inspector, little or big endian.' },
  { name: 'MFileExplorer', description: 'A file manager view: folder tree, list or grid, breadcrumbs, file-type icons, multi-select, rename in place and drag to move.' },
  { name: 'MDockLayout', description: 'An IDE workspace of dockable tabbed panels: drag a tab to split or join groups, maximize, and save the layout as JSON.' },
  { name: 'MEditorTabs', description: 'Editor tabs: dirty dot that turns into close, pinned tabs, drag to reorder, middle-click close, overflow and context menus.' },
  { name: 'MApiRequest', description: 'A Postman-style request builder: method, URL synced with its params, auth, headers and body, then Send.' },
  { name: 'MApiResponse', description: 'The response: status by class, time and size, the body pretty, raw or previewed, headers and cookies.' },
  { name: 'MNetworkWaterfall', description: 'A DevTools network log with a waterfall of DNS, connect, TLS, waiting and download, virtualized.' },
  { name: 'MTestRunner', description: 'A test explorer: suites and tests with status and durations, filters, and failures with a diff.' },
  { name: 'MPipelineViewer', description: 'A CI pipeline as stages of jobs with connectors, live durations, retry and manual runs.' },
  { name: 'MShortcutEditor', description: 'Keybindings settings: record a shortcut by pressing it, with conflicts, search and reset.' },
  { name: 'MMarquee', description: 'An endless ticker of logos, headlines or cards, paused on hover, faded at the edges.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">DevTools</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Components for developer tools, IDEs and admin consoles: a commit graph, a hex editor, a file explorer, a dockable
        workspace and editor tabs, an API client, a network panel, a test explorer, a CI pipeline, keybindings settings
        and more, built from Material 3 parts (none of them is an M3 spec component). They show and edit data you give
        them and emit events; nothing here makes requests or runs tests by itself. All in the main entry, with no
        dependencies: the commit graph's lanes, the dock tree and the byte inspector are small engines of the library's
        own, exported as plain functions too.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/devtools" />
  </div>
</template>
