<script setup lang="ts">
import { useTauriWindow } from '@m3ui-vue/tauri'
import PropsTable from '@/components/PropsTable.vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import DesktopOnlyNote from '@/components/guide/integrations/DesktopOnlyNote.vue'
import type { PropDef } from '@/components/PropsTable.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'
const win = useTauriWindow()

const stateCode = `<script setup lang="ts">
import { useTauriWindow } from '@m3ui-vue/tauri'

const win = useTauriWindow()
<\/script>

<template>
  <!-- the same app in a browser: isTauri is false and nothing is ever ready -->
  <MBanner v-if="!win.isTauri">Download the desktop app for offline work</MBanner>
  <MIconButton
    :icon="win.maximized.value ? 'close_fullscreen' : 'open_in_full'"
    label="Maximize"
    @click="win.toggleMaximize()"
  />
</template>`

const progressCode = `<script setup lang="ts">
import { watch } from 'vue'
import { useTauriWindow } from '@m3ui-vue/tauri'

const win = useTauriWindow()

async function exportAll(files: File[]) {
  win.setProgress('indeterminate')          // while counting (animates on Windows)
  for (const [i, f] of files.entries()) {
    await exportOne(f)
    win.setProgress((i + 1) / files.length) // 0–1 on the taskbar button / dock icon
  }
  win.setProgress(null)                     // remove it
  win.requestAttention()                    // flash the taskbar / bounce the dock if the user is elsewhere
}

// unread count on the dock / launcher icon; 0 clears it
watch(unread, (n) => win.setBadge(n))
<\/script>`

const ownBarCode = `<script setup lang="ts">
import { useTauriWindow } from '@m3ui-vue/tauri'

const win = useTauriWindow()
win.setControls('custom') // no decorations (set "decorations": false in tauri.conf.json too)

// Pressing the bar moves the window; a double press maximizes. From mousedown, as Tauri's own drag region does
function onMousedown(e: MouseEvent) {
  if (e.button !== 0 || (e.target as Element).closest('button')) return
  if (e.detail === 2) win.toggleMaximize()
  else win.startDragging()
}
<\/script>

<template>
  <header class="flex h-10 items-center" @mousedown="onMousedown">
    <span class="flex-1 ps-3">Notes</span>
    <!-- the desktop's buttons, in its order (Linux, with tauri-plugin-m3ui) -->
    <MIconButton
      v-for="b in win.buttonLayout.value?.end ?? ['minimize', 'maximize', 'close']"
      :key="b"
      :icon="b === 'maximize' ? 'open_in_full' : b"
      size="xs"
      :label="b"
      @click="b === 'close' ? win.close() : b === 'minimize' ? win.minimize() : win.toggleMaximize()"
    />
  </header>
</template>`

const refs: PropDef[] = [
  { name: 'isTauri', type: 'boolean', description: 'The page runs in Tauri. False in a browser: then every action does nothing' },
  { name: 'ready', type: 'Ref<boolean>', description: "The window's state has been read; the values below are real from here on" },
  { name: 'controls', type: "Ref<'native' | 'custom'>", description: 'The mode MTitleBar (or setControls) applied' },
  { name: 'platform', type: "Ref<'macos' | 'windows' | 'linux' | ''>", description: "From the webview's user agent; '' outside Tauri" },
  { name: 'isMac', type: 'ComputedRef<boolean>', description: 'platform is macos' },
  { name: 'maximized / fullscreen / focused', type: 'Ref<boolean>', description: "The window's state, live" },
  { name: 'buttonLayout', type: "Ref<{ start, end } | null>", description: "The desktop's window buttons on each side, in order, live (Linux, with tauri-plugin-m3ui); null without the plugin and on Windows and macOS" },
]
const actions: PropDef[] = [
  { name: 'minimize() / toggleMaximize() / close()', type: '() => void', description: 'The window buttons' },
  { name: 'startDragging()', type: '() => void', description: 'Moves the window with the pointer that is down: call it from a mousedown' },
  { name: 'setControls(mode)', type: "('native' | 'custom') => void", description: "custom removes the decorations, native puts them back (on macOS also extends the page under the title bar). MTitleBar does it from its controls prop" },
  { name: 'setProgress(value)', type: "(number | 'indeterminate' | null) => void", description: 'Taskbar / dock progress, 0–1 (clamped); null removes it' },
  { name: 'setBadge(count)', type: '(number) => void', description: 'Badge on the dock / launcher icon (macOS, some Linux launchers); 0 clears it' },
  { name: 'requestAttention()', type: '() => void', description: 'Flashes the taskbar button (Windows, Linux) or bounces the dock (macOS) until the window gets focus' },
  { name: 'setTheme(theme)', type: "('light' | 'dark' | 'system') => void", description: 'The native theme. MTitleBar already keeps it on useTheme(); for an app without the bar' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useTauriWindow</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The window your Vue app runs in: its state (reactive), the desktop's window button layout, and what the desktop
        offers around it, the taskbar or dock progress, badges and attention. Every caller shares one state, read once
        through <code :class="code">@tauri-apps/api</code>. Each action needs its permission (see
        <RouterLink to="/integrations/tauri" class="text-primary underline">Setup</RouterLink>); one that's missing is
        logged, not thrown. In a browser it's inert, so the same app runs on the web.
      </p>
    </PageHeader>

    <ComponentDemo title="State" description="Live in Tauri. Here, in a browser, it shows what your app sees on the web." :code="stateCode">
      <dl class="grid w-full grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
        <div v-for="[k, v] in [['isTauri', win.isTauri], ['ready', win.ready.value], ['platform', win.platform.value || '—'], ['maximized', win.maximized.value]]" :key="String(k)" class="flex justify-between gap-2 rounded-lg bg-surface-container px-2 py-1">
          <dt class="text-label-large text-on-surface-variant">{{ k }}</dt>
          <dd class="font-mono text-body-medium">{{ v }}</dd>
        </div>
      </dl>
    </ComponentDemo>

    <ComponentDemo title="Taskbar, Dock and Attention" description="Progress on the app's taskbar button or dock icon, a badge count, and a flash when something needs the user." :code="progressCode">
      <DesktopOnlyNote icon="desktop_windows">Desktop only: try it in the playground's “Taskbar / dock” card.</DesktopOnlyNote>
    </ComponentDemo>

    <ComponentDemo title="A Title Bar of Your Own" description="Everything MTitleBar uses is here, for a bar you draw yourself." :code="ownBarCode">
      <DesktopOnlyNote icon="drag_pan">Dragging and the window buttons only work inside Tauri.</DesktopOnlyNote>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">State</h3>
    <PropsTable :props="refs" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Actions</h3>
    <PropsTable :props="actions" />

    <ComponentPager current="useTauriWindow" />
  </div>
</template>
