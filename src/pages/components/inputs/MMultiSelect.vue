<script setup lang="ts">
import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref<string[]>(['apple'])
const tonalOpts = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]
const multiVal = ref<unknown[]>([])
const autoModeVal = ref<unknown[]>([])
const multiOptions = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Angular', value: 'angular' },
  { label: 'Solid', value: 'solid' },
  { label: 'Qwik', value: 'qwik' },
  { label: 'Preact', value: 'preact' },
  { label: 'Lit', value: 'lit' },
  { label: 'Ember', value: 'ember' },
  { label: 'Alpine.js', value: 'alpinejs' },
  { label: 'Astro', value: 'astro' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'nextjs' },
  { label: 'SvelteKit', value: 'sveltekit' },
  { label: 'Remix', value: 'remix' },
]

const multiObjectVal = ref<unknown[]>([])
const multiObjectOptions = [
  { label: 'Read', value: { id: 1, scope: 'read' } },
  { label: 'Write', value: { id: 2, scope: 'write' } },
  { label: 'Delete', value: { id: 3, scope: 'delete' } },
  { label: 'Admin', value: { id: 4, scope: 'admin' } },
]

const multiClearable = ref<unknown[]>(['vue', 'svelte'])
const multiHideVal = ref<unknown[]>([])
const multiRequired = ref<unknown[]>([])

const multiSelectProps: PropDef[] = [
  { name: 'modelValue', type: 'unknown[]', description: 'Selected values (any type — v-model)' },
  { name: 'options', type: 'MultiSelectOption[]', description: 'See the type below' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'placeholder', type: 'string', description: 'Placeholder when nothing selected' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Visual style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors(), the Expressive text field samples): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition): inside the box, cut into the outlined border, or above the box, always small, 4dp over it" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized), so the placeholder shows next to it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small: floated (inside the box or on the outlined border, where it's centered between the 16dp paddings), always minimized, or above the box (Compose's TextFieldLabelPosition minimizedAlignment / Above(alignment))" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty, unfocused box (Compose's expandedAlignment)" },
  { name: 'expressiveMenu', type: 'boolean', default: 'true', description: "The docked list in M3 Expressive's look (Compose's ExposedDropdownMenuSample): 16dp corners on surface-container-low, options shaped by their place (rounder at the ends), the selected ones 12dp all round on tertiary-container with a check (instead of a checkbox). false for the baseline menu (4dp corners, flat rows, checkboxes)" },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: 'Dropdown mode: docked (inline) or modal (dialog); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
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
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'searchable', type: 'boolean', default: 'true', description: 'Show search in dropdown' },
  { name: 'maxChips', type: 'number', default: '3', description: 'Max visible chips before "+N"' },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button to reset all selections' },
  { name: 'searchPlaceholder', type: 'string', description: "Placeholder for search input in dropdown — defaults to the current locale's string" },
  { name: 'noResultsText', type: 'string', description: "Text when no options match search — defaults to the current locale's string" },
  { name: 'hideSelected', type: 'boolean', default: 'false', description: 'Remove already-selected options from the dropdown' },
]

const multiSelectSlots: SlotDef[] = [
  { name: 'no-results', description: 'Custom content shown in the dropdown when no options match the search query' },
]

const multiSelectTypes: TypeDef[] = [
  {
    name: 'MultiSelectOption',
    description: 'Also used by MMultiAutocomplete',
    fields: [
      { name: 'label', type: 'string', required: true, description: 'Text shown in the chip and the list' },
      { name: 'value', type: 'unknown', required: true, description: 'Any type — comparison uses deep equality (JSON.stringify) for objects, === otherwise' },
      { name: 'disabled', type: 'boolean', description: 'Disables the option' },
    ],
  },
]

