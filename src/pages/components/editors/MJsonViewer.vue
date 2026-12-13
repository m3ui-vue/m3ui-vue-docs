<script setup lang="ts">
import { MCard, MJsonViewer } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import EditorVariantPicker from '@/components/demos/EditorVariantPicker.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const sampleData = {
  name: 'm3ui-vue',
  version: '0.1.4',
  dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' },
  features: ['dark mode', 'material 3', 'tree-shaking'],
}

const jsonViewerProps: PropDef[] = [
  { name: 'data', type: 'unknown', description: 'Data to display (any JSON-compatible value)' },
  { name: 'rootName', type: 'string', default: "'root'", description: 'Name for the root node' },
  { name: 'expandDepth', type: 'number', default: '2', description: 'Levels to expand by default' },
  { name: 'labels', type: 'JsonViewerLabels', description: "Overrides for the collapsed-node summary text (see the type below) — defaults come from useLocale()" },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look: 'standard' is the outlined box; 'expressive' a tonal tile with pill toggles whose chevron turns on a spring, count pills on collapsed nodes and tonal booleans / nulls; 'expressive-contained' puts the tree in a surface tile inside a tonal frame. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default." },
]

// The Expressive demo
const xData = { user: { name: 'Ada Lovelace', admin: true, manager: null, tags: ['math', 'engines'] }, stats: { posts: 42, followers: 1815 }, settings: { theme: 'dark', notifications: { email: false, push: true } } }

const jsonViewerTypes: TypeDef[] = [
  {
    name: 'JsonViewerLabels',
    description: 'All fields optional — unset ones fall back to the active locale',
    fields: [
      { name: 'elements', type: 'string', description: "Size of a collapsed array node: a template with {count} (plural blocks allowed, see formatMessage), or a bare word shown after the number" },
      { name: 'fields', type: 'string', description: "Size of a collapsed object node, same format as elements" },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MJsonViewer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A read-only, recursively expandable tree view for inspecting JSON-compatible data.
      </p>
    </PageHeader>

    <ComponentDemo
      title="JSON Viewer"
      description="Read-only tree view for inspecting JSON data with expand/collapse."
      :code="`<div class=&quot;w-full&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;p-4&quot;>
    <MJsonViewer :data=&quot;sampleData&quot; root-name=&quot;package&quot; :expand-depth=&quot;2&quot; />
  </MCard>
</div>`"
      :script="`import { MCard, MJsonViewer } from '@m3ui-vue/m3ui-vue'

const sampleData = {
  name: 'm3ui-vue',
  version: '0.1.4',
  dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' },
  features: ['dark mode', 'material 3', 'tree-shaking'],
}`"
    >
      <div class="w-full">
        <MCard variant="outlined" class="p-4">
          <MJsonViewer :data="sampleData" root-name="package" :expand-depth="2" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Labels"
      description="Override the collapsed-node unit text via the labels prop, independent of the app-wide locale."
      :code="`<div class=&quot;w-full&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;p-4&quot;>
    <MJsonViewer
      :data=&quot;sampleData&quot;
      root-name=&quot;paquete&quot;
      :expand-depth=&quot;0&quot;
      :labels=&quot;{ elements: 'elementos', fields: 'campos' }&quot;
    />
  </MCard>
</div>`"
      :script="`import { MCard, MJsonViewer } from '@m3ui-vue/m3ui-vue'

const sampleData = {
  name: 'm3ui-vue',
  version: '0.1.4',
  dependencies: { vue: '^3.5.0', tailwindcss: '^4.0.0' },
  features: ['dark mode', 'material 3', 'tree-shaking'],
}`"
    >
      <div class="w-full">
        <MCard variant="outlined" class="p-4">
          <MJsonViewer
            :data="sampleData"
            root-name="paquete"
            :expand-depth="0"
            :labels="{ elements: 'elementos', fields: 'campos' }"
          />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot;: pill toggles whose chevron turns on a spring, count pills on collapsed nodes and tonal booleans and nulls. Open and close a few nodes. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default."
      :code="`<MJsonViewer :data=&quot;data&quot; root-name=&quot;response&quot; variant=&quot;expressive&quot; />`"
    >
      <EditorVariantPicker v-slot="{ variant }">
        <MJsonViewer :data="xData" root-name="response" :variant="variant" />
      </EditorVariantPicker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="jsonViewerProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="jsonViewerTypes" />

    <ComponentPager current="MJsonViewer" />
  </div>
</template>
