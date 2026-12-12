<script setup lang="ts">
import { ref } from 'vue'
import {
  MCascader, MForm, MButton, required, type CascaderOption, type CascaderModel, type CascaderCheckStrategy,
} from '@m3ui-vue/m3ui-vue'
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

// The options every demo uses
const places: CascaderOption[] = [
  {
    value: 'ar', label: 'Argentina', icon: 'flag', children: [
      { value: 'caba', label: 'CABA', children: [{ value: 'palermo', label: 'Palermo' }, { value: 'recoleta', label: 'Recoleta' }, { value: 'belgrano', label: 'Belgrano' }] },
      { value: 'cba', label: 'Córdoba', children: [{ value: 'capital', label: 'Capital' }, { value: 'carlos-paz', label: 'Villa Carlos Paz' }] },
      { value: 'mza', label: 'Mendoza', disabled: true, children: [{ value: 'godoy', label: 'Godoy Cruz' }] },
    ],
  },
  {
    value: 'uy', label: 'Uruguay', icon: 'flag', children: [
      { value: 'mvd', label: 'Montevideo', children: [{ value: 'pocitos', label: 'Pocitos' }, { value: 'carrasco', label: 'Carrasco' }] },
      { value: 'pde', label: 'Punta del Este' },
    ],
  },
  { value: 'cl', label: 'Chile', icon: 'flag', children: [{ value: 'scl', label: 'Santiago' }, { value: 'vap', label: 'Valparaíso' }] },
]

const basic = ref<CascaderModel>(['ar', 'caba', 'palermo'])
const lastOnly = ref<CascaderModel>(null)
const anyLevel = ref<CascaderModel>('uy')
const hovered = ref<CascaderModel>(null)

const strategy = ref<CascaderCheckStrategy>('child')
const strategies: CascaderCheckStrategy[] = ['child', 'parent', 'all']
const many = ref<CascaderModel>([['ar', 'caba', 'palermo'], ['ar', 'caba', 'recoleta'], ['uy', 'pde']])

const searched = ref<CascaderModel>(null)

// Lazy loading: categories fetched one level per call
const categories: CascaderOption[] = [
  { value: 'electronics', label: 'Electronics', icon: 'devices' },
  { value: 'home', label: 'Home', icon: 'chair' },
  { value: 'gift', label: 'Gift cards', icon: 'redeem', leaf: true },
]
async function loadCategory(option: CascaderOption): Promise<CascaderOption[]> {
  await new Promise((r) => setTimeout(r, 800))
  const depth = String(option.value).split('/').length
  if (depth >= 3) return []
  return ['New', 'Used', 'Refurbished'].map((label) => ({ value: `${option.value}/${label.toLowerCase()}`, label, leaf: depth === 2 }))
}
const category = ref<CascaderModel>(null)

const variantVal = ref<CascaderModel>(['uy', 'mvd', 'pocitos'])
const autoModeVal = ref<CascaderModel>(['uy', 'mvd', 'pocitos'])
const modalAreas = ref<CascaderModel>([])

const form = ref<{ shipTo: CascaderModel; zones: CascaderModel }>({ shipTo: null, zones: [] })
const formLog = ref('')
function onSubmit() { formLog.value = JSON.stringify(form.value) }

const optionsSnippet = `const places: CascaderOption[] = [
  {
    value: 'ar', label: 'Argentina', icon: 'flag', children: [
      { value: 'caba', label: 'CABA', children: [{ value: 'palermo', label: 'Palermo' }, { value: 'recoleta', label: 'Recoleta' }, { value: 'belgrano', label: 'Belgrano' }] },
      { value: 'cba', label: 'Córdoba', children: [{ value: 'capital', label: 'Capital' }, { value: 'carlos-paz', label: 'Villa Carlos Paz' }] },
      { value: 'mza', label: 'Mendoza', disabled: true, children: [{ value: 'godoy', label: 'Godoy Cruz' }] },
    ],
  },
  {
    value: 'uy', label: 'Uruguay', icon: 'flag', children: [
      { value: 'mvd', label: 'Montevideo', children: [{ value: 'pocitos', label: 'Pocitos' }, { value: 'carrasco', label: 'Carrasco' }] },
      { value: 'pde', label: 'Punta del Este' },
    ],
  },
  { value: 'cl', label: 'Chile', icon: 'flag', children: [{ value: 'scl', label: 'Santiago' }, { value: 'vap', label: 'Valparaíso' }] },
]`

