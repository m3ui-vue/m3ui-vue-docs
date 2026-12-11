<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MTabs', description: 'Switches between views with an animated sliding indicator.' },
  { name: 'MMenu', description: 'A trigger-based dropdown menu with items, dividers, and submenus.' },
  { name: 'MMenuBar', description: 'A desktop-style menu bar (File, Edit, View…) of MMenus, with keyboard navigation between titles.' },
  { name: 'MContextMenu', description: 'A right-click context menu using the same item building blocks as MMenu.' },
  { name: 'MBreadcrumbs', description: 'A navigation trail showing the current page\'s hierarchy.' },
  { name: 'MScrollSpy', description: 'An on-this-page table of contents that marks the section in view and scrolls to the one picked.' },
  { name: 'MStepper', description: 'A horizontal or vertical multi-step wizard.' },
  { name: 'MPagination', description: 'Page navigation: previous/next with a range label, or the page numbers.' },
  { name: 'MLink', description: 'Text link: RouterLink or <a>, external links with icon, new tab and rel handled.' },
  { name: 'MNavigationBar', description: 'A mobile bottom navigation bar with a pill indicator and badges.' },
  { name: 'MShortNavigationBar', description: "M3 Expressive's shorter (64dp) navigation bar, with equal/centered arrangement and top/start icon position." },
  { name: 'MNavigationDrawer', description: 'A slide-out or inline drawer of grouped, nestable navigation items.' },
  { name: 'MNavigationRail', description: 'Compact vertical navigation with expanded and modal flyout variants.' },
  { name: 'MToolbar', description: 'Docked or floating container for grouping icon buttons, with an optional FAB.' },
  { name: 'MContextualToolbar', description: 'A floating toolbar next to a text selection, an element or a point, like an editor\'s formatting bubble.' },
  { name: 'MTopAppBar', description: 'A top app bar in center, small, medium, and large M3 layouts.' },
  { name: 'MBottomAppBar', description: 'A bottom bar with actions and a FAB, standard or flexible, that can hide while scrolling.' },
  { name: 'MSearchBar', description: 'A search field that expands into a docked panel or fullscreen overlay.' },
  { name: 'MAppBarRow', description: 'A row of app bar actions that folds what does not fit into an overflow menu.' },
  { name: 'MAppBarColumn', description: 'App bar actions stacked top to bottom for a vertical toolbar, with the same overflow menu.' },
  { name: 'MAppBarWithSearch', description: 'A top app bar with a search bar in place of the title, or the search floating on its own.' },
  { name: 'MAppBar', description: 'A simple, generic slot-based app bar.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Navigation</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Components for navigating between views, sections, and pages.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/navigation" />
  </div>
</template>
