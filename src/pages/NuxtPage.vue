<script setup lang="ts">
import { RouterLink } from 'vue-router'
import PageHeader from '@/components/PageHeader.vue'
import PropsTable from '@/components/PropsTable.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideTile from '@/components/guide/GuideTile.vue'

const installCode = `pnpm add @m3ui-vue/nuxt @m3ui-vue/m3ui-vue
pnpm add -D tailwindcss @tailwindcss/vite`

const configCode = `// nuxt.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  css: ['~/assets/main.css'],
  vite: { plugins: [tailwindcss()] },
  app: {
    head: {
      link: [
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400&display=swap' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block' },
      ],
    },
  },
  m3ui: {
    palette: 'teal',
    locale: 'es',
  },
})`

const cssCode = `/* assets/main.css */
@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';`

const usageCode = `<template>
  <MButton icon="save" @click="toast.success('Saved')">Save</MButton>
</template>

<script setup lang="ts">
// No imports: components and composables are auto-imported
const toast = useM3Toast()
<\/script>`

const containerTransformCode = `<script setup lang="ts">
// Auto-imported, prefixed like every composable
const detail = useM3ContainerTransform<Product>()
<\/script>

<template>
  <MCard v-for="p in products" :key="p.id" clickable @click="detail.open($event, p)">…</MCard>
  <MContainerTransform :controller="detail" mode="dialog">
    <template #expanded="{ item, close }">…</template>
  </MContainerTransform>
</template>`

const themeToggleCode = `<template>
  <!-- Rendered on the server with the user's theme: no ClientOnly needed -->
  <MIconButton :icon="theme === 'dark' ? 'dark_mode' : 'light_mode'" label="Switch theme" @click="cycle" />
</template>

<script setup lang="ts">
const { theme, cycle } = useM3Theme()
<\/script>`

const viteSsrCode = `// entry-client.ts
import { createSSRApp } from 'vue'
import { createM3UI, type M3InitialState } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'

const cookie = (name: string) => document.cookie.match(new RegExp(\`(?:^|; )\${name}=([^;]*)\`))?.[1]
// the window size the server rendered for (see entry-server.ts), so hydration matches it
const viewport = (window as { __M3_VIEWPORT__?: { width: number, height: number } }).__M3_VIEWPORT__

const app = createSSRApp(App)
let hydrating = true
app.use(createM3UI({
  palette: 'teal',
  cookies: true, // keep the choice in cookies too, for the server
  // the same values the server read, so the first render matches its HTML
  initialState: { theme: cookie('m3-theme'), palette: cookie('m3-palette'), contrast: cookie('m3-contrast'), viewport } as M3InitialState,
  isHydrating: () => hydrating,
}))
app.mount('#app')
hydrating = false`

const headScriptCode = `// entry-server.ts, per request
import { createM3UI, themeInitScript, viewportFromHeaders, VIEWPORT_HINTS, type M3InitialState } from '@m3ui-vue/m3ui-vue'

// the window's size: its cookie, Chromium's viewport hints, or a guess from the device on a first visit
const viewport = viewportFromHeaders(request.headers)

app.use(createM3UI({
  palette: 'teal',
  // from the request's cookies, however your server parses them
  // host (1.13.2): MLink tells links to this site from external ones on the server
  initialState: { theme: cookies['m3-theme'], palette: cookies['m3-palette'], contrast: cookies['m3-contrast'], viewport, host: request.headers.host } as M3InitialState,
}))

// with a seed default instead of a palette, generate its CSS once (1.13.2) and pass
// themeInitScript({ seedCss: await seedPaletteCss(seed) }), so a first visit shows it from the first paint

// inline it in <head>, before your stylesheets, with the size for the client
const head = \`<script>\${themeInitScript({ palette: 'teal' })};window.__M3_VIEWPORT__=\${JSON.stringify(viewport ?? null)}<\/script>\`

// optional: ask Chromium for the exact size (Critical-CH repeats a first visit's request once)
// response.setHeader('Accept-CH', VIEWPORT_HINTS); response.setHeader('Critical-CH', VIEWPORT_HINTS)`

