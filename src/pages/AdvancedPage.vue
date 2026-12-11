<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MCalendar', description: 'A monthly calendar grid with color-coded, clickable events.' },
  { name: 'MScheduler', description: 'A week or day time-grid scheduler for start/end-time events.' },
  { name: 'MKanban', description: 'A drag-and-drop kanban board with customizable card rendering.' },
  { name: 'MCommandPalette', description: 'A searchable, keyboard-driven command palette with a global hotkey.' },
  { name: 'MSpotlightSearch', description: 'A spotlight-style search overlay for consumer-driven async results.' },
  { name: 'MChart', description: 'A theme-aware Chart.js wrapper — line, bar, pie, doughnut, and radar.' },
  { name: 'MShader', description: 'A canvas container for hand-written GLSL/WGSL shaders.' },
  { name: 'MParticles', description: 'Animated particles (links, snow, bubbles, stars) in the theme\'s colors, on tsParticles.' },
  { name: 'MQRCode', description: 'Generates a scannable QR code as inline SVG.' },
  { name: 'MBarcode', description: 'Generates a barcode as inline SVG in several symbologies.' },
  { name: 'MSeatMap', description: 'Seat picker for cinemas, theaters, buses and planes, drawn from rows of characters.' },
  { name: 'MCandlestickChart', description: 'OHLC price chart in plain SVG with volume, moving averages, pan and zoom.' },
  { name: 'MOrderBook', description: 'Live market depth: bids and asks with totals, depth bars, spread and flashes.' },
  { name: 'MMortgageCalculator', description: 'Loan calculator with monthly payment, interest split and amortization schedule.' },
  { name: 'MBodyMap', description: 'Front and back body silhouette with regions to mark, with severity levels.' },
  { name: 'MOdontogram', description: 'Dental chart: 32 or 20 teeth, five surfaces each, FDI or Universal numbering.' },
  { name: 'MVitalsChart', description: 'Vitals flowsheet: rows per vital sign with normal bands and a shared crosshair.' },
  { name: 'MQuiz', description: 'Quiz with choice, true/false, ordering and typed questions, score and review.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Advanced</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Complex interactive components for calendars, kanban boards, schedulers, search, charts, shaders, and codes.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/advanced" />
  </div>
</template>
