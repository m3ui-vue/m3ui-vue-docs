<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { MFileExplorer, MCard } from '@m3ui-vue/m3ui-vue'
import type { FileEntry } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import { makePhotos, makeProject } from '@/components/demos/devtoolsSamples'

type Id = string | number

// Demo 1: a project, every change applied to the tree
const files = ref<FileEntry[]>(makeProject())
const path = ref<Id | null>('src')
const view = ref<'list' | 'grid'>('list')
const selected = ref<Id[]>([])
const explorer = ref<InstanceType<typeof MFileExplorer>>()
const log = ref<string[]>([])
const say = (line: string) => { log.value = [line, ...log.value].slice(0, 6) }
let nextId = 1

// Small immutable helpers over the tree
function mapTree(list: FileEntry[], fn: (e: FileEntry) => FileEntry | null): FileEntry[] {
  return list.flatMap((e) => {
    const m = fn(e)
    if (!m) return []
    return [m.children ? { ...m, children: mapTree(m.children, fn) } : m]
  })
}
function insert(list: FileEntry[], parent: Id | null, entries: FileEntry[]): FileEntry[] {
  if (parent === null) return [...list, ...entries]
  return mapTree(list, (e) => (e.id === parent ? { ...e, children: [...(e.children ?? []), ...entries] } : e))
}
function onRename({ entry, name }: { entry: FileEntry; name: string }) {
  files.value = mapTree(files.value, (e) => (e.id === entry.id ? { ...e, name, modified: new Date() } : e))
  say(`PATCH /files/${entry.id} { name: "${name}" }`)
}
function onMove({ entries, target }: { entries: FileEntry[]; target: Id | null }) {
  const ids = new Set(entries.map((e) => e.id))
  files.value = insert(mapTree(files.value, (e) => (ids.has(e.id) ? null : e)), target, entries)
  say(`POST /files/move { ids: [${[...ids].map((i) => `"${i}"`).join(', ')}], to: ${target === null ? 'root' : `"${target}"`} }`)
}
function onDelete(entries: FileEntry[]) {
  const ids = new Set(entries.map((e) => e.id))
  files.value = mapTree(files.value, (e) => (ids.has(e.id) ? null : e))
  selected.value = []
  say(`DELETE /files { ids: [${[...ids].map((i) => `"${i}"`).join(', ')}] }`)
}
async function onCreateFolder(parent: Id | null) {
  const id = `new-${nextId++}`
  files.value = insert(files.value, parent, [{ id, name: 'New folder', type: 'folder', children: [], modified: new Date() }])
  selected.value = [id]
  say(`POST /folders { parent: ${parent === null ? 'root' : `"${parent}"`} }`)
  await nextTick()
  explorer.value?.rename(id)
}

// Demo 2: photos as a grid, read only
const photos = makePhotos()
const photoSelected = ref<Id[]>([])
const opened = ref('')

