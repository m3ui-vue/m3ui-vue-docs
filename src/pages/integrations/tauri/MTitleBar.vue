<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAvatar, MChip, MIconButton, MSegmentedButton, type MenuBarMenu } from '@m3ui-vue/m3ui-vue'
import { MTitleBar } from '@m3ui-vue/tauri'
import '@m3ui-vue/tauri/styles'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import DesktopOnlyNote from '@/components/guide/integrations/DesktopOnlyNote.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'

// ── Demo: icon and title ──
const color = ref('surface-container')
const colors = ['surface', 'surface-container', 'primary-container', 'tertiary-container'].map((value) => ({ value, label: value.replace('-container', '') }))
const align = ref<'start' | 'center'>('start')

// ── Demo: menus ──
const position = ref<'inline' | 'below'>('inline')
const visibility = ref<'visible' | 'compact' | 'toggle' | 'hidden'>('visible')
const wrap = ref(true)
const last = ref('')
const menus = computed<MenuBarMenu[]>(() => [
  {
    label: 'File',
    items: [
      { label: 'New', icon: 'add', shortcut: 'Ctrl+N' },
      { label: 'Open recent', icon: 'history', children: [{ label: 'notes.md' }, { label: 'todo.txt' }] },
      { divider: true },
      { label: 'Quit', icon: 'logout', danger: true },
    ],
  },
  {
    label: 'Edit',
    items: [
      { label: 'Undo', icon: 'undo', shortcut: 'Ctrl+Z' },
      { label: 'Redo', icon: 'redo', shortcut: 'Ctrl+Shift+Z', disabled: true },
      { divider: true },
      { label: 'Word wrap', checked: wrap.value, onSelect: () => (wrap.value = !wrap.value) },
    ],
  },
  { label: 'Help', items: [{ label: 'About', icon: 'info' }] },
])

const basicCode = `<script setup lang="ts">
import { MTitleBar } from '@m3ui-vue/tauri'
import icon from './assets/icon.png' // or a Material Symbol: icon="edit_note"
<\/script>

<template>
  <div class="flex h-full flex-col bg-surface">
    <MTitleBar title="Notes" :icon="icon" color="surface-container" title-align="start" />
    <main class="min-h-0 flex-1 overflow-auto">…</main>
  </div>
</template>`

const menusCode = `<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTitleBar, useTauriWindow } from '@m3ui-vue/tauri'
import type { MenuBarMenu } from '@m3ui-vue/m3ui-vue'

const win = useTauriWindow()
const wrap = ref(true)

// computed, so checks and selections follow your state
const menus = computed<MenuBarMenu[]>(() => [
  {
    label: 'File',
    items: [
      { label: 'New', icon: 'add', shortcut: 'Ctrl+N', onSelect: newFile },
      { label: 'Open recent', icon: 'history', children: [{ label: 'notes.md' }, { label: 'todo.txt' }] },
      { divider: true },
      { label: 'Quit', icon: 'logout', danger: true, onSelect: () => win.close() },
    ],
  },
  {
    label: 'Edit',
    items: [{ label: 'Word wrap', checked: wrap.value, onSelect: () => (wrap.value = !wrap.value) }],
  },
])
<\/script>

<template>
  <!-- each item's onSelect runs; @menu-select gets every chosen item too, with its menu's index -->
  <MTitleBar
    title="Notes"
    icon="edit_note"
    :menus="menus"
    menus-position="inline"
    menus-visibility="visible"
    @menu-select="(item, menu) => console.log(item.label, menu)"
  />
</template>`

const slotsCode = `<MTitleBar title="Inbox" title-align="center" icon="mail">
  <template #start>
    <MIconButton icon="arrow_back" size="xs" label="Back" @click="router.back()" />
  </template>
  <template #end>
    <MIconButton icon="search" size="xs" label="Search" />
    <MAvatar size="xs" name="Ada Lovelace" />
  </template>
</MTitleBar>`

