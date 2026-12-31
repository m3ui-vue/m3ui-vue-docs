<script setup lang="ts">
import { tr } from '@/i18n'
import { RouterLink } from 'vue-router'
import { MShape } from '@m3ui-vue/m3ui-vue'
import PageHeader from '@/components/PageHeader.vue'
import SetupExample from '@/components/SetupExample.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideTile from '@/components/guide/GuideTile.vue'
// Shown as the step-5 snippet, so the code on the page is exactly what the live preview runs
import usageCode from '@/components/SetupExample.vue?raw'

// Commands are written for pnpm: GuideCommand switches them to npm, yarn or bun
const installCode = `pnpm add @m3ui-vue/m3ui-vue@latest`

const fontsCode = `<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<!-- Text: shown in the system font until Roboto arrives -->
<link
  href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400&display=swap"
  rel="stylesheet"
/>
<!-- Icons: hidden until the font arrives, never shown as their names -->
<link
  href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block"
  rel="stylesheet"
/>`

const fontsOptionalCode = `<link
  href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=optional"
  rel="stylesheet"
/>`

const fontsFontaineCode = `// vite.config.ts (pnpm add -D fontaine), with the fonts from @fontsource/* (Option B)
import { FontaineTransform } from 'fontaine'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    FontaineTransform.vite({ fallbacks: ['Arial', 'Helvetica Neue'] }),
  ],
})`

const viewportCode = `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`

const safeAreaCode = `/* Other values (a native shell that reports its own insets) */
:root {
  --m3-safe-top: 24px;
  --m3-safe-bottom: 16px;
}`

const fontsOfflineInstallCode = `pnpm add material-symbols @fontsource/roboto @fontsource/roboto-mono`

const fontsOfflineCssCode = `@import 'material-symbols/outlined.css';
@import '@fontsource/roboto/400.css';
@import '@fontsource/roboto/500.css';
@import '@fontsource/roboto/700.css';
@import '@fontsource/roboto-mono/400.css'; /* only if you use MCodeEditor / MMarkdown */`

const tailwindInstallCode = `pnpm add tailwindcss @tailwindcss/vite`

const viteConfigCode = `// vite.config.ts
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
})`

const cssCode = `@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes'; /* optional — 40 color palettes */
@import '@m3ui-vue/m3ui-vue/styles';   /* component transitions & animations */`

const pluginCode = `// main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'

const app = createApp(App)
app.use(createM3UI({ palette: 'teal' })) // optional — sets initial palette
// or generate the whole scheme from your brand color:
// app.use(createM3UI({ seed: '#0b57d0' }))
// several apps on one domain under different paths (example.com/admin, example.com/shop)?
// give each its own prefix so they don't share the stored theme and palette:
// app.use(createM3UI({ palette: 'teal', storagePrefix: 'admin' }))
// no press ripple anywhere (the state layer stays):
// app.use(createM3UI({ ripple: false }))
// Compose's inset two-stroke focus ring instead of the focus state layer / outer ring:
// app.use(createM3UI({ focusRing: 'inset' }))
// one motion scheme for the whole app (M3 Expressive's bouncier springs), and reduced motion forced on:
// app.use(createM3UI({ motionScheme: 'expressive', reducedMotion: 'always' }))
// Compose's expressiveLightColorScheme() (MaterialExpressiveTheme's colors):
// app.use(createM3UI({ colorScheme: 'expressive' }))
// M3 Expressive everywhere, and props set app-wide (see Global defaults below):
// app.use(createM3UI({ expressive: true, defaults: { fields: { tonal: true } } }))
app.mount('#app')`

