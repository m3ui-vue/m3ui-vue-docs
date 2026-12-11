<script setup lang="ts">
import SplashPreview from '@/components/demos/SplashPreview.vue'
import SplashGallery from '@/components/demos/SplashGallery.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import DesktopOnlyNote from '@/components/guide/integrations/DesktopOnlyNote.vue'
import type { PropDef } from '@/components/PropsTable.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'

const durationCode = `// A set time: the bar fills by itself over 3 s, then the app's window shows
// (or later, if it isn't ready by then)
const splash = createSplash({ title: 'Acme Studio', duration: 3000 })
await splash.handoff(createWindow())

// Or as soon as the app is ready: no duration, the bar moves with your steps
const splash = createSplash({ title: 'Acme Studio' })
splash.progress(0.4, 'Opening your library…')
await splash.handoff(createWindow(), { waitForRenderer: true })`

const presetCode = `createSplash({
  title: 'Acme Studio',
  preset: 'banner',      // 'classic' | 'banner' | 'minimal' | 'immersive' | 'spotlight' | 'split' | 'expressive' | 'aurora'
  indicator: 'wavy',     // or 'linear'
  width: 560,            // each preset has its own size; change it as you like
  height: 300,
})`

const mainCode = `// main.ts
import { join } from 'node:path'
import { app, BrowserWindow } from 'electron'
import { createSplash, m3WindowOptions, setupM3Window } from '@m3ui-vue/electron/main'

const m3 = { controls: 'native' } as const

app.whenReady().then(async () => {
  // At once: a self-contained page, it doesn't wait for your bundle
  const splash = createSplash({
    title: 'Acme Studio',
    logo: join(import.meta.dirname, 'icon.png'),
    footer: \`v\${app.getVersion()}\`,
  })

  const win = new BrowserWindow({
    width: 1100, height: 720, show: false,
    ...m3WindowOptions(m3),
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.mjs') },
  })
  setupM3Window(win, m3)

  splash.progress(0.2, 'Reading settings…')
  await loadSettings()
  splash.progress(0.5, 'Opening your workspace…')
  win.loadURL(url)

  await splash.handoff(win) // shows win when it's ready, then the splash fades out
})`

const rendererCode = `// main: await splash.handoff(win, { waitForRenderer: true })

<script setup lang="ts">
import { onMounted } from 'vue'
import { useElectronWindow } from '@m3ui-vue/electron'

const win = useElectronWindow()

onMounted(async () => {
  win.splashProgress(0.7, 'Syncing projects…')
  await store.loadProjects()
  win.splashDone() // now the window shows, with its data already there
})
<\/script>`

const colorsCode = `createSplash({
  title: 'Acme Studio',
  // the first launch only: later ones use the theme and palette the app last showed
  colors: {
    light: { primary: '#006a6a', secondaryContainer: '#cce8e7', surface: '#f4fbfa' },
    dark: { primary: '#4cdada', secondaryContainer: '#324b4b', surface: '#0e1514' },
  },
})`

const options: PropDef[] = [
  { name: 'preset', type: "'classic' | 'banner' | 'minimal' | 'immersive' | 'spotlight' | 'split' | 'expressive' | 'aurora'", default: "'classic'", description: 'The layout, with its own window and logo size (see Presets)' },
  { name: 'indicator', type: "'wavy' | 'linear'", default: "'wavy'", description: "M3 Expressive's wavy progress indicator, or the flat one" },
  { name: 'title', type: 'string', default: 'app.getName()', description: 'The app name, under the logo' },
  { name: 'logo', type: 'string', default: "the title's initial", description: 'A file path (png, svg, jpg, webp, ico), a data: URL or an http(s) URL. Without one, the initial in a primary-container circle' },
  { name: 'logoSize', type: 'number', default: 'per preset', description: 'px: 96 classic, 72 banner, 112 minimal and immersive, 88 spotlight, 96 split, 80 expressive, 48 aurora' },
  { name: 'status', type: 'string', default: "''", description: 'The first status line' },
  { name: 'progress', type: 'number | null', default: 'null', description: 'The first bar: 0–1, or null for indeterminate' },
  { name: 'footer', type: 'string', default: "''", description: 'A line at the bottom, e.g. the version' },
  { name: 'theme', type: "'light' | 'dark' | 'system'", default: "'system'", description: "The scheme: the system's (nativeTheme) by default" },
  { name: 'colors', type: 'Partial<M3SplashColors> | { light?, dark? }', default: 'M3 baseline', description: 'Colors for the first launch: primary, secondaryContainer, surface, onSurface, onSurfaceVariant, primaryContainer, onPrimaryContainer' },
  { name: 'remember', type: 'boolean', default: 'true', description: "Later launches use the colors the app last showed (kept in userData by useElectronWindow / MTitleBar)" },
  { name: 'width / height', type: 'number', default: 'per preset', description: 'Window size: classic 300 × 340, banner 520 × 280, minimal 240 × 240, immersive 360 × 420, spotlight 320 × 360, split 560 × 300, expressive 320 × 380, aurora 440 × 300' },
  { name: 'rounded', type: 'boolean', default: 'not on Linux', description: '28px corners on a transparent window. Off on Linux: a window manager without a compositor paints the corners black' },
  { name: 'fontFamily', type: 'string', default: "'system-ui, sans-serif'", description: "Your app's fonts aren't loaded in the splash" },
  { name: 'duration', type: 'number', description: "ms: a set time. The bar fills by itself over it and the splash stays that long, or until the app is ready if that takes longer. Leave it out to go as soon as the app is ready" },
  { name: 'minDuration', type: 'number', default: '700', description: "ms it stays at least once shown, so a fast start doesn't flash it" },
]

