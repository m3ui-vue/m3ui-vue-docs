<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { MButton, MChip, MIcon, MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import PageHeader from '@/components/PageHeader.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideTile, { type GuideTileTone } from '@/components/guide/GuideTile.vue'
import { registerColors, usePluginLocale, TOUCH_TARGET, vStateLayer } from '@m3ui-vue/m3ui-vue/kit'

// Live demo: what a plugin's component does, made right here with the kit. Its color is registered like
// defineM3Plugin({ colors }) does: switch the palette in the top bar and it shifts with it.
void registerColors({ boat: '#0077b6' })
const t = usePluginLocale('boats', {
  en: { title: 'Harbor', anchor: 'Drop anchor', sail: 'Set sail', moored: 'Moored', sailing: 'Sailing' },
  es: { title: 'Puerto', anchor: 'Fondear', sail: 'Zarpar', moored: 'Amarrado', sailing: 'Navegando' },
})
const sailing = ref(false)
const status = computed(() => (sailing.value ? t.sailing : t.moored))

const packageCode = `m3ui-vue-plugin-boats/
├─ src/
│  ├─ MBoat.vue           components, written with Tailwind and the M3 color roles
│  ├─ locale.ts           the plugin's strings, per language
│  └─ index.ts            exports + defineM3Plugin()
├─ theme.css              Tailwind: @source + the plugin's color defaults
└─ package.json          "m3ui" manifest, keyword "m3ui-vue-plugin"`

const pluginCode = `// src/index.ts
import { defineM3Plugin } from '@m3ui-vue/m3ui-vue/kit'
import MBoat from './MBoat.vue'

export { MBoat }
export { useHarbor } from './useHarbor'

export default defineM3Plugin({
  name: 'm3ui-vue-plugin-boats',
  // Four roles each (boat, on-boat, boat-container, on-boat-container), light and dark,
  // harmonized with the app's palette; { value, harmonize: false } keeps a brand color exact
  colors: { boat: '#0077b6' },
  install(app) {
    app.component('MBoat', MBoat) // optional: global registration
  },
})`

const componentCode = `<!-- src/MBoat.vue -->
<script setup lang="ts">
import { usePluginLocale, vStateLayer, TOUCH_TARGET } from '@m3ui-vue/m3ui-vue/kit'

const t = usePluginLocale('boats', {
  en: { anchor: 'Drop anchor' },
  es: { anchor: 'Fondear' },
})
<\/script>

<template>
  <!-- M3 roles (bg-boat-container, text-on-surface…), logical spacing (ps-4, not pl-4) -->
  <div class="m3-boat rounded-xl bg-boat-container ps-4 text-on-boat-container">
    <button v-state-layer :class="['relative rounded-full', TOUCH_TARGET]">{{ t.anchor }}</button>
  </div>
</template>`

const themeCode = `/* theme.css: shipped with the package */
@source './dist';            /* Tailwind scans the plugin's built components */

@theme {                     /* defaults, so bg-boat & co. exist; the browser swaps in harmonized values */
  --color-boat: #0061a4;
  --color-on-boat: #ffffff;
  --color-boat-container: #d1e4ff;
  --color-on-boat-container: #001d36;
}
.dark {
  --color-boat: #9ecaff;
  --color-on-boat: #003258;
  --color-boat-container: #00497d;
  --color-on-boat-container: #d1e4ff;
}`

const manifestCode = `{
  "name": "m3ui-vue-plugin-boats",
  "keywords": ["m3ui-vue-plugin"],
  "peerDependencies": { "@m3ui-vue/m3ui-vue": "^1.14.0", "vue": "^3.5.0" },
  "exports": {
    ".": "./dist/index.js",
    "./theme": "./theme.css",
    "./styles": "./dist/style.css"
  },
  "m3ui": {
    "components": ["MBoat"],
    "composables": ["useHarbor"],
    "styles": "m3ui-vue-plugin-boats/styles"
  }
}`

const useCode = `/* the app's CSS: the library's theme first, then each plugin's */
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
@import 'm3ui-vue-plugin-boats/theme';
@import 'm3ui-vue-plugin-boats/styles';   /* its components' own CSS, if it ships any */`

const installCode = `import { createM3UI } from '@m3ui-vue/m3ui-vue'
import boats from 'm3ui-vue-plugin-boats'

app.use(createM3UI({
  locale: esLocale,
  plugins: [boats],                         // or [[boats, options]]; app.use(boats) works too
  pluginLocales: {                          // change a plugin's strings, or translate it
    boats: { anchor: 'Echar el ancla' },
  },
}))`

const nuxtCode = `// nuxt.config.ts: installs it and auto-imports what its "m3ui" manifest lists
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { plugins: ['m3ui-vue-plugin-boats'] },
})`

// The kit's exports by group; each group gets its own tile look
const kit: { group: string; items: string; icon: string; tone: GuideTileTone; shape: ShapeName }[] = [
  { group: 'Plugins', items: 'defineM3Plugin, installedM3Plugins, usePluginLocale, registerColors, customColorTokens, useLocale, formatMessage', icon: 'extension', tone: 'primary', shape: 'Cookie9Sided' },
  { group: 'Motion', items: 'useSpring, motionSprings, motionEasings, motionDurations, appSprings, shouldReduceMotion, sampleSpring, sampleAt, playSamples', icon: 'animation', tone: 'secondary', shape: 'Clover4Leaf' },
  { group: 'Right to left', items: 'isRtl, logicalKey, useDocumentRtl, MIRRORED_ICONS', icon: 'format_textdirection_r_to_l', tone: 'high', shape: 'Arrow' },
  { group: 'Overlays', items: 'useEscapeStack, useScrollLock, useFocusTrap, focusableIn, fitPopup, MPortal', icon: 'layers', tone: 'tertiary', shape: 'ClamShell' },
  { group: 'Fields & touch', items: 'useFieldBg, useSplitAttrs, TOUCH_TARGET', icon: 'touch_app', tone: 'high', shape: 'Pill' },
  { group: 'Server & storage', items: 'isHydrating, storageKey', icon: 'dns', tone: 'high', shape: 'Cookie6Sided' },
  { group: 'Directives', items: 'vRipple, vStateLayer, vFocusRing', icon: 'bolt', tone: 'primary', shape: 'Sunny' },
]

// Each rule: [icon, text]
const rules = [
  ['palette', 'Colors from the M3 roles (bg-surface-container, text-on-surface-variant…) or your registered ones, never fixed hex values: that\'s what makes dark mode, palettes and seeds work.'],
  ['format_textdirection_r_to_l', 'Logical utilities (ms-, pe-, start-, text-start, rounded-s) and the m3-rtl: variant; isRtl / logicalKey for pointer math and arrow keys.'],
  ['translate', tr('No hardcoded text: every built-in string through usePluginLocale, with English as the fallback.')],
  ['touch_app', 'Interactive pieces get M3\'s feedback: vStateLayer for hover/press, a 3px secondary focus ring, TOUCH_TARGET for 48px taps.'],
  ['animation', 'Motion from motionSprings / useSpring, and nothing moves under shouldReduceMotion().'],
  ['crop_free', 'No size or position utilities on a component\'s root: defaults go in @layer base on its own class, so a consumer\'s class always wins.'],
]
const ruleShapes: ShapeName[] = ['Cookie9Sided', 'Arrow', 'Sunny', 'Clover4Leaf', 'SoftBurst', 'Square']

const createPluginCode = `pnpm create @m3ui-vue --template plugin`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Plugins</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A plugin is an npm package of components made outside the library that feel like its own: they follow the
        app's theme, dark mode, palette and seed, its language and reading direction, and M3's motion and interaction.
        Everything they need comes from the
        <code>@m3ui-vue/m3ui-vue/kit</code>
        entry, which follows semver like the main one. Good plugins can make their way into the library.
        Start one with <code>pnpm create @m3ui-vue --template plugin</code>
        (a package with a sample component and a playground), and list it on the
        <RouterLink to="/community">Community</RouterLink> page.
      </p>
    </PageHeader>

    <!-- Live: a plugin component made right here with the kit -->
    <section class="live @container" aria-labelledby="live-title">
      <MShape shape="Clover8Leaf" :animate="false" fill="var(--color-boat)" class="live-shape" aria-hidden="true" />
      <div class="live-grid">
        <div class="min-w-0">
          <span class="live-badge"><span class="live-dot" aria-hidden="true" />Live</span>
          <p id="live-title" class="mt-3 text-headline-small font-medium tracking-[-0.01em] text-on-surface">
            Live: a plugin component made on this page
          </p>
          <p class="guide-prose mt-2">
            Its <code>boat</code> color is registered
            with the kit: change the palette or dark mode in the top bar and it shifts with them. Its text follows the
            site's language (English and Spanish here).
          </p>
        </div>
        <div class="m3-boat flex min-w-0 flex-wrap items-center gap-4 rounded-[2rem] bg-boat-container p-4 text-on-boat-container sm:p-5">
          <span class="relative grid size-14 shrink-0 place-items-center">
            <MShape :shape="sailing ? 'Arrow' : 'Cookie6Sided'" fill="var(--color-boat)" class="absolute inset-0 h-full w-full" />
            <MIcon :name="sailing ? 'sailing' : 'anchor'" class="relative text-on-boat" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-title-medium">{{ t.title }}</p>
            <p class="text-body-medium opacity-80">{{ status }}</p>
          </div>
          <button
            v-state-layer
            :class="['relative rounded-full bg-boat px-6 py-2.5 text-label-large text-on-boat focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-secondary', TOUCH_TARGET]"
            @click="sailing = !sailing"
          >
            {{ sailing ? t.anchor : t.sail }}
          </button>
        </div>
      </div>
    </section>

    <!-- Make it, style it, install it -->
    <div class="mt-16 flex flex-col gap-10">
      <GuideStep :n="1" title="A plugin package">
        <GuideCode label="m3ui-vue-plugin-boats/" icon="folder" :code="packageCode" language="text" />
        <p>
          The default export is a <code>defineM3Plugin()</code>:
          a Vue plugin that also registers the plugin's colors.
        </p>
        <GuideCode label="src/index.ts" icon="deployed_code" :code="pluginCode" language="typescript" />
        <p>Components use the kit like the library's own do:</p>
        <GuideCode label="src/MBoat.vue" icon="code" :code="componentCode" language="html" />
      </GuideStep>

      <GuideStep :n="2" title="Styles">
        <p>
          The app's Tailwind has to see the plugin's classes and know its colors. The package ships a
          <code>theme.css</code> that does both,
          and the app imports it after the library's theme. Its color values are only the defaults (server rendering, the
          first paint): in the browser <code>registerColors</code>
          replaces them with ones harmonized with the active palette. Generate them with
          <code>customColorTokens('boat', '#0077b6')</code>.
        </p>
        <GuideCode label="theme.css" icon="css" note="in the plugin" :code="themeCode" language="css" />
        <GuideCode label="main.css" icon="css" note="in the app" :code="useCode" language="css" />
      </GuideStep>

      <GuideStep :n="3" title="Installing one" last>
        <GuideCode label="main.ts" icon="deployed_code" :code="installCode" language="typescript" />
        <p>
          A plugin's strings follow the app's language: its English set, then the closest language it ships
          (<code>pt-BR</code>, else
          <code>pt</code>), then what the app sets in
          <code>pluginLocales</code>. With Nuxt,
          name the package and the module does the rest, from the <code>m3ui</code>
          field of its package.json:
        </p>
        <GuideCode label="nuxt.config.ts" icon="settings" :code="nuxtCode" language="typescript" />
        <GuideCode label="package.json" icon="data_object" note="the plugin's" :code="manifestCode" language="json" />
      </GuideStep>
    </div>

    <!-- The kit -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="The kit" overline="@m3ui-vue/m3ui-vue/kit" shape="Cookie12Sided" tone="primary" />
      <GuideBento :cols="3">
        <GuideTile
          v-for="(g, i) in kit"
          :key="g.group"
          :title="g.group"
          :icon="g.icon"
          :shape="g.shape"
          :tone="g.tone"
          :level="4"
          :class="i === 0 ? '@2xl:col-span-2' : ''"
        >
          <ul class="kit-items">
            <li v-for="item in g.items.split(', ')" :key="item"><code>{{ item }}</code></li>
          </ul>
        </GuideTile>
      </GuideBento>
    </div>

    <!-- Rules -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="Rules of thumb" overline="So it feels like the library's own" shape="Clover4Leaf" tone="secondary" />
      <ol class="rules @container">
        <li v-for="([icon, text], i) in rules" :key="icon" class="rule">
          <span class="rule-mark" aria-hidden="true">
            <MShape :shape="ruleShapes[i % ruleShapes.length]!" :animate="false" fill="var(--color-secondary-container)" class="absolute inset-0 h-full w-full" />
            <MIcon :name="icon" class="relative text-on-secondary-container" />
          </span>
          <p class="min-w-0 text-body-large text-on-surface-variant">{{ text }}</p>
        </li>
      </ol>
    </div>

    <!-- Naming and sharing -->
    <section class="share mt-20" aria-labelledby="naming-and-sharing">
      <MShape shape="Burst" :animate="false" fill="var(--color-inverse-primary)" class="share-shape" aria-hidden="true" />
      <div class="relative flex min-w-0 flex-col gap-5">
        <h2 id="naming-and-sharing" data-toc-title="Naming and sharing" class="text-headline-medium font-medium tracking-[-0.02em] sm:text-display-small">Naming and sharing</h2>
        <p class="share-text">
          Any name works; <code>m3ui-vue-plugin-&lt;name&gt;</code>
          or <code>@scope/m3ui-&lt;name&gt;</code>
          make it easy to spot. What counts is the npm keyword
          <code>m3ui-vue-plugin</code>.
        </p>
        <div class="flex flex-wrap items-center gap-3">
          <MChip tone="info">keyword: m3ui-vue-plugin</MChip>
          <MButton
            href="https://www.npmjs.com/search?q=keywords:m3ui-vue-plugin"
            target="_blank"
            variant="filled"
            icon="open_in_new"
            icon-pos="trailing"
            morph
          >Plugins on npm</MButton>
          <MButton to="/community" variant="outlined" icon="groups" content-color="inverse-on-surface" morph>Community</MButton>
        </div>
        <GuideCommand :code="createPluginCode" label="Start one" tone="surface" class="max-w-2xl" />
      </div>
    </section>
  </div>
