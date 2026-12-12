<script setup lang="ts">
import { ref } from 'vue'
import { MTreeSelect, MForm, MButton, required, type TreeSelectItem, type TreeSelectCheckStrategy } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// The tree every demo uses
const departments: TreeSelectItem[] = [
  {
    value: 'eng', label: 'Engineering', icon: 'code', children: [
      { value: 'web', label: 'Web', children: [{ value: 'frontend', label: 'Frontend' }, { value: 'backend', label: 'Backend' }] },
      { value: 'mobile', label: 'Mobile', children: [{ value: 'android', label: 'Android' }, { value: 'ios', label: 'iOS' }] },
      { value: 'infra', label: 'Infrastructure', disabled: true },
    ],
  },
  {
    value: 'design', label: 'Design', icon: 'palette', children: [
      { value: 'product', label: 'Product design' },
      { value: 'brand', label: 'Brand' },
    ],
  },
  {
    value: 'ops', label: 'Operations', icon: 'settings', children: [
      { value: 'finance', label: 'Finance' },
      { value: 'legal', label: 'Legal' },
      { value: 'people', label: 'People' },
    ],
  },
]

const single = ref<string | number | null>('frontend')
const leafOnly = ref<string | number | null>(null)

const strategy = ref<TreeSelectCheckStrategy>('child')
const strategies: TreeSelectCheckStrategy[] = ['child', 'parent', 'all']
const team = ref<(string | number)[]>(['frontend', 'backend', 'brand'])

const searched = ref<(string | number)[]>([])
const expanded = ref<(string | number)[]>([])

// Lazy loading: a fake file system, one level per call
const folders: TreeSelectItem[] = [
  { value: '/home', label: 'home', icon: 'folder' },
  { value: '/usr', label: 'usr', icon: 'folder' },
  { value: '/README.md', label: 'README.md', icon: 'description', leaf: true },
]
async function loadFolder(item: TreeSelectItem): Promise<TreeSelectItem[]> {
  await new Promise((r) => setTimeout(r, 800))
  const depth = String(item.value).split('/').length - 1
  if (depth >= 3) return []
  return [
    { value: `${item.value}/docs`, label: 'docs', icon: 'folder' },
    { value: `${item.value}/src`, label: 'src', icon: 'folder' },
    { value: `${item.value}/notes.txt`, label: 'notes.txt', icon: 'description', leaf: true },
  ]
}
const file = ref<string | number | null>(null)

const variantVal = ref<string | number | null>('android')
const autoModeVal = ref<string | number | null>('android')

const form = ref<{ owner: string | number | null; scope: (string | number)[] }>({ owner: null, scope: [] })
const formLog = ref('')
function onSubmit() { formLog.value = JSON.stringify(form.value) }

const treeSnippet = `const departments: TreeSelectItem[] = [
  {
    value: 'eng', label: 'Engineering', icon: 'code', children: [
      { value: 'web', label: 'Web', children: [{ value: 'frontend', label: 'Frontend' }, { value: 'backend', label: 'Backend' }] },
      { value: 'mobile', label: 'Mobile', children: [{ value: 'android', label: 'Android' }, { value: 'ios', label: 'iOS' }] },
      { value: 'infra', label: 'Infrastructure', disabled: true },
    ],
  },
  {
    value: 'design', label: 'Design', icon: 'palette', children: [
      { value: 'product', label: 'Product design' },
      { value: 'brand', label: 'Brand' },
    ],
  },
  {
    value: 'ops', label: 'Operations', icon: 'settings', children: [
      { value: 'finance', label: 'Finance' },
      { value: 'legal', label: 'Legal' },
      { value: 'people', label: 'People' },
    ],
  },
]`