const controlsCode = `<!-- custom controls: the bar draws the buttons; by default the desktop's (with the plugin) -->
<MTitleBar title="Player" controls="custom" :buttons="['minimize', 'close']" side="end" look="m3" />

<!-- the system's title bar and menus instead -->
<MTitleBar title="Player" controls="native" :menus="menus" />

<!-- or draw them yourself, still wired to the window -->
<MTitleBar title="Player">
  <template #controls="{ minimize, toggleMaximize, close, maximized }">
    <MIconButton icon="remove" size="xs" label="Minimize" @click="minimize" />
    <MIconButton :icon="maximized ? 'close_fullscreen' : 'open_in_full'" size="xs" label="Maximize" @click="toggleMaximize" />
    <MIconButton icon="close" size="xs" label="Close" @click="close" />
  </template>
</MTitleBar>`

const props: PropDef[] = [
  { name: 'controls', type: "'auto' | 'native' | 'custom'", default: "'auto'", description: "custom: no decorations, the bar draws the buttons and the menus (an MMenuBar). native: the system's title bar and menus; on macOS the traffic lights over the bar and the menus at the top of the screen, on Windows and Linux the system title bar with a native menu bar, and this bar isn't shown. auto: native on macOS, custom elsewhere. Applied to the window live" },
  { name: 'height', type: 'number', default: '40', description: 'Height of the bar in px' },
  { name: 'title', type: 'string', description: 'The window title (or the default slot)' },
  { name: 'icon', type: 'string', description: "App icon: an image (a path, an import, a URL or data: URL, shown at 20px) or a Material Symbol name ('edit_note')" },
  { name: 'menus', type: 'MenuBarMenu[]', description: 'Menus (File, Edit…): an MMenuBar with custom controls (icons, shortcut hints, checks, dividers, submenus), the native menus with native controls' },
  { name: 'menusPosition', type: "'inline' | 'below'", default: "'inline'", description: "custom only. inline: in the bar, after the icon. below: a row of their own under the bar, the classic desktop layout (that row doesn't drag the window)" },
  { name: 'menusVisibility', type: "'visible' | 'compact' | 'toggle' | 'hidden'", default: "'visible'", description: "custom only, as VS Code's menu bar visibility. compact: one ☰ button in the bar holding every menu. toggle: hidden until Alt is pressed and released alone. hidden: no menus" },
  { name: 'color', type: 'string', default: "'surface'", description: "Bar color: an M3 role ('surface-container', 'primary-container') or any CSS color" },
  { name: 'titleAlign', type: "'start' | 'center'", default: "'start'", description: 'center: centered on the whole window, whatever the menus and buttons take' },
  { name: 'syncNativeTheme', type: 'boolean', default: 'true', description: "Keep the native frame, dialogs and menus on the app's useTheme() choice" },
  { name: 'buttons', type: "('minimize' | 'maximize' | 'close')[]", default: "the desktop's", description: "custom controls only: which buttons. By default the desktop's, in its order (Linux, with the plugin: GNOME shows only close), all three elsewhere" },
  { name: 'side', type: "'auto' | 'start' | 'end'", default: "'auto'", description: "custom controls only: which side; auto is the desktop's (Linux, with the plugin), the start on macOS, the end elsewhere" },
  { name: 'look', type: "'auto' | 'm3' | 'traffic-lights'", default: "'auto'", description: 'custom controls only: M3 icon buttons or macOS-style traffic lights; auto picks by platform' },
]
const events = [
  { name: 'menu-select', payload: '[item: MenuBarItem, menu: number]', description: "A menu item was chosen (after its own onSelect), with the index of its menu in menus (also from the compact button)" },
]
const slots: SlotDef[] = [
  { name: 'default', description: 'The title, instead of the title prop' },
  { name: 'icon', description: 'Replaces the app icon' },
  { name: 'start', description: 'After the icon and the menus: a back button, a breadcrumb…' },
  { name: 'end', description: "Before the window's buttons: search, account, a theme toggle…" },
  { name: 'controls', scope: '{ minimize, toggleMaximize, close, maximized, focused }', description: 'custom controls only: your own window buttons' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTitleBar</h1>
      <p class="mb-4 text-body-large text-on-surface-variant">
        The window's title bar for a Tauri app, in M3: it drags the window, maximizes on double-click and holds your
        icon, menus, title and content next to the window's buttons. With custom controls it draws M3 buttons (laid out
        like the desktop's) and an MMenuBar; with native controls the system's title bar and menus take over (see
        <RouterLink to="/integrations/tauri" class="text-primary underline">Setup</RouterLink> for the window and its permissions).
      </p>
      <p class="mb-8 text-body-medium text-on-surface-variant">
        Outside Tauri it renders as a plain bar without window buttons, which is what the demos below show: the same
        app also runs in a browser. Buttons, links and inputs inside it stay clickable; add
        <code :class="code">data-no-drag</code> to anything else that should be.
      </p>
    </PageHeader>

    <ComponentDemo title="Icon, Title and Color" description="An image or a Material Symbol as the icon; the bar takes any M3 role or CSS color." :code="basicCode">
      <div class="flex w-full flex-col gap-4">
        <div class="overflow-hidden rounded-[1.25rem] border border-outline-variant">
          <MTitleBar title="Notes" icon="/favicon-48.png" :color="color" :title-align="align" />
          <div class="h-20 bg-surface" />
        </div>
        <div class="flex flex-wrap gap-3">
          <MSegmentedButton v-model="color" :options="colors" />
          <MSegmentedButton v-model="align" :options="[{ value: 'start', label: 'Start' }, { value: 'center', label: 'Center' }]" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Menus"
      description="Menus are data. In the bar or in a row below it; visible, compact (one ☰ button), on Alt (try it: press and release Alt with Alt selected) or hidden."
      :code="menusCode"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="overflow-hidden rounded-[1.25rem] border border-outline-variant">
          <MTitleBar
            title="Notes"
            icon="edit_note"
            color="surface-container"
            :menus="menus"
            :menus-position="position"
            :menus-visibility="visibility"
            @menu-select="(item) => (last = item.label ?? '')"
          />
          <div class="h-24 bg-surface" />
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <MSegmentedButton v-model="position" :options="[{ value: 'inline', label: 'In the bar' }, { value: 'below', label: 'Below' }]" />
          <MSegmentedButton
            v-model="visibility"
            :options="[{ value: 'visible', label: 'Visible' }, { value: 'compact', label: 'Compact' }, { value: 'toggle', label: 'Alt' }, { value: 'hidden', label: 'Hidden' }]"
          />
          <MChip icon="touch_app">Last: {{ last || '—' }}</MChip>
        </div>
      </div>
    </ComponentDemo>

    <div class="mb-14">
      <GuideBento>
        <GuideCallout tone="neutral" icon="keyboard" title="Shortcuts">
          <p>
          In the bar, shortcut texts are only hints: bind the keys yourself (a <code>keydown</code> listener).
          Each menu and item is documented on
          <RouterLink to="/components/navigation/mmenubar">MMenuBar</RouterLink>.
          </p>
        </GuideCallout>
        <GuideCallout tone="info" icon="menu" title="Native menus">
          <p>
          <strong>With native controls</strong> the same menus become the system's: the window's menu bar on Windows and
          Linux, the menu bar at the top of the screen on macOS (after the app menu, and a standard Edit menu that keeps
          ⌘C/⌘V working unless yours is called Edit). The same <code>onSelect</code> and
          <code>menu-select</code> run, and there the shortcuts are bound by the menu: don't bind those keys
          yourself too. Native menus have no icons, and <code>selected</code> shows as a check.
          </p>
        </GuideCallout>
      </GuideBento>
    </div>

    <ComponentDemo title="Your Own Content" description="#start goes after the icon and menus, #end before the window buttons. The centered title stays centered on the window." :code="slotsCode">
      <div class="w-full overflow-hidden rounded-[1.25rem] border border-outline-variant">
        <MTitleBar title="Inbox" title-align="center" icon="mail" color="surface-container">
          <template #start>
            <MIconButton icon="arrow_back" size="xs" label="Back" />
          </template>
          <template #end>
            <MIconButton icon="search" size="xs" label="Search" />
            <MAvatar size="xs" name="Ada Lovelace" />
          </template>
        </MTitleBar>
        <div class="h-16 bg-surface" />
      </div>
    </ComponentDemo>

    <ComponentDemo title="Window Controls" description="Custom: which buttons, which side, M3 or traffic lights, or your own. Native: the system's title bar and menus." :code="controlsCode">
      <DesktopOnlyNote>
          Window buttons appear only inside Tauri. Run the playground with
          <code>pnpm -C playground dev</code> from
          <a href="https://github.com/m3ui-vue/m3ui-vue-tauri">m3ui-vue-tauri</a>
          to try every option, switching between custom and native live.
      </DesktopOnlyNote>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MTitleBar" />
  </div>
</template>