// Keyboard of the docked list
const keys: [string, string][] = [
  ['↓ / ↑ / Enter / Space', 'Opens the list (with searchable, the search box takes the focus)'],
  ['↓ / ↑', 'Moves the active option, skipping disabled ones'],
  ['Enter (Space without a search box)', 'Checks or unchecks the active option; the list stays open'],
  ['Home / End, Page Down / Page Up', 'First / last option, 10 down / up (without a search box)'],
  ['Letters', 'Without a search box: jump to the next option starting with what was typed. With one: they search'],
  ['Escape / Tab', 'Closes the list; focus goes back to the field'],
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMultiSelect</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Select multiple values with removable chips and an optional in-dropdown search.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Multi Select"
      description="Select multiple values with chips and search."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MMultiSelect v-model=&quot;values&quot; :options=&quot;frameworks&quot; label=&quot;Frameworks&quot; leading-icon=&quot;code&quot; />
  <MMultiSelect v-model=&quot;values&quot; :options=&quot;frameworks&quot; label=&quot;Outlined&quot; variant=&quot;outlined&quot; leading-icon=&quot;code&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const values = ref<unknown[]>([])
const frameworks = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Angular', value: 'angular' },
  { label: 'Solid', value: 'solid' },
  { label: 'Qwik', value: 'qwik' },
  { label: 'Preact', value: 'preact' },
  { label: 'Lit', value: 'lit' },
  { label: 'Ember', value: 'ember' },
  { label: 'Alpine.js', value: 'alpinejs' },
  { label: 'Astro', value: 'astro' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'nextjs' },
  { label: 'SvelteKit', value: 'sveltekit' },
  { label: 'Remix', value: 'remix' },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMultiSelect v-model="multiVal" :options="multiOptions" label="Frameworks" leading-icon="code" />
        <MMultiSelect v-model="multiVal" :options="multiOptions" label="Outlined" variant="outlined" leading-icon="code" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the field M3 Expressive's look, as MTextField's (Compose's roundedShape and tonalColors()): 12dp corners, a filled field on surface-container with no indicator line, an outlined one with a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MMultiSelect v-model=&quot;tonalSel&quot; :options=&quot;tonalOpts&quot; label=&quot;Label&quot; tonal />
  <MMultiSelect v-model=&quot;tonalSel&quot; :options=&quot;tonalOpts&quot; label=&quot;Label&quot; variant=&quot;outlined&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<string[]>(['apple'])
const tonalOpts = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MMultiSelect v-model="tonalSel" :options="tonalOpts" label="Label" tonal />
        <MMultiSelect v-model="tonalSel" :options="tonalOpts" label="Label" variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Object Values"
      description="Values can be any type — objects, booleans, etc. Useful for permissions, roles, or complex data."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MMultiSelect v-model=&quot;selected&quot; :options=&quot;multiObjectOptions&quot; label=&quot;Permissions&quot; variant=&quot;outlined&quot; leading-icon=&quot;shield&quot; />
  <div v-if=&quot;selected.length&quot; class=&quot;flex items-start text-body-medium text-on-surface-variant&quot;>
    <code class=&quot;rounded bg-surface-container-high px-2 py-1 text-primary text-body-small&quot;>{{ JSON.stringify(selected, null, 2) }}</code>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const selected = ref<unknown[]>([])
const multiObjectOptions = [
  { label: 'Read', value: { id: 1, scope: 'read' } },
  { label: 'Write', value: { id: 2, scope: 'write' } },
  { label: 'Delete', value: { id: 3, scope: 'delete' } },
  { label: 'Admin', value: { id: 4, scope: 'admin' } },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMultiSelect v-model="multiObjectVal" :options="multiObjectOptions" label="Permissions" variant="outlined" leading-icon="shield" />
        <div v-if="multiObjectVal.length" class="flex items-start text-body-medium text-on-surface-variant">
          <code class="rounded bg-surface-container-high px-2 py-1 text-primary text-body-small">{{ JSON.stringify(multiObjectVal, null, 2) }}</code>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Clearable & Required"
      description="clearable resets all selections at once; required adds an asterisk to the label."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MMultiSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Filled&quot; :clearable=&quot;true&quot; leading-icon=&quot;code&quot; />
  <MMultiSelect v-model=&quot;multiRequired&quot; :options=&quot;options&quot; label=&quot;Required&quot; :required=&quot;true&quot; variant=&quot;outlined&quot; leading-icon=&quot;code&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Angular', value: 'angular' },
  { label: 'Solid', value: 'solid' },
  { label: 'Qwik', value: 'qwik' },
  { label: 'Preact', value: 'preact' },
  { label: 'Lit', value: 'lit' },
  { label: 'Ember', value: 'ember' },
  { label: 'Alpine.js', value: 'alpinejs' },
  { label: 'Astro', value: 'astro' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'nextjs' },
  { label: 'SvelteKit', value: 'sveltekit' },
  { label: 'Remix', value: 'remix' },
]
const val = ref<unknown[]>(['vue', 'svelte'])
const multiRequired = ref<unknown[]>([])`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMultiSelect v-model="multiClearable" :options="multiOptions" label="Filled" :clearable="true" leading-icon="code" />
        <MMultiSelect v-model="multiRequired" :options="multiOptions" label="Required" :required="true" variant="outlined" leading-icon="code" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Hide Selected"
      description="Already-picked options disappear from the dropdown."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MMultiSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Frameworks&quot; leading-icon=&quot;code&quot; :hide-selected=&quot;true&quot; :clearable=&quot;true&quot; />
  <MMultiSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Outlined&quot; leading-icon=&quot;code&quot; variant=&quot;outlined&quot; :hide-selected=&quot;true&quot; :clearable=&quot;true&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Angular', value: 'angular' },
  { label: 'Solid', value: 'solid' },
  { label: 'Qwik', value: 'qwik' },
  { label: 'Preact', value: 'preact' },
  { label: 'Lit', value: 'lit' },
  { label: 'Ember', value: 'ember' },
  { label: 'Alpine.js', value: 'alpinejs' },
  { label: 'Astro', value: 'astro' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'nextjs' },
  { label: 'SvelteKit', value: 'sveltekit' },
  { label: 'Remix', value: 'remix' },
]
const val = ref<unknown[]>([])`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMultiSelect v-model="multiHideVal" :options="multiOptions" label="Frameworks" leading-icon="code" :hide-selected="true" :clearable="true" />
        <MMultiSelect v-model="multiHideVal" :options="multiOptions" label="Outlined" leading-icon="code" variant="outlined" :hide-selected="true" :clearable="true" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal mode"
      description="Opens the options in a dialog instead of a dropdown."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MMultiSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Modal Filled&quot; mode=&quot;modal&quot; leading-icon=&quot;code&quot; />
  <MMultiSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Modal Outlined&quot; mode=&quot;modal&quot; variant=&quot;outlined&quot; leading-icon=&quot;code&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const val = ref<unknown[]>([])
const options = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  { label: 'Angular', value: 'angular' },
  { label: 'Solid', value: 'solid' },
  { label: 'Qwik', value: 'qwik' },
  { label: 'Preact', value: 'preact' },
  { label: 'Lit', value: 'lit' },
  { label: 'Ember', value: 'ember' },
  { label: 'Alpine.js', value: 'alpinejs' },
  { label: 'Astro', value: 'astro' },
  { label: 'Nuxt', value: 'nuxt' },
  { label: 'Next.js', value: 'nextjs' },
  { label: 'SvelteKit', value: 'sveltekit' },
  { label: 'Remix', value: 'remix' },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMultiSelect v-model="multiVal" :options="multiOptions" label="Modal Filled" mode="modal" leading-icon="code" />
        <MMultiSelect v-model="multiVal" :options="multiOptions" label="Modal Outlined" mode="modal" variant="outlined" leading-icon="code" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MMultiSelect v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Auto&quot; mode=&quot;auto&quot; leading-icon=&quot;code&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MMultiSelect } from '@m3ui-vue/m3ui-vue'

const val = ref<unknown[]>([])
const options = [
  { label: 'Vue', value: 'vue' },
  { label: 'React', value: 'react' },
  { label: 'Svelte', value: 'svelte' },
  // …
]`"
    >
      <div class="w-full sm:w-80">
        <MMultiSelect v-model="autoModeVal" :options="multiOptions" label="Auto" mode="auto" leading-icon="code" />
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
    <PropsTable :props="multiSelectProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="multiSelectSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="multiSelectTypes" />

    <ComponentPager current="MMultiSelect" />
  </div>
</template>