const props: PropDef[] = [
  { name: 'files', type: 'FileEntry[]', description: '{ id, name, type: file | folder, children?, size?, modified?, icon?, iconColor? }: the top-level entries' },
  { name: 'path (v-model)', type: 'string | number | null', default: 'null', description: 'The open folder\'s id (null: the top level)' },
  { name: 'view (v-model)', type: "'list' | 'grid'", default: "'list'", description: 'Details list or a grid of tiles' },
  { name: 'selected (v-model)', type: '(string | number)[]', default: '[]', description: 'Selected ids' },
  { name: 'sort (v-model)', type: "{ key: 'name' | 'modified' | 'size' | 'kind'; desc? }", default: "{ key: 'name' }", description: 'The list\'s sort (folders always first); the column headers set it' },
  { name: 'tree', type: 'boolean', default: 'true', description: 'The folder tree beside the content, when the component is wide enough' },
  { name: 'editable', type: 'boolean', default: 'true', description: 'Rename, delete, move and new folder' },
  { name: 'rootLabel', type: 'string', default: "locale 'Files'", description: 'Name of the top level' },
  { name: 'actions', type: 'MenuItemData[]', description: 'Extra context-menu entries; choosing one emits action with the selected entries' },
  { name: 'dateFormat', type: 'Intl.DateTimeFormatOptions', default: 'medium date + time', description: 'How modified dates are written, in the app\'s language' },
]
const slots: SlotDef[] = [{ name: 'empty', description: 'Shown in an empty folder' }]
const events: EventDef[] = [
  { name: 'update:path / update:view / update:selected / update:sort', payload: '…', description: 'The v-models' },
  { name: 'open', payload: 'FileEntry', description: 'A file was opened (double click, Enter, the menu); folders open by themselves' },
  { name: 'rename', payload: '{ entry, name }', description: 'Renamed in place (F2, the menu, rename(id))' },
  { name: 'move', payload: '{ entries, target }', description: 'Dragged onto a folder, a tree node or a breadcrumb (target null: the top level)' },
  { name: 'delete', payload: 'FileEntry[]', description: 'Delete key or the menu' },
  { name: 'createFolder', payload: 'string | number | null', description: 'New folder, with the open folder\'s id' },
  { name: 'action', payload: '(item, entries)', description: 'One of your actions was chosen' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFileExplorer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A file manager view for cloud drives, IDEs and admin tools: a folder tree (MTree) beside the open folder as a
        sortable list or a grid of tiles, breadcrumbs, icons and colors picked from each file's extension
        (<code>fileTypeIcon()</code>), multi-select, rename in place, a context menu and drag-and-drop onto folders. It
        never changes your data: renames, moves, deletes and new folders are events you apply (or send to your API). The
        tree hides and columns drop out as it narrows. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A project"
      description="Double-click a folder to open it (Backspace goes up). Ctrl/⌘-click and Shift-click select several; drag them with the mouse onto a folder, a tree node or a breadcrumb to move them. F2 renames, Delete deletes, right-click for the menu (a long press on touch), type a letter to jump. The log shows what the demo would send to an API."
      flush
      :code="`<MFileExplorer
  ref=&quot;explorer&quot;
  v-model:path=&quot;path&quot;
  v-model:view=&quot;view&quot;
  v-model:selected=&quot;selected&quot;
  :files=&quot;files&quot;
  root-label=&quot;pocket&quot;
  class=&quot;h-[520px]&quot;
  @rename=&quot;onRename&quot;
  @move=&quot;onMove&quot;
  @delete=&quot;onDelete&quot;
  @create-folder=&quot;onCreateFolder&quot;
/>`"
      :script="`import { nextTick, ref } from 'vue'
import { MFileExplorer } from '@m3ui-vue/m3ui-vue'
import type { FileEntry } from '@m3ui-vue/m3ui-vue'

const files = ref<FileEntry[]>(await api.get('/files'))
const explorer = ref()

async function onCreateFolder(parent) {
  const folder = await api.post('/folders', { parent, name: 'New folder' })
  files.value = insert(files.value, parent, [folder]) // your tree update
  await nextTick()
  explorer.value.rename(folder.id) // start naming it in place
}`"
    >
      <div class="flex w-full flex-col">
        <MFileExplorer
          ref="explorer"
          v-model:path="path"
          v-model:view="view"
          v-model:selected="selected"
          :files="files"
          root-label="pocket"
          :actions="[{ label: 'Copy link', icon: 'link' }, { label: 'Download', icon: 'download' }]"
          class="h-[520px]"
          @rename="onRename"
          @move="onMove"
          @delete="onDelete"
          @create-folder="onCreateFolder"
          @open="(f) => say(`GET /files/${f.id}/content (${f.name})`)"
          @action="(item, entries) => say(`${item.label}: ${entries.map((e) => e.name).join(', ')}`)"
        />
        <div class="min-h-24 border-t border-outline-variant bg-surface-container-low px-4 py-2 font-mono text-body-small text-on-surface-variant">
          <div v-if="!log.length">Rename, move, delete or create something…</div>
          <div v-for="(l, i) in log" :key="l + i" :class="i === 0 && 'text-on-surface'">{{ l }}</div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Photos as a grid, read only"
      description="view=&quot;grid&quot; shows tiles (arrow keys move in two dimensions); :tree=&quot;false&quot; and :editable=&quot;false&quot; make a simple picker."
      :code="`<MFileExplorer v-model:selected=&quot;selected&quot; :files=&quot;photos&quot; view=&quot;grid&quot; :tree=&quot;false&quot; :editable=&quot;false&quot; root-label=&quot;Trip 2026&quot; class=&quot;h-96&quot; @open=&quot;(f) => (opened = f.name)&quot; />`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-2">
        <MCard variant="outlined" class="overflow-hidden">
          <MFileExplorer v-model:selected="photoSelected" :files="photos" view="grid" :tree="false" :editable="false" root-label="Trip 2026" class="h-96" @open="(f) => (opened = f.name)" />
        </MCard>
        <p class="text-body-medium text-on-surface-variant">{{ opened ? `Opened ${opened}` : 'Double-click a photo to open it' }}</p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed and helpers</h3>
    <p class="mb-6 text-body-medium text-on-surface-variant">
      <code>rename(id)</code> starts renaming an entry in place. <code>fileTypeIcon(name, kind?)</code> returns
      <code>{ icon, color }</code> for a file name (images, code, data, archives, documents…); <code>formatBytes(bytes, lang?)</code>
      writes a size as “4.2 kB” in the given language.
    </p>

    <ComponentPager current="MFileExplorer" />
  </div>
</template>