const basicCode = `<div class="flex w-full max-w-md flex-col gap-2">
  <MCascader v-model="basic" :options="places" label="Neighborhood" leading-icon="location_on" clearable />
  <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(basic) }}</code>
</div>`
const basicScript = `import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const basic = ref<CascaderModel>(['ar', 'caba', 'palermo'])
${optionsSnippet}`

const changeCode = `<div class="grid w-full gap-4 sm:grid-cols-2">
  <div class="flex flex-col gap-2">
    <MCascader v-model="lastOnly" :options="places" label="City (value only)" :emit-path="false" :show-all-levels="false" />
    <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(lastOnly) }}</code>
  </div>
  <div class="flex flex-col gap-2">
    <MCascader v-model="anyLevel" :options="places" label="Region (any level)" variant="outlined" :emit-path="false" change-on-select separator=" › " />
    <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(anyLevel) }}</code>
  </div>
</div>`
const changeScript = `import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const lastOnly = ref<CascaderModel>(null)
const anyLevel = ref<CascaderModel>('uy')
${optionsSnippet}`

const hoverCode = `<MCascader v-model="hovered" :options="places" label="Hover to open" expand-trigger="hover" class="w-full max-w-md" />`
const hoverScript = `import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const hovered = ref<CascaderModel>(null)
${optionsSnippet}`

const multipleCode = `<div class="flex w-full flex-col gap-4">
  <div class="flex flex-wrap gap-2">
    <MButton v-for="s in strategies" :key="s" :variant="strategy === s ? 'filled' : 'outlined'" size="sm" @click="strategy = s">{{ s }}</MButton>
  </div>
  <MCascader v-model="many" :options="places" :check-strategy="strategy" label="Delivery areas" multiple clearable />
  <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(many) }}</code>
</div>`
const multipleScript = `import { ref } from 'vue'
import { MCascader, MButton, type CascaderOption, type CascaderModel, type CascaderCheckStrategy } from '@m3ui-vue/m3ui-vue'

const strategy = ref<CascaderCheckStrategy>('child')
const strategies: CascaderCheckStrategy[] = ['child', 'parent', 'all']
const many = ref<CascaderModel>([['ar', 'caba', 'palermo'], ['ar', 'caba', 'recoleta'], ['uy', 'pde']])
${optionsSnippet}`

const searchCode = `<MCascader v-model="searched" :options="places" label="Search a place" searchable clearable class="w-full max-w-md" />`
const searchScript = `import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const searched = ref<CascaderModel>(null)
${optionsSnippet}`

const lazyCode = `<MCascader v-model="category" :options="categories" :load-options="loadCategory" label="Category" leading-icon="category" class="w-full max-w-md" />`
const lazyScript = `import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const category = ref<CascaderModel>(null)
const categories: CascaderOption[] = [
  { value: 'electronics', label: 'Electronics', icon: 'devices' },
  { value: 'home', label: 'Home', icon: 'chair' },
  { value: 'gift', label: 'Gift cards', icon: 'redeem', leaf: true },
]
// Called the first time an option's column opens; a spinner shows in its row meanwhile. [] makes it a leaf
async function loadCategory(option: CascaderOption): Promise<CascaderOption[]> {
  const res = await fetch(\`/api/categories?parent=\${encodeURIComponent(String(option.value))}\`)
  return res.json()
}`

