<script setup lang="ts">
// Community: a poster hero (the h1 + intro <p> pair stays first and plain: scripts/routes.mjs reads it for the meta
// description) over a strip of quick facts, the listed plugins (or an invitation while there are none), and the three
// steps to add yours. Same rhythm and pieces as the home and the guides (HomeSectionHead, GuideStep, GuideCommand,
// GuideCode).
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { MButton, MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import type { ShapeName } from '@m3ui-vue/m3ui-vue'
import { communityPlugins } from '@/data/community'
import HomeSectionHead from '@/components/home/HomeSectionHead.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'

const entryCode = `{
  name: 'm3ui-vue-plugin-boats',
  description: 'Boat cards, a harbor map and a sailing timeline.',
  icon: 'sailing',
  author: 'your-github-name',
  url: 'https://github.com/your-github-name/m3ui-vue-plugin-boats',
}`

const templateCommand = 'pnpm create @m3ui-vue --template plugin'
const NPM_KEYWORD = 'https://www.npmjs.com/search?q=keywords%3Am3ui-vue-plugin'
const DOCS_REPO = 'https://github.com/m3ui-vue/m3ui-vue-docs'

// ── Hero art: a crowd of shapes, each a different person; pressing the art lets them all change ──
const crowd: { shapes: ShapeName[]; cls: string; fill: string; icon: string; on: string }[] = [
  { shapes: ['Cookie9Sided', 'Flower'], cls: 'start-[4%] top-[6%] h-[46%] w-[46%]', fill: 'text-primary', icon: 'extension', on: 'text-on-primary' },
  { shapes: ['Pill', 'Oval'], cls: 'end-[4%] top-[0%] h-[34%] w-[34%]', fill: 'text-tertiary', icon: 'palette', on: 'text-on-tertiary' },
  { shapes: ['Clover4Leaf', 'Sunny'], cls: 'end-[10%] top-[38%] h-[36%] w-[36%]', fill: 'text-secondary', icon: 'translate', on: 'text-on-secondary' },
  { shapes: ['Heart', 'Puffy'], cls: 'bottom-[2%] start-[16%] h-[38%] w-[38%]', fill: 'text-on-tertiary-container', icon: 'favorite', on: 'text-tertiary-container' },
]
const turn = ref(0)
const shapeOf = (i: number) => crowd[i]!.shapes[(turn.value + i) % 2]!

// ── Quick facts under the hero ──
const facts = [
  { icon: 'sell', over: 'npm keyword', title: 'm3ui-vue-plugin', href: NPM_KEYWORD, cls: 'bg-secondary-container text-on-secondary-container rounded-[48px]' },
  { icon: 'menu_book', over: 'Guide', title: 'Writing a plugin', to: '/getting-started/plugins', cls: 'bg-surface-container-high text-on-surface rounded-[16px]' },
  { icon: 'merge', over: 'Listing', title: 'One pull request', href: DOCS_REPO, cls: 'bg-tertiary text-on-tertiary rounded-[48px]' },
]

const addEl = ref<HTMLElement | null>(null)
function toAdd() {
  addEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="@container">
  <div class="flex flex-col gap-16 @3xl:gap-24">
    <!-- Hero + facts: the home's rhythm -->
    <div class="flex flex-col gap-3 @3xl:gap-4">
      <section class="relative isolate overflow-hidden rounded-[48px] bg-tertiary-container text-on-tertiary-container">
        <MShape shape="SoftBurst" :animate="false" class="pointer-events-none absolute -end-28 -top-28 -z-10 h-96 w-96 text-tertiary opacity-[0.1]" aria-hidden="true" />
        <div class="grid items-center gap-10 px-6 pb-10 pt-10 @3xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] @3xl:gap-6 @3xl:px-12 @3xl:py-16">
          <div class="flex min-w-0 flex-col items-start gap-6">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-2 rounded-full bg-tertiary py-1 pe-3 ps-1 text-label-large text-on-tertiary">
                <span class="grid h-7 w-7 place-items-center rounded-full bg-on-tertiary text-tertiary"><MIcon name="groups" :size="18" /></span>
                Community
              </span>
              <span class="rounded-full border border-on-tertiary-container/30 px-3 py-1.5 text-label-large tabular-nums">
                {{ communityPlugins.length }} {{ communityPlugins.length === 1 ? 'plugin' : 'plugins' }} listed
              </span>
            </div>
            <h1 class="text-[clamp(2.75rem,10cqw,5.5rem)] font-bold leading-[0.95] tracking-[-0.045em] [overflow-wrap:anywhere]">Community</h1>
            <p class="max-w-xl text-body-large text-on-tertiary-container/85 @3xl:text-title-medium @3xl:font-normal">
              Plugins made by others: packages of components that follow the theme, palette, language and direction like
              the library's own. Good ones can find their way into the library.
            </p>
            <div class="flex flex-wrap gap-3">
              <MButton size="md" morph icon="add" @click="toAdd">Add yours</MButton>
              <MButton size="md" morph variant="tonal" icon="menu_book" to="/getting-started/plugins">Plugin guide</MButton>
            </div>
          </div>

          <!-- The crowd: four shapes, each one a different kind of contribution -->
          <button
            type="button"
            class="relative mx-auto aspect-square w-full max-w-[300px] cursor-pointer rounded-[40px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-tertiary @3xl:max-w-[400px]"
            aria-label="Morph the shapes"
            @click="turn++"
          >
            <span v-for="(c, i) in crowd" :key="i" class="absolute" :class="c.cls">
              <MShape :shape="shapeOf(i)" class="h-full w-full" :class="c.fill" />
              <span class="absolute inset-0 grid place-items-center" :class="c.on">
                <MIcon :name="c.icon" :size="i === 0 ? 48 : 32" />
              </span>
            </span>
          </button>
        </div>
      </section>

      <div class="grid grid-cols-1 gap-3 @2xl:grid-cols-3 @3xl:gap-4">
        <component
          :is="f.to ? RouterLink : 'a'"
          v-for="f in facts"
          :key="f.title"
          :to="f.to"
          :href="f.href"
          :target="f.href ? '_blank' : undefined"
          :rel="f.href ? 'noopener' : undefined"
          class="group flex min-w-0 flex-col justify-between gap-6 p-5 no-underline outline-offset-2 transition-[filter] duration-200 hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-primary @3xl:p-6"
          :class="f.cls"
        >
          <span class="flex items-start justify-between gap-3">
            <MIcon :name="f.icon" :size="32" />
            <MIcon name="arrow_outward" :size="20" class="opacity-60 transition-opacity group-hover:opacity-100" />
          </span>
          <span class="min-w-0">
            <span class="block text-label-large opacity-75">{{ f.over }}</span>
            <span class="block text-title-large font-medium tracking-[-0.01em] [overflow-wrap:anywhere] @3xl:text-headline-small">{{ f.title }}</span>
          </span>
        </component>
      </div>
    </div>

    <!-- The plugins -->
    <section class="flex flex-col gap-8">
      <HomeSectionHead overline="Plugins" title="Made with m3ui-vue, by you." shape="Cookie9Sided" color="text-tertiary">
        Each one is its own npm package and repository; this page only links to them.
      </HomeSectionHead>

      <div v-if="communityPlugins.length" class="grid grid-cols-1 gap-3 @2xl:grid-cols-2">
        <a
          v-for="(p, i) in communityPlugins"
          :key="p.name"
          :href="p.url"
          target="_blank"
          rel="noopener"
          class="group flex min-w-0 items-start gap-4 p-5 no-underline outline-offset-2 transition-[filter] duration-200 hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-primary @3xl:p-6"
          :class="i % 2 ? 'rounded-[20px] bg-surface-container-high text-on-surface' : 'rounded-[40px] bg-surface-container-low text-on-surface'"
        >
          <span class="relative grid size-14 shrink-0 place-items-center">
            <MShape :shape="i % 2 ? 'Clover4Leaf' : 'Cookie9Sided'" class="absolute inset-0 h-full w-full text-tertiary-container" aria-hidden="true" />
            <MIcon :name="p.icon" class="relative text-on-tertiary-container" />
          </span>
          <span class="flex min-w-0 flex-1 flex-col gap-1">
            <span class="text-title-large [overflow-wrap:anywhere]">{{ p.name }}</span>
            <span class="text-body-medium text-on-surface-variant">{{ p.description }}</span>
            <span class="mt-1 text-label-medium text-on-surface-variant">by {{ p.author }}</span>
          </span>
          <MIcon name="arrow_outward" :size="20" class="shrink-0 opacity-60 transition-opacity group-hover:opacity-100" />
        </a>
      </div>

      <div v-else class="relative isolate grid min-w-0 items-center gap-6 overflow-hidden rounded-[48px] bg-surface-container-low p-6 @3xl:grid-cols-[auto_minmax(0,1fr)] @3xl:gap-10 @3xl:p-10">
        <span class="relative grid size-28 place-items-center @3xl:size-40" aria-hidden="true">
          <MShape shape="Cookie12Sided" class="absolute inset-0 h-full w-full text-primary-container" />
          <MIcon name="extension" :size="48" class="relative text-on-primary-container" />
        </span>
        <div class="flex min-w-0 flex-col gap-3">
          <h3 class="text-display-small font-medium tracking-[-0.03em] text-on-surface">Be the first</h3>
          <p class="max-w-xl text-body-large text-on-surface-variant">
            No plugins listed yet. <code class="font-mono">pnpm create @m3ui-vue --template plugin</code> gives you one
            ready to publish.
          </p>
          <GuideCommand :code="templateCommand" class="mt-2" />
        </div>
      </div>
    </section>

    <!-- Add yours -->
    <section id="add-yours" ref="addEl" class="flex scroll-mt-6 flex-col gap-8">
      <HomeSectionHead overline="Three steps" title="Add yours" shape="Flower" color="text-primary">
        A plugin earns its place here by feeling like part of the library.
      </HomeSectionHead>

      <div class="flex flex-col gap-10">
        <GuideStep :n="1" title="Publish it on npm" :level="3">
          <p>Publish it on npm with the <code>m3ui-vue-plugin</code> keyword and a README.</p>
        </GuideStep>
        <GuideStep :n="2" title="Follow the plugin guide" :level="3">
          <p>
            Follow the <RouterLink to="/getting-started/plugins">plugin guide</RouterLink>: theme colors, locale, right to
            left, M3 interaction.
          </p>
        </GuideStep>
        <GuideStep :n="3" title="Open a pull request" :level="3" last>
          <p>
            Open a pull request on
            <a :href="DOCS_REPO" target="_blank" rel="noopener">m3ui-vue-docs</a>
            adding an entry to <code>src/data/community.ts</code>:
          </p>
          <GuideCode :code="entryCode" language="typescript" label="src/data/community.ts" icon="data_object" />
        </GuideStep>
      </div>
    </section>
  </div>
  </div>
</template>
