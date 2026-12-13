<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { MEditorTabs, MCard, MButton, MIcon, fileTypeIcon, useConfirm } from '@m3ui-vue/m3ui-vue'
import type { EditorTab } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// Demo 1: a small editor
const { confirm } = useConfirm()
const saved: Record<string, string> = {
  'README.md': '# Pocket\n\nA tiny notes app.\n\n- pnpm install\n- pnpm dev\n',
  'App.vue': '<script setup lang="ts">\nimport NoteList from \'./NoteList.vue\'\n<\/script>\n\n<template>\n  <NoteList />\n</template>\n',
  'NoteList.vue': '<template>\n  <MList>\n    <MListItem v-for="n in notes" :key="n.id" :headline="n.title" />\n  </MList>\n</template>\n',
  'store.ts': "export const notes = ref<Note[]>([])\n\nexport function add(title: string) {\n  notes.value.push({ id: crypto.randomUUID(), title })\n}\n",
  'style.css': '@import "@m3ui-vue/m3ui-vue/theme";\n\nbody {\n  margin: 0;\n}\n',
}
const text = reactive<Record<string, string>>({ ...saved })
const tab = (label: string, extra: Partial<EditorTab> = {}): EditorTab => {
  const t = fileTypeIcon(label)
  return { id: label, label, icon: t.icon, iconColor: t.color, title: `pocket/src/${label}`, ...extra }
}
const tabs = ref<EditorTab[]>([
  tab('README.md', { pinned: true }),
  tab('App.vue'),
  tab('NoteList.vue'),
  tab('store.ts'),
  tab('style.css'),
])
const active = ref<string | number | null>('NoteList.vue')
let untitled = 0

const isDirty = (id: string) => text[id] !== (saved[id] ?? '')
function edit(id: string, value: string) {
  text[id] = value
  tabs.value = tabs.value.map((t) => (t.id === id ? { ...t, dirty: isDirty(id) } : t))
}
function save() {
  const id = String(active.value)
  saved[id] = text[id] ?? ''
  tabs.value = tabs.value.map((t) => (t.id === id ? { ...t, dirty: false, preview: false } : t))
}
async function close(t: EditorTab) {
  if (t.dirty) {
    const ok = await confirm({ title: `Close ${t.label}?`, message: 'Your changes will be lost if you don\'t save them.', confirmLabel: 'Close without saving', danger: true })
    if (!ok) return
    text[t.id as string] = saved[t.id as string] ?? ''
  }
  const i = tabs.value.findIndex((x) => x.id === t.id)
  tabs.value = tabs.value.filter((x) => x.id !== t.id)
  if (active.value === t.id) active.value = tabs.value[Math.min(i, tabs.value.length - 1)]?.id ?? null
}
function add() {
  const label = `Untitled-${++untitled}.md`
  saved[label] = ''
  text[label] = ''
  tabs.value = [...tabs.value, tab(label, { preview: true })]
  active.value = label
}
const content = computed(() => (active.value != null ? text[String(active.value)] ?? '' : ''))

// Demo 2: many tabs
const many = ref<EditorTab[]>(
  ['index.ts', 'router.ts', 'auth.ts', 'api.ts', 'db.ts', 'cache.ts', 'queue.ts', 'mailer.ts', 'billing.ts', 'search.ts', 'users.ts', 'teams.ts', 'logger.ts', 'config.ts', 'metrics.ts', 'flags.ts', 'jobs.ts', 'webhooks.ts', 'uploads.ts', 'reports.ts']
    .map((n, i) => ({ id: n, label: n, icon: 'code', iconColor: 'var(--color-primary)', dirty: i % 7 === 3 })),
)
const manyActive = ref<string | number | null>('billing.ts')
const editorTabs = ref<InstanceType<typeof MEditorTabs>>()

