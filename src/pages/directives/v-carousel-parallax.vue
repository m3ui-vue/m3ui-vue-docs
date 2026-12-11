<script setup lang="ts">
import { MCard, vCarouselParallax } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=800&h=900&fit=crop`
// Different widths, as Compose's multi-aspect sample
const items = [
  { id: '1506905925346-21bda4d32df4', w: 305 },
  { id: '1507525428034-b723cf961d3e', w: 205 },
  { id: '1519681393784-d120267933ba', w: 275 },
  { id: '1472214103451-9374bd1c798e', w: 350 },
  { id: '1518791841217-8f162f1e1131', w: 100 },
  { id: '1501785888041-af3ef285b470', w: 260 },
  { id: '1470071459604-3b5ec3a7fe05', w: 180 },
]

const types: TypeDef[] = [
  {
    name: 'CarouselParallaxValue',
    description: 'What v-carousel-parallax accepts',
    fields: [
      { name: '(none) / number / string', type: 'undefined | number | string', description: "Corner radius of the mask (px or any CSS length), Compose's shape" },
      { name: 'false', type: 'false', description: 'Off' },
      { name: '{ … }', type: 'CarouselParallaxOptions', description: 'radius, scroller (element, selector or window; default: the nearest scrolling ancestor), disabled' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">v-carousel-parallax</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Compose's carouselParallaxScrollEffect: on the items of a plain scrolling row or column, each item is masked as it
        nears the edges and its content shifts against the scroll, a parallax that gives an uncontained, multi-aspect
        carousel (items of different sizes). The strength follows the item's aspect ratio, as in Compose.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Multi-aspect row"
      description="A horizontally scrolling row of images of different widths, each with v-carousel-parallax=&quot;28&quot;. Scroll it: items entering and leaving are masked and their picture slides."
      :code="`<div class=&quot;flex w-full gap-2 overflow-x-auto px-4 pb-2&quot;>
  <img
    v-for=&quot;p in items&quot;
    :key=&quot;p.id&quot;
    v-carousel-parallax=&quot;28&quot;
    :src=&quot;photo(p.id)&quot;
    :style=&quot;{ width: p.w + 'px' }&quot;
    class=&quot;h-[221px] shrink-0 object-cover&quot;
    alt=&quot;&quot;
  />
</div>`"
      :script="`import { vCarouselParallax } from '@m3ui-vue/m3ui-vue'

const photo = (id: string) => \`https://images.unsplash.com/photo-\${id}?w=800&h=900&fit=crop\`
// Different widths, as Compose's multi-aspect sample
const items = [
  { id: '1506905925346-21bda4d32df4', w: 305 },
  { id: '1507525428034-b723cf961d3e', w: 205 },
  { id: '1519681393784-d120267933ba', w: 275 },
  { id: '1472214103451-9374bd1c798e', w: 350 },
  { id: '1518791841217-8f162f1e1131', w: 100 },
  { id: '1501785888041-af3ef285b470', w: 260 },
  { id: '1470071459604-3b5ec3a7fe05', w: 180 },
]`"
    >
      <div class="flex w-full gap-2 overflow-x-auto px-4 pb-2">
        <img
          v-for="p in items"
          :key="p.id"
          v-carousel-parallax="28"
          :src="photo(p.id)"
          :style="{ width: p.w + 'px' }"
          class="h-[221px] shrink-0 object-cover"
          alt=""
        />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Value</h3>
    <TypesTable :types="types" />

    <MCard class="mt-4 overflow-hidden border-s-4 border-s-tertiary p-5">
      <p class="mb-2 text-title-small font-medium">Details</p>
      <ul class="list-inside list-disc space-y-1 text-body-medium text-on-surface-variant">
        <li>A port of Compose's <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">Modifier.carouselParallaxScrollEffect</code> (mask, translation and intensity formulas), drawn with <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">clip-path</code> and <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">translate</code>; mirrored in right to left</li>
        <li>It goes on the items of any scroll container, not on MCarousel, whose items are all the same size and masked by its keylines</li>
      </ul>
    </MCard>

    <ComponentPager current="v-carousel-parallax" />
  </div>
</template>
