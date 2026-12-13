<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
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
        The screens of developer tools and dashboards: an API client, a network panel, a test explorer, a CI
        pipeline, keybindings settings and more, built from Material 3 parts (none of them is an M3 spec component).
        They show and edit data you give them and emit events; nothing here makes requests or runs tests by itself.
        All in the main entry, with no dependencies.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/devtools" />
  </div>
</template>
