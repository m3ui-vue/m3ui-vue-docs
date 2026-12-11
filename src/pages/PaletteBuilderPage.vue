<template>
  <div class="flex flex-col gap-16">
    <PaletteStudio>
      <h1 class="mb-2 text-headline-large font-medium">Palette Builder</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Pick your seed colors, preview every generated token, and apply the palette to this page in real time.
        The scheme comes from Google's dynamic color algorithm, the same one the library uses for
        <RouterLink to="/styles/palettes#seed" class="text-primary underline">its seed option</RouterLink>, or from the builder's
        classic algorithm, which keeps very saturated colors closer to the ones you pick. Copy the CSS when you're happy
        and drop it into your project, or tweak any token by hand first.
      </p>
    </PaletteStudio>

    <section class="flex flex-col gap-8">
      <HomeSectionHead overline="Component preview" title="Every component, in your palette." shape="SoftBurst" color="text-tertiary">
        All components below react to the active palette in real time — including any custom preview from the builder
        above (Preview on page).
      </HomeSectionHead>
      <PaletteShowcase />
    </section>
  </div>
</template>

<script setup lang="ts">
import PaletteStudio from '@/components/pages/palette/PaletteStudio.vue'
import PaletteShowcase from '../components/PaletteShowcase.vue'
import HomeSectionHead from '@/components/home/HomeSectionHead.vue'
</script>
