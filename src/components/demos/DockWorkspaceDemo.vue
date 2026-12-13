<script setup lang="ts">
// The MDockLayout page's workspace: an IDE with an explorer, two editors, a terminal, problems, an outline, a preview
// and the layout's own JSON as a panel. Save / Restore keep the layout in localStorage.
import { computed, ref } from 'vue'
import { MDockLayout, MTree, MButton, MJsonViewer, MIcon, MList, MListItem, fileTypeIcon } from '@m3ui-vue/m3ui-vue'
import type { DockNode, DockPanel, TreeNode } from '@m3ui-vue/m3ui-vue'

const initial = (): DockNode => ({
  type: 'split',
  direction: 'horizontal',
  ratio: 22,
  children: [
    { type: 'group', id: 'side', panels: ['explorer', 'outline'], active: 'explorer' },
    {
      type: 'split',
      direction: 'vertical',
      ratio: 68,
      children: [
        {
          type: 'split',
          direction: 'horizontal',
          ratio: 62,
          children: [
            { type: 'group', id: 'editors', panels: ['app', 'store'], active: 'app' },
            { type: 'group', id: 'right', panels: ['preview', 'layout'], active: 'preview' },
          ],
        },
        { type: 'group', id: 'bottom', panels: ['terminal', 'problems'], active: 'terminal' },
      ],
    },
  ],
})

const layout = ref<DockNode | null>(initial())
const maximized = ref<string | null>(null)
const icon = (name: string) => fileTypeIcon(name)
const panels = computed<DockPanel[]>(() => [
  { id: 'explorer', title: 'Explorer', icon: 'folder_open', closable: false },
  { id: 'outline', title: 'Outline', icon: 'account_tree' },
  { id: 'app', title: 'App.vue', icon: icon('App.vue').icon, iconColor: icon('App.vue').color },
  { id: 'store', title: 'store.ts', icon: icon('store.ts').icon, iconColor: icon('store.ts').color, dirty: true },
  { id: 'preview', title: 'Preview', icon: 'visibility' },
  { id: 'layout', title: 'Layout JSON', icon: 'data_object' },
  { id: 'terminal', title: 'Terminal', icon: 'terminal' },
  { id: 'problems', title: 'Problems', icon: 'error' },
])

const tree: TreeNode[] = [
  {
    id: 'src', label: 'src', icon: 'folder', children: [
      { id: 'App.vue', label: 'App.vue', icon: 'code' },
      { id: 'store.ts', label: 'store.ts', icon: 'code' },
      { id: 'main.ts', label: 'main.ts', icon: 'code' },
      { id: 'cmp', label: 'components', icon: 'folder', children: [{ id: 'NoteList.vue', label: 'NoteList.vue', icon: 'code' }, { id: 'NoteCard.vue', label: 'NoteCard.vue', icon: 'code' }] },
    ],
  },
  { id: 'pkg', label: 'package.json', icon: 'data_object' },
  { id: 'readme', label: 'README.md', icon: 'article' },
]
const treeSelected = ref<string | number | null>('App.vue')

const appCode = `<script setup lang="ts">
import { ref } from 'vue'
import { MTopAppBar, MFab } from '@m3ui-vue/m3ui-vue'
import NoteList from './components/NoteList.vue'
import { notes, add } from './store'

const draft = ref('')
<\/script>

<template>
  <MTopAppBar title="Pocket" />
  <NoteList :notes="notes" />
  <MFab icon="add" @click="add(draft)" />
</template>`
const storeCode = `import { ref } from 'vue'

export interface Note {
  id: string
  title: string
  done: boolean
}

export const notes = ref<Note[]>([])

export function add(title: string) {
  notes.value.push({ id: crypto.randomUUID(), title, done: false })
}

export function toggle(id: string) {
  const n = notes.value.find((x) => x.id === id)
  if (n) n.done = !n.done
}`
const terminal = [
  '$ pnpm dev',
  '',
  '  VITE v7.2.0  ready in 412 ms',
  '',
  '  ➜  Local:   http://localhost:5173/',
  '  ➜  Network: use --host to expose',
  '',
  '10:42:18 [vite] hmr update /src/App.vue',
  '10:42:31 [vite] hmr update /src/store.ts',
]
const problems = [
  { icon: 'error', color: 'text-error', text: "Property 'done' is missing in type '{ id: string; title: string }'", where: 'store.ts 12:20' },
  { icon: 'warning', color: 'text-warning', text: "'draft' is declared but its value is never read", where: 'App.vue 7:7' },
]