const optionalCode = `// Only import what you need — these have their own entry points
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import { MChart } from '@m3ui-vue/m3ui-vue/chart'
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'
import { MTerminal } from '@m3ui-vue/m3ui-vue/terminal'
import { MQRCode } from '@m3ui-vue/m3ui-vue/qrcode'
import { MParticles, useParticles } from '@m3ui-vue/m3ui-vue/particles'
import { MBarcode } from '@m3ui-vue/m3ui-vue/barcode'
import { MMap } from '@m3ui-vue/m3ui-vue/map'
import { MPdfViewer } from '@m3ui-vue/m3ui-vue/pdf'
import { MPdfSigner } from '@m3ui-vue/m3ui-vue/pdf-sign'
// no extra dependencies, just kept out of the main entry:
import { MVideoPlayer } from '@m3ui-vue/m3ui-vue/media'
import { MFlow } from '@m3ui-vue/m3ui-vue/flow'
import { MGantt } from '@m3ui-vue/m3ui-vue/gantt'
import { MDrawCanvas } from '@m3ui-vue/m3ui-vue/draw'`

const defaultsCode = `// main.ts
app.use(createM3UI({
  expressive: true,               // M3 Expressive wherever a component has it
  defaults: {
    fields: { tonal: true },      // every field: text fields, selects, pickers, forms…
    MButton: { morph: false },    // by component name
  },
}))

// a ref switches them live, e.g. from a settings screen:
const expressive = ref(false)
app.use(createM3UI({ expressive }))`

// What expressive: true turns on (EXPRESSIVE_DEFAULTS in the library's _useDefaults.ts)
const expressiveRows = [
  { components: 'MButton, MIconButton', prop: 'morph', value: 'true', note: 'The press shape morph (a toggle icon button also squares off when checked, with the vibrant colors).' },
  { components: 'Fields: MTextField, MNumberField, MMaskField, MDurationField, MPhoneInput, MPinInput, MTagInput, MSelect, MMultiSelect, MAutocomplete, MMultiAutocomplete, MCascader, MTreeSelect, MDatePicker, MDateRangePicker, MTimePicker, MColorPicker, MFormRenderer, MPropertyGrid, MFloorPlanInspector', prop: 'tonal', value: 'true', note: 'The tonal field: 12dp corners, no indicator line. Composites that draw plain fields (table filters, MAddressField…) get it through their inner fields.' },
  { components: 'MMenu, MContextMenu', prop: 'variant', value: "'expressive'", note: 'The rounder vertical menu (16dp corners).' },
  { components: 'MTimePicker, MTimePickerModal, MTimePickerInline, MTimeScroll', prop: 'vibrant', value: 'true', note: 'The vibrant time picker.' },
  { components: 'MTable, MDataTable, MVirtualTable, MTreeTable', prop: 'variant', value: "'expressive'", note: 'Rows 2dp apart with corners that round on hover, press and selection.' },
  { components: 'MCalendar, MScheduler', prop: 'variant', value: "'expressive'", note: 'The expressive calendar and scheduler.' },
  { components: 'Editors: MCodeEditor, MJsonEditor, MDiffViewer, MJsonViewer, MTerminal, MLogViewer, MRichTextEditor, MSpreadsheet, MMarkdown', prop: 'variant', value: "'expressive'", note: 'Tonal tiles with big corners instead of outlines, pill headers, morphing toolbar toggles (set expressive-contained per component for the framed look).' },
  { components: 'MFlowNode, MFlowHandle', prop: 'expressive', value: 'true', note: 'The icon on a morphing shape, rounder corners on a tonal container when selected, and handles that turn into a shape while you connect them.' },
  { components: 'MExpansionPanel', prop: 'variant', value: "'expressive'", note: 'Tonal tiles with extra-large corners; panels side by side join into a group and the open one springs apart.' },
  { components: tr('The whole app'), prop: 'motionScheme', value: "'expressive'", note: 'Bouncier springs for sheets, drawers, menus, MFab, MGauge… Unless you set motionScheme yourself.' },
  { components: tr('The whole app'), prop: 'colorScheme', value: "'expressive'", note: 'Softer text on containers in light mode. Unless you set colorScheme yourself.' },
]