const api: PropDef[] = [
  { name: 'progress(value, status?)', type: '(number | null, string?) => void', description: 'The bar (0–1; null: indeterminate) and, if given, the status line' },
  { name: 'status(text)', type: '(string) => void', description: 'The status line' },
  { name: 'handoff(win, options?)', type: '(BrowserWindow, { waitForRenderer?, timeout? }) => Promise<void>', description: "Shows win once it's ready (its ready-to-show, or the page's splashDone() with waitForRenderer; timeout, 20 s by default, shows it anyway), then fades the splash out and closes it. If win closes first, the splash goes too" },
  { name: 'close()', type: '() => Promise<void>', description: 'Fades the splash out and closes it, without showing a window' },
  { name: 'window', type: 'BrowserWindow', description: "The splash's own window" },
]

const renderer: PropDef[] = [
  { name: 'splashProgress(value, status?)', type: '(number | null, string?) => void', description: 'The bar and status line, from the page (useElectronWindow)' },
  { name: 'splashDone()', type: '() => void', description: "The page is ready: with handoff(win, { waitForRenderer: true }) that's when the window shows" },
  { name: 'rememberSplashColors()', type: '() => void', description: 'Keeps the current colors for the next splash. Automatic when the theme, palette or contrast change; for tokens you change another way' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Bootsplash</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A small window shown the moment your app starts, with its logo, a loading bar and a status line, that hands over to
        the app's window once that's ready, as Discord's launcher does. It's a self-contained page, so it's on screen before
        your bundle has loaded, built from M3 parts: the surface container, extra-large corners, title and body type, and the
        linear progress indicator with its gap and stop dot. From the second launch on it wears your user's theme and palette.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Preview"
      description="The real splash page. Painted with this site's current theme and palette, as an app's splash is from its second launch: switch them from the top bar."
      :code="mainCode"
    >
      <SplashPreview />
    </ComponentDemo>

    <ComponentDemo
      title="Presets"
      description="Eight layouts, each with its own size, all in M3 roles: they follow your palette and light or dark like the rest of the app. The width, height, logo size and colors stay yours to change."
      :code="presetCode"
    >
      <SplashGallery />
    </ComponentDemo>

    <ComponentDemo
      title="A Set Time, or When the App Is Ready"
      description="Give it a duration and the bar fills by itself over that long (it still waits for the app if that's slower); leave it out and it goes as soon as the app is ready, with the bar on your steps or indeterminate."
      :code="durationCode"
    >
      <DesktopOnlyNote icon="play_circle">Try both in the preview above: Play a start, or Fill in 3 s.</DesktopOnlyNote>
    </ComponentDemo>

    <ComponentDemo
      title="Ready When the Page Is"
      description="By default the window shows at its ready-to-show. To show it with its first data already loaded, let the page say when, and drive the bar meanwhile."
      :code="rendererCode"
    >
      <DesktopOnlyNote icon="hourglass_top">Desktop only: the playground runs a pretend start (<code>M3_SPLASH=0</code> skips it).</DesktopOnlyNote>
    </ComponentDemo>

    <ComponentDemo
      title="First-Launch Colors"
      description="Before the app has ever run there's no theme to remember: the splash uses the M3 baseline, or these."
      :code="colorsCode"
    >
      <DesktopOnlyNote icon="save">
        The page keeps its colors in the userData folder (<code>m3-splash.json</code>) whenever the theme,
        palette or contrast change; <code>remember: false</code> ignores them.
      </DesktopOnlyNote>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">createSplash(options)</h3>
    <PropsTable :props="options" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">The splash</h3>
    <PropsTable :props="api" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">From the page (useElectronWindow)</h3>
    <PropsTable :props="renderer" />

    <ComponentPager current="Bootsplash" />
  </div>
</template>