const singleCode = `<div class="grid w-full gap-4 sm:grid-cols-2">
  <MTreeSelect v-model="single" :items="departments" label="Team" leading-icon="groups" clearable />
  <MTreeSelect v-model="leafOnly" :items="departments" label="Team (leaves only)" variant="outlined" leaf-only />
</div>`
const singleScript = `import { ref } from 'vue'
import { MTreeSelect, type TreeSelectItem } from '@m3ui-vue/m3ui-vue'

const single = ref<string | number | null>('frontend')
const leafOnly = ref<string | number | null>(null)
${treeSnippet}`

const multipleCode = `<div class="flex w-full flex-col gap-4">
  <div class="flex flex-wrap gap-2">
    <MButton v-for="s in strategies" :key="s" :variant="strategy === s ? 'filled' : 'outlined'" size="sm" @click="strategy = s">{{ s }}</MButton>
  </div>
  <MTreeSelect v-model="team" :items="departments" :check-strategy="strategy" label="Teams" multiple clearable default-expand-all />
  <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(team) }}</code>
</div>`
const multipleScript = `import { ref } from 'vue'
import { MTreeSelect, MButton, type TreeSelectItem, type TreeSelectCheckStrategy } from '@m3ui-vue/m3ui-vue'

const strategy = ref<TreeSelectCheckStrategy>('child')
const strategies: TreeSelectCheckStrategy[] = ['child', 'parent', 'all']
const team = ref<(string | number)[]>(['frontend', 'backend', 'brand'])
${treeSnippet}`

const searchCode = `<div class="grid w-full gap-4 sm:grid-cols-2">
  <MTreeSelect v-model="searched" v-model:expanded="expanded" :items="departments" label="Search teams" multiple searchable />
  <p class="text-body-small text-on-surface-variant">Expanded: {{ JSON.stringify(expanded) }}</p>
</div>`
const searchScript = `import { ref } from 'vue'
import { MTreeSelect, type TreeSelectItem } from '@m3ui-vue/m3ui-vue'

const searched = ref<(string | number)[]>([])
const expanded = ref<(string | number)[]>([])
${treeSnippet}`

const lazyCode = `<MTreeSelect v-model="file" :items="folders" :load-children="loadFolder" label="File" leading-icon="folder_open" class="w-full max-w-md" />`
const lazyScript = `import { ref } from 'vue'
import { MTreeSelect, type TreeSelectItem } from '@m3ui-vue/m3ui-vue'

const file = ref<string | number | null>(null)
const folders: TreeSelectItem[] = [
  { value: '/home', label: 'home', icon: 'folder' },
  { value: '/usr', label: 'usr', icon: 'folder' },
  { value: '/README.md', label: 'README.md', icon: 'description', leaf: true },
]
// Called the first time a node opens; a spinner shows in its chevron meanwhile. [] makes it a leaf
async function loadFolder(item: TreeSelectItem): Promise<TreeSelectItem[]> {
  const res = await fetch(\`/api/files?path=\${encodeURIComponent(String(item.value))}\`)
  return res.json()
}`

const variantsCode = `<div class="grid w-full gap-4 sm:grid-cols-2">
  <MTreeSelect v-model="value" :items="departments" label="Filled" hint="Supporting text" />
  <MTreeSelect v-model="value" :items="departments" label="Outlined" variant="outlined" leading-icon="groups" />
  <MTreeSelect v-model="value" :items="departments" label="Tonal filled" tonal />
  <MTreeSelect v-model="value" :items="departments" label="Tonal outlined" variant="outlined" tonal />
  <MTreeSelect v-model="value" :items="departments" label="Label above" variant="outlined" label-position="above" />
  <MTreeSelect v-model="value" :items="departments" label="Error" error="Pick another team" />
  <MTreeSelect v-model="value" :items="departments" label="Disabled" disabled />
  <MTreeSelect v-model="value" :items="departments" label="Baseline menu" :expressive-menu="false" />
  <MTreeSelect v-model="value" :items="departments" label="Modal" mode="modal" searchable />
</div>`
const variantsScript = `import { ref } from 'vue'
import { MTreeSelect, type TreeSelectItem } from '@m3ui-vue/m3ui-vue'

const value = ref<string | number | null>('android')
${treeSnippet}`