const i18nCode = `// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt', '@nuxtjs/i18n'],
  i18n: {
    locales: [
      { code: 'en', language: 'en-US' },
      { code: 'es', language: 'es-AR' },
    ],
    defaultLocale: 'en',
  },
  m3ui: { locale: 'auto' },
})`

const options: PropDef[] = [
  { name: 'palette', type: 'string', description: 'The first-visit palette, as in createM3UI(). A palette the user picked later wins.' },
  { name: 'seed / seedOptions', type: 'string / SeedOptions', description: 'Generate the scheme from one color instead of a named palette, as in createM3UI().' },
  { name: 'contrast', type: "'standard' | 'medium' | 'high' | 'system'", description: 'The first-visit contrast level, as in createM3UI().' },
  { name: 'persistPalette', type: 'boolean', default: 'true', description: 'false makes palette and contrast a hard default that always wins, as in createM3UI().' },
  { name: 'customPalettes', type: 'Palette[]', description: 'Your own palettes, added to useM3ColorPalette().palettes.' },
  { name: 'themeColor', type: 'string', description: 'Keep <meta name="theme-color"> in sync with a color role, as in createM3UI().' },
  { name: 'locale', type: "'es' | 'fr' | 'pt' | 'de' | 'ja' | 'zh' | 'ko' | 'ar' | 'auto' | Partial<M3Locale>", default: 'English', description: "A preset's language code (only that preset is bundled), your own strings, or 'auto' to follow @nuxtjs/i18n." },
  { name: 'dir', type: "'ltr' | 'rtl'", description: "The app's reading direction: 'rtl' sets dir on <html> and tells the components on the server, so a drawer renders on the right side from the start. Without it, a dir in app.head.htmlAttrs is used, else 'rtl' with the 'ar' locale. Needs @m3ui-vue/m3ui-vue 1.9.0." },
  { name: 'ripple', type: 'boolean', default: 'true', description: "false turns the press ripple off everywhere, from the server render on (data-m3-ripple=\"off\" on <html>). Needs @m3ui-vue/m3ui-vue 1.10.0 and module 0.7.0." },
  { name: 'motionScheme', type: "'standard' | 'expressive'", default: "'standard'", description: "'expressive' gives the components that follow the app's motion scheme M3 Expressive's bouncier springs (data-m3-motion-scheme on <html>). Needs @m3ui-vue/m3ui-vue 1.11.0." },
  { name: 'reducedMotion', type: "'system' | 'always'", default: "'system'", description: "'always' cuts animations down whatever the device says, from the server render on (data-m3-motion=\"reduce\" on <html>). Needs @m3ui-vue/m3ui-vue 1.11.0." },
  { name: 'plugins', type: 'string[]', description: "m3ui-vue plugins by package name: each one is installed with the library, and the components, composables and stylesheet its package.json lists under m3ui are wired up (see Plugins). Needs @m3ui-vue/m3ui-vue 1.14.0 and module 0.10.0." },
  { name: 'pluginLocales', type: 'Record<string, Record<string, string>>', description: 'Plugins\' strings by namespace, as in createM3UI(). Needs @m3ui-vue/m3ui-vue 1.14.0.' },
  { name: 'components', type: 'boolean', default: 'true', description: 'Auto-import the components. Each one is bundled only where it is used.' },
  { name: 'composables', type: 'boolean | { prefix: string }', default: "{ prefix: 'M3' }", description: 'Auto-import the composables with this prefix (useTheme becomes useM3Theme). false to import them yourself.' },
  { name: 'css', type: 'boolean', default: 'true', description: "Add the components' own stylesheet (@m3ui-vue/m3ui-vue/styles)." },
  { name: 'cookies', type: 'boolean', default: 'true', description: 'Keep the theme, palette and contrast in cookies too, so the server renders with the user\'s choice.' },
  { name: 'viewportHints', type: 'boolean', default: 'false', description: 'Ask Chromium for the window\'s exact size with client hints (Accept-CH / Critical-CH), so the adaptive layouts render at it on a first visit too, at the cost of one repeated request on that visit. Without it a first visit renders at a size guessed from the device. Needs cookies.' },
  { name: 'themeScript', type: 'boolean', default: 'true', description: 'Inline themeInitScript() in <head>, so the saved theme is on the page before it paints.' },
  { name: 'mapWorker', type: 'boolean', default: 'true', description: 'With maplibre-gl 6 installed, emit MapLibre\'s worker and hand it to MMap (setMapWorker()) in the browser; v6 runs its worker from a file of its own and maps stay blank without it. false to call setMapWorker() yourself. maplibre-gl 5 needs nothing. Module 0.5.0, library 1.6.0.' },
  { name: 'storagePrefix', type: 'string', description: "A prefix for the cookies and stored keys ('shop' → shop-m3-theme…), so apps on one domain under different paths keep their own theme and palette; the server reads the prefixed cookies. Needs @m3ui-vue/m3ui-vue 1.2.2 and @m3ui-vue/nuxt 0.4.0." },
  { name: 'expressive', type: 'boolean', description: "M3 Expressive across the app, as createM3UI's expressive: morphing buttons, tonal fields, expressive menus, tables and calendar, vibrant time pickers, and expressive motion and color schemes set on <html> from the server render. Needs @m3ui-vue/m3ui-vue 2.1.0." },
  { name: 'defaults', type: 'M3Defaults', description: "App-wide prop defaults by group (fields: { tonal: true }) or component (MButton: { morph: true }), as createM3UI's defaults; an explicit prop always wins. Needs @m3ui-vue/m3ui-vue 2.1.0." },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Nuxt & SSR</h1>
      <p class="mb-6 text-body-large text-on-surface-variant">
        Use M3UI Vue in Nuxt with the official module, or in any server-rendered Vue app. Pages render on the server
        with the user's dark mode and palette already applied, without a flash of the default theme.
      </p>
    </PageHeader>

    <div class="grid gap-4 md:grid-cols-2">
      <GuideCallout tone="warning" icon="science">
        <p>
          <strong>Server-side rendering and the Nuxt module are in beta.</strong> Every component renders on the server
          and is tested there, but real apps will find cases we haven't. If something breaks, renders differently on the
          server, or Vue warns about a hydration mismatch, please open an issue: on
          <a href="https://github.com/m3ui-vue/m3ui-vue-nuxt/issues">m3ui-vue-nuxt</a> for
          the module, or on <a href="https://github.com/m3ui-vue/m3ui-vue/issues">m3ui-vue</a>
          for a component.
        </p>
      </GuideCallout>
      <GuideCallout tone="info" icon="info" title="Versions">
        <p>
          Server-side rendering needs <strong>@m3ui-vue/m3ui-vue 1.0.2</strong> or later, and rendering the user's theme on the server (cookies) <strong>1.0.3</strong> with <strong>@m3ui-vue/nuxt 0.2.0</strong>. The module's source and
          a playground app live in
          <a href="https://github.com/m3ui-vue/m3ui-vue-nuxt">m3ui-vue/m3ui-vue-nuxt</a>.
        </p>
      </GuideCallout>
    </div>

    <!-- Install -->
    <div class="mt-16 flex flex-col gap-10">
      <GuideStep :n="1" title="Install">
        <p>
          Add the module and the library, plus Tailwind CSS v4 and its Vite plugin if your project doesn't use them yet.
        </p>
        <GuideCommand :code="installCode" />
      </GuideStep>

      <GuideStep :n="2" title="Register the module">
        <p>
          Register the module and set its options under <code>m3ui</code>.
          The fonts load the same way as in the <RouterLink to="/getting-started/setup">Setup</RouterLink> guide,
          here through <code>app.head</code>: the icons
          apart with <code>display=block</code> so they never
          show as their names. If the text visibly switches to Roboto after a reload, see
          <RouterLink to="/getting-started/setup#font-swap">Without the font swap</RouterLink>, or let
          <a href="https://fonts.nuxt.com" target="_blank" rel="noopener">@nuxt/fonts</a> serve
          Roboto (self-hosted, with a fallback sized like it).
        </p>
        <GuideCode label="nuxt.config.ts" icon="settings" :code="configCode" language="typescript" />
      </GuideStep>

      <GuideStep :n="3" title="Add the stylesheet" last>
        <p>
          The theme and the palettes are Tailwind CSS, so they go in your own stylesheet, after Tailwind. The module adds
          the components' stylesheet by itself.
        </p>
        <GuideCode label="assets/main.css" icon="css" :code="cssCode" language="css" />
      </GuideStep>
    </div>

    <!-- Usage -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="Components and composables" overline="Auto-imported" shape="Cookie9Sided" tone="primary">
        <p>
          Every component works in any page or component without importing it. The ones with an optional dependency
          (<code>MChart</code>,
          <code>MCodeEditor</code>,
          <code>MRichTextEditor</code>,
          <code>MMap</code>,
          <code>MPdfViewer</code>,
          <code>MParticles</code>,
          <code>MMath</code>…) are
          registered once that dependency is installed (<code>katex</code> for MMath and MMathField, from @m3ui-vue/nuxt
          0.12.0; the rest of the math family needs nothing more). The families of 1.3.0 that need nothing more (media players,
          MFlow, MGantt, the drawing canvas, MFloorPlan, MImageCropper) are registered like any other component.
          With maplibre-gl 6, the module also sets up MapLibre's worker for
          <code>MMap</code> (the
          <code>mapWorker</code> option), which a
          plain Vite app does with <code>setMapWorker()</code>.
        </p>
      </GuideSection>
      <GuideCode label="pages/index.vue" icon="code" :code="usageCode" language="vue" />

      <div class="prefix-block">
        <div class="guide-prose min-w-0">
          <p>
            Composables are auto-imported with an <code>M3</code>
            prefix, since names like <code>useTheme</code> and
            <code>useDevice</code> are common in other
            modules. Importing them from <code>@m3ui-vue/m3ui-vue</code>
            under their own names still works.
          </p>
        </div>
        <ul class="prefix-grid">
        <li><code>useTheme</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Theme</code></li>
        <li><code>useThemeTokens</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3ThemeTokens</code></li>
        <li><code>useColorPalette</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3ColorPalette</code></li>
        <li><code>useToast</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Toast</code></li>
        <li><code>useSnackbarHost</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3SnackbarHost</code></li>
        <li><code>useConfirm</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Confirm</code></li>
        <li><code>useUndo</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Undo</code></li>
        <li><code>useTour</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Tour</code></li>
        <li><code>useHotkeys</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Hotkeys</code></li>
        <li><code>useHotkeyRegistry</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3HotkeyRegistry</code></li>
        <li><code>useRouteTransition</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3RouteTransition</code></li>
        <li><code>useNotification</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Notification</code></li>
        <li><code>useLocale</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Locale</code></li>
        <li><code>useFormat</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Format</code></li>
        <li><code>useAnnounce</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Announce</code></li>
        <li><code>useReducedMotion</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3ReducedMotion</code></li>
        <li><code>useDevice</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Device</code></li>
        <li><code>useWindowSizeClass</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3WindowSizeClass</code></li>
        <li><code>useFieldBg</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3FieldBg</code></li>
        <li><code>useDebounce</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Debounce</code></li>
        <li><code>useAutoGrow</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3AutoGrow</code></li>
        <li><code>useFullscreen</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Fullscreen</code></li>
        <li><code>usePageProgress</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3PageProgress</code></li>
        <li><code>useSpring</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Spring</code></li>
        <li><code>useScrollReveal</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3ScrollReveal</code></li>
        <li><code>useScrollSpy</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3ScrollSpy</code></li>
        <li><code>useConfetti</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Confetti</code></li>
        <li><code>useFireworks</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Fireworks</code></li>
        <li><code>useReactions</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Reactions</code></li>
        <li><code>useContainerTransform</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3ContainerTransform</code></li>
        <li><code>useMap</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Map</code></li>
        <li><code>useMapLayers</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3MapLayers</code></li>
        <li><code>useMapFilter</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3MapFilter</code></li>
        <li><code>useMediaPlayer</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3MediaPlayer</code></li>
        <li><code>usePdf</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Pdf</code></li>
        <li><code>useFlow</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Flow</code></li>
        <li><code>useFlowNode</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3FlowNode</code></li>
        <li><code>useGantt</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Gantt</code></li>
        <li><code>useFloorPlan</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3FloorPlan</code></li>
        <li><code>useFloorPlanContext</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3FloorPlanContext</code></li>
        <li><code>useDrawing</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3Drawing</code></li>
        <li><code>useResourceTimeline</code> <span class="arrow">&rarr;</span> <code class="is-new">useM3ResourceTimeline</code></li>
        </ul>
        <p class="prefix-note">
          The map composables, like the map components, only when <code>maplibre-gl</code> is installed;
          <code>useM3Pdf</code> and MPdfViewer only with
          <code>pdfjs-dist</code> (from @m3ui-vue/nuxt 0.4.1).
          New composables of the library are picked up from its API index, with no module release needed.
        </p>
      </div>

      <GuideSection title="Container transform" shape="ClamShell" tone="secondary" :level="3" class="mt-6">
        <p>
          <RouterLink to="/components/utility/mcontainertransform">MContainerTransform</RouterLink>
          needs nothing extra: wrap an element, or open it from anywhere with
          <code>useM3ContainerTransform()</code>
          (the controller can live in a page, a component or a Pinia store). The server renders the elements that open
          it; the expanded view only ever renders in the browser, after hydration, even with
          <code>v-model:open</code> true from the
          start, so it never causes a hydration mismatch.
        </p>
      </GuideSection>
      <GuideCode label="pages/products.vue" icon="code" :code="containerTransformCode" language="vue" />
    </div>

    <!-- Options -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="Module options" overline="nuxt.config.ts → m3ui" shape="Gem" tone="tertiary">
        <p>
          Everything <code>createM3UI()</code> takes,
          plus what the module itself does.
        </p>
      </GuideSection>
      <PropsTable :props="options" />
    </div>

    <!-- i18n -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="With @nuxtjs/i18n" overline="locale: 'auto'" shape="Sunny" tone="secondary">
        <p>
          With <code>locale: 'auto'</code>, the
          components' built-in text (pagination, pickers, dialogs…) follows the language
          <code>@nuxtjs/i18n</code> has active, on
          the server and whenever the user switches it. A language tag picks its language's preset (es-AR is Spanish), and
          a language without one falls back to English. Only the language in use is downloaded
          (about 20 kB gzipped), and another one when the user switches to it (module 0.12.0). See <RouterLink to="/getting-started/i18n">i18n</RouterLink>
          for the presets and your own strings.
        </p>
      </GuideSection>
      <GuideCode label="nuxt.config.ts" icon="settings" :code="i18nCode" language="typescript" />
    </div>

    <!-- SSR -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="What the server knows" overline="Cookies, not system preferences" shape="Cookie4Sided" tone="primary">
        <p>
          The user's theme, palette, contrast and window size reach the server through cookies, from their second visit
          on. Their system's preferences don't, and three things follow from that.
        </p>
      </GuideSection>

      <GuideTile tone="primary" icon="dark_mode" shape="Cookie9Sided" title="Theme-aware UI renders on the server" size="lg">
        <p>
          A small script in <code>&lt;head&gt;</code>
          applies the saved dark mode, palette and contrast before the page paints, and
          <code>useM3Theme()</code> and
          <code>useM3ColorPalette()</code> report
          the user's choice already on the server, so a theme toggle's icon or a selected palette swatch hydrate as they
          are. What stays in the browser is the system: with the <code>system</code>
          theme, whether the page ends up dark is decided there. The choice lives in the
          <code>m3-theme</code>,
          <code>m3-palette</code> and
          <code>m3-contrast</code> cookies, so your
          server can also set them, to apply a theme saved in the user's account for instance.
        </p>
        <GuideCode label="ThemeToggle.vue" icon="code" :code="themeToggleCode" language="vue" class="mt-5" />
      </GuideTile>

      <div class="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <GuideTile tone="high" icon="devices" shape="Pill" title="Adaptive layouts on a first visit">
          <p>
            <RouterLink to="/components/layout/mnavigationsuite">MNavigationSuite</RouterLink>,
            <RouterLink to="/components/layout/mlistdetail">MListDetail</RouterLink> and
            <RouterLink to="/components/layout/msupportingpane">MSupportingPane</RouterLink>
            adapt to their own size, which the server can't measure. The module keeps the window's size in a cookie
            too, so from the second visit on the server renders the layout that fits that screen (a layout in a narrower
            column corrects itself once the page is interactive). On a first visit there's no cookie yet: the server
            renders for a size that stands for the kind of device (a phone, a tablet or a desktop, from the request), and
            the layout settles on the exact one once the page is interactive. MNavigationSuite doesn't trust that guess:
            it renders the bar and the rail and lets CSS show the one that fits the window from the first paint, so a
            narrow desktop window or an iPad passing for a Mac doesn't jump. With
            <code>viewportHints</code>, Chromium sends
            the exact size from the first visit too (it repeats that first request once to do it).
          </p>
        </GuideTile>
        <GuideTile tone="tertiary" icon="palette" shape="Flower" title="A seed color from the first paint" class="self-start">
          <p>
            With a <code>seed</code> default, the
            server generates its scheme once and the theme script applies it before the first paint, so a first visit
            shows it right away too (with @m3ui-vue/m3ui-vue 1.13.2; before it, the default palette until the app loads).
          </p>
        </GuideTile>
      </div>
    </div>

    <!-- Without Nuxt -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection title="Without Nuxt" overline="Vite SSR or similar" shape="Arrow" tone="secondary">
        <p>
          For your own server rendering (Vite SSR or similar), do what the module does. On the client, keep the choice
          in cookies with <code>cookies</code>, pass
          what they hold as <code>initialState</code>, and
          tell the plugin when hydration ends with <code>isHydrating</code>,
          so the composables and the adaptive layouts match the server's HTML:
        </p>
      </GuideSection>
      <GuideCode label="entry-client.ts" icon="web" :code="viteSsrCode" language="typescript" />
      <p class="guide-prose">
        On the server, give the plugin the same <code>initialState</code>
        from the request's cookies, and inline <code>themeInitScript()</code>
        in the page's <code>&lt;head&gt;</code>, with the
        same <code>palette</code>,
        <code>contrast</code> and
        <code>persistPalette</code> you give the plugin:
      </p>
      <GuideCode label="entry-server.ts" icon="dns" :code="headScriptCode" language="typescript" note="per request" />
    </div>
  </div>
</template>

<style scoped>
.prefix-block {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 1.25rem;
  border-radius: 2.5rem;
  background: var(--color-surface-container-low);
  padding: 1.25rem;
}
@media (min-width: 640px) {
  .prefix-block {
    padding: 2rem;
  }
}
.prefix-grid {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
}
.prefix-grid > li {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.5rem;
  border-radius: 1rem;
  background: var(--color-surface-container);
  padding: 0.5rem 0.875rem;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: var(--text-body-small);
  line-height: var(--text-body-small--line-height);
}
.prefix-grid code {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--color-on-surface-variant);
}
.prefix-grid code.is-new {
  color: var(--color-primary);
  font-weight: 600;
}
.prefix-grid .arrow {
  color: var(--color-outline);
}
.prefix-note {
  color: var(--color-on-surface-variant);
  font-size: var(--text-body-small);
  line-height: var(--text-body-small--line-height);
}
.prefix-note code {
  border-radius: 0.375rem;
  background: var(--color-surface-container-high);
  color: var(--color-primary);
  padding: 0.05em 0.35em;
  font-family: var(--font-mono, ui-monospace, monospace);
}
</style>