// Every prop defaults can set (M3ComponentDefaults / M3GroupDefaults in the library's types)
const defaultsRows = [
  { key: 'fields', props: 'tonal' },
  { key: 'MTextField, MNumberField, MMaskField, MDurationField, MPhoneInput, MPinInput, MTagInput, MColorPicker, MFormRenderer, MPropertyGrid, MFloorPlanInspector', props: 'tonal' },
  { key: 'MDatePicker, MDateRangePicker', props: 'tonal, monthPicker' },
  { key: 'MDatePickerModal, MDatePickerInline', props: 'monthPicker' },
  { key: 'MSelect, MMultiSelect, MAutocomplete, MMultiAutocomplete, MCascader, MTreeSelect', props: 'tonal, expressiveMenu' },
  { key: 'MTimePicker', props: 'tonal, vibrant' },
  { key: 'MTimePickerModal, MTimePickerInline, MTimeScroll', props: 'vibrant' },
  { key: 'MButton', props: 'morph' },
  { key: 'MIconButton', props: 'morph, vibrant' },
  { key: 'MMenu, MContextMenu', props: 'variant' },
  { key: 'MTable, MDataTable, MVirtualTable, MTreeTable, MCalendar, MScheduler', props: 'variant' },
  { key: 'MCodeEditor, MJsonEditor, MDiffViewer, MJsonViewer, MTerminal, MLogViewer, MRichTextEditor, MSpreadsheet, MMarkdown', props: 'variant' },
  { key: 'MFlowNode, MFlowHandle', props: 'expressive' },
  { key: 'MExpansionPanel', props: 'variant' },
  { key: 'MPrice (so every price of MProductCard, MCartItem, MOrderSummary)', props: 'currency, currencyDisplay, trimZeros' },
  { key: 'MBadge (tab badges too)', props: 'max' },
  { key: 'MNumberField', props: 'localized' },
]

// The options main.ts shows, as a quick index above it
const devWarningCode = `[Vue warn]: [m3ui] MIconButton: has no accessible name, so screen readers announce it as an unnamed control. Pass \`label\` (or aria-label)
  at <MIconButton icon="delete">
  at <TrashList>`
const pluginOptions = ['palette', 'seed', 'storagePrefix', 'ripple', 'focusRing', 'motionScheme', 'reducedMotion', 'colorScheme', 'expressive', 'defaults', 'devChecks']

