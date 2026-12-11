<script setup lang="ts">
import { ref } from 'vue'
import { MCheckbox } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const backup = ref(true)
const backupCell = ref(false)
const checked = ref(false)
const indeterminate = ref(true)
const rounded = ref(true)
const roundedInd = ref(true)

const checkboxProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Checked state (v-model)' },
  { name: 'indeterminate', type: 'boolean', default: 'false', description: 'Indeterminate state' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the checkbox' },
  { name: 'label', type: 'string', description: 'Label text — overridden by the default slot when present' },
  { name: 'description', type: 'string', description: 'Supporting text under the label; screen readers read it as the description' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: "'primary'", description: 'Checked/indeterminate color' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible name for the input when there\'s no visible label (e.g. a checkbox in a table or list row)' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Inside an MForm or with rules, must be ticked' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema. See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'strokeCap', type: "'square' | 'round'", default: "'square'", description: "The checkmark's line ends: square (Compose's default) or round, with round joins too (Compose's rounded checkmark stroke)" },
  { name: 'outlineWidth', type: 'number', default: '2', description: "Width of the box's outline in px (Compose's outlineStroke; CheckboxDefaults.StrokeWidth is 2dp). As in Compose, only the width applies to the rounded box" },
  { name: 'checkmarkWidth', type: 'number', default: '2', description: "Width of the checkmark (and the indeterminate dash) in px (Compose's checkmarkStroke width; CheckboxDefaults.StrokeWidth is 2dp)" },
]

const checkboxSlots: SlotDef[] = [
  { name: 'default', description: 'Custom label content — overrides the label prop when provided' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCheckbox</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A checkbox with checked, indeterminate, and disabled states, and 4 semantic color options.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Checkbox"
      description="Standard, indeterminate, and disabled states."
      :code="`<MCheckbox v-model=&quot;val&quot; label=&quot;Accept terms&quot; />
<MCheckbox v-model=&quot;indeterminate&quot; :indeterminate=&quot;true&quot; label=&quot;Indeterminate&quot; />
<MCheckbox :model-value=&quot;false&quot; :disabled=&quot;true&quot; label=&quot;Disabled&quot; />`"
      :script="`import { ref } from 'vue'
import { MCheckbox } from '@m3ui-vue/m3ui-vue'

const val = ref(false)
const indeterminate = ref(true)`"
    >
      <MCheckbox v-model="checked" label="Accept terms" />
      <MCheckbox v-model="indeterminate" :indeterminate="true" label="Indeterminate" />
      <MCheckbox :model-value="false" :disabled="true" label="Disabled" />
    </ComponentDemo>

    <ComponentDemo
      title="Checkbox Colors"
      description="color accepts any of the 4 M3 roles — tie a checkbox to a semantic meaning (e.g. error) without hardcoding a custom hex."
      :code="`<template>
  <MCheckbox :model-value=&quot;true&quot; color=&quot;primary&quot; label=&quot;Primary&quot; />
  <MCheckbox :model-value=&quot;true&quot; color=&quot;secondary&quot; label=&quot;Secondary&quot; />
  <MCheckbox :model-value=&quot;true&quot; color=&quot;tertiary&quot; label=&quot;Tertiary&quot; />
  <MCheckbox :model-value=&quot;true&quot; color=&quot;error&quot; label=&quot;Error&quot; />
</template>`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MCheckbox :model-value="true" color="primary" label="Primary" />
        <MCheckbox :model-value="true" color="secondary" label="Secondary" />
        <MCheckbox :model-value="true" color="tertiary" label="Tertiary" />
        <MCheckbox :model-value="true" color="error" label="Error" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom label content"
      description="The default slot overrides label with any markup — e.g. linking out to terms of service."
      :code="`<MCheckbox :model-value=&quot;true&quot;>
  I agree to the <a href=&quot;#&quot; class=&quot;text-primary underline&quot; @click.prevent>Terms of Service</a>
</MCheckbox>`"
    >
      <MCheckbox :model-value="true">
        I agree to the <a href="#" class="text-primary underline" @click.prevent>Terms of Service</a>
      </MCheckbox>
    </ComponentDemo>

    <ComponentDemo
      title="Rounded strokes"
      description="strokeCap round draws the checkmark with round ends and joins, as Compose's CheckboxRoundedStrokesSample. The check traces in when ticked and slides flat into the indeterminate dash, as Compose draws it. outlineWidth and checkmarkWidth set the box outline's and the checkmark's widths (Compose's outlineStroke and checkmarkStroke), here 1px and 3px."
      :code="`<div class=&quot;flex flex-wrap items-center gap-6&quot;>
  <MCheckbox v-model=&quot;rounded&quot; stroke-cap=&quot;round&quot; label=&quot;Rounded&quot; />
  <MCheckbox v-model=&quot;roundedInd&quot; :indeterminate=&quot;roundedInd&quot; stroke-cap=&quot;round&quot; label=&quot;Rounded indeterminate&quot; />
  <MCheckbox v-model=&quot;rounded&quot; :outline-width=&quot;1&quot; label=&quot;Thin outline&quot; />
  <MCheckbox v-model=&quot;rounded&quot; :outline-width=&quot;3&quot; :checkmark-width=&quot;3&quot; label=&quot;Thick outline&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCheckbox } from '@m3ui-vue/m3ui-vue'

const rounded = ref(true)
const roundedInd = ref(true)`"
    >
      <div class="flex flex-wrap items-center gap-6">
        <MCheckbox v-model="rounded" stroke-cap="round" label="Rounded" />
        <MCheckbox v-model="roundedInd" :indeterminate="roundedInd" stroke-cap="round" label="Rounded indeterminate" />
        <MCheckbox v-model="rounded" :outline-width="1" label="Thin outline" />
        <MCheckbox v-model="rounded" :outline-width="3" :checkmark-width="3" label="Thick outline" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With description"
      description="description adds a line of supporting text under the label, like a two-line list item; it's linked to the checkbox so screen readers read it too."
      :code="`<div class=&quot;flex flex-col gap-2&quot;>
  <MCheckbox v-model=&quot;backup&quot; label=&quot;Back up photos&quot; description=&quot;Over Wi-Fi only, while charging&quot; />
  <MCheckbox v-model=&quot;backupCell&quot; label=&quot;Use mobile data&quot; description=&quot;May cost extra with your carrier&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MCheckbox } from '@m3ui-vue/m3ui-vue'

const backup = ref(true)
const backupCell = ref(false)`"
    >
      <div class="flex flex-col gap-2">
        <MCheckbox v-model="backup" label="Back up photos" description="Over Wi-Fi only, while charging" />
        <MCheckbox v-model="backupCell" label="Use mobile data" description="May cost extra with your carrier" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="checkboxProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="checkboxSlots" />

    <ComponentPager current="MCheckbox" />
  </div>
</template>
