<script setup lang="ts">
import { tr } from '@/i18n'
import PropsTable from '@/components/PropsTable.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideTile from '@/components/guide/GuideTile.vue'
import RequirementsBand from '@/components/guide/integrations/RequirementsBand.vue'
import { tileLooks } from '@/components/guide/integrations/tileLooks'

const installCode = `pnpm add @m3ui-vue/electron @m3ui-vue/m3ui-vue
pnpm add -D electron`

const mainCode = `// src/main/index.ts
import { join } from 'node:path'
import { app, BrowserWindow } from 'electron'
import { m3WindowOptions, setupM3Window, type M3WindowOptions } from '@m3ui-vue/electron/main'

// The same options go to both calls
const m3: M3WindowOptions = {
  controls: 'native',   // or 'custom'
  rememberBounds: true, // reopen at the size, position and maximized state it closed with
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,          // used on the first launch; the remembered size wins after that
    height: 720,
    show: false,
    ...m3WindowOptions(m3), // spread AFTER width/height
    webPreferences: { preload: join(import.meta.dirname, '../preload/index.mjs') },
  })
  setupM3Window(win, m3)
  win.once('ready-to-show', () => win.show())
  win.loadURL(process.env.ELECTRON_RENDERER_URL ?? \`file://\${join(import.meta.dirname, '../renderer/index.html')}\`)
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit() })`

const preloadCode = `// src/preload/index.ts
import { exposeM3UI } from '@m3ui-vue/electron/preload'

exposeM3UI() // window.m3ui, through contextBridge when contextIsolation is on (the default)`

const preloadOwnCode = `// Already exposing an API of your own? Put the bridge inside it, under the same key
import { contextBridge } from 'electron'
import { createM3Bridge } from '@m3ui-vue/electron/preload'

contextBridge.exposeInMainWorld('m3ui', createM3Bridge())
contextBridge.exposeInMainWorld('api', { /* yours */ })`

const rendererCode = `// src/renderer/main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import '@m3ui-vue/m3ui-vue/styles'
import '@m3ui-vue/electron/styles'
import './main.css' // tailwindcss + theme + palettes, as in Setup
import App from './App.vue'

createApp(App).use(createM3UI({ palette: 'teal' })).mount('#app')`

const cssCode = `/* main.css: let the window fill the page, the bar on top and your content below */
html, body, #app { height: 100%; margin: 0; overflow: hidden; }`

const appCode = `<script setup lang="ts">
import { MTitleBar } from '@m3ui-vue/electron'
import icon from './assets/icon.png'
<\/script>

<template>
  <div class="flex h-full flex-col bg-surface text-on-surface">
    <MTitleBar title="Notes" :icon="icon" color="surface-container" />
    <main class="min-h-0 flex-1 overflow-auto">…</main>
  </div>
</template>`

const windowOptions: PropDef[] = [
  { name: 'controls', type: "'native' | 'custom'", default: "'native'", description: "native: the system's buttons (Windows 11 snap layouts, macOS traffic lights, the Linux desktop's), recolored from your theme. custom: a frameless window and MTitleBar draws M3 buttons or traffic lights" },
  { name: 'titleBarHeight', type: 'number', default: '40', description: 'Height of the bar and of the native buttons, in px' },
  { name: 'overlay', type: '{ color?, symbolColor? }', default: 'M3 baseline light', description: "The native buttons' colors before the page loads (MTitleBar sends the theme's as soon as it mounts). Match your first paint to avoid a flash" },
  { name: 'rememberBounds', type: 'boolean | string', default: 'false', description: "Reopen with the size, position and maximized state the window closed with (a JSON file in userData). A string names the file, for apps with several windows. If the saved spot is on a monitor that's gone, only the size is kept" },
  { name: 'externalLinks', type: 'boolean', default: 'true', description: 'http(s) and mailto links that would open a new window (target="_blank", window.open) or leave your origin open in the system browser instead' },
]

const pieces = [
  { name: 'MTitleBar', icon: 'web_asset', to: '/integrations/electron/mtitlebar', description: 'The title bar: app icon, menus (in the bar, below, compact or on Alt), your content and the window buttons, themed live.' },
  { name: 'useElectronWindow', icon: 'function', to: '/integrations/electron/useelectronwindow', description: 'The window from Vue: its state, taskbar progress, badges, attention, the system accent color.' },
  { name: 'Bootsplash', icon: 'hourglass_top', to: '/integrations/electron/bootsplash', description: "A launch window with a loading bar while the app starts, in your user's theme, handing over to the app's window." },
]

