<script setup lang="ts">
import { MCard, MIcon } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import PropsTable from '@/components/PropsTable.vue'
import type { PropDef } from '@/components/PropsTable.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'

const installCode = `pnpm add @m3ui-vue/capacitor @m3ui-vue/m3ui-vue @capacitor/core @capacitor/app
# optional, one per entry you use
pnpm add @capacitor/haptics @capacitor/network @capacitor/share @capacitor/splash-screen @capacitor/keyboard`

const viewportCode = `<!-- index.html -->
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`

const mainCode = `// src/main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { createM3Capacitor } from '@m3ui-vue/capacitor'
import { installNativeHaptics } from '@m3ui-vue/capacitor/haptics'
import '@m3ui-vue/m3ui-vue/styles'
import '@m3ui-vue/capacitor/styles'
import './main.css' // tailwindcss + theme + palettes, as in Setup
import App from './App.vue'

installNativeHaptics()
createApp(App).use(createM3UI()).use(createM3Capacitor()).mount('#app')`

const options: PropDef[] = [
  { name: 'backButton', type: 'boolean', default: 'true', description: "Android's back button: closes the open surface on top (a menu, then the dialog under it, a sheet, the drawer…), else goes back in history, else onRootBack" },
  { name: 'onRootBack', type: "'minimize' | 'exit' | () => void", default: "'minimize'", description: "With nothing open and no history: 'minimize' sends the app to the background, keeping its state (Android's own apps since 12); 'exit' closes it; or a function of yours" },
  { name: 'systemBars', type: 'boolean', default: 'true', description: "Status and navigation bar icons light on .dark, dark otherwise, following useTheme() live" },
]

const exportsList: PropDef[] = [
  { name: 'setupM3Capacitor(options)', type: '@m3ui-vue/capacitor', description: 'The same without a Vue app; returns a function that undoes it' },
  { name: 'goBack(canGoBack, onRootBack?)', type: '@m3ui-vue/capacitor', description: "The back button's walk (dismissTopSurface(), then history, then the root action), for a handler of your own" },
  { name: 'isNative()', type: '@m3ui-vue/capacitor', description: 'Whether the page runs inside the native app' },
  { name: 'usePermission(options)', type: '@m3ui-vue/capacitor', description: 'A runtime permission with MPermissionPrompt before the system prompt (below)' },
  { name: 'installNativeHaptics(), capacitorHaptics', type: '/haptics', description: "Every component's haptic feedback through @capacitor/haptics (iOS has no navigator.vibrate, so without it there are none there)" },
  { name: 'useNetwork(), MOfflineBanner', type: '/network', description: 'The connection, live; a strip that says the device is offline and, for 2 s, that it is back' },
  { name: 'useShare(), MShareButton', type: '/share', description: "The system share sheet; where nothing can share (a desktop browser), copies the link and says so" },
  { name: 'hideNativeSplash()', type: '/splash', description: "Hides the native splash at once, for MSplash's @shown" },
  { name: 'useKeyboard(), hideKeyboard()', type: '/keyboard', description: 'The on-screen keyboard: visible, height, an m3-keyboard-open class on <html>; closing it' },
]

const networkCode = `<script setup lang="ts">
import { MOfflineBanner, useNetwork } from '@m3ui-vue/capacitor/network'
import { MShareButton } from '@m3ui-vue/capacitor/share'
const { connected } = useNetwork()
<\/script>

<template>
  <MTopAppBar title="Recipe">
    <template #actions>
      <MShareButton title="Lemon pie" url="https://example.com/r/12" />
    </template>
  </MTopAppBar>
  <MOfflineBanner />
</template>`

const splashConfig = `// capacitor.config.json: the native splash waits for the page
{ "plugins": { "SplashScreen": { "launchAutoHide": false } } }`

const splashCode = `<script setup lang="ts">
import { MSplash } from '@m3ui-vue/m3ui-vue'
import { hideNativeSplash } from '@m3ui-vue/capacitor/splash'
const booting = ref(true)
loadEverything().then(() => (booting.value = false))
<\/script>

<template>
  <RouterView />
  <MSplash v-model="booting" logo="/icon.svg" title="Chime" @shown="hideNativeSplash" />
</template>`

const permissionCode = `<script setup lang="ts">
import { MPermissionPrompt } from '@m3ui-vue/m3ui-vue'
import { usePermission } from '@m3ui-vue/capacitor'
import { Camera } from '@capacitor/camera'

const camera = usePermission({
  check: () => Camera.checkPermissions().then((p) => p.camera),
  request: () => Camera.requestPermissions({ permissions: ['camera'] }).then((p) => p.camera),
  // openSettings: () => …   a settings plugin of your choice; without it the denied prompt only closes
})

async function scan() {
  if (await camera.ask()) startScanner()
}
<\/script>

<template>
  <MButton icon="qr_code_scanner" @click="scan">Scan</MButton>
  <MPermissionPrompt
    v-bind="camera.prompt.value"
    icon="photo_camera"
    title="Use the camera?"
    text="To scan the QR code on the table."
    denied-text="Camera access is off. Turn it on in Settings, under Permissions."
  />
</template>`

