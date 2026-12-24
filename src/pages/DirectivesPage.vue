<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const directives = [
  { name: 'v-ripple', description: 'The Material 3 press ripple on any element: cards, rows, tiles, your own buttons.' },
  { name: 'v-state-layer', description: 'The Material 3 hover, focus, pressed and dragged tint on any element.' },
  { name: 'v-tooltip', description: 'A plain tooltip on any element from a string, without wrapping it.' },
  { name: 'v-focus-ring', description: 'The Material 3 focus ring on keyboard focus, for your own focusable elements.' },
  { name: 'v-scroll-elevation', description: 'Your own header takes the scrolled color once the content scrolls under it.' },
  { name: 'v-scrollbar', description: "Material 3's scrollbar, thin indicator or draggable, on any element that scrolls." },
  { name: 'v-carousel-parallax', description: "Compose's carousel parallax: masks and shifts the items of a scrolling row as they reach the edges." },
  { name: 'v-long-press', description: 'Run a function when an element is pressed and held, without also clicking it.' },
  { name: 'v-swipe', description: 'Run a function when an element is swiped left, right, up or down.' },
  { name: 'v-click-outside', description: 'Run a function when a press lands outside an element, to close your own panels.' },
  { name: 'v-skeleton', description: 'The real element becomes its own loading placeholder, keeping its size.' },
  { name: 'v-tour-step', description: 'Names an element so tours point at it without a CSS selector.' },
  { name: 'v-sparkle', description: 'Little stars twinkle over an element, to draw the eye to something new or special.' },
  { name: 'v-reveal', description: 'Elements fade or slide in as they scroll into view, cascading through a list.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Directives</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Attributes that add library behavior to your own elements, for when a whole component would be too much.
        <code>createM3UI()</code> registers them globally; without the plugin, import them by name and use them in
        <code>&lt;script setup&gt;</code> (<code>vRipple</code> becomes <code>v-ripple</code>).
      </p>
    </PageHeader>

    <OverviewGrid :items="directives" base="/directives" />
  </div>
</template>