</template>

<style scoped>
.live {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  min-width: 0;
  border-radius: 2.5rem;
  background: var(--color-surface-container-low);
  padding: 1.5rem;
}
@media (min-width: 640px) {
  .live {
    border-radius: 3rem;
    padding: 2rem 2.5rem;
  }
}
.live-grid {
  display: grid;
  gap: 1.5rem;
  align-items: center;
}
@container (min-width: 46rem) {
  .live-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
    gap: 2.5rem;
  }
}
.live-shape {
  position: absolute;
  z-index: -1;
  inset-block-end: -5rem;
  inset-inline-start: -4rem;
  width: 14rem;
  height: 14rem;
  opacity: 0.12;
  pointer-events: none;
}
.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  border-radius: 9999px;
  background: var(--color-tertiary-container);
  color: var(--color-on-tertiary-container);
  padding: 0.25rem 0.75rem;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
}
.live-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  background: var(--color-tertiary);
}

.kit-items {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 0.375rem;
  margin: 0.25rem 0 0;
  padding: 0;
  list-style: none;
}
.kit-items > li {
  min-width: 0;
  max-width: 100%;
}
.kit-items code {
  display: inline-block;
  max-width: 100%;
  border-radius: 9999px;
  padding: 0.2em 0.7em;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
}

