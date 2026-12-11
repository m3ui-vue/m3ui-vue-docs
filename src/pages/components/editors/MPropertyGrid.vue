<script setup lang="ts">
import { computed, ref } from 'vue'
import { MPropertyGrid, MRating, MIcon, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { PropertyField } from '@m3ui-vue/m3ui-vue'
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

// ── 1. Design-tool inspector ─────────────────────────────────────────────────────────────────────────
const shapeDefaults = {
  position: { x: 40, y: 30 },
  size: { w: 160, h: 100 },
  rotation: 0,
  radius: 12,
  fill: '#6750a4',
  opacity: 1,
  stroke: '#1d1b20',
  strokeWidth: 0,
  shadow: false,
  blur: 8,
}
const shape = ref({ ...shapeDefaults, position: { x: 60, y: 40 }, rotation: 8, radius: 24, fill: '#7d5260', strokeWidth: 2 })
const shapeSchema: PropertyField[] = [
  { key: 'position', label: 'Position', type: 'vector', components: ['x', 'y'], group: 'Layout' },
  { key: 'size', label: 'Size', type: 'vector', components: ['w', 'h'], min: 1, group: 'Layout' },
  { key: 'rotation', label: 'Rotation', type: 'slider', min: -180, max: 180, unit: '°', group: 'Layout' },
  { key: 'radius', label: 'Radius', type: 'number', min: 0, unit: 'px', group: 'Layout' },
  { key: 'fill', label: 'Fill', type: 'color', group: 'Appearance' },
  { key: 'opacity', label: 'Opacity', type: 'slider', min: 0, max: 1, step: 0.05, group: 'Appearance' },
  { key: 'strokeWidth', label: 'Stroke', type: 'number', min: 0, unit: 'px', group: 'Appearance' },
  { key: 'stroke', label: 'Stroke color', type: 'color', group: 'Appearance', hidden: (m) => !(m.strokeWidth as number) },
  { key: 'shadow', label: 'Shadow', type: 'boolean', group: 'Effects' },
  { key: 'blur', label: 'Blur', type: 'number', min: 0, unit: 'px', group: 'Effects', disabled: (m) => !m.shadow },
]

const designCode = `<div class="flex w-full flex-wrap items-start gap-4">
  <svg viewBox="0 0 320 220" class="min-w-60 flex-1 rounded-lg bg-surface-container-low">
    <rect
      :x="shape.position.x" :y="shape.position.y"
      :width="shape.size.w" :height="shape.size.h"
      :rx="shape.radius" :fill="shape.fill" :opacity="shape.opacity"
      :stroke="shape.stroke" :stroke-width="shape.strokeWidth"
      :transform="\`rotate(\${shape.rotation} \${shape.position.x + shape.size.w / 2} \${shape.position.y + shape.size.h / 2})\`"
      :style="shape.shadow ? { filter: \`drop-shadow(0 4px \${shape.blur}px rgb(0 0 0 / .35))\` } : undefined"
    />
  </svg>
  <MPropertyGrid
    v-model="shape"
    :schema="schema"
    :defaults="defaults"
    density="compact"
    :label-width="84"
    class="w-96 max-w-full rounded-lg bg-surface-container p-2"
  />
</div>`
const designScript = `import { ref } from 'vue'
import { MPropertyGrid, type PropertyField } from '@m3ui-vue/m3ui-vue'

const defaults = {
  position: { x: 40, y: 30 }, size: { w: 160, h: 100 }, rotation: 0, radius: 12,
  fill: '#6750a4', opacity: 1, stroke: '#1d1b20', strokeWidth: 0, shadow: false, blur: 8,
}
const shape = ref({ ...defaults, position: { x: 60, y: 40 }, rotation: 8, radius: 24, fill: '#7d5260', strokeWidth: 2 })

const schema: PropertyField[] = [
  { key: 'position', label: 'Position', type: 'vector', components: ['x', 'y'], group: 'Layout' },
  { key: 'size', label: 'Size', type: 'vector', components: ['w', 'h'], min: 1, group: 'Layout' },
  { key: 'rotation', label: 'Rotation', type: 'slider', min: -180, max: 180, unit: '°', group: 'Layout' },
  { key: 'radius', label: 'Radius', type: 'number', min: 0, unit: 'px', group: 'Layout' },
  { key: 'fill', label: 'Fill', type: 'color', group: 'Appearance' },
  { key: 'opacity', label: 'Opacity', type: 'slider', min: 0, max: 1, step: 0.05, group: 'Appearance' },
  { key: 'strokeWidth', label: 'Stroke', type: 'number', min: 0, unit: 'px', group: 'Appearance' },
  // Only while there's a stroke
  { key: 'stroke', label: 'Stroke color', type: 'color', group: 'Appearance', hidden: (m) => !m.strokeWidth },
  { key: 'shadow', label: 'Shadow', type: 'boolean', group: 'Effects' },
  { key: 'blur', label: 'Blur', type: 'number', min: 0, unit: 'px', group: 'Effects', disabled: (m) => !m.shadow },
]`

// ── 2. Inferred from a plain object ──────────────────────────────────────────────────────────────────
const plainLook = ref<'outlined' | 'tonal-outlined' | 'tonal-filled'>('outlined')
const lookOptions = [{ value: 'outlined', label: 'Outlined' }, { value: 'tonal-outlined', label: 'Tonal outlined' }, { value: 'tonal-filled', label: 'Tonal filled' }]
const plain = ref({
  title: 'Launch party',
  guests: 42,
  outdoor: true,
  accent: '#00677f',
  date: '2026-12-31',
  venue: { name: 'Rooftop', floor: 9, size: { width: 20, height: 12 } },
  tags: ['music', 'food'],
})
const inferredCode = `<!-- variant / tonal: the fields' look (outlined by default; tonal = M3 Expressive) -->
<MPropertyGrid v-model="event" variant="outlined" tonal class="w-full max-w-lg" />
<pre class="...">{{ JSON.stringify(event, null, 2) }}</pre>`
const inferredScript = `import { ref } from 'vue'
import { MPropertyGrid } from '@m3ui-vue/m3ui-vue'

// No schema: strings, numbers, booleans, #colors, YYYY-MM-DD dates, { width, height } vectors,
// nested objects (collapsible sections) and arrays (add / remove / reorder) are read off the object
const event = ref({
  title: 'Launch party',
  guests: 42,
  outdoor: true,
  accent: '#00677f',
  date: '2026-12-31',
  venue: { name: 'Rooftop', floor: 9, size: { width: 20, height: 12 } },
  tags: ['music', 'food'],
})`

// ── 3. Settings panel with groups and search ────────────────────────────────────────────────────────
const settingsDefaults = {
  appearance: { theme: 'system', density: 'default', fontScale: 100 },
  editor: { tabSize: 2, wordWrap: true, ruler: 80, autosave: 'afterDelay', autosaveDelay: 1000 },
  notifications: { email: true, push: false, digest: 'weekly' },
}
const settings = ref(structuredClone(settingsDefaults))
const settingsSchema: PropertyField[] = [
  { key: 'appearance.theme', label: 'Theme', type: 'segmented', group: 'Appearance', options: [{ label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' }, { label: 'System', value: 'system' }] },
  { key: 'appearance.density', label: 'Density', type: 'select', group: 'Appearance', options: ['default', 'comfortable', 'compact'] },
  { key: 'appearance.fontScale', label: 'Text size', type: 'slider', min: 80, max: 140, step: 10, unit: '%', group: 'Appearance' },
  { key: 'editor.tabSize', label: 'Tab size', type: 'number', min: 1, max: 8, group: 'Editor', validate: (v) => ((v as number) % 2 ? 'Use an even number' : true) },
  { key: 'editor.wordWrap', label: 'Word wrap', type: 'boolean', group: 'Editor' },
  { key: 'editor.ruler', label: 'Ruler at column', type: 'number', min: 40, max: 200, group: 'Editor', description: 'A vertical line after this many characters' },
  { key: 'editor.autosave', label: 'Auto save', type: 'select', group: 'Editor', options: [{ label: 'Off', value: 'off' }, { label: 'After a delay', value: 'afterDelay' }, { label: 'On focus change', value: 'onFocusChange' }] },
  { key: 'editor.autosaveDelay', label: 'Auto save delay', type: 'number', unit: 'ms', step: 100, group: 'Editor', hidden: (m) => (m.editor as { autosave: string }).autosave !== 'afterDelay' },
  { key: 'notifications.email', label: 'Email', type: 'boolean', group: 'Notifications' },
  { key: 'notifications.push', label: 'Push', type: 'boolean', group: 'Notifications' },
  { key: 'notifications.digest', label: 'Digest', type: 'select', group: 'Notifications', options: ['daily', 'weekly', 'never'] },
]
const lastChange = ref('')
const settingsCode = `<MPropertyGrid
  v-model="settings"
  :schema="schema"
  :defaults="defaults"
  searchable
  :collapsed="['Notifications']"
  class="w-full max-w-xl"
  @change="(path, value, old) => (lastChange = \`\${path}: \${old} → \${value}\`)"
/>
<p class="text-body-small text-on-surface-variant">{{ lastChange }}</p>`
const settingsScript = `import { ref } from 'vue'
import { MPropertyGrid, type PropertyField } from '@m3ui-vue/m3ui-vue'

const defaults = {
  appearance: { theme: 'system', density: 'default', fontScale: 100 },
  editor: { tabSize: 2, wordWrap: true, ruler: 80, autosave: 'afterDelay', autosaveDelay: 1000 },
  notifications: { email: true, push: false, digest: 'weekly' },
}
const settings = ref(structuredClone(defaults))
const lastChange = ref('')

// Dot paths into the nested object; fields with a group share a collapsible section
const schema: PropertyField[] = [
  { key: 'appearance.theme', label: 'Theme', type: 'segmented', group: 'Appearance',
    options: [{ label: 'Light', value: 'light' }, { label: 'Dark', value: 'dark' }, { label: 'System', value: 'system' }] },
  { key: 'appearance.density', label: 'Density', type: 'select', group: 'Appearance', options: ['default', 'comfortable', 'compact'] },
  { key: 'appearance.fontScale', label: 'Text size', type: 'slider', min: 80, max: 140, step: 10, unit: '%', group: 'Appearance' },
  { key: 'editor.tabSize', label: 'Tab size', type: 'number', min: 1, max: 8, group: 'Editor',
    validate: (v) => (v % 2 ? 'Use an even number' : true) },
  { key: 'editor.wordWrap', label: 'Word wrap', type: 'boolean', group: 'Editor' },
  { key: 'editor.ruler', label: 'Ruler at column', type: 'number', min: 40, max: 200, group: 'Editor',
    description: 'A vertical line after this many characters' },
  { key: 'editor.autosave', label: 'Auto save', type: 'select', group: 'Editor',
    options: [{ label: 'Off', value: 'off' }, { label: 'After a delay', value: 'afterDelay' }, { label: 'On focus change', value: 'onFocusChange' }] },
  { key: 'editor.autosaveDelay', label: 'Auto save delay', type: 'number', unit: 'ms', step: 100, group: 'Editor',
    hidden: (m) => m.editor.autosave !== 'afterDelay' },
  { key: 'notifications.email', label: 'Email', type: 'boolean', group: 'Notifications' },
  { key: 'notifications.push', label: 'Push', type: 'boolean', group: 'Notifications' },
  { key: 'notifications.digest', label: 'Digest', type: 'select', group: 'Notifications', options: ['daily', 'weekly', 'never'] },
]`

// ── 4. Readonly inspector ────────────────────────────────────────────────────────────────────────────
const request = {
  id: 'req_8f2a91',
  method: 'POST',
  status: 201,
  ok: true,
  durationMs: 184.6,
  cached: null,
  headers: { 'content-type': 'application/json', 'x-request-id': '8f2a91c4' },
  body: { user: { name: 'Ana Ruiz', roles: ['admin', 'editor'], color: '#386a20' }, retries: 0 },
}
const readonlyCode = `<MPropertyGrid
  :model-value="request"
  readonly
  density="compact"
  :collapsed="['headers']"
  class="w-full max-w-md rounded-lg bg-surface-container-low p-2 font-mono"
/>`
const readonlyScript = `import { MPropertyGrid } from '@m3ui-vue/m3ui-vue'

// Readonly: values as text (numbers, booleans, null and colors styled by type), nested data as collapsible sections
const request = {
  id: 'req_8f2a91',
  method: 'POST',
  status: 201,
  ok: true,
  durationMs: 184.6,
  cached: null,
  headers: { 'content-type': 'application/json', 'x-request-id': '8f2a91c4' },
  body: { user: { name: 'Ana Ruiz', roles: ['admin', 'editor'], color: '#386a20' }, retries: 0 },
}`

// ── 5. Custom editors ────────────────────────────────────────────────────────────────────────────────
const place = ref({ name: 'Café Lumen', rating: 4, icon: 'local_cafe', open: true })
const placeSchema: PropertyField[] = [
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'rating', label: 'Rating', type: 'number' },
  { key: 'icon', label: 'Icon', type: 'custom' },
  { key: 'open', label: 'Open now', type: 'boolean' },
]
const icons = ['local_cafe', 'restaurant', 'local_bar', 'bakery_dining', 'icecream']
const customCode = `<MPropertyGrid v-model="place" :schema="schema" class="w-full max-w-lg">
  <!-- One property, by its path -->
  <template #field-rating="{ value, update, labelId }">
    <MRating :model-value="value" :aria-labelledby="labelId" @update:model-value="update" />
  </template>
  <!-- Every type: 'custom' property -->
  <template #field="{ value, update, labelId }">
    <div role="radiogroup" :aria-labelledby="labelId" class="flex flex-wrap gap-1">
      <button
        v-for="name in icons"
        :key="name"
        type="button"
        role="radio"
        :aria-checked="value === name"
        :aria-label="name"
        class="flex size-10 items-center justify-center rounded-full"
        :class="value === name ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface-variant hover:bg-on-surface/8'"
        @click="update(name)"
      >
        <MIcon :name="name" />
      </button>
    </div>
  </template>
</MPropertyGrid>`
const customScript = `import { ref } from 'vue'
import { MPropertyGrid, MRating, MIcon, type PropertyField } from '@m3ui-vue/m3ui-vue'

const place = ref({ name: 'Café Lumen', rating: 4, icon: 'local_cafe', open: true })
const icons = ['local_cafe', 'restaurant', 'local_bar', 'bakery_dining', 'icecream']
const schema: PropertyField[] = [
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'rating', label: 'Rating', type: 'number' },
  { key: 'icon', label: 'Icon', type: 'custom' },
  { key: 'open', label: 'Open now', type: 'boolean' },
]`

const shapeTransform = computed(() => {
  const s = shape.value
  return `rotate(${s.rotation} ${s.position.x + s.size.w / 2} ${s.position.y + s.size.h / 2})`
})

// ── API ──────────────────────────────────────────────────────────────────────────────────────────────
const props: PropDef[] = [
  { name: 'modelValue', type: 'Record<string, unknown>', description: 'The object being edited (v-model). Never mutated: every edit emits a copy where only the changed path is copied' },
  { name: 'schema', type: 'PropertyField[]', description: 'The properties. Left out, it\'s inferred from modelValue (text, number, boolean, #rrggbb colors, YYYY-MM-DD dates, { x, y } / { w, h } vectors, nested objects, arrays)' },
  { name: 'defaults', type: 'Record<string, unknown>', description: 'Values to reset to: a property whose value differs from its default shows a reset button' },
  { name: 'density', type: "'comfortable' | 'compact'", default: "'comfortable'", description: 'comfortable: the library\'s full fields. compact: 32px design-tool boxes and tighter rows, for tool panels' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'outlined'", description: "Comfortable density's fields: their variant" },
  { name: 'tonal', type: 'boolean', default: 'false', description: "M3 Expressive's tonal fields (Compose's roundedShape + tonalColors()) in comfortable density; compact boxes take the same 12dp corners" },
  { name: 'labelWidth', type: 'string | number', default: "'40%'", description: 'The label column\'s width (any CSS length, or px as a number)' },
  { name: 'layout', type: "'auto' | 'columns' | 'stacked'", default: "'auto'", description: 'auto stacks labels over editors when the grid itself is narrower than stackBelow' },
  { name: 'stackBelow', type: 'number', default: '240', description: 'With layout="auto", the grid\'s own width (px) under which labels stack' },
  { name: 'searchable', type: 'boolean', default: 'false', description: 'Shows a search field that filters properties by label or key (a group or section whose name matches keeps all it holds)' },
  { name: 'searchPlaceholder', type: 'string', description: 'The search field\'s placeholder; defaults to the locale\'s propertySearch' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Shows values without editors: an inspector' },
  { name: 'collapsed', type: 'string[]', default: '[]', description: 'Groups (by name) and nested objects/arrays (by path) that start collapsed' },
  { name: 'headingLevel', type: '2 | 3 | 4 | 5 | 6', default: '3', description: 'The heading level of group headers; nested sections go one deeper each' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'Record<string, unknown>', description: 'The new object after an edit (a copy)' },
  { name: 'change', payload: '(path: string, value: unknown, oldValue: unknown)', description: 'A property changed' },
]
const slots: SlotDef[] = [
  { name: 'field-{path}', description: 'Replaces one property\'s editor, by its full dot path (#[`field-style.fill`] for nested ones). Scope: { field, path, value, update, id, labelId, disabled, readonly, error, density }' },
  { name: 'field', description: 'The editor of every type: \'custom\' property. Same scope' },
  { name: 'group-header', description: 'A group\'s header content, inside its toggle button. Scope: { group, open, count }' },
  { name: 'empty', description: 'Shown when no property is (nothing matched the search)' },
]
const types: TypeDef[] = [
  {
    name: 'PropertyField',
    fields: [
      { name: 'key', type: 'string', required: true, description: 'A key or a dot path (style.fill, stops.0.color); inside an object\'s fields, relative to it' },
      { name: 'label', type: 'string', description: 'Defaults to the key humanized (fontSize → Font size)' },
      { name: 'type', type: 'PropertyType', description: "text, number, boolean, select, color, slider, date, segmented, vector, object, array, readonly, custom. Inferred from the value when left out" },
      { name: 'group', type: 'string', description: 'Top-level fields with the same group share a collapsible section' },
      { name: 'description', type: 'string', description: 'Help under the editor' },
      { name: 'options', type: '(string | number | { label, value, icon?, disabled? })[]', description: 'select, segmented' },
      { name: 'min, max, step, unit', type: 'number / string', description: 'number, slider, vector (date: min/max as YYYY-MM-DD); unit shows after the value' },
      { name: 'placeholder', type: 'string', description: '' },
      { name: 'disabled, hidden', type: 'boolean | (model) => boolean', description: 'Fixed, or worked out from the whole model on every change' },
      { name: 'validate', type: '(value, model) => string | boolean | null', description: 'Return a message when invalid; it shows under the editor (the value is still emitted)' },
      { name: 'components', type: 'string[]', description: "vector: its keys (['x', 'y'], ['w', 'h']), or names for an array value" },
      { name: 'fields', type: 'PropertyField[]', description: 'object: its properties. array of objects: each item\'s. Inferred when left out' },
      { name: 'item', type: "Omit<PropertyField, 'key'>", description: 'array of plain values: each item\'s editor ({ type: \'color\' })' },
      { name: 'newItem', type: 'unknown | () => unknown', description: 'array: what "add" appends; defaults to an empty item shaped like the last' },
      { name: 'collapsed', type: 'boolean', description: 'object, array: starts collapsed' },
      { name: 'format', type: '(value) => string', description: 'How the value reads in readonly mode' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPropertyGrid</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A property editor and inspector, like the panels of design tools, game engines and devtools: edits an object
        through a schema (or one read off the object itself), label beside editor, with collapsible groups, nested
        objects and arrays, search, reset to defaults and a readonly mode. Edits are immutable: the object you pass is
        never changed. In comfortable density its editors are the library's own fields, the same ones
        <RouterLink to="/components/inputs/mformrenderer" class="text-primary underline">MFormRenderer</RouterLink> renders;
        compact density draws small design-tool boxes. Not an M3 component: a plus built from M3 fields, color roles and
        type scale.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Design-tool inspector"
      description="Compact density, as in a design tool's side panel: vectors for position and size, sliders, colors, a stroke color that shows only with a stroke, a blur that's disabled without a shadow, and reset buttons where a value differs from its default."
      :code="designCode"
      :script="designScript"
    >
      <div class="flex w-full flex-wrap items-start gap-4">
        <svg viewBox="0 0 320 220" class="min-w-60 flex-1 rounded-lg bg-surface-container-low">
          <rect
            :x="shape.position.x"
            :y="shape.position.y"
            :width="Math.max(1, shape.size.w)"
            :height="Math.max(1, shape.size.h)"
            :rx="shape.radius"
            :fill="shape.fill"
            :opacity="shape.opacity"
            :stroke="shape.stroke"
            :stroke-width="shape.strokeWidth"
            :transform="shapeTransform"
            :style="shape.shadow ? { filter: `drop-shadow(0 4px ${shape.blur}px rgb(0 0 0 / .35))` } : undefined"
          />
        </svg>
        <MPropertyGrid
          v-model="shape"
          :schema="shapeSchema"
          :defaults="shapeDefaults"
          density="compact"
          :label-width="84"
          class="w-96 max-w-full rounded-lg bg-surface-container p-2"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Inferred from a plain object"
      description="No schema: the editors come from the values (switch the fields' look above: outlined, or M3 Expressive's tonal, outlined or filled). The nested venue is a collapsible section (its size a vector), and the tags array adds, removes and reorders rows. Narrow the window: labels stack over the editors when the grid itself gets narrow."
      :code="inferredCode"
      :script="inferredScript"
    >
      <div class="flex w-full flex-wrap items-start gap-4">
        <MSegmentedButton v-model="plainLook" :options="lookOptions" class="w-full" />
        <MPropertyGrid v-model="plain" :variant="plainLook === 'tonal-filled' ? 'filled' : 'outlined'" :tonal="plainLook !== 'outlined'" class="min-w-0 max-w-lg flex-1" />
        <pre class="min-w-56 flex-1 overflow-auto rounded-lg bg-surface-container p-3 font-mono text-body-small">{{ JSON.stringify(plain, null, 2) }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Settings with groups and search"
      description="Dot paths into a nested settings object, three groups (Notifications starts collapsed), a description, a validation message (try an odd tab size), a field that shows only for one choice, reset buttons, and search: type “auto” or a group's name."
      :code="settingsCode"
      :script="settingsScript"
    >
      <div class="flex w-full flex-col gap-2">
        <MPropertyGrid
          v-model="settings"
          :schema="settingsSchema"
          :defaults="settingsDefaults"
          searchable
          :collapsed="['Notifications']"
          class="w-full max-w-xl"
          @change="(path, value, old) => (lastChange = `${path}: ${old} → ${value}`)"
        />
        <p class="min-h-5 text-body-small text-on-surface-variant">{{ lastChange }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Readonly inspector"
      description="readonly shows the values as text, styled by type, with nested data in collapsible sections, like a devtools panel. headers starts collapsed."
      :code="readonlyCode"
      :script="readonlyScript"
    >
      <MPropertyGrid
        :model-value="request"
        readonly
        density="compact"
        :collapsed="['headers']"
        class="w-full max-w-md rounded-lg bg-surface-container-low p-2 font-mono"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Custom editors"
      description="#field-rating replaces one property's editor; #field draws every type: 'custom' property. The scope's labelId (or id) keeps the row's label naming your control."
      :code="customCode"
      :script="customScript"
    >
      <MPropertyGrid v-model="place" :schema="placeSchema" class="w-full max-w-lg">
        <template #field-rating="{ value, update, labelId }">
          <MRating :model-value="value as number" :aria-labelledby="labelId" @update:model-value="update" />
        </template>
        <template #field="{ value, update, labelId }">
          <div role="radiogroup" :aria-labelledby="labelId" class="flex flex-wrap gap-1">
            <button
              v-for="name in icons"
              :key="name"
              type="button"
              role="radio"
              :aria-checked="value === name"
              :aria-label="name"
              class="flex size-10 items-center justify-center rounded-full"
              :class="value === name ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface-variant hover:bg-on-surface/8'"
              @click="update(name)"
            >
              <MIcon :name="name" />
            </button>
          </div>
        </template>
      </MPropertyGrid>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MPropertyGrid" />
  </div>
</template>
