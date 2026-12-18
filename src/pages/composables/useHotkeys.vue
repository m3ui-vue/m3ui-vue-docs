<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MButton, MCard, MCommandPalette, MDialog, MShortcutEditor, useHotkeyRegistry, useHotkeys,
} from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Demo 1: an inbox driven from the keyboard ──
const folders = ['Inbox', 'Starred', 'Sent'] as const
const folder = ref<(typeof folders)[number]>('Inbox')
const compact = ref(false)
const palette = ref(false)
const cheatSheet = ref(false)
const last = ref('Press a shortcut')

function did(what: string) { last.value = what }

useHotkeys({
  'mod+.': { run: () => { palette.value = true }, description: 'Open the command palette', group: 'General', icon: 'search', id: 'palette' },
  '?': { run: () => { cheatSheet.value = !cheatSheet.value }, description: 'Show the shortcuts', group: 'General', icon: 'keyboard', id: 'help' },
  'g i': { run: () => { folder.value = 'Inbox'; did('Went to Inbox') }, description: 'Go to Inbox', group: 'Navigation', icon: 'inbox', id: 'inbox' },
  'g s': { run: () => { folder.value = 'Starred'; did('Went to Starred') }, description: 'Go to Starred', group: 'Navigation', icon: 'star', id: 'starred' },
  'g t': { run: () => { folder.value = 'Sent'; did('Went to Sent') }, description: 'Go to Sent', group: 'Navigation', icon: 'send', id: 'sent' },
  'mod+shift+e': { run: () => { compact.value = !compact.value; did('Toggled compact view') }, description: 'Toggle compact view', group: 'View', icon: 'density_small', id: 'compact' },
})

const { hotkeys, commands, overrides } = useHotkeyRegistry()
// The demo's own shortcuts (the docs site registers some of its own too)
const demoIds = ['palette', 'help', 'inbox', 'starred', 'sent', 'compact']
const demoHotkeys = computed(() => hotkeys.value.filter((h) => demoIds.includes(h.id)))
const demoCommands = computed(() => commands.value.filter((c) => demoIds.includes(c.id)))

// ── Demo 2: a dialog takes the keyboard ──
const dialog = ref(false)
const count = ref(0)
const pageHits = ref(0)
useHotkeys({ 'mod+shift+u': () => { pageHits.value++ } })
const DialogCounter = {
  setup() {
    // Registered from inside the dialog: while it's open, these win over the page's
    useHotkeys({
      'mod+shift+u': () => { count.value++ },
      'r': () => { count.value = 0 },
    })
    return () => null
  },
}