.rules {
  display: grid;
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
@container (min-width: 42rem) {
  .rules {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.rule {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  gap: 1rem;
  border-radius: 1.75rem;
  background: var(--color-surface-container-low);
  padding: 1.125rem 1.25rem;
}
.rule-mark {
  position: relative;
  display: grid;
  width: 3rem;
  height: 3rem;
  flex: none;
  place-items: center;
}

.share {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  min-width: 0;
  border-radius: 2.5rem;
  background: var(--color-inverse-surface);
  color: var(--color-inverse-on-surface);
  padding: 1.75rem 1.5rem;
}
@media (min-width: 640px) {
  .share {
    border-radius: 3rem;
    padding: 2.5rem;
  }
}
.share h2 {
  margin: 0;
}
.share-shape {
  position: absolute;
  z-index: -1;
  inset-block-start: -5rem;
  inset-inline-end: -5rem;
  width: 18rem;
  height: 18rem;
  opacity: 0.18;
  pointer-events: none;
}
.share-text {
  max-width: 60ch;
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
  opacity: 0.9;
}
.share-text code {
  border-radius: 0.5rem;
  background: color-mix(in srgb, var(--color-inverse-on-surface) 14%, transparent);
  padding: 0.1em 0.4em;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.875em;
  overflow-wrap: anywhere;
}
</style>
