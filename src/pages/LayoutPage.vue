<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MContainer', description: 'Constrains content width with responsive horizontal padding.' },
  { name: 'MGrid', description: 'A responsive CSS grid with per-breakpoint column counts.' },
  { name: 'MStack', description: 'Flex stack with gap, alignment, and optional dividers between items.' },
  { name: 'MSplitter', description: 'Two resizable panels divided by a draggable handle.' },
  { name: 'MResizable', description: 'A box resized from any edge or corner, with limits, aspect ratio, steps and the keyboard.' },
  { name: 'MTransformBox', description: 'Move, resize and rotate any content, with snapping, guides and two-finger gestures.' },
  { name: 'MDragHandle', description: 'The Material 3 capsule users drag to resize or move things, like the divider between panes.' },
  { name: 'MMasonry', description: 'Pinterest-style column layout that fills shortest-column-first.' },
  { name: 'MDashboardGrid', description: 'A widget grid people rearrange: drag to move, corner to resize, springs, touch and keyboard.' },
  { name: 'MText', description: 'Renders any of the 15 Material 3 typography variants.' },
  { name: 'MTitle', description: 'Semantic heading component in three sizes.' },
  { name: 'MSubtitle', description: 'Secondary heading text, muted color by default.' },
  { name: 'MKbd', description: 'Displays a keyboard shortcut as styled key chips.' },
  { name: 'MFlex', description: 'A thin, prop-driven wrapper around CSS flexbox.' },
  { name: 'MSpacer', description: 'Pushes flex siblings apart (flex: 1).' },
  { name: 'MCenter', description: 'Centers its children both horizontally and vertically.' },
  { name: 'MBox', description: 'Generic surface box with padding, radius, elevation, and border.' },
  { name: 'MSection', description: 'A titled content section with optional subtitle, actions, and divider.' },
  { name: 'MResponsive', description: 'Shows or hides content at specific breakpoints.' },
  { name: 'MRelative', description: 'Sets position: relative — the positioning parent for MAbsolute.' },
  { name: 'MAbsolute', description: 'Declarative absolute positioning with placement shortcuts.' },
  { name: 'MFixed', description: 'Same API as MAbsolute, pinned to the viewport instead.' },
  { name: 'MSticky', description: 'Sticks content to the top of its scroll container.' },
  { name: 'MScrollable', description: 'A constrained scroll area — vertical, horizontal, or both.' },
  { name: 'MAspectRatio', description: 'Maintains a consistent aspect ratio for media or containers.' },
  { name: 'MShape', description: "Clips content into one of M3's 35 expressive shapes, with spring-animated morphing." },
  { name: 'MAppLayout', description: 'Full app shell — drawer, header, content, footer, and fab slots.' },
  { name: 'MScaffold', description: 'The M3 app frame: top bar, content, bottom bar, FAB and a snackbar host.' },
  { name: 'MNavigationSuite', description: 'Navigation that adapts: a bottom bar on phones, a rail from tablets up.' },
  { name: 'MListDetail', description: 'List and detail side by side on wide screens, one at a time on small ones.' },
  { name: 'MSupportingPane', description: 'Main content with a supporting pane beside it, below it or in a sheet.' },
  { name: 'MFooter', description: 'Page footer with brand, content, social, and bottom-bar slots.' },
  { name: 'MOverlay', description: 'Full-screen overlay with scrim and teleport to body.' },
  { name: 'MFullscreen', description: 'Fills the entire viewport or parent for splash/loading screens.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Layout</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Components for structuring page layouts, grids, and content containers.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/layout" />
  </div>
</template>
