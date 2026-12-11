<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { MIcon, MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import PageHeader from '@/components/PageHeader.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideTile, { type GuideTileTone } from '@/components/guide/GuideTile.vue'

// Written for pnpm; the block's switch shows npm create / yarn create / bun create
const createCode = `pnpm create @m3ui-vue@latest`

const flagsCode = `pnpm create @m3ui-vue@latest my-app --template vite --palette teal --locale es --router --pinia --vitest --pm pnpm --install
pnpm create @m3ui-vue@latest my-app -y        # defaults: vite, purple, English`

// What the scaffolder asks, in order
const questions: { icon: string; shape: ShapeName; title: string; text?: string; flags?: string[] }[] = [
  { icon: 'badge', shape: 'Cookie9Sided', title: 'A name' },
  { icon: 'dashboard_customize', shape: 'Clover4Leaf', title: 'A template' },
  { icon: 'palette', shape: 'Flower', title: 'A palette' },
  { icon: 'translate', shape: 'Sunny', title: 'The language', text: 'Of the built-in text.' },
  { icon: 'add_circle', shape: 'Gem', title: 'Extras for Vue + Vite', text: 'Vue Router, Pinia, VueUse, Vitest.', flags: ['--router', '--pinia', '--vueuse', '--vitest'] },
  { icon: 'package_2', shape: 'Cookie6Sided', title: 'The package manager', text: 'pnpm, npm, yarn or bun; the one you ran it with comes picked.' },
  { icon: 'download', shape: 'Puffy', title: 'Install', text: 'Then it installs the dependencies if you want.' },
]

// Each one links to its guide; `span` is how many bento columns it takes (2-column / 3-column grid)
const templates: { id: string; icon: string; title: string; text: string; tone: GuideTileTone; shape: ShapeName; alt: ShapeName; to?: string; span?: string; big?: boolean }[] = [
  { id: 'vite', icon: 'bolt', title: 'Vue + Vite', text: 'A web app with TypeScript; Vue Router, Pinia, VueUse and Vitest if you want them.', tone: 'primary', shape: 'Cookie9Sided', alt: 'Sunny', to: '/getting-started/setup', span: '@2xl:col-span-2', big: true },
  { id: 'nuxt', icon: 'dns', title: 'Nuxt', text: 'Server rendering through @m3ui-vue/nuxt: auto-imports, the user\'s theme from the first paint.', tone: 'secondary', shape: 'Clover4Leaf', alt: 'Cookie4Sided', to: '/getting-started/nuxt' },
  { id: 'electron', icon: 'desktop_windows', title: 'Electron', text: 'A desktop app with @m3ui-vue/electron: a bootsplash, M3 title bar, window controls, menus.', tone: 'high', shape: 'Arch', alt: 'Square', to: '/integrations/electron' },
  { id: 'tauri', icon: 'memory', title: 'Tauri', text: 'A small desktop app on Rust with @m3ui-vue/tauri and its bootsplash. Needs Rust installed.', tone: 'tertiary', shape: 'Gem', alt: 'Pentagon', to: '/integrations/tauri' },
  { id: 'capacitor', icon: 'smartphone', title: 'Capacitor', text: 'An Android and iOS app with @m3ui-vue/capacitor: back button, system bars, haptics, MSplash after the native splash.', tone: 'high', shape: 'Pill', alt: 'Oval', to: '/integrations/capacitor' },
  { id: 'plugin', icon: 'extension', title: 'Plugin', text: 'A package of your own components made with the plugin kit, with a playground.', tone: 'surface', shape: 'Puffy', alt: 'Flower', to: '/getting-started/plugins', span: '@2xl:col-span-2 @4xl:col-span-3' },
]

const locales = ['en', 'es', 'pt', 'fr', 'de', 'pl', 'ja', 'zh', 'ko', 'ar']
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Create a project</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The quickest start: one command makes an app with everything wired up (Tailwind, the theme, fonts, the
        plugin, your palette and language) and a page to play with: a welcome page, or for desktop apps their package's
        playground (bootsplash, MSplash, the title bar's options). Or a plugin, ready to publish.
      </p>
    </PageHeader>

    <!-- The one command, poster-sized -->
    <section class="create-hero @container" aria-labelledby="create-run">
      <MShape shape="SoftBurst" :animate="false" fill="var(--color-primary)" class="hero-shape is-a" aria-hidden="true" />
      <MShape shape="Circle" :animate="false" fill="var(--color-tertiary)" class="hero-shape is-b" aria-hidden="true" />
      <div class="relative flex min-w-0 flex-col gap-5">
        <p id="create-run" class="text-title-medium font-medium text-on-primary-container/80">Run one command</p>
        <p class="hero-cmd" aria-hidden="true">create<span class="text-primary">@m3ui-vue</span></p>
        <GuideCommand :code="createCode" class="max-w-2xl" />
      </div>
    </section>

    <!-- What it asks -->
    <div class="mt-16 flex flex-col gap-6">
      <GuideSection title="What it asks" overline="Interactive" shape="Clover8Leaf" tone="secondary" />
      <ol class="asks @container">
        <li v-for="(q, i) in questions" :key="q.title" class="ask">
          <span class="ask-mark" aria-hidden="true">
            <MShape :shape="q.shape" :animate="false" fill="var(--color-secondary)" class="absolute inset-0 h-full w-full" />
            <MIcon :name="q.icon" :size="22" class="relative text-on-secondary" />
          </span>
          <span class="min-w-0">
            <span class="block text-label-medium font-medium text-on-surface-variant">{{ i + 1 }}</span>
            <span class="block text-title-medium font-medium text-on-surface">{{ q.title }}</span>
            <span v-if="q.text" class="block text-body-medium text-on-surface-variant">{{ q.text }}</span>
            <span v-if="q.flags" class="mt-2 flex flex-wrap gap-1.5">
              <code v-for="f in q.flags" :key="f" class="rounded-full bg-secondary-container px-2.5 py-0.5 font-mono text-label-medium text-on-secondary-container">{{ f }}</code>
            </span>
          </span>
        </li>
      </ol>
    </div>

    <!-- Templates -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="Templates" overline="--template &lt;id&gt;" shape="Cookie12Sided" tone="primary" />
      <GuideBento :cols="3">
        <GuideTile
          v-for="t in templates"
          :key="t.id"
          :icon="t.icon"
          :shape="t.shape"
          :alt="t.alt"
          :tone="t.tone"
          :title="t.title"
          :overline="`--template ${t.id}`"
          mono
          :to="t.to"
          :size="t.big ? 'lg' : 'md'"
          :class="t.span"
        >
          <p>{{ t.text }}</p>
        </GuideTile>
      </GuideBento>
    </div>

    <!-- Flags -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="Without questions" overline="Flags" shape="Arrow" tone="tertiary" />
      <GuideCommand :code="flagsCode" :pm="false" wrap />
      <GuideBento>
        <GuideTile icon="palette" shape="Flower" alt="Cookie12Sided" tone="high" overline="--palette" mono title="Any of the 40 palettes">
          <p>Browse them on <RouterLink to="/styles/palettes">Palettes</RouterLink>.</p>
        </GuideTile>
        <GuideTile icon="translate" shape="Sunny" alt="VerySunny" tone="high" overline="--locale" mono title="One of ten languages">
          <div class="mt-1 flex flex-wrap gap-1.5">
            <code v-for="l in locales" :key="l" class="!rounded-full !px-2.5">{{ l }}</code>
          </div>
          <p class="mt-2">ar also sets right to left.</p>
        </GuideTile>
      </GuideBento>
      <p class="guide-prose">
        An existing project? See <RouterLink to="/getting-started/setup">Setup</RouterLink>.
      </p>
    </div>
  </div>
</template>

<style scoped>
.create-hero {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  min-width: 0;
  border-radius: 2.5rem;
  background: var(--color-primary-container);
  color: var(--color-on-primary-container);
  padding: 1.5rem;
}
@media (min-width: 640px) {
  .create-hero {
    border-radius: 3rem;
    padding: 2.5rem;
  }
}
.hero-cmd {
  margin: 0;
  min-width: 0;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: clamp(1.75rem, 9cqw, 4.5rem);
  line-height: 1;
  font-weight: 700;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}
.hero-shape {
  position: absolute;
  z-index: -1;
  pointer-events: none;
}
.hero-shape.is-a {
  inset-block-start: -4rem;
  inset-inline-end: -4rem;
  width: 16rem;
  height: 16rem;
  opacity: 0.16;
}
.hero-shape.is-b {
  inset-block-end: -2.5rem;
  inset-inline-end: 6rem;
  width: 6rem;
  height: 6rem;
  opacity: 0.35;
}

.asks {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
  grid-template-columns: minmax(0, 1fr);
}
@container (min-width: 36rem) {
  .asks {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (min-width: 54rem) {
  .asks {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
.ask {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  gap: 0.875rem;
  border-radius: 1.75rem;
  background: var(--color-surface-container-low);
  padding: 1rem;
}
.ask-mark {
  position: relative;
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
}
</style>
