<script setup lang="ts">
import PropsTable from '@/components/PropsTable.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import RequirementsBand from '@/components/guide/integrations/RequirementsBand.vue'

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
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Capacitor: setup</h1>
      <p class="mb-6 text-body-large text-on-surface-variant">
        Make a phone app with M3UI Vue and Capacitor that behaves like a native one: edge to edge under the system bars
        (the components keep clear of them), Android's back button closing what's open before leaving the page, the
        bars' icons following the theme, real haptics, and the pieces apps need around that: an offline banner, the
        share sheet, a splash that continues the native one, permission prompts and the keyboard.
      </p>
    </PageHeader>

    <div class="flex flex-col gap-16">
      <RequirementsBand
        :needs="[{ name: 'Capacitor', version: '9' }, { name: '@m3ui-vue/m3ui-vue', version: '1.16.0' }]"
        :repo="{ label: 'm3ui-vue/m3ui-vue-capacitor', href: 'https://github.com/m3ui-vue/m3ui-vue-capacitor' }"
      >
        <p class="sr-only">Needs <strong>Capacitor 9</strong> and <strong>@m3ui-vue/m3ui-vue 1.16.0</strong>.</p>
        <p>
          The package and a playground app (<code>pnpm -C playground dev</code>, or run it on a phone with
          <code>cap run android</code>) live in
          <a href="https://github.com/m3ui-vue/m3ui-vue-capacitor">m3ui-vue/m3ui-vue-capacitor</a>.
        </p>
        <p>In a browser everything does nothing, so the same build runs on the web.</p>
      </RequirementsBand>

      <section class="flex flex-col gap-6">
        <GuideSection title="Install" shape="Cookie9Sided" tone="primary" />
        <GuideCommand :code="installCode" />
      </section>

      <div class="flex flex-col gap-4">
        <GuideStep :n="1" title="Edge to edge">
          <p>
            Let the page run under the status and navigation bars. The bars, rail, drawer, sheets, full-screen dialog
            and search pad themselves by the
            <RouterLink to="/getting-started/setup#safe-areas">safe areas</RouterLink>, and menus, lists, tooltips and
            centered dialogs stay inside them.
          </p>
          <GuideCode :code="viewportCode" language="html" label="index.html" icon="html" />
          <GuideCallout tone="warning" icon="fullscreen_exit" title="Without viewport-fit=cover">
            <p>
              Without <code>viewport-fit=cover</code> the bars take their own space, and Android paints them with the
              native theme's window background, a fixed color that ignores the app's theme (it can't be changed from
              the page). The package warns about it in development.
            </p>
          </GuideCallout>
        </GuideStep>

        <GuideStep :n="2" title="Your Vue app" last>
          <GuideCode :code="mainCode" language="typescript" label="src/main.ts" icon="smartphone" />
          <PropsTable :props="options" />
          <p>
            <code>&lt;html&gt;</code> gets <code>m3-native</code> and <code>m3-android</code> / <code>m3-ios</code> for
            your own CSS; the package's stylesheet uses them to drop the tap highlight, the overscroll glow and the
            long-press callout.
          </p>
        </GuideStep>
      </div>

      <section class="flex flex-col gap-6">
        <GuideSection title="Offline banner and sharing" overline="@m3ui-vue/capacitor/network · /share" shape="Clover4Leaf" tone="secondary" />
        <GuideCode :code="networkCode" language="vue" label="RecipePage.vue" icon="wifi_off" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Splash" overline="@m3ui-vue/capacitor/splash" shape="Sunny" tone="tertiary">
          <p>
            <RouterLink to="/components/feedback/msplash">MSplash</RouterLink> takes over from the native splash once
            it's painted and stays while the app loads its data.
          </p>
        </GuideSection>
        <GuideCode :code="splashConfig" language="json" label="capacitor.config.json" icon="data_object" />
        <GuideCode :code="splashCode" language="vue" label="App.vue" icon="hourglass_top" />
        <GuideCallout tone="tip" title="Match the native splash">
          <p>
            Give the native splash MSplash's background and logo: on Android, between the system's launch icon and
            your page, Capacitor shows its own splash image (<code>res/drawable/splash</code>), and a different one
            shows as a flash.
          </p>
        </GuideCallout>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Permissions" overline="@m3ui-vue/capacitor" shape="Gem" tone="primary">
          <p>
            Ask when the feature needs it, with
            <RouterLink to="/components/feedback/mpermissionprompt">MPermissionPrompt</RouterLink> first.
            <code>ask()</code> answers true at once if it's granted; otherwise it explains, asks the system on
            Continue, and, once it's denied for good (after two no's on Android, one on iOS), offers the settings.
          </p>
        </GuideSection>
        <GuideCode :code="permissionCode" language="vue" label="ScanButton.vue" icon="photo_camera" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Keyboard" overline="@m3ui-vue/capacitor/keyboard" shape="Pill" tone="secondary">
          <p>
            With edge to edge the page shrinks above the keyboard by itself, so a composer at the bottom rides on top
            of it. <code>useKeyboard()</code> is for what shouldn't: a navigation bar, a FAB.
          </p>
        </GuideSection>
        <GuideCode :code="keyboardCode" language="vue" label="App.vue" icon="keyboard" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="What's in it" shape="Cookie4Sided" tone="tertiary" />
        <PropsTable :props="exportsList" />
      </section>
    </div>
  </div>
</template>