const formCode = `<MForm class="flex w-full max-w-md flex-col gap-4" @submit="onSubmit">
  <MTreeSelect v-model="form.owner" name="owner" :items="departments" label="Owner team" required leaf-only />
  <MTreeSelect
    v-model="form.scope"
    name="scope"
    :items="departments"
    label="Visible to"
    multiple
    check-strategy="parent"
    :rules="[required('Share it with at least one team')]"
  />
  <div class="flex justify-end gap-2">
    <MButton type="reset" variant="text">Reset</MButton>
    <MButton type="submit">Save</MButton>
  </div>
  <p v-if="log" class="font-mono text-body-small text-on-surface-variant break-all">{{ log }}</p>
</MForm>`
const formScript = `import { ref } from 'vue'
import { MTreeSelect, MForm, MButton, required, type TreeSelectItem } from '@m3ui-vue/m3ui-vue'

const form = ref<{ owner: string | number | null; scope: (string | number)[] }>({ owner: null, scope: [] })
const log = ref('')
function onSubmit() { log.value = JSON.stringify(form.value) }
${treeSnippet}`

const treeSelectProps: PropDef[] = [
  { name: 'modelValue', type: 'TreeSelectValue | TreeSelectValue[] | null', description: "The selected node's value (v-model), or with multiple the array of checked values (see checkStrategy)" },
  { name: 'items', type: 'TreeSelectItem[]', description: 'The tree; see the type below. Values must be unique across the whole tree' },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Check several nodes: checkboxes with tri-state parents, chips in the field, v-model is an array' },
  { name: 'checkStrategy', type: "'child' | 'parent' | 'all'", default: "'child'", description: "With multiple: which values a fully checked branch puts in v-model. 'child': only the checked leaves, never a branch. 'parent': the branch alone, in place of its descendants (the topmost fully checked node). 'all': the branch and every node under it. A partly checked branch is never in the model; reading the model, a branch's value checks everything under it" },
  { name: 'leafOnly', type: 'boolean', default: 'false', description: 'Single choice: only leaves can be picked; a click (or Enter) on a branch opens or closes it' },
  { name: 'searchable', type: 'boolean', default: 'false', description: 'A search box in the list: keeps the matching nodes and their ancestors (opened), with the match in bold. A matching branch keeps its children reachable' },
  { name: 'searchPlaceholder', type: 'string', description: "Placeholder of the search box — defaults to the current locale's string" },
  { name: 'filter', type: '(item: TreeSelectItem, query: string) => boolean', description: 'Whether a node matches the search; default: its label contains the text, ignoring case' },
  { name: 'maxChips', type: 'number', default: '3', description: 'With multiple: max visible chips before "+N"' },
  { name: 'defaultExpandAll', type: 'boolean', default: 'false', description: 'Every branch starts expanded' },
  { name: 'expanded', type: 'TreeSelectValue[]', description: 'Values of the expanded nodes (v-model:expanded); leave it out to let the component keep them. Opening the list also opens the ancestors of the selected node(s)' },
  { name: 'loadChildren', type: '(item: TreeSelectItem) => Promise<TreeSelectItem[]>', description: "Loads a node's children the first time it opens, with a small spinner in its chevron meanwhile. A node without children can load some unless it's leaf; [] makes it a leaf. Search only sees what's loaded" },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'placeholder', type: 'string', description: 'Placeholder when nothing is selected' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Visual style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors()): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition)" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized)" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: 'Horizontal alignment of the label while it rests large in the empty box' },
  { name: 'expressiveMenu', type: 'boolean', default: 'true', description: "The list in M3 Expressive's look (16dp corners on surface-container-low, the selected node on tertiary-container with a check). false for the baseline menu" },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: 'Dropdown mode: docked (under the field) or modal (a dialog, keyboard included); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise' },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'A clear button that empties the selection' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'hint', type: 'string', description: 'Supporting text below the field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol shown before the value (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis)" },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'noResultsText', type: 'string', description: "Text when no node matches the search — defaults to the current locale's string" },
]

const treeSelectEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'TreeSelectValue | TreeSelectValue[] | null', description: "The new value: a node's value (null when cleared), or with multiple the checked values checkStrategy describes" },
  { name: 'update:expanded', payload: 'TreeSelectValue[]', description: 'The expanded nodes, when one opens or closes (not while searching: a search opens the ancestors of its matches on its own)' },
  { name: 'load', payload: '(item: TreeSelectItem, children: TreeSelectItem[])', description: 'loadChildren gave a node its children' },
  { name: 'blur', description: 'The focus left the field and its list is closed' },
]

const treeSelectSlots: SlotDef[] = [
  { name: 'label', scope: '{ item: TreeSelectItem, depth: number, query: string }', description: "A node's label in the list, instead of its text" },
  { name: 'no-results', description: 'Shown in the docked list when no node matches the search' },
  { name: 'leading', description: "Any content in the leading icon's place, instead of leading-icon" },
]

const treeSelectTypes: TypeDef[] = [
  {
    name: 'TreeSelectItem',
    description: 'A node of items',
    fields: [
      { name: 'value', type: 'string | number', required: true, description: 'Unique across the whole tree: what v-model holds' },
      { name: 'label', type: 'string', required: true, description: 'Text shown in the list, the field and the chips' },
      { name: 'children', type: 'TreeSelectItem[]', description: 'Child nodes' },
      { name: 'disabled', type: 'boolean', description: "Can't be picked or checked; a disabled branch disables everything under it (it still opens). Checking a parent leaves disabled descendants as they are" },
      { name: 'icon', type: 'string', description: 'Material Symbol shown before the label' },
      { name: 'leaf', type: 'boolean', description: 'With loadChildren: this node has nothing to load (no chevron)' },
    ],
  },
]

