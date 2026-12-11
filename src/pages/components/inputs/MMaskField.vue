<script setup lang="ts">
import { ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref('')
const maskCard = ref('')
const maskPhone = ref('')
const maskDate = ref('')
const maskCustom = ref('')
const maskDoc = ref('')
const maskDebounce = ref('')
const maskDebounceLog = ref('')
function onMaskDebounced(v: string) { maskDebounceLog.value = `@debounced: "${v}"` }

const maskFieldProps: PropDef[] = [
  { name: 'modelValue', type: 'string', description: 'Masked value (v-model)' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'mask', type: 'string | MaskPreset', description: "Mask pattern (# = digit) or a built-in preset name (see the type below)" },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Visual style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors(), the Expressive text field samples): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition): inside the box, cut into the outlined border, or above the box, always small, 4dp over it" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized), so the placeholder shows next to it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small: floated (inside the box or on the outlined border, where it's centered between the 16dp paddings), always minimized, or above the box (Compose's TextFieldLabelPosition minimizedAlignment / Above(alignment))" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty, unfocused box (Compose's expandedAlignment)" },
  { name: 'prefix', type: 'string', default: '—', description: "Text before the value, e.g. www. or $ (Compose's prefix). Shown while the field is focused or has a value (always with the label above or always minimized), fading in. Single-line fields only" },
  { name: 'suffix', type: 'string', default: '—', description: "Text after the value, e.g. .com or kg (Compose's suffix); shown like prefix. Single-line fields only" },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'hint', type: 'string', description: 'Hint text' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol icon (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis, as MIcon's filled); Compose's samples use Icons.Filled" },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show clear button' },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'debounce', type: 'number', default: '0', description: 'Delay (ms) before firing the @debounced event' },
]

const maskFieldEvents: EventDef[] = [
  { name: 'blur', payload: '—', description: "Focus left the field (its buttons and popup included): wire vee-validate's handleBlur or Vuelidate's $touch here" },
  { name: 'update:modelValue', payload: 'string', description: 'Emitted on every keystroke — powers v-model' },
  { name: 'debounced', payload: 'string', description: 'Emitted debounce ms after the user stops typing (only when debounce > 0)' },
]

const maskFieldTypes: TypeDef[] = [
  {
    name: 'MaskPreset',
    description: "Built-in patterns accepted by the mask prop — pass any other string to define a custom pattern",
    fields: [
      { name: "'credit-card'", type: '#### #### #### ####', description: '16-digit card number' },
      { name: "'phone'", type: '(###) ###-####', description: 'US-style phone number' },
      { name: "'date'", type: '##/##/####', description: 'MM/DD/YYYY' },
      { name: "'time'", type: '##:##', description: 'HH:MM' },
      { name: "'cpf'", type: '###.###.###-##', description: 'Brazilian CPF document number' },
      { name: "'cnpj'", type: '##.###.###/####-##', description: 'Brazilian CNPJ document number' },
      { name: "'zip'", type: '#####-####', description: 'US ZIP+4 postal code' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMaskField</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A text field with a formatting mask — built-in presets or a custom pattern where <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">#</code> stands for a digit.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Masked Inputs"
      description="Input with formatting masks. Use presets like 'credit-card', 'phone', 'date', or custom patterns where # = digit."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MMaskField v-model=&quot;card&quot; label=&quot;Card Number&quot; mask=&quot;credit-card&quot; leading-icon=&quot;credit_card&quot; :clearable=&quot;true&quot; />
  <MMaskField v-model=&quot;phone&quot; label=&quot;Phone&quot; mask=&quot;phone&quot; leading-icon=&quot;phone&quot; :clearable=&quot;true&quot; variant=&quot;outlined&quot; />
  <MMaskField v-model=&quot;date&quot; label=&quot;Birthday&quot; mask=&quot;date&quot; leading-icon=&quot;calendar_today&quot; hint=&quot;MM/DD/YYYY&quot; />
  <MMaskField v-model=&quot;custom&quot; label=&quot;Custom Code&quot; mask=&quot;##-###-####&quot; variant=&quot;outlined&quot; hint=&quot;Pattern: ##-###-####&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'

const card = ref('')
const phone = ref('')
const date = ref('')
const custom = ref('')`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMaskField v-model="maskCard" label="Card Number" mask="credit-card" leading-icon="credit_card" :clearable="true" />
        <MMaskField v-model="maskPhone" label="Phone" mask="phone" leading-icon="phone" :clearable="true" variant="outlined" />
        <MMaskField v-model="maskDate" label="Birthday" mask="date" leading-icon="calendar_today" hint="MM/DD/YYYY" />
        <MMaskField v-model="maskCustom" label="Custom Code" mask="##-###-####" variant="outlined" hint="Pattern: ##-###-####" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the field M3 Expressive's look, as MTextField's (Compose's roundedShape and tonalColors()): 12dp corners, a filled field on surface-container with no indicator line, an outlined one with a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MMaskField v-model=&quot;tonalSel&quot; mask=&quot;credit-card&quot; label=&quot;Label&quot; tonal />
  <MMaskField v-model=&quot;tonalSel&quot; mask=&quot;credit-card&quot; label=&quot;Label&quot; variant=&quot;outlined&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref('')`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MMaskField v-model="tonalSel" mask="credit-card" label="Label" tonal />
        <MMaskField v-model="tonalSel" mask="credit-card" label="Label" variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="CPF/CNPJ presets"
      description="Two additional presets for Brazilian document numbers."
      :code="`<div class=&quot;w-full sm:w-64&quot;>
  <MMaskField v-model=&quot;doc&quot; label=&quot;CPF&quot; mask=&quot;cpf&quot; variant=&quot;outlined&quot; hint=&quot;Pattern: ###.###.###-##&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'

const doc = ref('')`"
    >
      <div class="w-full sm:w-64">
        <MMaskField v-model="maskDoc" label="CPF" mask="cpf" variant="outlined" hint="Pattern: ###.###.###-##" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Debounce"
      description="Debounce the masked value. Useful for validating card numbers or phone lookups."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MMaskField v-model=&quot;phone&quot; label=&quot;Phone (500ms)&quot; mask=&quot;phone&quot; leading-icon=&quot;phone&quot; :debounce=&quot;500&quot; @debounced=&quot;onMaskDebounced&quot; />
  <div class=&quot;flex items-center&quot;>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ maskDebounceLog || 'Type a phone number — @debounced fires after 500ms' }}</p>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MMaskField } from '@m3ui-vue/m3ui-vue'

const phone = ref('')
const maskDebounceLog = ref('')
function onMaskDebounced(v: string) { maskDebounceLog.value = \`@debounced: &quot;\${v}&quot;\` }`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMaskField v-model="maskDebounce" label="Phone (500ms)" mask="phone" leading-icon="phone" :debounce="500" @debounced="onMaskDebounced" />
        <div class="flex items-center">
          <p class="text-body-medium text-on-surface-variant">{{ maskDebounceLog || 'Type a phone number — @debounced fires after 500ms' }}</p>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="maskFieldProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="maskFieldEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="maskFieldTypes" />

    <ComponentPager current="MMaskField" />
  </div>
</template>