const support: PropDef[] = [
  { name: tr('Native buttons recolored'), type: 'Windows, Linux', description: "macOS's traffic lights have fixed colors (they're positioned in the bar's middle instead)" },
  { name: tr('Native theme'), type: 'all', description: 'Dialogs, context menus, scrollbars; on macOS the frame too' },
  { name: tr('Accent color'), type: 'Windows, macOS', description: 'null on Linux (no API for it). Changes are live on Windows' },
  { name: tr('Taskbar progress'), type: 'Windows, macOS, Linux (Unity launchers)', description: "'indeterminate' animates on Windows; elsewhere it shows as a full bar" },
  { name: tr('Badge'), type: 'macOS, Linux (Unity launchers)', description: 'On Windows use an overlay icon of your own (win.setOverlayIcon in main)' },
  { name: tr('Attention'), type: 'all', description: 'Flashes the taskbar button until focused (Windows, Linux); bounces the dock once (macOS). Does nothing if the window has focus' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Electron: setup</h1>
      <p class="mb-6 text-body-large text-on-surface-variant">
        Make a desktop app with M3UI Vue that looks native: an M3 title bar with your icon, menus and the window's
        buttons, whose colors follow your theme and palette live, plus the desktop details users expect (remembered
        window size, links in the browser, taskbar progress and badges, the system's theme in dialogs).
      </p>
    </PageHeader>

    <div class="flex flex-col gap-16">
      <RequirementsBand
        :needs="[{ name: 'Electron', version: '33+' }, { name: '@m3ui-vue/m3ui-vue', version: '1.13.0' }]"
        :repo="{ label: 'm3ui-vue/m3ui-vue-electron', href: 'https://github.com/m3ui-vue/m3ui-vue-electron' }"
      >
        <p class="sr-only">Needs <strong>Electron 33</strong> or later and <strong>@m3ui-vue/m3ui-vue 1.13.0</strong>.</p>
        <p>
          The package's source and a playground app (<code>pnpm dev</code> and <code>pnpm dev:custom</code>) live in
          <a href="https://github.com/m3ui-vue/m3ui-vue-electron">m3ui-vue/m3ui-vue-electron</a>. Any Electron setup
          works; the examples use <a href="https://electron-vite.org">electron-vite</a>'s folders.
        </p>
      </RequirementsBand>

      <section class="flex flex-col gap-6">
        <GuideSection title="Install" shape="Cookie9Sided" tone="primary" />
        <GuideCommand :code="installCode" />
        <div class="guide-prose">
          <p>
            An Electron app runs in three places, and the package has one entry for each. All three are needed.
          </p>
        </div>
        <GuideBento :cols="3">
          <GuideTile title="Main process" icon="memory" tone="primary" shape="Cookie9Sided">
            <p><code>@m3ui-vue/electron/main</code>. The window.</p>
          </GuideTile>
          <GuideTile title="Preload" icon="sync_alt" tone="secondary" shape="Clover4Leaf">
            <p><code>@m3ui-vue/electron/preload</code>. The bridge between the two.</p>
          </GuideTile>
          <GuideTile title="Renderer" icon="web" tone="tertiary" shape="Sunny">
            <p><code>@m3ui-vue/electron</code>. Your Vue app: MTitleBar and <code>useElectronWindow()</code>.</p>
          </GuideTile>
        </GuideBento>
      </section>

      <div class="flex flex-col gap-4">
        <GuideStep :n="1" title="Main process">
          <p>
            <code>m3WindowOptions()</code> gives the <code>BrowserWindow</code> options for the mode you pick;
            <code>setupM3Window()</code> connects that window to the title bar. Pass both the same options.
          </p>
          <GuideCode :code="mainCode" language="typescript" label="src/main/index.ts" icon="memory" max-height="600px" />
          <PropsTable :props="windowOptions" />
          <p><strong>native or custom?</strong> Pick by platform:</p>
          <GuideBento>
            <GuideTile title="native" icon="desktop_windows" tone="high" shape="Cookie6Sided">
              <p>
                The default and the better choice on Windows (snap layouts on hovering maximize) and macOS (real
                traffic lights).
              </p>
            </GuideTile>
            <GuideTile title="custom" icon="brush" tone="high" shape="Flower">
              <p>
                Draws every pixel itself: the same M3 look on every system, a choice of buttons and their side, or
                controls of your own.
              </p>
            </GuideTile>
          </GuideBento>
        </GuideStep>

        <GuideStep :n="2" title="Preload">
          <GuideCode :code="preloadCode" language="typescript" label="src/preload/index.ts" icon="sync_alt" />
          <GuideCode :code="preloadOwnCode" language="typescript" label="src/preload/index.ts" icon="sync_alt" note="with an API of your own" />
          <GuideCallout title="Sandboxed preloads">
            <p>
              With <code>sandbox: true</code> (Electron's default for preloads) a preload can't import packages:
              bundle it (electron-vite does when the preload is ESM or you set <code>sandbox: false</code>), or
              build it with your bundler. Without the bridge the renderer still works, as a plain web page.
            </p>
          </GuideCallout>
        </GuideStep>

        <GuideStep :n="3" title="Renderer" last>
          <p>
            Set the library up as in <RouterLink to="/getting-started/setup">Setup</RouterLink>, plus the package's
            stylesheet:
          </p>
          <GuideCode :code="rendererCode" language="typescript" label="src/renderer/main.ts" icon="web" />
          <GuideCode :code="cssCode" language="css" label="main.css" icon="palette" />
          <p>Then put <RouterLink to="/integrations/electron/mtitlebar">MTitleBar</RouterLink> at the top of your app:</p>
          <GuideCode :code="appCode" language="vue" label="App.vue" icon="web_asset" />
        </GuideStep>
      </div>

      <section class="flex flex-col gap-6">
        <GuideSection title="What's in it" shape="Gem" tone="secondary" />
        <GuideBento :cols="3">
          <GuideTile
            v-for="(p, i) in pieces"
            :key="p.to"
            :title="p.name"
            :icon="p.icon"
            :to="p.to"
            :tone="tileLooks[i % 3]!.tone"
            :shape="tileLooks[i % 3]!.shape"
            size="lg"
          >
            <p>{{ p.description }}</p>
          </GuideTile>
        </GuideBento>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Platform support" shape="Cookie4Sided" tone="tertiary" />
        <PropsTable :props="support" />
      </section>
    </div>
  </div>
</template>
