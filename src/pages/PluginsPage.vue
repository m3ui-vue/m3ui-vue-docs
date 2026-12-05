<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCard, MIcon, MChip } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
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

const kit = [
  { group: 'Plugins', items: 'defineM3Plugin, installedM3Plugins, usePluginLocale, registerColors, customColorTokens, useLocale, formatMessage' },
  { group: 'Motion', items: 'useSpring, motionSprings, motionEasings, motionDurations, appSprings, shouldReduceMotion, sampleSpring, sampleAt, playSamples' },
  { group: 'Right to left', items: 'isRtl, logicalKey, useDocumentRtl, MIRRORED_ICONS' },
  { group: 'Overlays', items: 'useEscapeStack, useScrollLock, useFocusTrap, focusableIn, fitPopup, MPortal' },
  { group: 'Fields & touch', items: 'useFieldBg, useSplitAttrs, TOUCH_TARGET' },
  { group: 'Server & storage', items: 'isHydrating, storageKey' },
  { group: 'Directives', items: 'vRipple, vStateLayer, vFocusRing' },
]

const rules = [
  ['palette', 'Colors from the M3 roles (bg-surface-container, text-on-surface-variant…) or your registered ones, never fixed hex values: that\'s what makes dark mode, palettes and seeds work.'],
  ['format_textdirection_r_to_l', 'Logical utilities (ms-, pe-, start-, text-start, rounded-s) and the m3-rtl: variant; isRtl / logicalKey for pointer math and arrow keys.'],
  ['translate', 'No hardcoded text: every built-in string through usePluginLocale, with English as the fallback.'],
  ['touch_app', 'Interactive pieces get M3\'s feedback: vStateLayer for hover/press, a 3px secondary focus ring, TOUCH_TARGET for 48px taps.'],
  ['animation', 'Motion from motionSprings / useSpring, and nothing moves under shouldReduceMotion().'],
  ['crop_free', 'No size or position utilities on a component\'s root: defaults go in @layer base on its own class, so a consumer\'s class always wins.'],
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">Plugins</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      A plugin is an npm package of components made outside the library that feel like its own: they follow the
      app's theme, dark mode, palette and seed, its language and reading direction, and M3's motion and interaction.
      Everything they need comes from the
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">@m3ui-vue/m3ui-vue/kit</code>
      entry, which follows semver like the main one. Good plugins can make their way into the library.
      Start one with <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pnpm create @m3ui-vue --template plugin</code>
      (a package with a sample component and a playground), and list it on the
      <RouterLink to="/community" class="text-primary underline">Community</RouterLink> page.
    </p>

    <MCard variant="outlined" class="mb-10 p-5">
      <p class="mb-1 text-label-large text-on-surface-variant">Live: a plugin component made on this page</p>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Its <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">boat</code> color is registered
        with the kit: change the palette or dark mode in the top bar and it shifts with them. Its text follows the
        site's language (English and Spanish here).
      </p>
      <div class="m3-boat flex flex-wrap items-center gap-4 rounded-3xl bg-boat-container p-4 text-on-boat-container">
        <span class="flex size-12 items-center justify-center rounded-2xl bg-boat text-on-boat">
          <MIcon :name="sailing ? 'sailing' : 'anchor'" />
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
    </MCard>

    <h2 class="mb-4 text-headline-small font-medium">A plugin package</h2>
    <MCodeEditor :model-value="packageCode" language="text" :readonly="true" :line-numbers="false" min-height="40px" class="mb-4" />
    <p class="mb-3 text-body-medium text-on-surface-variant">
      The default export is a <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">defineM3Plugin()</code>:
      a Vue plugin that also registers the plugin's colors.
    </p>
    <MCodeEditor :model-value="pluginCode" language="typescript" :readonly="true" :line-numbers="false" min-height="40px" class="mb-4" />
    <p class="mb-3 text-body-medium text-on-surface-variant">Components use the kit like the library's own do:</p>
    <MCodeEditor :model-value="componentCode" language="html" :readonly="true" :line-numbers="false" min-height="40px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">Styles</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      The app's Tailwind has to see the plugin's classes and know its colors. The package ships a
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">theme.css</code> that does both,
      and the app imports it after the library's theme. Its color values are only the defaults (server rendering, the
      first paint): in the browser <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">registerColors</code>
      replaces them with ones harmonized with the active palette. Generate them with
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">customColorTokens('boat', '#0077b6')</code>.
    </p>
    <MCodeEditor :model-value="themeCode" language="css" :readonly="true" :line-numbers="false" min-height="40px" class="mb-4" />
    <MCodeEditor :model-value="useCode" language="css" :readonly="true" :line-numbers="false" min-height="40px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">Installing one</h2>
    <MCodeEditor :model-value="installCode" language="typescript" :readonly="true" :line-numbers="false" min-height="40px" class="mb-4" />
    <p class="mb-3 text-body-medium text-on-surface-variant">
      A plugin's strings follow the app's language: its English set, then the closest language it ships
      (<code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pt-BR</code>, else
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pt</code>), then what the app sets in
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pluginLocales</code>. With Nuxt,
      name the package and the module does the rest, from the <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">m3ui</code>
      field of its package.json:
    </p>
    <MCodeEditor :model-value="nuxtCode" language="typescript" :readonly="true" :line-numbers="false" min-height="40px" class="mb-4" />
    <MCodeEditor :model-value="manifestCode" language="json" :readonly="true" :line-numbers="false" min-height="40px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">The kit</h2>
    <div class="mb-10 grid gap-3 md:grid-cols-2">
      <MCard v-for="g in kit" :key="g.group" variant="filled" class="p-4">
        <p class="mb-1 text-title-small">{{ g.group }}</p>
        <p class="font-mono text-body-small text-on-surface-variant">{{ g.items }}</p>
      </MCard>
    </div>

    <h2 class="mb-4 text-headline-small font-medium">Rules of thumb</h2>
    <div class="mb-10 flex flex-col gap-3">
      <div v-for="[icon, text] in rules" :key="icon" class="flex items-start gap-3">
        <MIcon :name="icon" class="mt-0.5 shrink-0 text-primary" />
        <p class="text-body-medium text-on-surface-variant">{{ text }}</p>
      </div>
    </div>

    <h2 class="mb-4 text-headline-small font-medium">Naming and sharing</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Any name works; <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">m3ui-vue-plugin-&lt;name&gt;</code>
      or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">@scope/m3ui-&lt;name&gt;</code>
      make it easy to spot. What counts is the npm keyword
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">m3ui-vue-plugin</code>.
    </p>
    <div class="flex flex-wrap gap-2">
      <MChip tone="info">keyword: m3ui-vue-plugin</MChip>
      <a class="inline-flex items-center gap-1 text-label-large text-primary underline" href="https://www.npmjs.com/search?q=keywords:m3ui-vue-plugin" target="_blank" rel="noopener">Plugins on npm <MIcon name="open_in_new" :size="16" /></a>
    </div>
  </div>
</template>
