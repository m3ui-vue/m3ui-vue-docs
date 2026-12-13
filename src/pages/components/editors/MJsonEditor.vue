<script setup lang="ts">
import { ref } from 'vue'
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MJsonEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import ComponentDemo from '@/components/ComponentDemo.vue'
import EditorVariantPicker from '@/components/demos/EditorVariantPicker.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const jsonEditorData = ref({
  name: 'John Doe',
  age: 30,
  active: true,
  tags: ['admin', 'user'],
})

const jsonEditorDataEs = ref({
  nombre: 'María',
  edad: 27,
  activo: true,
})

const jsonEditorProps: PropDef[] = [
  { name: 'modelValue', type: 'unknown', description: 'JSON data (v-model, any valid JSON)' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Read-only mode' },
  { name: 'minHeight', type: 'string', default: "'200px'", description: 'Min height' },
  { name: 'maxHeight', type: 'string', default: "'600px'", description: 'Max height' },
  { name: 'labels', type: 'JsonEditorLabels', description: 'Overrides for the valid/invalid badge and format/minify button text (see the type below) — defaults come from useLocale()' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Inside an MForm or with rules, it cannot be null; text that does not parse always fails' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema. See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look, as MCodeEditor's: 'standard'; 'expressive' (tonal tile, a validity pill, Format and Minify as a connected button group, the parse error in an error-container card); 'expressive-contained' (the same inside a tonal frame). Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default." },
]

// The Expressive demo
const xJson = ref<unknown>({ name: 'm3ui-vue', expressive: true, editors: ['code', 'json', 'diff', 'log'], version: { major: 2, minor: 1 } })

const jsonEditorEvents: EventDef[] = [
  { name: 'blur', payload: '—', description: 'Focus left it (wire a validation library\'s touch here)' },
  { name: 'update:modelValue', payload: 'unknown', description: 'Emitted with the parsed value whenever the text is valid JSON — powers v-model' },
]

const jsonEditorTypes: TypeDef[] = [
  {
    name: 'JsonEditorLabels',
    description: 'All fields optional — unset ones fall back to the active locale',
    fields: [
      { name: 'valid', type: 'string', description: "Validation badge text when the JSON parses ('Valid')" },
      { name: 'invalid', type: 'string', description: "Validation badge text when it doesn't ('Invalid')" },
      { name: 'format', type: 'string', description: "Pretty-print button label ('Format')" },
      { name: 'minify', type: 'string', description: "Minify button label ('Minify')" },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MJsonEditor</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A JSON-aware editor built on top of MCodeEditor — validates as you type and adds format/minify shortcuts.
      </p>
    </PageHeader>

    <MCard variant="outlined" class="mb-6 p-4">
      <div class="flex items-start gap-3">
        <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tertiary-container text-on-tertiary-container text-label-small font-medium">!</span>
        <div>
          <p class="text-body-medium font-medium">Peer dependencies required</p>
          <p class="mt-1 text-body-medium text-on-surface-variant">
            MJsonEditor is built on top of MCodeEditor, so it requires the same CodeMirror peer dependencies. Install them with:
            <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pnpm add codemirror @codemirror/view @codemirror/state @codemirror/commands @codemirror/language @codemirror/lang-javascript @codemirror/lang-json @codemirror/lang-html @codemirror/lang-css @codemirror/lang-python @codemirror/lang-vue @codemirror/theme-one-dark</code>
          </p>
        </div>
      </div>
    </MCard>

    <ComponentDemo
      title="JSON Editor"
      description="Edit JSON data with syntax highlighting and validation."
      :code="`<div class=&quot;w-full&quot;>
  <MJsonEditor v-model=&quot;jsonEditorData&quot; min-height=&quot;150px&quot; max-height=&quot;400px&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MJsonEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const jsonEditorData = ref({
  name: 'John Doe',
  age: 30,
  active: true,
  tags: ['admin', 'user'],
})`"
    >
      <div class="w-full">
        <MJsonEditor v-model="jsonEditorData" min-height="150px" max-height="400px" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Labels"
      description="Override the validation badge and button text via the labels prop, independent of the app-wide locale."
      :code="`<div class=&quot;w-full&quot;>
  <MJsonEditor
    v-model=&quot;jsonEditorDataEs&quot;
    min-height=&quot;120px&quot;
    max-height=&quot;300px&quot;
    :labels=&quot;{ valid: 'Válido', invalid: 'Inválido', format: 'Formatear', minify: 'Minificar' }&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MJsonEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const jsonEditorDataEs = ref({
  nombre: 'María',
  edad: 27,
  activo: true,
})`"
    >
      <div class="w-full">
        <MJsonEditor
          v-model="jsonEditorDataEs"
          min-height="120px"
          max-height="300px"
          :labels="{ valid: 'Válido', invalid: 'Inválido', format: 'Formatear', minify: 'Minificar' }"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot;: a validity pill, Format / Minify as a connected button group and parse errors in an error-container card. Break the JSON to see the error state. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default."
      :code="`<MJsonEditor v-model=&quot;data&quot; variant=&quot;expressive&quot; min-height=&quot;180px&quot; />`"
    >
      <EditorVariantPicker v-slot="{ variant }">
        <MJsonEditor v-model="xJson" :variant="variant" min-height="180px" />
      </EditorVariantPicker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="jsonEditorProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="jsonEditorEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="jsonEditorTypes" />

    <ComponentPager current="MJsonEditor" />
  </div>
</template>
