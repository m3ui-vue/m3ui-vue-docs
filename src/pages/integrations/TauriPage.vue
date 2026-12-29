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

const installCode = `pnpm add @m3ui-vue/tauri @m3ui-vue/m3ui-vue @tauri-apps/api
cd src-tauri && cargo add tauri-plugin-m3ui   # optional, see below`

const pluginCode = `// src-tauri/src/lib.rs (or main.rs)
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_m3ui::init())
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}`

const confCode = `{
  "app": {
    "windows": [
      { "label": "main", "title": "Notes", "width": 1100, "height": 720, "decorations": false }
    ]
  }
}`

const macCode = `{
  "app": {
    "windows": [
      {
        "label": "main", "title": "Notes", "width": 1100, "height": 720,
        "decorations": true,
        "titleBarStyle": "Overlay",
        "hiddenTitle": true,
        "trafficLightPosition": { "x": 16, "y": 20 }
      }
    ]
  }
}`

const capabilitiesCode = `{
  "identifier": "default",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "m3ui:default",
    "core:window:allow-minimize",
    "core:window:allow-toggle-maximize",
    "core:window:allow-close",
    "core:window:allow-start-dragging",
    "core:window:allow-set-decorations",
    "core:window:allow-set-title-bar-style",
    "core:window:allow-set-theme",
    "core:window:allow-set-progress-bar",
    "core:window:allow-set-badge-count",
    "core:window:allow-request-user-attention"
  ]
}`

const rendererCode = `// src/main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import '@m3ui-vue/m3ui-vue/styles'
import '@m3ui-vue/tauri/styles'
import './main.css' // tailwindcss + theme + palettes, as in Setup
import App from './App.vue'

createApp(App).use(createM3UI({ palette: 'teal' })).mount('#app')`

const cssCode = `/* main.css: let the window fill the page, the bar on top and your content below */
html, body, #app { height: 100%; margin: 0; overflow: hidden; }`

const appCode = `<script setup lang="ts">
import { MTitleBar } from '@m3ui-vue/tauri'
import icon from './assets/icon.png'
<\/script>

<template>
  <div class="flex h-full flex-col bg-surface text-on-surface">
    <MTitleBar title="Notes" :icon="icon" color="surface-container" />
    <main class="min-h-0 flex-1 overflow-auto">…</main>
  </div>
</template>`

const pluginsCode = `cd src-tauri
cargo add tauri-plugin-window-state   # reopen with the last size, position and maximized state
cargo add tauri-plugin-opener         # open links in the system browser
pnpm add @tauri-apps/plugin-opener`

const modes: PropDef[] = [
  { name: 'custom', type: 'Windows, Linux (auto)', description: 'No decorations: the bar draws M3 buttons (or traffic lights), laid out like the desktop\'s with the plugin, and the menus are an MMenuBar in it' },
  { name: 'native · macOS', type: 'macOS (auto)', description: 'The traffic lights stay, over the bar (titleBarStyle Overlay), and the menus go to the menu bar at the top of the screen' },
  { name: 'native · Windows, Linux', type: 'opt-in', description: "The system title bar stays, the menus become the window's native menu bar, and MTitleBar isn't shown (it would repeat the title)" },
]

const permissions: PropDef[] = [
  { name: 'm3ui:default', type: tr('the plugin'), description: "The desktop's button layout, and switching decorations / taking the native menu away in a running window" },
  { name: 'allow-minimize, -toggle-maximize, -close, -start-dragging', type: tr('the bar'), description: 'Its buttons, and dragging the window from it' },
  { name: 'allow-set-decorations, -set-title-bar-style', type: tr('the bar'), description: 'Applying its controls mode to the window' },
  { name: 'allow-set-theme', type: tr('the bar'), description: 'Keeping the native frame, dialogs and menus on useTheme() (syncNativeTheme)' },
  { name: 'allow-set-progress-bar, -set-badge-count, -request-user-attention', type: 'useTauriWindow()', description: 'Only if you use progress, badges or attention' },
]

const pieces = [
  { name: 'MTitleBar', icon: 'web_asset', to: '/integrations/tauri/mtitlebar', description: 'The title bar: app icon, menus (an MMenuBar or the native ones), your content and the window buttons.' },
  { name: 'useTauriWindow', icon: 'function', to: '/integrations/tauri/usetauriwindow', description: "The window from Vue: its state, the desktop's button layout, taskbar progress, badges, attention." },
  { name: 'Bootsplash', icon: 'hourglass_top', to: '/integrations/tauri/bootsplash', description: 'A launch window with a loading bar, in your theme, that hands over to the app when it is ready.' },
]

