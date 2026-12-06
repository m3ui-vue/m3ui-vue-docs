<script setup lang="ts">
import { MCard, MIcon } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import PropsTable from '@/components/PropsTable.vue'
import type { PropDef } from '@/components/PropsTable.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'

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
  { name: 'm3ui:default', type: 'the plugin', description: "The desktop's button layout, and switching decorations / taking the native menu away in a running window" },
  { name: 'allow-minimize, -toggle-maximize, -close, -start-dragging', type: 'the bar', description: 'Its buttons, and dragging the window from it' },
  { name: 'allow-set-decorations, -set-title-bar-style', type: 'the bar', description: 'Applying its controls mode to the window' },
  { name: 'allow-set-theme', type: 'the bar', description: 'Keeping the native frame, dialogs and menus on useTheme() (syncNativeTheme)' },
  { name: 'allow-set-progress-bar, -set-badge-count, -request-user-attention', type: 'useTauriWindow()', description: 'Only if you use progress, badges or attention' },
]

const pieces = [
  { name: 'MTitleBar', icon: 'web_asset', to: '/integrations/tauri/mtitlebar', description: 'The title bar: app icon, menus (an MMenuBar or the native ones), your content and the window buttons.' },
  { name: 'useTauriWindow', icon: 'function', to: '/integrations/tauri/usetauriwindow', description: "The window from Vue: its state, the desktop's button layout, taskbar progress, badges, attention." },
  { name: 'Bootsplash', icon: 'hourglass_top', to: '/integrations/tauri/bootsplash', description: 'A launch window with a loading bar, in your theme, that hands over to the app when it is ready.' },
]

