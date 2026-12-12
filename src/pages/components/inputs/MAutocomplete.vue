<script setup lang="ts">
import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref<string | null>(null)
const tonalOpts = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]
const autoVal = ref<unknown>(null)
const autoModeVal = ref<unknown>(null)
const autoOptions = [
  { label: 'Argentina', value: 'ar' },
  { label: 'Australia', value: 'au' },
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: 'France', value: 'fr' },
  { label: 'Germany', value: 'de' },
  { label: 'Japan', value: 'jp' },
  { label: 'Mexico', value: 'mx' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'United States', value: 'us' },
]
const autoDebounceLog = ref('')
function onAutoDebounced(v: string) { autoDebounceLog.value = `@debounced: "${v}"` }
const autoRequired = ref<unknown>(null)
const customFruit = ref<unknown>(null)

const autocompleteProps: PropDef[] = [
  { name: 'modelValue', type: 'unknown', description: 'Selected value (v-model)' },
  { name: 'options', type: 'SelectOption[]', description: 'See the type below' },
  { name: 'label', type: 'string', description: 'Floating label text' },
  { name: 'placeholder', type: 'string', description: 'Input placeholder' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Field style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors(), the Expressive text field samples): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition): inside the box, cut into the outlined border, or above the box, always small, 4dp over it" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized), so the placeholder shows next to it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small: floated (inside the box or on the outlined border, where it's centered between the 16dp paddings), always minimized, or above the box (Compose's TextFieldLabelPosition minimizedAlignment / Above(alignment))" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty, unfocused box (Compose's expandedAlignment)" },
  { name: 'prefix', type: 'string', default: '—', description: "Text before the value, e.g. www. or $ (Compose's prefix). Shown while the field is focused or has a value (always with the label above or always minimized), fading in. Single-line fields only" },
  { name: 'suffix', type: 'string', default: '—', description: "Text after the value, e.g. .com or kg (Compose's suffix); shown like prefix. Single-line fields only" },
  { name: 'expressiveMenu', type: 'boolean', default: 'true', description: "The docked list in M3 Expressive's look (Compose's ExposedDropdownMenuSample): 16dp corners on surface-container-low, options shaped by their place (rounder at the ends), the selected ones 12dp all round on tertiary-container with a check. false for the baseline menu (4dp corners, flat rows)" },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: 'Dropdown mode: docked (inline) or modal (dialog); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'hint', type: 'string', description: 'Helper text below field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol icon name (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis, as MIcon's filled); Compose's samples use Icons.Filled" },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'noResultsText', type: 'string', default: "'No results'", description: 'Text when no options match' },
  { name: 'debounce', type: 'number', default: '0', description: 'Delay (ms) before filtering and firing @debounced. Selection is always instant' },
  { name: 'allowCustom', type: 'boolean', default: 'false', description: "Free text (Compose's editable exposed dropdown menu): what the user types is the value, sent through v-model on every keystroke, and the list only suggests options that match it, hiding when none does. Picking one still gives its value; Enter with nothing highlighted keeps the text. Always the docked list (mode is ignored)" },
]

const autocompleteEvents: EventDef[] = [
  { name: 'blur', payload: '—', description: "Focus left the field (its buttons and popup included): wire vee-validate's handleBlur or Vuelidate's $touch here" },
  { name: 'update:modelValue', payload: 'unknown', description: 'Emitted on selection — powers v-model' },
  { name: 'debounced', payload: 'string', description: 'Emitted debounce ms after the user stops typing the search query (only when debounce > 0)' },
]

const autocompleteTypes: TypeDef[] = [
  {
    name: 'SelectOption',
    description: 'Also used by MSelect',
    fields: [
      { name: 'label', type: 'string', required: true, description: 'Text shown in the input and the list' },
      { name: 'value', type: 'unknown', required: true, description: 'Any type — comparison uses deep equality (JSON.stringify) for objects, === otherwise' },
      { name: 'disabled', type: 'boolean', description: 'Disables the option' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAutocomplete</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Like MSelect but with a text input for filtering. Type to search, arrow keys to navigate, Enter to select.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Searchable Select"
      description="Type to search, arrow keys to navigate, Enter to select."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MAutocomplete v-model=&quot;country&quot; :options=&quot;countries&quot; label=&quot;Country&quot; leading-icon=&quot;public&quot; />
  <MAutocomplete v-model=&quot;country&quot; :options=&quot;countries&quot; label=&quot;Country (outlined)&quot; leading-icon=&quot;public&quot; variant=&quot;outlined&quot; :clearable=&quot;true&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const country = ref<unknown>(null)
const countries = [
  { label: 'Argentina', value: 'ar' },
  { label: 'Australia', value: 'au' },
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: 'France', value: 'fr' },
  { label: 'Germany', value: 'de' },
  { label: 'Japan', value: 'jp' },
  { label: 'Mexico', value: 'mx' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'United States', value: 'us' },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MAutocomplete v-model="autoVal" :options="autoOptions" label="Country" leading-icon="public" />
        <MAutocomplete v-model="autoVal" :options="autoOptions" label="Country (outlined)" leading-icon="public" variant="outlined" :clearable="true" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the field M3 Expressive's look, as MTextField's (Compose's roundedShape and tonalColors()): 12dp corners, a filled field on surface-container with no indicator line, an outlined one with a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MAutocomplete v-model=&quot;tonalSel&quot; :options=&quot;tonalOpts&quot; label=&quot;Label&quot; tonal />
  <MAutocomplete v-model=&quot;tonalSel&quot; :options=&quot;tonalOpts&quot; label=&quot;Label&quot; variant=&quot;outlined&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<string | null>(null)
const tonalOpts = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MAutocomplete v-model="tonalSel" :options="tonalOpts" label="Label" tonal />
        <MAutocomplete v-model="tonalSel" :options="tonalOpts" label="Label" variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Required"
      description="Marks the field as required — adds a red asterisk after the label."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MAutocomplete v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Country&quot; leading-icon=&quot;public&quot; :required=&quot;true&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const options = [
  { label: 'Argentina', value: 'ar' },
  { label: 'Australia', value: 'au' },
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: 'France', value: 'fr' },
  { label: 'Germany', value: 'de' },
  { label: 'Japan', value: 'jp' },
  { label: 'Mexico', value: 'mx' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'United States', value: 'us' },
]
const val = ref<unknown>(null)`"
    >
      <div class="w-full sm:w-80">
        <MAutocomplete v-model="autoRequired" :options="autoOptions" label="Country" leading-icon="public" :required="true" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal mode"
      description="Opens the options in a dialog with search."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MAutocomplete v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Modal Filled&quot; mode=&quot;modal&quot; leading-icon=&quot;public&quot; />
  <MAutocomplete v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Modal Outlined&quot; mode=&quot;modal&quot; variant=&quot;outlined&quot; leading-icon=&quot;public&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const val = ref<unknown>(null)
const options = [
  { label: 'Argentina', value: 'ar' },
  { label: 'Australia', value: 'au' },
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: 'France', value: 'fr' },
  { label: 'Germany', value: 'de' },
  { label: 'Japan', value: 'jp' },
  { label: 'Mexico', value: 'mx' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'United States', value: 'us' },
]`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MAutocomplete v-model="autoVal" :options="autoOptions" label="Modal Filled" mode="modal" leading-icon="public" />
        <MAutocomplete v-model="autoVal" :options="autoOptions" label="Modal Outlined" mode="modal" variant="outlined" leading-icon="public" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MAutocomplete v-model=&quot;val&quot; :options=&quot;options&quot; label=&quot;Auto&quot; mode=&quot;auto&quot; leading-icon=&quot;public&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const val = ref<unknown>(null)
const options = [
  { label: 'Argentina', value: 'ar' },
  { label: 'Australia', value: 'au' },
  { label: 'Brazil', value: 'br' },
  // …
]`"
    >
      <div class="w-full sm:w-80">
        <MAutocomplete v-model="autoModeVal" :options="autoOptions" label="Auto" mode="auto" leading-icon="public" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Debounce"
      description="Debounce the search filtering. Use @debounced to fetch options from an API after the user pauses typing."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MAutocomplete v-model=&quot;country&quot; :options=&quot;options&quot; label=&quot;Country (400ms)&quot; leading-icon=&quot;public&quot; :debounce=&quot;400&quot; @debounced=&quot;onAutoDebounced&quot; />
  <div class=&quot;flex items-center&quot;>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ autoDebounceLog || 'Type to search — filtering and @debounced fire after 400ms' }}</p>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const country = ref<unknown>(null)
const options = [
  { label: 'Argentina', value: 'ar' },
  { label: 'Australia', value: 'au' },
  { label: 'Brazil', value: 'br' },
  { label: 'Canada', value: 'ca' },
  { label: 'France', value: 'fr' },
  { label: 'Germany', value: 'de' },
  { label: 'Japan', value: 'jp' },
  { label: 'Mexico', value: 'mx' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'United States', value: 'us' },
]
const autoDebounceLog = ref('')
function onAutoDebounced(v: string) { autoDebounceLog.value = \`@debounced: &quot;\${v}&quot;\` }`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MAutocomplete v-model="autoVal" :options="autoOptions" label="Country (400ms)" leading-icon="public" :debounce="400" @debounced="onAutoDebounced" />
        <div class="flex items-center">
          <p class="text-body-medium text-on-surface-variant">{{ autoDebounceLog || 'Type to search — filtering and @debounced fire after 400ms' }}</p>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Free text (allow-custom)"
      description="Compose's editable exposed dropdown menu: type anything and it's the value; the list only suggests what matches, and hides when nothing does. Pick a suggestion or keep your own text."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MAutocomplete v-model=&quot;fruit&quot; :options=&quot;options&quot; label=&quot;Fruit&quot; allow-custom />
  <div class=&quot;flex items-center&quot;>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>v-model: {{ JSON.stringify(fruit) }}</p>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MAutocomplete } from '@m3ui-vue/m3ui-vue'

const options = [{ label: 'Apple', value: 'apple' }, { label: 'Banana', value: 'banana' }, { label: 'Cherry', value: 'cherry' }]
const fruit = ref<unknown>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MAutocomplete v-model="customFruit" :options="tonalOpts" label="Fruit" allow-custom />
        <div class="flex items-center">
          <p class="text-body-medium text-on-surface-variant">v-model: {{ JSON.stringify(customFruit) }}</p>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="autocompleteProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="autocompleteEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="autocompleteTypes" />

    <ComponentPager current="MAutocomplete" />
  </div>
</template>