const keys: [string, string][] = [
  ['↓ / ↑ / Enter / Space', 'Opens the list on the selected node (its ancestors open), or the first one'],
  ['↓ / ↑', 'Moves the active node'],
  ['→', 'Opens a closed branch (loading its children if needed); on an open one, goes to its first child'],
  ['←', 'Closes an open branch; otherwise goes to the parent'],
  ['Home / End, Page Down / Page Up', 'First / last visible node, 10 down / up'],
  ['Letters', 'Without a search box: jump to the next visible node starting with what was typed. With one: they search'],
  ['Enter (Space without a search box)', 'Selects the node and closes; with multiple, checks or unchecks it and the list stays open'],
  ['Escape / Tab', 'Closes the list; focus goes back to the field'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTreeSelect</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A select field whose options are a tree: pick one node, or check several with tri-state parents. Search,
        lazy-loaded children and the whole select family's field (variants, validation, modal mode). Not an M3
        component: a plus built from M3's text field, menu and list, with MTree's expand motion.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Single choice"
      description="Any node can be picked; the chevron opens a branch. leaf-only makes branches open instead of being picked. Opening the list reveals the selected node."
      :code="singleCode"
      :script="singleScript"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTreeSelect v-model="single" :items="departments" label="Team" leading-icon="groups" clearable />
        <MTreeSelect v-model="leafOnly" :items="departments" label="Team (leaves only)" variant="outlined" leaf-only />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Multiple + checkStrategy"
      description="Checkboxes with tri-state parents; checking a branch checks everything under it (disabled nodes stay as they are). checkStrategy decides what a fully checked branch puts in v-model: child = only the leaves, parent = the branch alone, all = the branch and all its descendants. Switch it and check Web."
      :code="multipleCode"
      :script="multipleScript"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <MButton v-for="s in strategies" :key="s" :variant="strategy === s ? 'filled' : 'outlined'" size="sm" @click="strategy = s">{{ s }}</MButton>
        </div>
        <MTreeSelect v-model="team" :items="departments" :check-strategy="strategy" label="Teams" multiple clearable default-expand-all />
        <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(team) }}</code>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Searchable"
      description="The search keeps the matching nodes and their ancestors, opened, with the match in bold; the expansion you had comes back once the search is cleared. v-model:expanded follows the branches you open."
      :code="searchCode"
      :script="searchScript"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTreeSelect v-model="searched" v-model:expanded="expanded" :items="departments" label="Search teams" multiple searchable />
        <p class="text-body-small text-on-surface-variant">Expanded: {{ JSON.stringify(expanded) }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Lazy loading"
      description="loadChildren runs the first time a node opens, with a small spinner in its chevron; leaf marks a node with nothing to load. (This demo fakes an 800ms request.)"
      :code="lazyCode"
      :script="lazyScript"
    >
      <MTreeSelect v-model="file" :items="folders" :load-children="loadFolder" label="File" leading-icon="folder_open" class="w-full max-w-md" />
    </ComponentDemo>

    <ComponentDemo
      title="Variants"
      description="Every field option of the select family: filled, outlined, tonal, label positions, supporting text, error, disabled, the baseline menu and the modal list."
      :code="variantsCode"
      :script="variantsScript"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTreeSelect v-model="variantVal" :items="departments" label="Filled" hint="Supporting text" />
        <MTreeSelect v-model="variantVal" :items="departments" label="Outlined" variant="outlined" leading-icon="groups" />
        <MTreeSelect v-model="variantVal" :items="departments" label="Tonal filled" tonal />
        <MTreeSelect v-model="variantVal" :items="departments" label="Tonal outlined" variant="outlined" tonal />
        <MTreeSelect v-model="variantVal" :items="departments" label="Label above" variant="outlined" label-position="above" />
        <MTreeSelect v-model="variantVal" :items="departments" label="Error" error="Pick another team" />
        <MTreeSelect v-model="variantVal" :items="departments" label="Disabled" disabled />
        <MTreeSelect v-model="variantVal" :items="departments" label="Baseline menu" :expressive-menu="false" />
        <MTreeSelect v-model="variantVal" :items="departments" label="Modal" mode="modal" searchable />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MTreeSelect v-model=&quot;value&quot; :items=&quot;departments&quot; label=&quot;Auto&quot; mode=&quot;auto&quot; searchable />
</div>`"
      :script="`import { ref } from 'vue'
import { MTreeSelect } from '@m3ui-vue/m3ui-vue'

const value = ref<string | number | null>('android')
// departments: see the first example`"
    >
      <div class="w-full sm:w-80">
        <MTreeSelect v-model="autoModeVal" :items="departments" label="Auto" mode="auto" searchable />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="In a form"
      description="required and rules validate it like any field of an MForm (name is its key)."
      :code="formCode"
      :script="formScript"
    >
      <MForm class="flex w-full max-w-md flex-col gap-4" @submit="onSubmit">
        <MTreeSelect v-model="form.owner" name="owner" :items="departments" label="Owner team" required leaf-only />
        <MTreeSelect
          v-model="form.scope"
          name="scope"
          :items="departments"
          label="Visible to"
          multiple
          check-strategy="parent"
          :rules="[required('Share it with at least one team')]"
        />
        <div class="flex justify-end gap-2">
          <MButton type="reset" variant="text">Reset</MButton>
          <MButton type="submit">Save</MButton>
        </div>
        <p v-if="formLog" class="font-mono text-body-small text-on-surface-variant break-all">{{ formLog }}</p>
      </MForm>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <div class="overflow-hidden rounded-lg border border-outline-variant">
      <table class="w-full text-body-medium">
        <tbody>
          <tr v-for="[k, what] in keys" :key="k" class="border-b border-outline-variant last:border-0">
            <td class="w-72 px-4 py-2 font-mono text-label-large">{{ k }}</td>
            <td class="px-4 py-2 text-on-surface-variant">{{ what }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="treeSelectProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="treeSelectEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="treeSelectSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="treeSelectTypes" />

    <ComponentPager current="MTreeSelect" />
  </div>
</template>