const optionalDeps = [
  { sub: 'code-editor', components: 'MCodeEditor, MJsonEditor', install: 'pnpm add codemirror @codemirror/view @codemirror/state @codemirror/commands @codemirror/language @codemirror/lang-javascript @codemirror/lang-json @codemirror/lang-html @codemirror/lang-css @codemirror/lang-python @codemirror/lang-vue @codemirror/lang-cpp @codemirror/lang-rust @codemirror/legacy-modes @codemirror/theme-one-dark' },
  { sub: 'chart', components: 'MChart', install: 'pnpm add chart.js vue-chartjs' },
  { sub: 'markdown', components: 'MMarkdown', install: 'pnpm add markdown-it' },
  { sub: 'rich-text-editor', components: 'MRichTextEditor', install: 'pnpm add @tiptap/vue-3 @tiptap/starter-kit @tiptap/extension-placeholder @tiptap/extension-underline @tiptap/extension-text-align @tiptap/extension-link @tiptap/extension-image @tiptap/extension-color @tiptap/extension-text-style @tiptap/extension-highlight' },
  { sub: 'terminal', components: 'MTerminal', install: 'pnpm add @xterm/xterm @xterm/addon-fit' },
  { sub: 'qrcode', components: 'MQRCode', install: 'pnpm add qrcode-generator' },
  { sub: 'particles', components: 'MParticles, useParticles', install: 'pnpm add @tsparticles/engine @tsparticles/slim' },
  { sub: 'barcode', components: 'MBarcode', install: 'pnpm add jsbarcode' },
  { sub: 'map', components: 'MMap and its family (markers, popups, layers, clusters, routes, draw, measure, search…), MAddressField', install: 'pnpm add maplibre-gl' },
  { sub: 'pdf', components: 'MPdfViewer', install: 'pnpm add pdfjs-dist' },
  { sub: 'pdf-sign', components: 'MPdfSigner', install: 'pnpm add pdfjs-dist pdf-lib' },
]
</script>
<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Setup</h1>
      <p class="mb-6 text-body-large text-on-surface-variant">
        Get M3UI Vue up and running in your project in a few steps. Starting from scratch?
        <code>pnpm create @m3ui-vue</code>
        does all of this for you: see <RouterLink to="/getting-started/create">Create a project</RouterLink>.
      </p>
    </PageHeader>

    <!-- Before the steps: what you need, and the shortcuts -->
    <GuideBento :cols="3" class="mb-14">
      <GuideTile tone="primary" icon="check_circle" shape="Cookie9Sided" overline="Requirements" title="Vue 3 + Tailwind CSS v4" class="@2xl:col-span-2 @4xl:col-span-1">
        <p>
          M3UI Vue is built on top of <strong>Vue 3</strong> and <strong>Tailwind CSS v4</strong>.
          Both are required peer dependencies — make sure your project already uses them before getting started.
        </p>
      </GuideTile>
      <GuideTile tone="secondary" icon="dns" shape="Clover4Leaf" alt="Cookie4Sided" overline="Using Nuxt?" title="Nuxt & SSR" to="/getting-started/nuxt">
        <p>The Nuxt &amp; SSR guide (beta) sets everything up with one module, server rendering included.</p>
      </GuideTile>
      <GuideTile tone="tertiary" icon="smart_toy" shape="Sunny" alt="VerySunny" overline="Using an AI coding agent?" title="AI agents" to="/getting-started/ai">
        <p>How to point it at the real API, and an MCP server it can query.</p>
      </GuideTile>
    </GuideBento>

    <div class="flex flex-col gap-10">
      <GuideStep :n="1" title="Install the package">
        <GuideCommand :code="installCode" />
        <GuideCallout tone="tip" icon="published_with_changes" title="Check you got the latest">
          <p>
            After installing, run <code>pnpm info @m3ui-vue/m3ui-vue version</code> and compare it with your
            <code>node_modules</code> to make sure you got the latest version — package managers can sometimes resolve an older cached version even with the <code>@latest</code> tag.
          </p>
        </GuideCallout>
      </GuideStep>

      <GuideStep :n="2" title="Add the fonts">
        <p>
          M3UI Vue ships the CSS rules but not the font files, so you load them yourself: <code>Material Symbols Outlined</code> for
          <code>MIcon</code> and every icon-rendering component, and <code>Roboto</code> (plus <code>Roboto Mono</code> for code) as the default text font. Pick one of the two options below.
        </p>

        <GuideTile tone="high" icon="cloud" shape="Puffy" overline="Default, simplest" title="Option A — Google Fonts CDN">
          <p>Add this to the <code>&lt;head&gt;</code> of your <code>index.html</code>:</p>
          <GuideCode label="index.html" icon="html" :code="fontsCode" language="html" class="mt-3" />
        </GuideTile>

        <GuideTile tone="high" icon="dns" shape="Cookie6Sided" overline="Offline / no third-party requests" title="Option B — self-hosted">
          <p>
            The CDN link needs network access to <code>fonts.googleapis.com</code> (styles) and <code>fonts.gstatic.com</code> (font files), which won't work offline, behind a restrictive firewall, or under a Content Security Policy that doesn't list them in <code>style-src</code> / <code>font-src</code>. Self-hosting needs no CSP entry beyond <code>'self'</code>. Install
            <code>material-symbols</code> (icons) and <code>@fontsource/*</code> (text) — they ship the <code>.woff2</code> files locally — and import them from your main stylesheet instead:
          </p>
          <div class="mt-3 flex flex-col gap-3">
            <GuideCommand :code="fontsOfflineInstallCode" />
            <GuideCode label="main.css" icon="css" :code="fontsOfflineCssCode" language="css" />
          </div>
          <p class="mt-3">
            The icon package is the full variable font (fill, weight, grade and optical size), so MIcon's <code>filled</code>, <code>weight</code>, <code>grade</code> and <code>opticalSize</code> work the same as with the CDN link. A CDN link trimmed to fewer axes ignores the missing ones.
          </p>
        </GuideTile>

        <GuideSection id="font-swap" title="Without the font swap" shape="Arch" tone="secondary" :level="3" class="mt-4">
          <p>
            Fonts arrive after the page's first paint, so something has to stand in until they do. Icons and text want different
            things, which is why Option A loads them with two links:
          </p>
        </GuideSection>
        <ul class="font-swap-pair">
          <li>
            <MShape shape="Square" fill="var(--color-primary)" class="fs-mark" aria-hidden="true" />
            <span>
              <strong>Icons:</strong> <code>display=block</code>. Each icon keeps a blank square of its size
              until the font is there (up to about 3 seconds), instead of showing its name as text. With
              <code>display=swap</code> on the icon font, the names flash on every slow load.
            </span>
          </li>
          <li>
            <MShape shape="Slanted" fill="var(--color-tertiary)" class="fs-mark" aria-hidden="true" />
            <span>
              <strong>Text:</strong> <code>display=swap</code> shows the system font first and switches to
              Roboto when it arrives, which you see as a small jump on a cold load. To avoid it, pick one:
            </span>
          </li>
        </ul>
        <ol>
          <li>
            <code>display=optional</code> on the text link: if Roboto isn't ready almost at once, that page view keeps the system font,
            and later views (the font is cached by then) use Roboto from the first paint. Never a swap; a first visit may show
            the system font.
          </li>
          <li>
            A fallback sized like Roboto, so the swap moves nothing: <a href="https://github.com/unjs/fontaine" target="_blank" rel="noopener">fontaine</a>
            adjusts a local font's metrics (<code>size-adjust</code>, <code>ascent-override</code>…) to match. It rewrites the <code>@font-face</code> rules your build bundles, so pair it with Option B's imports, not the CDN link. In Nuxt,
            <a href="https://fonts.nuxt.com" target="_blank" rel="noopener">@nuxt/fonts</a> does it
            for you, and self-hosts the fonts too.
          </li>
          <li>Self-hosting (Option B): the files come from your own origin, cached with the app, so they're usually ready by the first paint.</li>
        </ol>
        <GuideCode label="index.html" icon="html" note="1 · display=optional" :code="fontsOptionalCode" language="html" />
        <GuideCode label="vite.config.ts" icon="settings" note="2 · fontaine" :code="fontsFontaineCode" language="typescript" />
        <GuideCallout tone="neutral" icon="text_fields">
          <p>
            Roboto isn't required — without it, text falls back to the system font. To use a different typeface (build time or runtime), see
            <RouterLink to="/styles/typography">Typography</RouterLink>.
          </p>
        </GuideCallout>
      </GuideStep>

      <GuideStep :n="3" title="Configure CSS">
        <p>
          M3UI Vue uses Tailwind CSS v4 for all its styling. Make sure you have
          <code>tailwindcss</code> and
          <code>@tailwindcss/vite</code>
          installed and configured in your project.
        </p>
        <GuideCommand :code="tailwindInstallCode" />
        <p>
          Then add the Tailwind plugin to your <code>vite.config.ts</code>:
        </p>
        <GuideCode label="vite.config.ts" icon="settings" :code="viteConfigCode" language="typescript" />
        <p>
          Finally, in your main stylesheet (e.g. <code>src/assets/main.css</code>):
        </p>
        <GuideCode label="src/assets/main.css" icon="css" :code="cssCode" language="css" />
        <GuideCallout tone="info" icon="swap_vert" title="Scrollbars">
          <p>
            Scrollbars are thin and take the theme's colors wherever something scrolls; phones keep their own
            overlay scrollbars. Components that scroll as part of their design (tabs, thumbnail strips, carousels)
            hide theirs. To hide one in your own markup, for a row of chips that scrolls sideways for example, add
            <code>scrollbar-none</code>; it
            keeps scrolling with the wheel, touch and keys.
          </p>
        </GuideCallout>
      </GuideStep>

      <GuideStep :n="4" title="Register the plugin" optional>
        <p>
          The plugin sets an initial color palette, either one of the 40 built in or a scheme generated from your
          own color with <code>seed</code> (<RouterLink to="/palettes#seed">dynamic color</RouterLink>).
          Without it, the default purple palette is used.
        </p>
        <p>
          The user's theme and palette are saved in localStorage, which is shared by the whole domain. If several apps
          live on the same domain under different paths (<code>example.com/admin</code>, <code>example.com/shop</code>),
          give each one its own <code>storagePrefix</code> so they don't share them (apps on different subdomains are
          already separate). More on the
          <RouterLink to="/composables/usecolorpalette">useColorPalette</RouterLink> page.
        </p>
        <p id="focus-ring" class="scroll-mt-6">
          Keyboard focus is drawn by each component's usual indicator by default. <code>focusRing: 'inset'</code> switches
          the whole app to Compose's inset focus ring: two strokes inside the component, following its shape
          (secondary over onSecondary), in place of the focus state layer; <code>data-m3-focus="inset"</code> on any
          element does it for that part of the page. See
          <RouterLink to="/directives/v-focus-ring#inset-focus-ring">v-focus-ring</RouterLink>.
        </p>
        <div class="flex flex-wrap items-center gap-2" aria-label="Options shown in main.ts">
          <span class="me-1 text-label-large text-on-surface-variant">In this example:</span>
          <span v-for="o in pluginOptions" :key="o" class="rounded-full bg-secondary-container px-3 py-1 font-mono text-label-large text-on-secondary-container">{{ o }}</span>
        </div>
        <GuideCode label="main.ts" icon="deployed_code" :code="pluginCode" language="typescript" />
      </GuideStep>

      <GuideStep :n="5" title="Use components" last>
        <p>
          Import what you need from <code>@m3ui-vue/m3ui-vue</code> — every component is tree-shakeable.
          Here's a small profile form with validation, a loading state and a toast (<code>useToast()</code> mounts its own host, no extra setup). Try it:
        </p>
        <!-- The live preview on a stage; the example centers itself on a full screen, shrunk here to fit -->
        <div class="setup-stage">
          <MShape shape="Flower" :animate="false" fill="var(--color-tertiary)" class="stage-shape is-a" aria-hidden="true" />
          <MShape shape="Pill" :animate="false" fill="var(--color-primary)" class="stage-shape is-b" aria-hidden="true" />
          <span class="stage-badge"><span class="stage-dot" aria-hidden="true" />Live</span>
          <div class="relative min-w-0 [&>div]:min-h-0 [&>div]:bg-transparent [&>div]:px-0 [&>div]:py-6">
            <SetupExample />
          </div>
        </div>
        <GuideCode label="ProfileForm.vue" icon="code" :code="usageCode" language="vue" max-height="500px" />
      </GuideStep>
    </div>

    <!-- Global defaults -->
    <div class="mt-20 flex flex-col gap-5">
      <GuideSection id="global-defaults" title="Global defaults" overline="createM3UI" shape="Cookie9Sided" tone="secondary">
        <p>
          The library is standard M3 by default. To make a choice once for the whole app instead of on every component,
          give <code>createM3UI</code> <code>expressive</code> and/or <code>defaults</code>:
        </p>
        <ul class="list-disc space-y-1 ps-6">
          <li><code>expressive: true</code> turns on M3 Expressive wherever a component has it, like Compose's <code>MaterialExpressiveTheme</code> (table below).</li>
          <li><code>defaults</code> sets props by group (<code>fields</code>: every field-shaped component, selects and pickers included) or by component name.</li>
        </ul>
        <p>
          A prop you pass to a component always wins. Then come its component's entry in <code>defaults</code>, its group's,
          <code>expressive</code>, and finally the component's own default. Pass a ref to either option to change them live.
        </p>
      </GuideSection>
      <GuideCode label="main.ts" icon="deployed_code" :code="defaultsCode" language="typescript" />

      <h3 class="text-title-large font-medium">What <code>expressive: true</code> turns on</h3>
      <div class="overflow-x-auto rounded-xl border border-outline-variant">
        <table class="w-full text-body-medium">
          <thead class="bg-surface-container text-start text-label-large text-on-surface-variant">
            <tr><th class="px-4 py-2 text-start">Components</th><th class="px-4 py-2 text-start">Prop</th><th class="px-4 py-2 text-start">Becomes</th><th class="px-4 py-2 text-start">What changes</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in expressiveRows" :key="r.prop + r.components" class="border-t border-outline-variant align-top">
              <td class="px-4 py-2">{{ r.components }}</td>
              <td class="px-4 py-2"><code>{{ r.prop }}</code></td>
              <td class="px-4 py-2"><code>{{ r.value }}</code></td>
              <td class="px-4 py-2 text-on-surface-variant">{{ r.note }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p class="text-body-medium text-on-surface-variant">
        Already expressive by default, so unchanged: the selects' docked list (<code>expressiveMenu</code>), MFabMenu's
        motion, MLoadingIndicator and the wavy progress indicators.
      </p>

      <h3 class="text-title-large font-medium">What <code>defaults</code> can set</h3>
      <div class="overflow-x-auto rounded-xl border border-outline-variant">
        <table class="w-full text-body-medium">
          <thead class="bg-surface-container text-start text-label-large text-on-surface-variant">
            <tr><th class="px-4 py-2 text-start">Key</th><th class="px-4 py-2 text-start">Props</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in defaultsRows" :key="r.key" class="border-t border-outline-variant align-top">
              <td class="px-4 py-2"><code>{{ r.key }}</code></td>
              <td class="px-4 py-2"><code>{{ r.props }}</code></td>
            </tr>
          </tbody>
        </table>
      </div>
      <GuideCallout tone="info" icon="schema">
        <p>
          The option types are exported (<code>M3Defaults</code>, <code>M3ComponentDefaults</code>, <code>M3GroupDefaults</code>), so a
          typo in a component or prop name is a type error. A composite passes its own value down: <code>MFormRenderer</code>'s
          fields follow <code>MFormRenderer</code>'s <code>tonal</code> (which follows <code>fields</code>), not an <code>MTextField</code> entry.
        </p>
      </GuideCallout>
    </div>

    <!-- Optional deps -->
    <div class="mt-20 flex flex-col gap-6">
      <GuideSection id="optional-components" title="Optional Components" overline="Separate entry points" shape="Gem" tone="tertiary">
        <p>
          Some components require additional peer dependencies. They are shipped as separate entry points so they don't affect your bundle unless you use them.
        </p>
      </GuideSection>

      <GuideCode label="Imports" icon="input" :code="optionalCode" language="typescript" max-height="260px" />

      <GuideBento>
        <GuideTile
          v-for="dep in optionalDeps"
          :key="dep.sub"
          overline="@m3ui-vue/m3ui-vue"
          mono
          :title="`/${dep.sub}`"
          :level="4"
          tone="surface"
        >
          <p>{{ dep.components }}</p>
          <GuideCommand :code="dep.install" label="Install" wrap class="mt-2" />
        </GuideTile>
      </GuideBento>

      <GuideCallout tone="tip" icon="inventory_2">
        <p>
          <code>/media</code> (MAudioPlayer, MVideoPlayer), <code>/flow</code> (MFlow), <code>/gantt</code> (MGantt, MResourceTimeline)
          and <code>/draw</code> (MDrawCanvas, MDrawToolbar, MDrawLayers) are separate entry points too, but need nothing else installed.
        </p>
      </GuideCallout>
    </div>

    <!-- Safe areas -->
    <div class="mt-20 flex flex-col gap-5">
      <GuideSection id="safe-areas" title="Edge to edge on phones" overline="Safe areas" shape="Pill" tone="primary">
        <p>
          To draw under the status bar, the notch and the gesture bar (an installed PWA, Capacitor), add
          <code>viewport-fit=cover</code> to the viewport. The components that sit on a screen edge then keep their content
          clear of them, as Compose's <code>windowInsets</code> do: MTopAppBar, MNavigationBar, MShortNavigationBar,
          MBottomAppBar, MNavigationRail, the modal MNavigationDrawer, MBottomSheet, MSideSheet, the full-screen MDialog
          and MSearchBar, MLightbox, and toasts and notifications. On a plain page the safe areas are 0 and nothing moves.
        </p>
      </GuideSection>
      <GuideCode label="index.html" icon="html" :code="viewportCode" language="html" />
      <p class="guide-prose">
        Turn it off with <code>:safe-area="false"</code> on one that doesn't touch the screen's edge, such as a top app
        bar inside a dialog. The values come from <code>--m3-safe-top</code>, <code>--m3-safe-bottom</code>,
        <code>--m3-safe-left</code> and <code>--m3-safe-right</code> (the browser's <code>env(safe-area-inset-*)</code>),
        which you can override:
      </p>
      <GuideCode label="main.css" icon="css" :code="safeAreaCode" language="css" />
    </div>

    <!-- Dev checks -->
    <div class="mt-20 flex flex-col gap-5">
      <GuideSection id="dev-checks" title="Warnings while you develop" overline="Dev checks" shape="Sunny" tone="tertiary">
        <p>
          While you develop, the library warns in the browser console about mistakes that don't throw but leave the app
          broken or hard to use, each once, with the component trace that says where. A production build runs none of
          them (your bundler replaces <code>process.env.NODE_ENV</code>), and <code>createM3UI({ devChecks: false })</code>
          silences them.
        </p>
      </GuideSection>
      <ul class="guide-prose list-disc space-y-1 ps-6">
        <li><strong>A stylesheet that isn't loaded</strong>: the theme (no colors at all) or the component styles (no transitions or ripples).</li>
        <li><strong>The library loaded twice</strong> (two versions in <code>node_modules</code>): theme, palette, dialogs' stacking and language end up split.</li>
        <li><strong>Controls without an accessible name</strong>: MIconButton, an icon-only MFab or MToggleButton, a field without a <code>label</code>, a dialog without a <code>title</code> (pass <code>aria-label</code> where there's no visible text).</li>
        <li><strong>Unknown values</strong>: a palette nothing defines, locale keys the library doesn't use (a typo), <code>defaults</code> entries no component reads.</li>
        <li><strong>Repeated ids</strong>: options or tabs that share a value, rows, cards or tree nodes that share an id.</li>
      </ul>
      <GuideCode label="Console" icon="terminal" :code="devWarningCode" language="text" />
    </div>
  </div>
</template>

<style scoped>
.font-swap-pair {
  display: grid;
  gap: 0.75rem;
  padding: 0;
  list-style: none;
}
@media (min-width: 768px) {
  .font-swap-pair {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.font-swap-pair > li {
  display: flex;
  min-width: 0;
  align-items: flex-start;
  gap: 0.875rem;
  border-radius: 1.5rem;
  background: var(--color-surface-container-low);
  padding: 1rem 1.25rem;
  font-size: var(--text-body-medium);
  line-height: var(--text-body-medium--line-height);
}
.font-swap-pair > li > span {
  min-width: 0;
}
.fs-mark {
  width: 1.5rem;
  height: 1.5rem;
  flex: none;
  margin-top: 0.125rem;
}

.setup-stage {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  min-width: 0;
  border-radius: 2rem;
  background: var(--color-surface-container-low);
  padding: 0.5rem 1rem;
}
@media (min-width: 640px) {
  .setup-stage {
    border-radius: 2.5rem;
    padding: 1rem 2rem;
  }
}
.stage-shape {
  position: absolute;
  z-index: -1;
  pointer-events: none;
  opacity: 0.22;
}
.stage-shape.is-a {
  inset-block-start: -3rem;
  inset-inline-start: -3rem;
  width: 12rem;
  height: 12rem;
}
.stage-shape.is-b {
  inset-block-end: -2rem;
  inset-inline-end: -1.5rem;
  width: 9rem;
  height: 15rem;
  transform: rotate(-30deg);
}
.stage-badge {
  position: absolute;
  inset-block-start: 1rem;
  inset-inline-end: 1rem;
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
.stage-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 9999px;
  background: var(--color-tertiary);
}
</style>