const variantsCode = `<div class="grid w-full gap-4 sm:grid-cols-2">
  <MCascader v-model="value" :options="places" label="Filled" hint="Supporting text" />
  <MCascader v-model="value" :options="places" label="Outlined" variant="outlined" leading-icon="location_on" />
  <MCascader v-model="value" :options="places" label="Tonal filled" tonal />
  <MCascader v-model="value" :options="places" label="Tonal outlined" variant="outlined" tonal />
  <MCascader v-model="value" :options="places" label="Label above" variant="outlined" label-position="above" />
  <MCascader v-model="value" :options="places" label="Error" error="We don't ship there yet" />
  <MCascader v-model="value" :options="places" label="Disabled" disabled />
  <MCascader v-model="value" :options="places" label="Baseline menu" :expressive-menu="false" />
  <MCascader v-model="value" :options="places" label="One level at a time" levels="single" />
  <MCascader v-model="value" :options="places" label="Modal" mode="modal" searchable />
  <MCascader v-model="areas" :options="places" label="Modal, multiple" mode="modal" multiple />
</div>`
const variantsScript = `import { ref } from 'vue'
import { MCascader, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const value = ref<CascaderModel>(['uy', 'mvd', 'pocitos'])
const areas = ref<CascaderModel>([])
${optionsSnippet}`

const formCode = `<MForm class="flex w-full max-w-md flex-col gap-4" @submit="onSubmit">
  <MCascader
    v-model="form.shipTo"
    name="shipTo"
    :options="places"
    label="Ship to"
    required
    :rules="[(v) => (Array.isArray(v) && v.length === 3) || 'Pick a neighborhood']"
  />
  <MCascader
    v-model="form.zones"
    name="zones"
    :options="places"
    label="Also deliver to"
    multiple
    check-strategy="parent"
    :rules="[required('Pick at least one zone')]"
  />
  <div class="flex justify-end gap-2">
    <MButton type="reset" variant="text">Reset</MButton>
    <MButton type="submit">Save</MButton>
  </div>
  <p v-if="log" class="font-mono text-body-small text-on-surface-variant break-all">{{ log }}</p>
</MForm>`
const formScript = `import { ref } from 'vue'
import { MCascader, MForm, MButton, required, type CascaderOption, type CascaderModel } from '@m3ui-vue/m3ui-vue'

const form = ref<{ shipTo: CascaderModel; zones: CascaderModel }>({ shipTo: null, zones: [] })
const log = ref('')
function onSubmit() { log.value = JSON.stringify(form.value) }
${optionsSnippet}`

