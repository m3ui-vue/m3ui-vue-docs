<script setup lang="ts">
import { computed, ref } from 'vue'
import { MShortcutEditor, MHotkeys, MCard, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { ShortcutCommand, HotkeyBinding } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const commands: ShortcutCommand[] = [
  { id: 'palette', label: 'Command palette', description: 'Search every command', group: 'General', defaultKeys: 'mod+shift+p', icon: 'keyboard_command_key' },
  { id: 'quickOpen', label: 'Go to file', group: 'General', defaultKeys: 'mod+p', icon: 'description' },
  { id: 'settings', label: 'Open settings', group: 'General', defaultKeys: 'mod+,', icon: 'settings' },
  { id: 'save', label: 'Save', group: 'File', defaultKeys: 'mod+s', icon: 'save' },
  { id: 'saveAll', label: 'Save all', group: 'File', defaultKeys: 'mod+alt+s', icon: 'save_as' },
  { id: 'close', label: 'Close editor', group: 'File', defaultKeys: 'mod+w', icon: 'close' },
  { id: 'find', label: 'Find', group: 'Edit', defaultKeys: 'mod+f', icon: 'search' },
  { id: 'replace', label: 'Replace', group: 'Edit', defaultKeys: 'mod+h', icon: 'find_replace' },
  { id: 'comment', label: 'Toggle line comment', group: 'Edit', defaultKeys: 'mod+/', icon: 'code' },
  { id: 'format', label: 'Format document', group: 'Edit', defaultKeys: 'shift+alt+f', icon: 'format_align_left' },
  { id: 'sidebar', label: 'Toggle sidebar', group: 'View', defaultKeys: 'mod+b', icon: 'side_navigation' },
  { id: 'terminal', label: 'Toggle terminal', group: 'View', defaultKeys: 'ctrl+`', icon: 'terminal' },
  { id: 'zen', label: 'Zen mode', group: 'View', icon: 'self_improvement' },
  { id: 'inbox', label: 'Go to inbox', description: 'g, then i', group: 'Navigation', defaultKeys: 'g i', icon: 'inbox' },
  { id: 'issues', label: 'Go to issues', group: 'Navigation', defaultKeys: 'g s', icon: 'bug_report' },
  { id: 'help', label: 'Show shortcuts', group: 'Navigation', defaultKeys: 'shift+/', icon: 'help', readonly: true },
]

const bindings = ref<Record<string, string>>({})
const log = ref<string[]>([])
function onChange(id: string, keys: string, previous: string) {
  log.value = [`PUT /api/settings/keybindings { "${id}": "${keys}" }  (was "${previous}")`, ...log.value].slice(0, 4)
}

// Second demo: bindings that actually fire through MHotkeys
const live = ref<Record<string, string>>({ like: 'l', next: 'j', prev: 'k' })
const liveCommands: ShortcutCommand[] = [
  { id: 'like', label: 'Like', defaultKeys: 'l' },
  { id: 'next', label: 'Next item', defaultKeys: 'j' },
  { id: 'prev', label: 'Previous item', defaultKeys: 'k' },
]
const fired = ref('Press one of the shortcuts')
const hotkeys = computed<HotkeyBinding[]>(() =>
  liveCommands.filter((c) => live.value[c.id]).map((c) => ({ keys: live.value[c.id]!, label: c.label, handler: () => { fired.value = `${c.label} (${live.value[c.id]})` } })),
)
const replace = ref(false)

const props: PropDef[] = [
  { name: 'commands', type: 'ShortcutCommand[]', description: '{ id, label, description?, group?, defaultKeys?, icon?, readonly? }: the commands listed. defaultKeys uses MHotkeys syntax (mod+k, shift+/, g i) and is what reset goes back to' },
  { name: 'modelValue', type: 'Record<string, string>', description: 'Bindings by command id (v-model); a missing id uses its defaultKeys. Emitted whole: every command\'s keys, \'\' when unbound' },
  { name: 'search', type: 'boolean', default: 'true', description: 'Show the search field (matches names, groups and keys: "ctrl", "shift+p")' },
  { name: 'useMod', type: 'boolean', default: 'true', description: 'Record ⌘ on Apple / Ctrl elsewhere as mod, so a binding means the same on every platform' },
  { name: 'sequences', type: 'boolean', default: 'false', description: 'A second combination within a second makes a sequence (g i)' },
  { name: 'conflict', type: "'mark' | 'replace'", default: "'mark'", description: 'Recording keys another command has: flag both rows, or take the keys from the other command' },
  { name: 'mac', type: 'boolean', default: 'detected', description: 'Label keys as on Apple platforms (⌘ ⇧ ⌥) or as elsewhere (Ctrl Shift Alt)' },
  { name: 'groups', type: 'boolean', default: 'true', description: 'Show group headers' },
]
const slots: SlotDef[] = [
  { name: 'label', description: "A command's name area", scope: '{ command, keys, conflicts }' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'Record<string, string>', description: 'Every command\'s binding after a change' },
  { name: 'change', payload: '(id, keys, previous)', description: 'One binding changed (recorded, removed or reset)' },
  { name: 'conflict', payload: '(id, keys, otherIds)', description: 'A recorded binding is already used by other commands' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MShortcutEditor</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A keybindings settings screen, like a code editor's: every command with its shortcut as key chips (⌘ ⇧ ⌥ on a
        Mac, Ctrl / Shift / Alt elsewhere), grouped and searchable. Click a shortcut, or focus it and press Enter, then
        press the new combination; Escape cancels. Two commands on the same keys are flagged, and a dot marks the ones
        changed from their default, with a reset button. Bindings use MHotkeys' syntax, so the v-model can register
        them directly. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Editor keybindings"
      description="Click a shortcut and press new keys. Give Replace the keys of Find to see a conflict, search for &quot;shift&quot;, or record a sequence like g then x (sequences are on)."
      :code="`<MShortcutEditor v-model=&quot;bindings&quot; :commands=&quot;commands&quot; sequences @change=&quot;save&quot; />`"
      :script="`const commands = [
  { id: 'palette', label: 'Command palette', group: 'General', defaultKeys: 'mod+shift+p', icon: 'keyboard_command_key' },
  { id: 'save', label: 'Save', group: 'File', defaultKeys: 'mod+s', icon: 'save' },
  { id: 'inbox', label: 'Go to inbox', group: 'Navigation', defaultKeys: 'g i', icon: 'inbox' },
  { id: 'help', label: 'Show shortcuts', group: 'Navigation', defaultKeys: 'shift+/', readonly: true },
  // …
]
const bindings = ref(JSON.parse(localStorage.getItem('keys') ?? '{}'))
function save(id, keys) {
  localStorage.setItem('keys', JSON.stringify(bindings.value))
}`"
    >
      <div class="flex w-full flex-col gap-3">
        <MCard variant="outlined" class="w-full p-2">
          <MShortcutEditor v-model="bindings" :commands="commands" sequences @change="onChange" />
        </MCard>
        <pre v-if="log.length" class="overflow-x-auto rounded-md bg-surface-container p-3 font-mono text-body-small text-on-surface-variant">{{ log.join('\n') }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Wired to MHotkeys"
      description="Rebind a key and it works right away: the same v-model feeds MHotkeys. With conflict=&quot;replace&quot;, taking a key another command has unbinds that one."
      :code="`<MShortcutEditor v-model=&quot;keys&quot; :commands=&quot;commands&quot; :search=&quot;false&quot; :conflict=&quot;replace ? 'replace' : 'mark'&quot; />
<MHotkeys :bindings=&quot;hotkeys&quot; />`"
      :script="`const keys = ref({ like: 'l', next: 'j', prev: 'k' })
const hotkeys = computed(() => commands
  .filter((c) => keys.value[c.id])
  .map((c) => ({ keys: keys.value[c.id], label: c.label, handler: () => run(c.id) })))`"
    >
      <div class="flex w-full max-w-xl flex-col gap-3">
        <label class="flex items-center gap-3 self-end text-label-large text-on-surface-variant">
          Replace on conflict <MSwitch v-model="replace" />
        </label>
        <MShortcutEditor v-model="live" :commands="liveCommands" :search="false" :conflict="replace ? 'replace' : 'mark'" />
        <MHotkeys :bindings="hotkeys" />
        <div class="rounded-md bg-secondary-container px-4 py-3 text-body-large text-on-secondary-container">{{ fired }}</div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <ComponentPager current="MShortcutEditor" />
  </div>
</template>