const support: PropDef[] = [
  { name: tr('Button layout'), type: 'Linux (plugin)', description: 'From GTK\'s gtk-decoration-layout, live: GNOME\'s default is close alone; elementary puts it at the start. All three at the end elsewhere' },
  { name: tr('Native menus'), type: 'all', description: "The window's menu bar on Windows and Linux, the screen's menu bar on macOS" },
  { name: tr('Native theme'), type: 'all', description: 'App-wide on macOS and Linux' },
  { name: tr('Taskbar progress'), type: 'Windows, macOS, Linux (libunity)', description: "'indeterminate' animates on Windows; elsewhere it shows as a full bar" },
  { name: tr('Badge'), type: 'macOS, some Linux launchers', description: 'Not on Windows' },
  { name: tr('Attention'), type: 'all', description: "Flashes the taskbar button (Windows, Linux) or bounces the dock (macOS) until the window gets focus" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Tauri: setup</h1>
      <p class="mb-6 text-body-large text-on-surface-variant">
        Make a desktop app with M3UI Vue and Tauri 2 that looks at home on each system: an M3 title bar with your icon,
        menus and the window's buttons (laid out like the desktop's), or the system's own title bar and native menus,
        plus the theme in the native frame, taskbar progress and badges. Everything runs in your Vue app through
        <code>@tauri-apps/api</code>; a small optional Rust plugin covers what a page can't do.
      </p>
    </PageHeader>

    <div class="flex flex-col gap-16">
      <RequirementsBand
        :needs="[{ name: 'Tauri', version: '2' }, { name: '@m3ui-vue/m3ui-vue', version: '1.13.0' }]"
        :repo="{ label: 'm3ui-vue/m3ui-vue-tauri', href: 'https://github.com/m3ui-vue/m3ui-vue-tauri' }"
      >
        <p class="sr-only">Needs <strong>Tauri 2</strong> and <strong>@m3ui-vue/m3ui-vue 1.13.0</strong>.</p>
        <p>
          The package, the <code>tauri-plugin-m3ui</code> crate and a playground app (<code>pnpm -C playground dev</code>)
          live in <a href="https://github.com/m3ui-vue/m3ui-vue-tauri">m3ui-vue/m3ui-vue-tauri</a>. The examples use the
          folders of <code>create-tauri-app</code>'s Vue template.
        </p>
      </RequirementsBand>

      <section class="flex flex-col gap-6">
        <GuideSection title="Install" shape="Cookie9Sided" tone="primary" />
        <GuideCommand :code="installCode" />
      </section>

      <div class="flex flex-col gap-4">
        <GuideStep :n="1" title="The plugin (optional, for Linux)">
          <p>
            A page can't read which window buttons the desktop shows, nor turn the system title bar back on in a running
            window under Wayland, nor take a native menu away: the plugin does those three. Without it the custom
            buttons are always minimize, maximize and close at the end. It does nothing on Windows and macOS.
          </p>
          <GuideCode :code="pluginCode" language="rust" label="src-tauri/src/lib.rs" icon="settings" note="or main.rs" />
        </GuideStep>

        <GuideStep :n="2" title="The window">
          <p>
            Open the window the way the bar will set it, so the system title bar doesn't flash first. MTitleBar's
            <code>controls</code> defaults to <code>'auto'</code>: custom on Windows and Linux, native on macOS. A
            platform file holds macOS's part.
          </p>
          <p>Windows and Linux: a window without decorations (custom controls).</p>
          <GuideCode :code="confCode" language="json" label="src-tauri/tauri.conf.json" icon="desktop_windows" note="Windows, Linux" />
          <p>Merged over the other on macOS (native controls).</p>
          <GuideCode :code="macCode" language="json" label="src-tauri/tauri.macos.conf.json" icon="laptop_mac" note="macOS" />
          <PropsTable :props="modes" />
          <GuideCallout tone="warning" icon="grid_view" title="Windows">
            <p>
              A window without decorations has no Windows 11 snap layouts on the maximize button (Tauri can't draw the
              system's buttons over the page, as Electron can). Use native controls there if you need them.
            </p>
          </GuideCallout>
        </GuideStep>

        <GuideStep :n="3" title="Permissions">
          <p>
            Tauri 2 lets the page call only what the window's capabilities allow. A call without its permission is
            logged in the console and does nothing.
          </p>
          <GuideCode :code="capabilitiesCode" language="json" label="src-tauri/capabilities/default.json" icon="verified_user" />
          <PropsTable :props="permissions" />
        </GuideStep>

        <GuideStep :n="4" title="Your Vue app" last>
          <p>
            Set the library up as in <RouterLink to="/getting-started/setup">Setup</RouterLink>, plus the package's
            stylesheet:
          </p>
          <GuideCode :code="rendererCode" language="typescript" label="src/main.ts" icon="web" />
          <GuideCode :code="cssCode" language="css" label="main.css" icon="palette" />
          <p>Then put <RouterLink to="/integrations/tauri/mtitlebar">MTitleBar</RouterLink> at the top of your app:</p>
          <GuideCode :code="appCode" language="vue" label="App.vue" icon="web_asset" />
        </GuideStep>
      </div>

      <section class="flex flex-col gap-6">
        <GuideSection title="Remembered size, links in the browser" shape="Clover8Leaf" tone="tertiary">
          <p>
            Tauri's official plugins already do these, so the package doesn't:
            <a href="https://v2.tauri.app/plugin/window-state/">window-state</a> and
            <a href="https://v2.tauri.app/plugin/opener/">opener</a>.
          </p>
        </GuideSection>
        <GuideCommand :code="pluginsCode" />
      </section>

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