const cascaderProps: PropDef[] = [
  { name: 'modelValue', type: 'CascaderModel', description: "The picked option's path of values (['ar', 'caba', 'palermo']), its value alone with emit-path=\"false\", or with multiple an array of those (see checkStrategy). null when empty" },
  { name: 'options', type: 'CascaderOption[]', description: 'The nested options; see the type below. Values must be unique among siblings (across the whole tree with emit-path="false")' },
  { name: 'emitPath', type: 'boolean', default: 'true', description: "v-model holds the whole path of values; false for only the picked option's value (the first option with that value wins when reading it)" },
  { name: 'separator', type: 'string', default: "' / '", description: 'Between the labels of a path: in the field, the chips and the search results' },
  { name: 'showAllLevels', type: 'boolean', default: 'true', description: "The field shows the whole path of labels; false for the picked option's label only" },
  { name: 'changeOnSelect', type: 'boolean', default: 'false', description: 'Single choice: any level can be picked. A click on a branch picks it and opens its column; the list closes on a leaf. Branches also show up in the search results' },
  { name: 'expandTrigger', type: "'click' | 'hover'", default: "'click'", description: "What opens a branch's column: a click, or hovering it with a mouse (touch always taps). Ignored while the levels show one at a time" },
  { name: 'multiple', type: 'boolean', default: 'false', description: 'Check several options: a checkbox per row (tri-state branches), chips in the field, v-model is an array. A click on a branch opens it; its checkbox (or Space) checks it' },
  { name: 'checkStrategy', type: "'child' | 'parent' | 'all'", default: "'child'", description: "With multiple: which values a fully checked branch puts in v-model. 'child': only the checked leaves. 'parent': the branch alone, in place of its descendants. 'all': the branch and everything under it. A partly checked branch is never in the model; reading the model, a branch checks everything under it" },
  { name: 'maxChips', type: 'number', default: '3', description: 'With multiple: max visible chips before "+N"' },
  { name: 'searchable', type: 'boolean', default: 'false', description: 'A search box in the list: typing lists every matching full path ("Argentina / CABA / Palermo") with the match in bold; picking one sets the path. Leaves only, unless changeOnSelect' },
  { name: 'searchPlaceholder', type: 'string', description: "Placeholder of the search box — defaults to the current locale's string" },
  { name: 'filter', type: '(path: CascaderOption[], query: string) => boolean', description: 'Whether a path matches the search; default: one of its labels contains the text, ignoring case' },
  { name: 'loadOptions', type: '(option: CascaderOption) => Promise<CascaderOption[]>', description: "Loads an option's children the first time its column opens, with a small spinner in its row meanwhile. An option without children can load some unless it's leaf; [] makes it a leaf. Search only sees what's loaded" },
  { name: 'levels', type: "'auto' | 'columns' | 'single'", default: "'auto'", description: "How the docked list shows the levels: columns side by side, or one at a time with a back row (sliding like MMenu's push submenus, swipe right to go back). 'auto': columns, one at a time in a compact window (under 600px). mode=\"modal\" is always one at a time" },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'placeholder', type: 'string', description: 'Placeholder when nothing is selected' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Visual style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors()): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition)" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized)" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: 'Horizontal alignment of the label while it rests large in the empty box' },
  { name: 'expressiveMenu', type: 'boolean', default: 'true', description: "The list in M3 Expressive's look (16dp corners on surface-container-low, the picked option on tertiary-container with a check, the active path on secondary-container). false for the baseline menu" },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: 'Dropdown mode: docked (under the field) or modal (a dialog showing one level at a time, keyboard included); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise' },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'A clear button that empties the selection' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). They see v-model as it is (the path, the value, or the array). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'hint', type: 'string', description: 'Supporting text below the field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol shown before the value (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis)" },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'noResultsText', type: 'string', description: "Text when no path matches the search — defaults to the current locale's string" },
]

const cascaderEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'CascaderModel', description: "The new value: the picked option's path (or value with emit-path=\"false\"; null when cleared), or with multiple the array checkStrategy describes" },
  { name: 'change', payload: '(value: CascaderModel, selectedOptions: CascaderOption[] | CascaderOption[][])', description: "With every change of value: the options behind it (the picked option's path of options, or with multiple one path per value)" },
  { name: 'load', payload: '(option: CascaderOption, children: CascaderOption[])', description: 'loadOptions gave an option its children' },
  { name: 'blur', description: 'The focus left the field and its list is closed' },
]

const cascaderSlots: SlotDef[] = [
  { name: 'option', scope: '{ option: CascaderOption, level: number }', description: "An option's label in its column, instead of its text (search results keep the path text)" },
  { name: 'no-results', description: 'Shown in the docked list when no path matches the search (or there are no options)' },
  { name: 'leading', description: "Any content in the leading icon's place, instead of leading-icon" },
]

const cascaderTypes: TypeDef[] = [
  {
    name: 'CascaderOption',
    description: 'An option of options',
    fields: [
      { name: 'value', type: 'string | number', required: true, description: 'What the path in v-model holds for it' },
      { name: 'label', type: 'string', required: true, description: 'Text shown in its column, the field and the chips' },
      { name: 'children', type: 'CascaderOption[]', description: 'The options of the next level' },
      { name: 'disabled', type: 'boolean', description: "Can't be picked, checked or opened. Checking a parent leaves disabled descendants as they are" },
      { name: 'icon', type: 'string', description: 'Material Symbol shown before the label' },
      { name: 'leaf', type: 'boolean', description: 'With loadOptions: this option has nothing to load (no chevron)' },
    ],
  },
]