const props: PropDef[] = [
  { name: 'tabs', type: 'EditorTab[]', description: '{ id, label, icon?, iconColor?, dirty?, pinned?, closable?, preview?, title? }' },
  { name: 'modelValue (v-model)', type: 'string | number | null', default: 'null', description: 'The active tab\'s id' },
  { name: 'reorderable', type: 'boolean', default: 'true', description: 'Drag (a long press on touch) or Ctrl+Shift+arrows to reorder; bind v-model:tabs. Pinned tabs stay among pinned ones' },
  { name: 'closable', type: 'boolean', default: 'true', description: 'Close buttons (a tab\'s own closable wins; pinned tabs have none)' },
  { name: 'addable', type: 'boolean', default: 'false', description: 'An add button after the tabs (emits add)' },
  { name: 'menu', type: 'boolean', default: 'true', description: 'The ⋮ menu listing every tab, with close saved / close all' },
  { name: 'contextMenu', type: 'boolean', default: 'true', description: 'The right-click menu on a tab: close, close others, close to the right, close saved, close all, pin' },
  { name: 'tabActions', type: '(tab) => MenuItemData[]', description: 'Extra entries at the end of a tab\'s context menu' },
  { name: 'detachable', type: 'boolean', default: 'false', description: 'Dragging a tab out of the row emits tabDragOut (how MDockLayout docks tabs)' },
  { name: 'detachDistance', type: 'number', default: '24', description: 'How far outside the row (px) a dragged tab counts as out' },
  { name: 'label', type: 'string', description: 'Accessible name of the tablist' },
]
const slots: SlotDef[] = [
  { name: 'tab', description: 'A tab\'s content instead of its icon and label', scope: '{ tab, active }' },
  { name: 'actions', description: 'Extra buttons at the end of the row, before the ⋮ menu' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | number', description: 'A tab was opened' },
  { name: 'update:tabs', payload: 'EditorTab[]', description: 'New order, or pinned toggled' },
  { name: 'close', payload: 'EditorTab', description: 'A tab asked to close (button, middle click, Delete, a menu): remove it yourself' },
  { name: 'add', payload: '—', description: 'The add button' },
  { name: 'reorder', payload: '{ from, to }', description: 'A tab was moved' },
  { name: 'tabDragOut', payload: '{ tab, x, y }', description: 'With detachable: a tab left the row; the pointer is still down' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MEditorTabs</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Tabs for an editor or IDE, one per open file: a dot marks unsaved changes and turns into the close button on
        hover, pinned tabs stay compact at the start, tabs reorder by dragging, close with a middle click, and right-click
        offers close others / to the right / saved and pin. When they don't fit, the row scrolls (the wheel scrolls it too)
        and the ⋮ menu lists them all. Built on the drag engine of MTabs' <code>reorderable</code>. Closing only emits
        <code>close</code>, so you can ask to save first. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A small editor"
      description="Type in a file to make it dirty (the dot), then hover its tab: the dot becomes ×. Closing a dirty file asks first. Drag tabs to reorder (README.md is pinned), middle-click to close, right-click for more, + for a new file. Keys: ←/→ between tabs, Delete closes, Ctrl+Shift+←/→ moves, Ctrl+Page Up/Down cycles (Ctrl+Tab too, outside a browser)."
      flush
      :code="`<MEditorTabs v-model=&quot;active&quot; v-model:tabs=&quot;tabs&quot; addable @close=&quot;close&quot; @add=&quot;add&quot; />
<textarea :value=&quot;text[active]&quot; @input=&quot;edit(active, $event.target.value)&quot; />`"
      :script="`import { ref } from 'vue'
import { MEditorTabs, fileTypeIcon, useConfirm } from '@m3ui-vue/m3ui-vue'
import type { EditorTab } from '@m3ui-vue/m3ui-vue'

const tab = (label: string, extra = {}): EditorTab => {
  const { icon, color } = fileTypeIcon(label)
  return { id: label, label, icon, iconColor: color, ...extra }
}
const tabs = ref([tab('README.md', { pinned: true }), tab('App.vue'), tab('NoteList.vue'), tab('store.ts')])
const active = ref('NoteList.vue')
const { confirm } = useConfirm()

async function close(t: EditorTab) {
  if (t.dirty && !(await confirm({ title: \`Close \${t.label}?\`, message: 'Unsaved changes will be lost.', danger: true }))) return
  const i = tabs.value.indexOf(t)
  tabs.value = tabs.value.filter((x) => x !== t)
  if (active.value === t.id) active.value = tabs.value[Math.min(i, tabs.value.length - 1)]?.id
}`"
    >
      <div class="flex h-[420px] w-full flex-col">
        <MEditorTabs v-model="active" v-model:tabs="tabs" addable label="Open files" @close="close" @add="add">
          <template #actions>
            <MButton variant="text" icon="save" size="sm" :disabled="!tabs.find((t) => t.id === active)?.dirty" @click="save">Save</MButton>
          </template>
        </MEditorTabs>
        <div v-if="active != null" class="flex min-h-0 flex-1 flex-col bg-surface">
          <div class="flex items-center gap-1 px-4 pt-2 text-label-medium text-on-surface-variant">
            <MIcon name="folder" :size="14" /> pocket <MIcon name="chevron_right" :size="14" /> src <MIcon name="chevron_right" :size="14" /> {{ active }}
          </div>
          <textarea
            :value="content"
            spellcheck="false"
            aria-label="File content"
            class="min-h-0 flex-1 resize-none bg-transparent px-4 py-2 font-mono text-body-medium text-on-surface outline-none"
            @input="edit(String(active), ($event.target as HTMLTextAreaElement).value)"
          />
        </div>
        <div v-else class="flex flex-1 items-center justify-center bg-surface text-body-medium text-on-surface-variant">No open files</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Twenty files in a narrow window"
      description="The row scrolls and keeps the active tab in view; ⋮ lists every tab (dirty ones marked) and jumps to one. The buttons call the exposed prev() / next(), what you'd bind to your own shortcut."
      :code="`<MEditorTabs ref=&quot;editorTabs&quot; v-model=&quot;active&quot; v-model:tabs=&quot;many&quot; @close=&quot;(t) => (many = many.filter((x) => x !== t))&quot; />
<MButton icon=&quot;chevron_left&quot; @click=&quot;editorTabs.prev()&quot;>Previous</MButton>
<MButton icon=&quot;chevron_right&quot; @click=&quot;editorTabs.next()&quot;>Next</MButton>`"
    >
      <div class="flex w-full max-w-lg flex-col gap-3">
        <MCard variant="outlined" class="overflow-hidden">
          <MEditorTabs ref="editorTabs" v-model="manyActive" v-model:tabs="many" @close="(t) => (many = many.filter((x) => x !== t))" />
          <div class="h-24 bg-surface p-4 font-mono text-body-small text-on-surface-variant">// {{ manyActive }}</div>
        </MCard>
        <div class="flex gap-2">
          <MButton variant="tonal" icon="chevron_left" @click="editorTabs?.prev()">Previous</MButton>
          <MButton variant="tonal" icon="chevron_right" @click="editorTabs?.next()">Next</MButton>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MEditorTabs" />
  </div>
</template>
