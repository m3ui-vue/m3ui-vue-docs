<script setup lang="ts">
import { tr } from '@/i18n'
import { defineAsyncComponent, ref, watch } from 'vue'
import { MAlert, MAnimatedNumber, MButton, MCopyButton, MIcon, MShape, vReveal } from '@m3ui-vue/m3ui-vue'
import { sections } from '@/nav/sections'
import { examples } from '@/examples/registry'
import HomeHero from '@/components/home/HomeHero.vue'
import HomePlayground from '@/components/home/HomePlayground.vue'
import HomeThemeLab from '@/components/home/HomeThemeLab.vue'
import HomeCategories from '@/components/home/HomeCategories.vue'
import HomeSectionHead from '@/components/home/HomeSectionHead.vue'
import { useInView } from '@/components/home/useInView'
import { emitDemo } from '@/components/home/demoEvent'

// Code editor, markdown, QR and barcode pull in codemirror, markdown-it and friends: their chunk loads only when
// the section gets near the screen.
const HomeEditors = defineAsyncComponent(() => import('@/components/home/HomeEditors.vue'))
const editorsEl = ref<HTMLElement | null>(null)
const editorsNear = useInView(editorsEl, { rootMargin: '600px', once: true })

// Built from the drawer's Components section so the counts can't drift from the actual pages.
const categoryLabels: Record<string, string> = { Buttons: tr('Buttons & Actions'), Inputs: tr('Inputs & Forms') }
const componentItems = sections.find((s) => s.title === 'Components')!.items
const categories = componentItems.map((item) => ({
  label: categoryLabels[item.label] ?? item.label,
  icon: item.icon!,
  count: item.children?.length ?? 0,
  to: item.to as string,
}))
const componentCount = categories.reduce((n, c) => n + c.count, 0)

// The numbers roll up once the strip is on screen
const statsEl = ref<HTMLElement | null>(null)
const statsSeen = useInView(statsEl, { once: true })
const stats = [
  { value: componentCount, label: tr('components'), to: '/components/buttons', cls: 'bg-tertiary-container text-on-tertiary-container rounded-[48px]' },
  { value: 40, label: 'color palettes', to: '/styles/palettes', cls: 'bg-surface-container-high text-on-surface rounded-[16px]' },
  { value: 35, label: 'morphing shapes', to: '/styles/shapes', cls: 'bg-secondary-container text-on-secondary-container rounded-[48px]' },
  { value: examples.length, label: 'example apps', to: '/examples', cls: 'bg-primary text-on-primary rounded-[16px]' },
]
const shown = ref(stats.map(() => 0))
watch(statsSeen, (seen) => { if (seen) shown.value = stats.map((s) => s.value) })

// Same questions and answers as the FAQPage JSON-LD in index.html: keep the two in sync.
const faq = [
  {
    q: 'Is there a Material UI (MUI) for Vue?',
    a: 'MUI itself is React only. M3UI Vue fills that role for Vue 3: a complete Material Design 3 component library (buttons, fields, pickers, dialogs, navigation, tables and 300+ more) styled with Tailwind CSS v4.',
  },
  {
    q: 'How is M3UI Vue different from Vuetify?',
    a: "M3UI Vue follows the current Material Design 3 spec and its Expressive updates, ported from Google's own Compose Material 3 source, and it is built on Tailwind CSS v4: you style and lay out with ordinary Tailwind utilities, and every component is tree-shakeable.",
  },
  {
    q: 'Is Vue Material still maintained?',
    a: 'The vue-material package was built for Vue 2 and the original Material Design, and its last release (2023) is still a 1.0 beta. M3UI Vue is an actively maintained Material Design 3 library for Vue 3, with Nuxt support.',
  },
  {
    q: 'Is M3UI Vue free?',
    a: 'Yes. It is MIT licensed, for personal and commercial projects.',
  },
]

const installCommand = 'pnpm add @m3ui-vue/m3ui-vue'
</script>

