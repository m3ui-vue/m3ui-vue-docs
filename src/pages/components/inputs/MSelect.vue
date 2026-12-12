<script setup lang="ts">
import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref<string | null>('apple')
const tonalOpts = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]
const selectVal = ref<unknown>(null)
const autoModeVal = ref<unknown>(null)
const selectOptions = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
  { label: 'Disabled', value: 'd', disabled: true },
]

const objectSelectVal = ref<unknown>(null)
const objectOptions = [
  { label: 'United States', value: { code: 'US', region: 'Americas' } },
  { label: 'Germany', value: { code: 'DE', region: 'Europe' } },
  { label: 'Japan', value: { code: 'JP', region: 'Asia' } },
  { label: 'Brazil', value: { code: 'BR', region: 'Americas' } },
]

const selectClearable = ref<unknown>('a')
const selectRequired = ref<unknown>(null)

const selectProps: PropDef[] = [
  { name: 'modelValue', type: 'unknown', description: 'Selected value (any type — v-model)' },
  { name: 'options', type: 'SelectOption[]', description: 'See the type below' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'placeholder', type: 'string', description: 'Placeholder when no value selected' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Visual style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors(), the Expressive text field samples): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box. Can be set for the whole app with createM3UI's defaults or expressive (Setup › Global defaults)." },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition): inside the box, cut into the outlined border, or above the box, always small, 4dp over it" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized), so the placeholder shows next to it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small: floated (inside the box or on the outlined border, where it's centered between the 16dp paddings), always minimized, or above the box (Compose's TextFieldLabelPosition minimizedAlignment / Above(alignment))" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty, unfocused box (Compose's expandedAlignment)" },
  { name: 'prefix', type: 'string', default: '—', description: "Text before the value, e.g. www. or $ (Compose's prefix). Shown while the field is focused or has a value (always with the label above or always minimized), fading in. Single-line fields only" },
  { name: 'suffix', type: 'string', default: '—', description: "Text after the value, e.g. .com or kg (Compose's suffix); shown like prefix. Single-line fields only" },
  { name: 'expressiveMenu', type: 'boolean', default: 'true', description: "The docked list in M3 Expressive's look (Compose's ExposedDropdownMenuSample): 16dp corners on surface-container-low, options shaped by their place (rounder at the ends), the selected ones 12dp all round on tertiary-container with a check. false for the baseline menu (4dp corners, flat rows)" },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: 'Dropdown mode: docked (inline) or modal (dialog); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the select' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'hint', type: 'string', description: 'Hint text below the field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol shown before the trigger (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis, as MIcon's filled); Compose's samples use Icons.Filled" },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button to reset the selection' },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'noResultsText', type: 'string', description: "Text shown when options is empty — defaults to the current locale's string" },
]

const selectTypes: TypeDef[] = [
  {
    name: 'SelectOption',
    description: 'Also used by MAutocomplete',
    fields: [
      { name: 'label', type: 'string', required: true, description: 'Text shown in the trigger and the list' },
      { name: 'value', type: 'unknown', required: true, description: 'Any type — comparison uses deep equality (JSON.stringify) for objects, === otherwise' },
      { name: 'disabled', type: 'boolean', description: 'Disables the option' },
    ],
  },
]