const saved = ref(false)
function save() {
  localStorage.setItem('docs-dock-layout', JSON.stringify(layout.value))
  saved.value = true
}
function restore() {
  const raw = localStorage.getItem('docs-dock-layout')
  if (raw) layout.value = JSON.parse(raw)
}
function reset() {
  layout.value = initial()
  maximized.value = null
}
const hasSaved = computed(() => saved.value || (typeof localStorage !== 'undefined' && !!localStorage.getItem('docs-dock-layout')))
</script>

<template>
  <div class="flex w-full flex-col">
    <div class="flex flex-wrap items-center gap-2 border-b border-outline-variant px-4 py-2">
      <MButton variant="tonal" icon="save" size="sm" @click="save">Save layout</MButton>
      <MButton variant="text" icon="settings_backup_restore" size="sm" :disabled="!hasSaved" @click="restore">Restore</MButton>
      <MButton variant="text" icon="restart_alt" size="sm" @click="reset">Reset</MButton>
      <span class="ms-auto text-body-small text-on-surface-variant">Drag a tab out of its row and drop it on another panel</span>
    </div>
    <MDockLayout v-model="layout" v-model:maximized="maximized" :panels="panels" class="h-[600px]">
      <template #explorer>
        <div class="p-2"><MTree v-model:selected="treeSelected" :nodes="tree" default-expanded="all" /></div>
      </template>
      <template #outline>
        <MList dense>
          <MListItem title="draft" icon="data_object" />
          <MListItem title="NoteList" icon="widgets" />
          <MListItem title="add()" icon="function" />
        </MList>
      </template>
      <template #app>
        <pre class="p-4 font-mono text-body-small leading-6 text-on-surface">{{ appCode }}</pre>
      </template>
      <template #store>
        <pre class="p-4 font-mono text-body-small leading-6 text-on-surface">{{ storeCode }}</pre>
      </template>
      <template #preview>
        <div class="flex h-full items-start justify-center bg-surface-container-low p-4">
          <div class="w-56 overflow-hidden rounded-xl bg-surface shadow-elevation-1">
            <div class="flex h-12 items-center px-4 text-title-medium">Pocket</div>
            <div v-for="n in ['Buy oat milk', 'Call the dentist', 'Ship the beta']" :key="n" class="flex items-center gap-3 px-4 py-2 text-body-medium">
              <MIcon name="radio_button_unchecked" :size="18" class="text-on-surface-variant" />{{ n }}
            </div>
            <div class="flex justify-end p-3"><span class="flex size-12 items-center justify-center rounded-lg bg-primary-container text-on-primary-container"><MIcon name="add" /></span></div>
          </div>
        </div>
      </template>
      <template #layout>
        <div class="p-3 text-body-small"><MJsonViewer :data="layout" :expand-depth="3" root-name="layout" /></div>
      </template>
      <template #terminal>
        <pre class="h-full bg-surface-container-lowest p-3 font-mono text-body-small leading-5 text-on-surface">{{ terminal.join('\n') }}</pre>
      </template>
      <template #problems>
        <MList dense>
          <MListItem v-for="p in problems" :key="p.text" :title="p.text" :subtitle="p.where">
            <template #leading><MIcon :name="p.icon" :size="20" :class="p.color" /></template>
          </MListItem>
        </MList>
      </template>
    </MDockLayout>
  </div>
</template>