const keys: [string, string][] = [
  ['↓ / ↑ / Enter / Space', 'Opens the list on the selected option, in its column (or on the first one)'],
  ['↓ / ↑', 'Moves in the column; the next column shows the active option\'s children'],
  ['→ (Enter on a branch)', 'Opens the next column (loading it first if needed) and moves into it. Right to left: ←'],
  ['←', 'Back to the parent column. Right to left: →'],
  ['Home / End, Page Down / Page Up', 'First / last option of the column, 10 down / up'],
  ['Letters', 'Without a search box: jump to the next option of the column starting with what was typed. With one: they search'],
  ['Enter', 'Picks a leaf and closes (with changeOnSelect, also picks a branch); with multiple, checks a leaf'],
  ['Space (multiple)', 'Checks or unchecks the active option, branches included'],
  ['Escape / Tab', 'Closes the list; focus goes back to the field'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCascader</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A cascading select: nested options picked level by level, one column per level side by side (country, then
        province, then city). The value is the path. Change on select, hover to open, multiple with tri-state
        checkboxes, a search across every path and lazy-loaded levels, with the whole select family's field (variants,
        validation, modal mode). Where the columns don't fit, it goes one level at a time. Not an M3 component: a plus
        built from M3's text field and menus, with the menus' shared-axis motion between levels.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Path"
      description="A click on an option with children opens its column; a click on a leaf picks the whole path. The field shows the labels joined by the separator, and opening the list shows the picked path highlighted."
      :code="basicCode"
      :script="basicScript"
    >
      <div class="flex w-full max-w-md flex-col gap-2">
        <MCascader v-model="basic" :options="places" label="Neighborhood" leading-icon="location_on" clearable />
        <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(basic) }}</code>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="emitPath and changeOnSelect"
      description="emit-path=&quot;false&quot; keeps only the last value in v-model, and show-all-levels=&quot;false&quot; shows only the last label. change-on-select lets any level be picked: a click on a branch picks it and opens its column."
      :code="changeCode"
      :script="changeScript"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <div class="flex flex-col gap-2">
          <MCascader v-model="lastOnly" :options="places" label="City (value only)" :emit-path="false" :show-all-levels="false" />
          <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(lastOnly) }}</code>
        </div>
        <div class="flex flex-col gap-2">
          <MCascader v-model="anyLevel" :options="places" label="Region (any level)" variant="outlined" :emit-path="false" change-on-select separator=" › " />
          <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(anyLevel) }}</code>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Hover to open"
      description="expand-trigger=&quot;hover&quot; opens a branch's column as the mouse passes over it; a click still picks. Touch keeps tapping."
      :code="hoverCode"
      :script="hoverScript"
    >
      <MCascader v-model="hovered" :options="places" label="Hover to open" expand-trigger="hover" class="w-full max-w-md" />
    </ComponentDemo>

    <ComponentDemo
      title="Multiple + checkStrategy"
      description="A checkbox per row with tri-state branches: checking a branch checks everything under it (disabled options stay as they are); a click on the row opens it. Chips show the paths, +N beyond max-chips. Switch the strategy and check CABA."
      :code="multipleCode"
      :script="multipleScript"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <MButton v-for="s in strategies" :key="s" :variant="strategy === s ? 'filled' : 'outlined'" size="sm" @click="strategy = s">{{ s }}</MButton>
        </div>
        <MCascader v-model="many" :options="places" :check-strategy="strategy" label="Delivery areas" multiple clearable />
        <code class="text-body-small text-on-surface-variant">{{ JSON.stringify(many) }}</code>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Searchable"
      description="Typing in the search box lists every matching full path, the match in bold; picking one sets the path. Try &quot;ca&quot; or &quot;pocitos&quot;."
      :code="searchCode"
      :script="searchScript"
    >
      <MCascader v-model="searched" :options="places" label="Search a place" searchable clearable class="w-full max-w-md" />
    </ComponentDemo>

    <ComponentDemo
      title="Lazy loading"
      description="load-options runs the first time an option's column opens, with a small spinner in its row; leaf marks an option with nothing to load. (This demo fakes an 800ms request.)"
      :code="lazyCode"
      :script="lazyScript"
    >
      <MCascader v-model="category" :options="categories" :load-options="loadCategory" label="Category" leading-icon="category" class="w-full max-w-md" />
    </ComponentDemo>

    <ComponentDemo
      title="Variants and modal"
      description="Every field option of the select family, the baseline menu, levels=&quot;single&quot; (what a compact window gets on its own) and the modal list, which always shows one level at a time with a back row."
      :code="variantsCode"
      :script="variantsScript"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MCascader v-model="variantVal" :options="places" label="Filled" hint="Supporting text" />
        <MCascader v-model="variantVal" :options="places" label="Outlined" variant="outlined" leading-icon="location_on" />
        <MCascader v-model="variantVal" :options="places" label="Tonal filled" tonal />
        <MCascader v-model="variantVal" :options="places" label="Tonal outlined" variant="outlined" tonal />
        <MCascader v-model="variantVal" :options="places" label="Label above" variant="outlined" label-position="above" />
        <MCascader v-model="variantVal" :options="places" label="Error" error="We don't ship there yet" />
        <MCascader v-model="variantVal" :options="places" label="Disabled" disabled />
        <MCascader v-model="variantVal" :options="places" label="Baseline menu" :expressive-menu="false" />
        <MCascader v-model="variantVal" :options="places" label="One level at a time" levels="single" />
        <MCascader v-model="variantVal" :options="places" label="Modal" mode="modal" searchable />
        <MCascader v-model="modalAreas" :options="places" label="Modal, multiple" mode="modal" multiple />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MCascader v-model=&quot;value&quot; :options=&quot;places&quot; label=&quot;Auto&quot; mode=&quot;auto&quot; searchable />