// Keyboard of the docked list (select-only combobox: the field keeps the focus)
const keys: [string, string][] = [
  ['↓ / ↑ / Enter / Space', 'Opens the list on the selected option (or the first one)'],
  ['↓ / ↑', 'Moves the active option, skipping disabled ones; the value only changes on Enter'],
  ['Home / End', 'First / last option'],
  ['Page Down / Page Up', '10 options down / up'],
  ['Letters', 'Jumps to the next option starting with what was typed (opens the list when closed)'],
  ['Enter / Space / Alt + ↑', 'Picks the active option and closes'],
  ['Escape / Tab', 'Closes without a change'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSelect</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A single-value dropdown select, docked or as a modal dialog on smaller screens.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Basic"
      description="Single-value dropdown select."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MSelect v-model=&quot;selectVal&quot; :options=&quot;selectOptions&quot; label=&quot;Filled&quot; leading-icon=&quot;list&quot; />
  <MSelect v-model=&quot;selectVal&quot; :options=&quot;selectOptions&quot; label=&quot;Outlined&quot; variant=&quot;outlined&quot; leading-icon=&quot;list&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const selectVal = ref<unknown>(null)
const selectOptions = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
  { label: 'Disabled', value: 'd', disabled: true },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MSelect v-model="selectVal" :options="selectOptions" label="Filled" leading-icon="list" />
        <MSelect v-model="selectVal" :options="selectOptions" label="Outlined" variant="outlined" leading-icon="list" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the field M3 Expressive's look, as MTextField's (Compose's roundedShape and tonalColors()): 12dp corners, a filled field on surface-container with no indicator line, an outlined one with a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MSelect v-model=&quot;tonalSel&quot; :options=&quot;tonalOpts&quot; label=&quot;Label&quot; tonal />
  <MSelect v-model=&quot;tonalSel&quot; :options=&quot;tonalOpts&quot; label=&quot;Label&quot; variant=&quot;outlined&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<string | null>('apple')
const tonalOpts = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MSelect v-model="tonalSel" :options="tonalOpts" label="Label" tonal />
        <MSelect v-model="tonalSel" :options="tonalOpts" label="Label" variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive Menu"
      description="By default the list opens in M3 Expressive's look, as in Compose's ExposedDropdownMenuSample: a 16dp box on surface-container-low whose options are shaped by their place, the selected one rounded all round on tertiary-container with a check. :expressive-menu=&quot;false&quot; keeps the baseline menu (4dp corners, flat rows)."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MSelect v-model=&quot;fruit&quot; :options=&quot;options&quot; label=&quot;Expressive (default)&quot; />
  <MSelect v-model=&quot;fruit&quot; :options=&quot;options&quot; label=&quot;Baseline&quot; :expressive-menu=&quot;false&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const fruit = ref<string | null>('apple')
const options = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MSelect v-model="tonalSel" :options="tonalOpts" label="Expressive (default)" />
        <MSelect v-model="tonalSel" :options="tonalOpts" label="Baseline" :expressive-menu="false" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Object Values"
      description="Values can be any type — objects, arrays, booleans, etc."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MSelect v-model=&quot;selected&quot; :options=&quot;objectOptions&quot; label=&quot;Country&quot; variant=&quot;outlined&quot; leading-icon=&quot;public&quot; />
  <div v-if=&quot;selected&quot; class=&quot;flex items-center text-body-medium text-on-surface-variant&quot;>
    Selected: <code class=&quot;ms-2 rounded bg-surface-container-high px-2 py-1 text-primary&quot;>{{ JSON.stringify(selected) }}</code>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const selected = ref<unknown>(null)
const objectOptions = [
  { label: 'United States', value: { code: 'US', region: 'Americas' } },
  { label: 'Germany', value: { code: 'DE', region: 'Europe' } },
  { label: 'Japan', value: { code: 'JP', region: 'Asia' } },
  { label: 'Brazil', value: { code: 'BR', region: 'Americas' } },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MSelect v-model="objectSelectVal" :options="objectOptions" label="Country" variant="outlined" leading-icon="public" />
        <div v-if="objectSelectVal" class="flex items-center text-body-medium text-on-surface-variant">
          Selected: <code class="ms-2 rounded bg-surface-container-high px-2 py-1 text-primary">{{ JSON.stringify(objectSelectVal) }}</code>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Clearable & Required"
      description="clearable adds a reset button; required adds an asterisk to the label."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MSelect v-model=&quot;selectClearable&quot; :options=&quot;options&quot; label=&quot;Filled&quot; :clearable=&quot;true&quot; leading-icon=&quot;list&quot; />
  <MSelect v-model=&quot;selectRequired&quot; :options=&quot;options&quot; label=&quot;Required&quot; :required=&quot;true&quot; variant=&quot;outlined&quot; leading-icon=&quot;list&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
  { label: 'Disabled', value: 'd', disabled: true },
]
const selectClearable = ref<unknown>('a')
const selectRequired = ref<unknown>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MSelect v-model="selectClearable" :options="selectOptions" label="Filled" :clearable="true" leading-icon="list" />
        <MSelect v-model="selectRequired" :options="selectOptions" label="Required" :required="true" variant="outlined" leading-icon="list" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal mode"
      description="Opens the options in a dialog instead of a dropdown. Useful for mobile or long option lists."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Modal Filled&quot; mode=&quot;modal&quot; leading-icon=&quot;list&quot; />
  <MSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Modal Outlined&quot; mode=&quot;modal&quot; variant=&quot;outlined&quot; leading-icon=&quot;list&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const val = ref<unknown>(null)
const options = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
  { label: 'Disabled', value: 'd', disabled: true },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MSelect v-model="selectVal" :options="selectOptions" label="Modal Filled" mode="modal" leading-icon="list" />
        <MSelect v-model="selectVal" :options="selectOptions" label="Modal Outlined" mode="modal" variant="outlined" leading-icon="list" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Auto&quot; mode=&quot;auto&quot; leading-icon=&quot;list&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSelect } from '@m3ui-vue/m3ui-vue'

const val = ref<unknown>(null)
const options = [
  { label: 'Option A', value: 'a' },
  { label: 'Option B', value: 'b' },
  { label: 'Option C', value: 'c' },
]`"
    >
      <div class="w-full sm:w-80">
        <MSelect v-model="autoModeVal" :options="selectOptions" label="Auto" mode="auto" leading-icon="list" />
      </div>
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
    <PropsTable :props="selectProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="selectTypes" />

    <ComponentPager current="MSelect" />
  </div>
</template>