const types: TypeDef[] = [
  {
    name: 'useHotkeys(bindings, options?)',
    description: 'Registers the bindings while the calling component is mounted. bindings is an object (or a ref or getter, re-read when it changes) from keys to a handler or HotkeyOptions. Returns { stop() } to release them early, or when called outside a component',
    fields: [
      { name: 'keys', type: 'string', required: true, description: 'A combination (mod+k, shift+enter, alt+arrowup) or a sequence of them separated by spaces (g i: g, then i within a second). mod is ⌘ on Apple and Ctrl elsewhere. A symbol (?, +) fires whether or not Shift was needed to type it' },
    ],
  },
  {
    name: 'HotkeyOptions',
    fields: [
      { name: 'run', type: '(e: KeyboardEvent) => void', required: true, description: 'What the shortcut does' },
      { name: 'description', type: 'string', description: 'What it does, in words. Shortcuts with one are listed by useHotkeyRegistry().commands and by MCommandPalette with hotkeys' },
      { name: 'group', type: 'string', description: 'A section to list it under' },
      { name: 'id', type: 'string', description: 'A stable id, so overrides can rebind it (defaults to the keys as written)' },
      { name: 'icon', type: 'string', description: 'Leading icon where it\'s listed' },
      { name: 'disabled', type: 'boolean', description: 'Off for now' },
      { name: 'allowInInputs', type: 'boolean', description: 'Fire while typing in a field even without a modifier. By default a plain key is text there; a combination with Ctrl, ⌘ or Alt fires anyway' },
      { name: 'global', type: 'boolean', description: 'Fire even while a dialog or other modal surface opened elsewhere is on top' },
      { name: 'preventDefault', type: 'boolean', description: 'Call preventDefault() on the key that fires it (true)' },
    ],
  },
  {
    name: 'UseHotkeysOptions',
    fields: [
      { name: 'enabled', type: 'MaybeRefOrGetter<boolean>', description: 'Turns every binding of the call on and off' },
      { name: 'target', type: 'MaybeRefOrGetter<HTMLElement | null>', description: 'Only while focus is inside this element (an editor, a panel)' },
      { name: 'group', type: 'string', description: 'The section for bindings that don\'t name their own' },
      { name: 'global', type: 'boolean', description: 'Every binding of the call fires even under a modal surface opened elsewhere' },
    ],
  },
  {
    name: 'useHotkeyRegistry()',
    description: 'Every shortcut registered right now, from any component (MHotkeys included)',
    fields: [
      { name: 'hotkeys', type: 'ComputedRef<RegisteredHotkey[]>', required: true, description: '{ id, keys, defaultKeys, label, description, group, icon, run() } for each enabled shortcut, in registration order. label is the keys for display (⌘+k on Apple, Ctrl+k elsewhere)' },
      { name: 'commands', type: 'ComputedRef<ShortcutCommand[]>', required: true, description: 'The ones with a description, shaped for MShortcutEditor\'s commands' },
      { name: 'overrides', type: 'Ref<Record<string, string>>', required: true, description: 'Rebound keys by id; bind an MShortcutEditor\'s v-model to it and the shortcuts follow live. Persist it yourself (localStorage, your server)' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useHotkeys</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Keyboard shortcuts for a component, released when it unmounts: combinations like <code>mod+k</code> and
        Gmail-style sequences like <code>g i</code>. A plain key doesn't fire while you type in a field, the newest
        registration wins, and while a dialog is open only the dialog's own shortcuts fire.
        <code>useHotkeyRegistry()</code> lists them all, for a command palette, a cheat sheet or a shortcut editor
        that rebinds them live.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Palette, cheat sheet and rebinding"
      description="Try g then i, g then s, Ctrl/⌘+Shift+E, ? for the cheat sheet or Ctrl/⌘+. for the command palette, which lists the same shortcuts. Rebind one in the editor and the new keys work at once."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;p-4&quot;>
  <p>{{ folder }} · {{ compact ? 'compact' : 'comfortable' }} · {{ last }}</p>
  <MButton variant=&quot;tonal&quot; icon=&quot;keyboard&quot; @click=&quot;cheatSheet = !cheatSheet&quot;>Shortcuts</MButton>
  <dl v-if=&quot;cheatSheet&quot;>
    <template v-for=&quot;h in hotkeys&quot; :key=&quot;h.id&quot;>
      <dt>{{ h.description }}</dt>
      <dd><kbd>{{ h.label }}</kbd></dd>
    </template>
  </dl>
</MCard>

<MShortcutEditor v-model=&quot;overrides&quot; :commands=&quot;commands&quot; :search=&quot;false&quot; sequences />
<MCommandPalette v-model=&quot;palette&quot; :items=&quot;[]&quot; hotkeys />`"
      :script="`import { ref } from 'vue'
import { MButton, MCard, MCommandPalette, MShortcutEditor, useHotkeyRegistry, useHotkeys } from '@m3ui-vue/m3ui-vue'

const folder = ref('Inbox')
const compact = ref(false)
const palette = ref(false)
const cheatSheet = ref(false)
const last = ref('Press a shortcut')

useHotkeys({
  'mod+.': { run: () => { palette.value = true }, description: 'Open the command palette', group: 'General', icon: 'search', id: 'palette' },
  '?': { run: () => { cheatSheet.value = !cheatSheet.value }, description: 'Show the shortcuts', group: 'General', icon: 'keyboard', id: 'help' },
  'g i': { run: () => { folder.value = 'Inbox' }, description: 'Go to Inbox', group: 'Navigation', icon: 'inbox', id: 'inbox' },
  'g s': { run: () => { folder.value = 'Starred' }, description: 'Go to Starred', group: 'Navigation', icon: 'star', id: 'starred' },
  'g t': { run: () => { folder.value = 'Sent' }, description: 'Go to Sent', group: 'Navigation', icon: 'send', id: 'sent' },
  'mod+shift+e': { run: () => { compact.value = !compact.value }, description: 'Toggle compact view', group: 'View', icon: 'density_small', id: 'compact' },
})

// Every shortcut registered anywhere in the app, and the rebound keys
const { hotkeys, commands, overrides } = useHotkeyRegistry()`"
    >
      <div class="flex w-full flex-col gap-4 lg:flex-row lg:items-start">
        <MCard variant="outlined" class="flex flex-1 flex-col gap-3 p-4">
          <div class="flex flex-wrap items-center gap-2">
            <span
              v-for="f in folders"
              :key="f"
              class="rounded-full px-3 py-1 text-label-large transition-colors"
              :class="f === folder ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface-variant'"
            >{{ f }}</span>
            <span class="ms-auto text-label-medium text-on-surface-variant">{{ compact ? 'Compact' : 'Comfortable' }}</span>
          </div>
          <p class="text-body-medium text-on-surface">{{ last }}</p>
          <div class="flex flex-wrap gap-2">
            <MButton variant="tonal" icon="keyboard" @click="cheatSheet = !cheatSheet">Shortcuts</MButton>
            <MButton variant="text" icon="search" @click="palette = true">Command palette</MButton>
          </div>
          <dl v-if="cheatSheet" class="grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 rounded-2xl bg-surface-container p-4">
            <template v-for="h in demoHotkeys" :key="h.id">
              <dt class="text-body-medium text-on-surface">{{ h.description }}</dt>
              <dd class="text-end">
                <kbd class="rounded-md bg-surface-container-highest px-2 py-0.5 font-mono text-label-medium text-on-surface-variant">{{ h.label }}</kbd>
              </dd>
            </template>
          </dl>
        </MCard>
        <div class="flex-1">
          <MShortcutEditor v-model="overrides" :commands="demoCommands" :search="false" sequences />
        </div>
      </div>
      <MCommandPalette v-model="palette" :items="[]" hotkeys />
    </ComponentDemo>

    <ComponentDemo
      title="Under a dialog"
      description="Ctrl/⌘+Shift+U counts on the page. Open the dialog: the same keys now count inside it (registered from a component in the dialog) and R resets, while the page's shortcut waits until the dialog closes. global: true would let a page shortcut through."
      :code="`<p>Page: {{ pageHits }}</p>
<MButton @click=&quot;dialog = true&quot;>Open dialog</MButton>
<MDialog v-model=&quot;dialog&quot; title=&quot;Counter&quot;>
  <DialogCounter />
  <p>{{ count }}</p>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MButton, MDialog, useHotkeys } from '@m3ui-vue/m3ui-vue'

const dialog = ref(false)
const count = ref(0)
const pageHits = ref(0)
useHotkeys({ 'mod+shift+u': () => { pageHits.value++ } })

// DialogCounter.vue, rendered inside the dialog
useHotkeys({
  'mod+shift+u': () => { count.value++ },
  'r': () => { count.value = 0 },
})`"
    >
      <div class="flex items-center gap-4">
        <p class="text-body-large text-on-surface">Page: <strong>{{ pageHits }}</strong></p>
        <MButton variant="filled" @click="dialog = true">Open dialog</MButton>
      </div>
      <MDialog v-model="dialog" title="Counter">
        <component :is="DialogCounter" />
        <p class="text-body-medium text-on-surface-variant">Ctrl/⌘+Shift+U adds one, R resets.</p>
        <p class="mt-4 text-display-medium text-on-surface">{{ count }}</p>
        <template #actions>
          <MButton variant="text" @click="dialog = false">Close</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <ComponentPager current="useHotkeys" />
  </div>
</template>