</div>`"
      :script="`import { ref } from 'vue'
import { MCascader } from '@m3ui-vue/m3ui-vue'
import type { CascaderModel } from '@m3ui-vue/m3ui-vue'

const value = ref<CascaderModel>(['uy', 'mvd', 'pocitos'])
// places: see the first example`"
    >
      <div class="w-full sm:w-80">
        <MCascader v-model="autoModeVal" :options="places" label="Auto" mode="auto" searchable />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="In a form"
      description="required and rules validate it like any field of an MForm (name is its key); rules see v-model as it is, the path here."
      :code="formCode"
      :script="formScript"
    >
      <MForm class="flex w-full max-w-md flex-col gap-4" @submit="onSubmit">
        <MCascader
          v-model="form.shipTo"
          name="shipTo"
          :options="places"
          label="Ship to"
          required
          :rules="[(v: unknown) => (Array.isArray(v) && v.length === 3) || 'Pick a neighborhood']"
        />
        <MCascader
          v-model="form.zones"
          name="zones"
          :options="places"
          label="Also deliver to"
          multiple
          check-strategy="parent"
          :rules="[required('Pick at least one zone')]"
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
    <p class="mt-3 text-body-medium text-on-surface-variant">
      The field is a combobox and each column a listbox named after the option that opened it; the focus stays on the
      field (aria-activedescendant). Listboxes rather than a tree: a tree reads children right after their parent, and
      the columns put them in another list.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="cascaderProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="cascaderEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="cascaderSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="cascaderTypes" />

    <ComponentPager current="MCascader" />
  </div>
</template>
