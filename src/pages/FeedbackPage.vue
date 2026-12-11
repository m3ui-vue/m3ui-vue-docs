<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MAlert', description: 'An inline banner for contextual status messages — info, success, warning, or error.' },
  { name: 'MDialog', description: 'The generic M3 modal shell — centered card or full-screen, icon slot, scroll divider.' },
  { name: 'MConfirmDialog', description: 'A pre-built confirmation dialog with loading state and danger mode.' },
  { name: 'MPermissionPrompt', description: 'Explains a permission before the system asks; offers the settings once it is denied for good.' },
  { name: 'MSplash', description: 'A launch screen while the app starts: logo, name, a late loading indicator and an exit.' },
  { name: 'MTooltip', description: 'A hover/focus-triggered label — plain text, or a rich variant with actions.' },
  { name: 'MLabel', description: 'A label anchored to its content, shown while it\'s pressed, dragged or hovered, or always.' },
  { name: 'MProgressBar', description: 'A linear progress indicator — determinate, indeterminate, or wavy.' },
  { name: 'MPageProgress', description: 'A thin route/page-level loading bar, auto-wired to vue-router.' },
  { name: 'MCircleProgressBar', description: 'A circular progress indicator — smooth arc or the wavy Expressive ring.' },
  { name: 'MSpinner', description: 'A small circular loading spinner, standard or wavy.' },
  { name: 'MLoadingIndicator', description: 'The M3 Expressive shape-morphing loading indicator.' },
  { name: 'MPullToRefresh', description: 'Wraps a scrollable container and fires a refresh event on pull.' },
  { name: 'MExpansionPanel', description: 'A collapsible section with a smooth height animation.' },
  { name: 'MCollapse', description: 'Shows and hides its content with a height animation; inert while closed.' },
  { name: 'MNotificationCenter', description: 'An inbox: grouped by day, unread marked, filter, mark all read, swipe to dismiss.' },
  { name: 'MSnackbarHost', description: 'M3 snackbars anywhere: a queue you call from any code, shown one at a time.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Feedback</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Components for communicating status, progress, and confirmations to the user.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/feedback" />
  </div>
</template>