const support: PropDef[] = [
  { name: 'Button layout', type: 'Linux (plugin)', description: 'From GTK\'s gtk-decoration-layout, live: GNOME\'s default is close alone; elementary puts it at the start. All three at the end elsewhere' },
  { name: 'Native menus', type: 'all', description: "The window's menu bar on Windows and Linux, the screen's menu bar on macOS" },
  { name: 'Native theme', type: 'all', description: 'App-wide on macOS and Linux' },
  { name: 'Taskbar progress', type: 'Windows, macOS, Linux (libunity)', description: "'indeterminate' animates on Windows; elsewhere it shows as a full bar" },
  { name: 'Badge', type: 'macOS, some Linux launchers', description: 'Not on Windows' },
  { name: 'Attention', type: 'all', description: "Flashes the taskbar button (Windows, Linux) or bounces the dock (macOS) until the window gets focus" },
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">Tauri: setup</h1>
    <p class="mb-6 text-body-large text-on-surface-variant">
      Make a desktop app with M3UI Vue and Tauri 2 that looks at home on each system: an M3 title bar with your icon,
      menus and the window's buttons (laid out like the desktop's), or the system's own title bar and native menus,
      plus the theme in the native frame, taskbar progress and badges. Everything runs in your Vue app through
      <code :class="code">@tauri-apps/api</code>; a small optional Rust plugin covers what a page can't do.
    </p>

    <MCard class="mb-8 flex items-start gap-3 p-4">
      <MIcon name="info" :size="22" class="mt-0.5 shrink-0 text-primary" />
      <p class="text-body-medium text-on-surface">
        Needs <strong>Tauri 2</strong> and <strong>@m3ui-vue/m3ui-vue 1.13.0</strong>. The package, the
        <code :class="code">tauri-plugin-m3ui</code> crate and a playground app (<code :class="code">pnpm -C playground dev</code>)
        live in <a href="https://github.com/m3ui-vue/m3ui-vue-tauri" class="text-primary underline">m3ui-vue/m3ui-vue-tauri</a>.
        The examples use the folders of <code :class="code">create-tauri-app</code>'s Vue template.
      </p>
    </MCard>

    <h2 class="mb-4 text-headline-small font-medium">Install</h2>
    <MCodeEditor :model-value="installCode" language="plain" :readonly="true" :line-numbers="false" min-height="50px" max-height="100px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">1. The plugin (optional, for Linux)</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      A page can't read which window buttons the desktop shows, nor turn the system title bar back on in a running
      window under Wayland, nor take a native menu away: the plugin does those three. Without it the custom buttons are
      always minimize, maximize and close at the end. It does nothing on Windows and macOS.
    </p>
    <MCodeEditor :model-value="pluginCode" language="rust" :readonly="true" :line-numbers="false" min-height="50px" max-height="200px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">2. The window</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Open the window the way the bar will set it, so the system title bar doesn't flash first. MTitleBar's
      <code :class="code">controls</code> defaults to <code :class="code">'auto'</code>: custom on Windows and Linux,
      native on macOS. A platform file holds macOS's part.
    </p>
    <p class="mb-1 text-body-small text-on-surface-variant"><code :class="code">src-tauri/tauri.conf.json</code>: Windows and Linux, a window without decorations (custom controls)</p>
    <MCodeEditor :model-value="confCode" language="json" :readonly="true" :line-numbers="false" min-height="50px" max-height="200px" class="mb-3" />
    <p class="mb-1 text-body-small text-on-surface-variant"><code :class="code">src-tauri/tauri.macos.conf.json</code>: merged over the other on macOS (native controls)</p>
    <MCodeEditor :model-value="macCode" language="json" :readonly="true" :line-numbers="false" min-height="50px" max-height="300px" class="mb-4" />
    <PropsTable :props="modes" class="mb-4" />
    <p class="mb-10 text-body-medium text-on-surface-variant">
      <strong>Windows:</strong> a window without decorations has no Windows 11 snap layouts on the maximize button
      (Tauri can't draw the system's buttons over the page, as Electron can). Use native controls there if you need them.
    </p>

    <h2 class="mb-4 text-headline-small font-medium">3. Permissions</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Tauri 2 lets the page call only what the window's capabilities allow. A call without its permission is logged in
      the console and does nothing.
    </p>
    <p class="mb-1 text-body-small text-on-surface-variant"><code :class="code">src-tauri/capabilities/default.json</code></p>
    <MCodeEditor :model-value="capabilitiesCode" language="json" :readonly="true" :line-numbers="false" min-height="50px" max-height="400px" class="mb-3" />
    <PropsTable :props="permissions" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">4. Your Vue app</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Set the library up as in <RouterLink to="/getting-started/setup" class="text-primary underline">Setup</RouterLink>,
      plus the package's stylesheet:
    </p>
    <MCodeEditor :model-value="rendererCode" language="typescript" :readonly="true" :line-numbers="false" min-height="50px" max-height="300px" class="mb-3" />
    <MCodeEditor :model-value="cssCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="100px" class="mb-3" />
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Then put <RouterLink to="/integrations/tauri/mtitlebar" class="text-primary underline">MTitleBar</RouterLink> at the top of your app:
    </p>
    <MCodeEditor :model-value="appCode" language="html" :readonly="true" :line-numbers="false" min-height="50px" max-height="300px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">Remembered size, links in the browser</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Tauri's official plugins already do these, so the package doesn't:
      <a href="https://v2.tauri.app/plugin/window-state/" class="text-primary underline">window-state</a> and
      <a href="https://v2.tauri.app/plugin/opener/" class="text-primary underline">opener</a>.
    </p>
    <MCodeEditor :model-value="pluginsCode" language="plain" :readonly="true" :line-numbers="false" min-height="50px" max-height="150px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">What's in it</h2>
    <div class="mb-10 grid gap-3 sm:grid-cols-2">
      <RouterLink v-for="p in pieces" :key="p.to" :to="p.to" class="flex flex-col gap-1 rounded-xl border border-outline-variant p-4 transition-colors hover:bg-surface-container">
        <span class="flex items-center gap-2 text-title-medium"><MIcon :name="p.icon" :size="20" class="text-primary" />{{ p.name }}</span>
        <span class="text-body-medium text-on-surface-variant">{{ p.description }}</span>
      </RouterLink>
    </div>

    <h2 class="mb-4 text-headline-small font-medium">Platform support</h2>
    <PropsTable :props="support" class="mb-4" />
  </div>
</template>
