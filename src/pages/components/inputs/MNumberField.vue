<script setup lang="ts">
import { ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref(3)
const numVal = ref<number | null>(25)
const numPrice = ref<number | null>(9.99)
const numDebounce = ref<number | null>(50)
const numDebounceLog = ref('')
function onNumDebounced(v: number | null) { numDebounceLog.value = `@debounced: ${v}` }
const numRequired = ref<number | null>(null)

const numberFieldProps: PropDef[] = [
  { name: 'modelValue', type: 'number | null', description: 'Bound numeric value (v-model)' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Visual style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors(), the Expressive text field samples): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition): inside the box, cut into the outlined border, or above the box, always small, 4dp over it" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized), so the placeholder shows next to it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small: floated (inside the box or on the outlined border, where it's centered between the 16dp paddings), always minimized, or above the box (Compose's TextFieldLabelPosition minimizedAlignment / Above(alignment))" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty, unfocused box (Compose's expandedAlignment)" },
  { name: 'prefix', type: 'string', default: '—', description: "Text before the value, e.g. www. or $ (Compose's prefix). Shown while the field is focused or has a value (always with the label above or always minimized), fading in. Single-line fields only" },
  { name: 'suffix', type: 'string', default: '—', description: "Text after the value, e.g. .com or kg (Compose's suffix); shown like prefix. Single-line fields only" },
  { name: 'min', type: 'number', description: 'Minimum allowed value' },
  { name: 'max', type: 'number', description: 'Maximum allowed value' },
  { name: 'step', type: 'number', default: '1', description: 'Increment/decrement step' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'Native name; also the key of this field in its MForm' },
  { name: 'hint', type: 'string', description: 'Hint text' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol icon (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis, as MIcon's filled); Compose's samples use Icons.Filled" },
  { name: 'stepper', type: 'boolean', default: 'true', description: 'Show +/- buttons' },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'debounce', type: 'number', default: '0', description: 'Delay (ms) before firing the @debounced event' },
  { name: 'localized', type: 'boolean', default: 'false', description: "Shows and takes the number with the app language's decimal separator (6,4 in Spanish, as the rest of the library formats numbers), instead of the browser's number input, which follows the browser's language. Typing accepts both , and .; phones show the decimal keypad. Can be set for the whole app (Setup › Global defaults)" },
]

const numberFieldEvents: EventDef[] = [
  { name: 'blur', payload: '—', description: "Focus left the field (its buttons and popup included): wire vee-validate's handleBlur or Vuelidate's $touch here" },
  { name: 'update:modelValue', payload: 'number | null', description: 'Emitted on every change — typing, stepper clicks, or arrow keys — powers v-model' },
  { name: 'debounced', payload: 'number | null', description: 'Emitted debounce ms after the user stops typing (only when debounce > 0). Stepper clicks/arrow keys still emit instantly' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MNumberField</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A numeric text field with +/- stepper buttons, min/max clamping, and keyboard arrow support.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Number Input"
      description="Numeric input with +/- stepper buttons, min/max clamping, and keyboard arrows."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MNumberField v-model=&quot;quantity&quot; label=&quot;Quantity&quot; :min=&quot;0&quot; :max=&quot;100&quot; />
  <MNumberField v-model=&quot;numPrice&quot; label=&quot;Price&quot; :step=&quot;0.5&quot; :min=&quot;0&quot; leading-icon=&quot;attach_money&quot; variant=&quot;outlined&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'

const quantity = ref<number | null>(25)
const numPrice = ref<number | null>(9.99)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MNumberField v-model="numVal" label="Quantity" :min="0" :max="100" />
        <MNumberField v-model="numPrice" label="Price" :step="0.5" :min="0" leading-icon="attach_money" variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the field M3 Expressive's look, as MTextField's (Compose's roundedShape and tonalColors()): 12dp corners, a filled field on surface-container with no indicator line, an outlined one with a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MNumberField v-model=&quot;tonalSel&quot; label=&quot;Label&quot; tonal />
  <MNumberField v-model=&quot;tonalSel&quot; label=&quot;Label&quot; variant=&quot;outlined&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref(3)`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MNumberField v-model="tonalSel" label="Label" tonal />
        <MNumberField v-model="tonalSel" label="Label" variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Without Stepper"
      description="Disable the +/- buttons for a plain numeric input."
      :code="`<div class=&quot;w-full sm:w-64&quot;>
  <MNumberField v-model=&quot;val&quot; label=&quot;Amount&quot; :stepper=&quot;false&quot; variant=&quot;outlined&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'

const val = ref<number | null>(25)`"
    >
      <div class="w-full sm:w-64">
        <MNumberField v-model="numVal" label="Amount" :stepper="false" variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Required"
      description="Marks the field as required — adds a red asterisk after the label."
      :code="`<div class=&quot;w-full sm:w-64&quot;>
  <MNumberField v-model=&quot;val&quot; label=&quot;Attendees&quot; :required=&quot;true&quot; :min=&quot;1&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'

const val = ref<number | null>(null)`"
    >
      <div class="w-full sm:w-64">
        <MNumberField v-model="numRequired" label="Attendees" :required="true" :min="1" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Debounce"
      description="Fires @debounced after the user stops typing. Stepper buttons emit instantly."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MNumberField v-model=&quot;qty&quot; label=&quot;Quantity (400ms)&quot; :debounce=&quot;400&quot; @debounced=&quot;onNumDebounced&quot; />
  <div class=&quot;flex items-center&quot;>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ numDebounceLog || 'Type a number — @debounced fires after 400ms' }}</p>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNumberField } from '@m3ui-vue/m3ui-vue'

const qty = ref<number | null>(50)
const numDebounceLog = ref('')
function onNumDebounced(v: number | null) { numDebounceLog.value = \`@debounced: \${v}\` }`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MNumberField v-model="numDebounce" label="Quantity (400ms)" :debounce="400" @debounced="onNumDebounced" />
        <div class="flex items-center">
          <p class="text-body-medium text-on-surface-variant">{{ numDebounceLog || 'Type a number — @debounced fires after 400ms' }}</p>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="numberFieldProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="numberFieldEvents" />

    <ComponentPager current="MNumberField" />
  </div>
</template>