const keyboardCode = `<script setup lang="ts">
import { useKeyboard } from '@m3ui-vue/capacitor/keyboard'
const keyboard = useKeyboard()
<\/script>

<template>
  <!-- The page already shrinks above the keyboard: hide what shouldn't ride on top of it -->
  <MNavigationBar v-if="!keyboard.visible.value" … />
</template>`
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">Capacitor: setup</h1>
    <p class="mb-6 text-body-large text-on-surface-variant">
      Make a phone app with M3UI Vue and Capacitor that behaves like a native one: edge to edge under the system bars
      (the components keep clear of them), Android's back button closing what's open before leaving the page, the
      bars' icons following the theme, real haptics, and the pieces apps need around that: an offline banner, the
      share sheet, a splash that continues the native one, permission prompts and the keyboard.
    </p>

    <MCard class="mb-8 flex items-start gap-3 p-4">
      <MIcon name="info" :size="22" class="mt-0.5 shrink-0 text-primary" />
      <p class="text-body-medium text-on-surface">
        Needs <strong>Capacitor 9</strong> and <strong>@m3ui-vue/m3ui-vue 1.16.0</strong>. The package and a
        playground app (<code :class="code">pnpm -C playground dev</code>, or run it on a phone with
        <code :class="code">cap run android</code>) live in
        <a href="https://github.com/m3ui-vue/m3ui-vue-capacitor" class="text-primary underline">m3ui-vue/m3ui-vue-capacitor</a>.
        In a browser everything does nothing, so the same build runs on the web.
      </p>
    </MCard>

    <h2 class="mb-4 text-headline-small font-medium">Install</h2>
    <MCodeEditor :model-value="installCode" language="plain" :readonly="true" :line-numbers="false" min-height="50px" max-height="120px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">1. Edge to edge</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Let the page run under the status and navigation bars. The bars, rail, drawer, sheets, full-screen dialog and
      search pad themselves by the
      <RouterLink to="/getting-started/setup#safe-areas" class="text-primary underline">safe areas</RouterLink>, and
      menus, lists, tooltips and centered dialogs stay inside them.
    </p>
    <MCodeEditor :model-value="viewportCode" language="html" :readonly="true" :line-numbers="false" min-height="50px" max-height="100px" class="mb-3" />
    <p class="mb-10 text-body-medium text-on-surface-variant">
      Without <code :class="code">viewport-fit=cover</code> the bars take their own space, and Android paints them
      with the native theme's window background, a fixed color that ignores the app's theme (it can't be changed from
      the page). The package warns about it in development.
    </p>

    <h2 class="mb-4 text-headline-small font-medium">2. Your Vue app</h2>
    <MCodeEditor :model-value="mainCode" language="typescript" :readonly="true" :line-numbers="false" min-height="50px" max-height="400px" class="mb-3" />
    <PropsTable :props="options" class="mb-3" />
    <p class="mb-10 text-body-medium text-on-surface-variant">
      <code :class="code">&lt;html&gt;</code> gets <code :class="code">m3-native</code> and
      <code :class="code">m3-android</code> / <code :class="code">m3-ios</code> for your own CSS; the package's
      stylesheet uses them to drop the tap highlight, the overscroll glow and the long-press callout.
    </p>

    <h2 class="mb-4 text-headline-small font-medium">Offline banner and sharing</h2>
    <MCodeEditor :model-value="networkCode" language="html" :readonly="true" :line-numbers="false" min-height="50px" max-height="400px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">Splash</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      <RouterLink to="/components/feedback/msplash" class="text-primary underline">MSplash</RouterLink> takes over
      from the native splash once it's painted and stays while the app loads its data.
    </p>
    <MCodeEditor :model-value="splashConfig" language="json" :readonly="true" :line-numbers="false" min-height="50px" max-height="100px" class="mb-3" />
    <MCodeEditor :model-value="splashCode" language="html" :readonly="true" :line-numbers="false" min-height="50px" max-height="300px" class="mb-3" />
    <p class="mb-10 text-body-medium text-on-surface-variant">
      Give the native splash MSplash's background and logo: on Android, between the system's launch icon and your page,
      Capacitor shows its own splash image (<code :class="code">res/drawable/splash</code>), and a different one
      shows as a flash.
    </p>

    <h2 class="mb-4 text-headline-small font-medium">Permissions</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Ask when the feature needs it, with
      <RouterLink to="/components/feedback/mpermissionprompt" class="text-primary underline">MPermissionPrompt</RouterLink>
      first. <code :class="code">ask()</code> answers true at once if it's granted; otherwise it explains, asks the
      system on Continue, and, once it's denied for good (after two no's on Android, one on iOS), offers the settings.
    </p>
    <MCodeEditor :model-value="permissionCode" language="html" :readonly="true" :line-numbers="false" min-height="50px" max-height="500px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">Keyboard</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      With edge to edge the page shrinks above the keyboard by itself, so a composer at the bottom rides on top of it.
      <code :class="code">useKeyboard()</code> is for what shouldn't: a navigation bar, a FAB.
    </p>
    <MCodeEditor :model-value="keyboardCode" language="html" :readonly="true" :line-numbers="false" min-height="50px" max-height="200px" class="mb-10" />

    <h2 class="mb-4 text-headline-small font-medium">What's in it</h2>
    <PropsTable :props="exportsList" class="mb-4" />
  </div>
</template>