<template>
  <div class="@container">
  <div class="flex flex-col gap-16 @3xl:gap-24">
    <!-- Hero + numbers -->
    <div class="flex flex-col gap-3 @3xl:gap-4">
      <HomeHero :component-count="componentCount" />

      <div ref="statsEl" class="grid grid-cols-2 gap-3 @3xl:grid-cols-4 @3xl:gap-4">
        <router-link
          v-for="(s, i) in stats"
          :key="s.label"
          :to="s.to"
          class="group flex flex-col justify-between gap-6 p-5 no-underline outline-offset-2 transition-[filter] duration-200 hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-primary @3xl:p-6"
          :class="s.cls"
        >
          <MIcon name="arrow_outward" :size="20" class="self-end opacity-60 transition-opacity group-hover:opacity-100" />
          <span>
            <span class="block text-display-small font-bold tracking-[-0.04em] tabular-nums @3xl:text-display-medium">
              <MAnimatedNumber :value="shown[i]!" />
            </span>
            <span class="text-title-medium">{{ s.label }}</span>
          </span>
        </router-link>
      </div>

      <MAlert variant="outlined" tone="warning" icon="construction" :closable="false" class="mt-2">
        <strong>Documentation in progress</strong> — These docs are still being built out.
        Some components, props, events, and slots may exist in the library but are not yet documented here.
        If something seems missing, check the source types or open an issue on GitHub.
      </MAlert>
    </div>

    <!-- The 2.0 playground -->
    <section class="flex flex-col gap-8">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <HomeSectionHead overline="New in 2.0" title="Touch it. It's M3 Expressive." shape="SoftBurst">
          Every tile is the real component. Press, drag, swipe and toggle: the springs, shape morphs and colors are
          ported from Google's Compose Material 3 source.
        </HomeSectionHead>
        <MButton variant="tonal" morph icon="new_releases" to="/changelog">What's new</MButton>
      </div>
      <HomePlayground />
    </section>

    <!-- Theming -->
    <HomeThemeLab v-reveal />

    <!-- Every section of the library -->
    <section class="flex flex-col gap-8">
      <HomeSectionHead overline="The library" :title="`${componentCount} components, ${categories.length} families.`" shape="Clover4Leaf" color="text-tertiary">
        From buttons and fields to maps, Gantt charts, PDF signing and floor plans. Heavy families live in their own
        entry points, so you only ship what you import.
      </HomeSectionHead>
      <HomeCategories :categories="categories" />
    </section>

    <!-- Editors and codes (lazy) -->
    <section ref="editorsEl" class="flex flex-col gap-8">
      <HomeSectionHead overline="Beyond the basics" title="Code, markdown and codes, themed." shape="Gem" color="text-secondary">
        A code editor with syntax highlighting, a markdown renderer with copy buttons and line highlights, QR codes
        and barcodes: all following the active palette.
      </HomeSectionHead>
      <HomeEditors v-if="editorsNear" />
      <div v-else class="min-h-[640px] rounded-[32px] bg-surface-container-low" aria-hidden="true" />
    </section>

    <!-- FAQ -->
    <!-- Same questions and answers as the FAQPage JSON-LD in index.html: keep the two in sync. -->
    <section class="grid grid-cols-1 gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] @3xl:gap-10">
      <div class="flex flex-col gap-4 @3xl:sticky @3xl:top-8 @3xl:self-start">
        <MShape shape="Puffy" class="h-20 w-20 text-primary @3xl:h-28 @3xl:w-28" aria-hidden="true" />
        <h2 class="text-display-small font-medium tracking-[-0.025em] text-on-surface">Frequently asked questions</h2>
      </div>
      <div class="flex flex-col gap-3">
        <article v-for="item in faq" :key="item.q" class="rounded-[28px] bg-surface-container-low p-6">
          <h3 class="text-title-large text-on-surface">{{ item.q }}</h3>
          <p class="mt-2 text-body-large text-on-surface-variant">{{ item.a }}</p>
        </article>
      </div>
    </section>

    <!-- CTA -->
    <section class="@container relative isolate overflow-hidden rounded-[48px] bg-primary px-6 py-12 text-on-primary @2xl:px-12 @2xl:py-16">
      <MShape shape="SoftBurst" class="absolute -end-24 -top-24 -z-10 h-80 w-80 text-on-primary opacity-[0.12] @2xl:h-[28rem] @2xl:w-[28rem]" aria-hidden="true" />
      <MShape shape="Cookie4Sided" class="absolute -bottom-16 end-[30%] -z-10 h-40 w-40 text-on-primary opacity-[0.08]" aria-hidden="true" />
      <div class="flex max-w-2xl flex-col items-start gap-6">
        <h2 class="text-[clamp(2.5rem,7cqw,4rem)] font-bold leading-[1] tracking-[-0.04em]">Ready to build?</h2>
        <p class="text-body-large text-on-primary/85 @2xl:text-title-medium @2xl:font-normal">
          Install in seconds. Start building beautiful, accessible Material 3 interfaces with Vue 3.
        </p>
        <div class="flex max-w-full items-center gap-2 rounded-full bg-on-primary/12 py-1 pe-1 ps-5" style="--m3-content-color: currentColor">
          <code class="min-w-0 truncate font-mono text-body-large">{{ installCommand }}</code>
          <MCopyButton :value="installCommand" label="Copy the install command" @copied="emitDemo('copy-install')" />
        </div>
        <div class="flex flex-wrap gap-3">
          <MButton size="md" morph variant="tonal" icon="build" to="/getting-started/setup">Setup guide</MButton>
          <MButton size="md" morph variant="tonal" icon="apps" to="/examples">Example apps</MButton>
          <MButton size="md" morph variant="tonal" icon="palette" to="/styles/palettes">Palettes</MButton>
        </div>
      </div>
    </section>
  </div>
  </div>
</template>
