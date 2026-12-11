<script setup lang="ts">
import { computed, ref } from 'vue'
import { MPropertyGrid, MRating, MIcon, MSegmentedButton, MCheckbox } from '@m3ui-vue/m3ui-vue'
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

// ── 6. meta ──────────────────────────────────────────────────────────────────────────────────────────
const button = ref({
  label: 'Get started',
  weight: 'medium',
  fontSize: 18,
  radius: 20,
  angle: 135,
  stops: [{ color: '#6750a4' }, { color: '#b58392' }],
})
const buttonMeta: Record<string, Partial<PropertyField>> = {
  weight: { type: 'segmented', options: [{ label: 'Regular', value: 'regular' }, { label: 'Medium', value: 'medium' }, { label: 'Bold', value: 'bold' }] },
  fontSize: { label: 'Font size', unit: 'px', min: 10, max: 40 },
  radius: { unit: 'px', min: 0, max: 48 },
  angle: { type: 'slider', min: 0, max: 360, step: 5, unit: '°' },
  'stops.*.color': { label: 'Color' },
}
const buttonStyle = computed(() => {
  const b = button.value
  return {
    background: `linear-gradient(${b.angle}deg, ${b.stops.map((s) => s.color).join(', ')})`,
    borderRadius: `${b.radius}px`,
    fontWeight: b.weight === 'bold' ? 700 : b.weight === 'medium' ? 500 : 400,
    fontSize: `${b.fontSize}px`,
  }
})
const metaCode = `<div class="flex w-full flex-wrap items-start gap-4">
  <div class="flex min-h-40 min-w-56 flex-1 items-center justify-center rounded-lg bg-surface-container-low p-6">
    <div class="px-6 py-3 text-white" :style="buttonStyle">{{ button.label }}</div>
  </div>
  <MPropertyGrid
    v-model="button"
    :meta="meta"
    density="compact"
    :label-width="96"
    class="w-80 max-w-full rounded-lg bg-surface-container p-2"
  />
</div>`
const metaScript = `import { computed, ref } from 'vue'
import { MPropertyGrid, type PropertyField } from '@m3ui-vue/m3ui-vue'

const button = ref({
  label: 'Get started',
  weight: 'medium',
  fontSize: 18,
  radius: 20,
  angle: 135,
  stops: [{ color: '#6750a4' }, { color: '#b58392' }],
})

// No schema: meta only tunes what inference can't work out, by dot path (* = any array index)
const meta: Record<string, Partial<PropertyField>> = {
  weight: { type: 'segmented', options: [{ label: 'Regular', value: 'regular' }, { label: 'Medium', value: 'medium' }, { label: 'Bold', value: 'bold' }] },
  fontSize: { label: 'Font size', unit: 'px', min: 10, max: 40 },
  radius: { unit: 'px', min: 0, max: 48 },
  angle: { type: 'slider', min: 0, max: 360, step: 5, unit: '°' },
  'stops.*.color': { label: 'Color' },
}

const buttonStyle = computed(() => {
  const b = button.value
  return {
    background: \`linear-gradient(\${b.angle}deg, \${b.stops.map((s) => s.color).join(', ')})\`,
    borderRadius: \`\${b.radius}px\`,
    fontWeight: b.weight === 'bold' ? 700 : b.weight === 'medium' ? 500 : 400,
    fontSize: \`\${b.fontSize}px\`,
  }
})`

// ── 7. Several objects at once ───────────────────────────────────────────────────────────────────────
type Sticker = { id: string; name: string; position: { x: number; y: number }; size: number; fill: string; visible: boolean }
const stickers = ref<Sticker[]>([
  { id: 'sun', name: 'Sun', position: { x: 60, y: 60 }, size: 34, fill: '#f2b705', visible: true },
  { id: 'sea', name: 'Sea', position: { x: 150, y: 100 }, size: 40, fill: '#1f6feb', visible: true },
  { id: 'leaf', name: 'Leaf', position: { x: 240, y: 60 }, size: 28, fill: '#2da44e', visible: true },
])
const picked = ref(['sun', 'sea'])
const togglePick = (id: string) => {
  picked.value = picked.value.includes(id) ? picked.value.filter((p) => p !== id) : [...picked.value, id]
}
const selection = computed(() => stickers.value.filter((s) => picked.value.includes(s.id)))
function applyStickers(next: Record<string, unknown>[]) {
  const byId = new Map(next.map((s) => [s.id, s as unknown as Sticker]))
  stickers.value = stickers.value.map((s) => byId.get(s.id) ?? s)
}
const stickerSchema: PropertyField[] = [
  { key: 'name', type: 'text' },
  { key: 'position', type: 'vector', components: ['x', 'y'] },
  { key: 'size', type: 'slider', min: 8, max: 60 },
  { key: 'fill', type: 'color' },
  { key: 'visible', type: 'boolean' },
]
const multiCode = `<div class="flex w-full flex-wrap items-start gap-4">
  <div class="flex min-w-56 flex-1 flex-col gap-2">
    <div class="flex flex-wrap gap-x-4">
      <MCheckbox
        v-for="s in stickers"
        :key="s.id"
        :model-value="picked.includes(s.id)"
        :label="s.name"
        @update:model-value="toggle(s.id)"
      />
    </div>
    <svg viewBox="0 0 300 160" class="rounded-lg bg-surface-container-low">
      <circle
        v-for="s in stickers"
        :key="s.id"
        :cx="s.position.x" :cy="s.position.y" :r="s.size"
        :fill="s.fill" :opacity="s.visible ? 1 : 0.15"
        :stroke="picked.includes(s.id) ? 'var(--color-primary)' : 'none'" stroke-width="3"
      />
    </svg>
  </div>
  <MPropertyGrid
    v-if="picked.length"
    :objects="selection"
    :schema="schema"
    density="compact"
    :label-width="88"
    class="w-80 max-w-full rounded-lg bg-surface-container p-2"
    @update:objects="apply"
  />
  <p v-else class="w-80 max-w-full text-body-medium text-on-surface-variant">Pick a sticker to edit it.</p>
</div>`
const multiScript = `import { computed, ref } from 'vue'
import { MCheckbox, MPropertyGrid, type PropertyField } from '@m3ui-vue/m3ui-vue'

const stickers = ref([
  { id: 'sun', name: 'Sun', position: { x: 60, y: 60 }, size: 34, fill: '#f2b705', visible: true },
  { id: 'sea', name: 'Sea', position: { x: 150, y: 100 }, size: 40, fill: '#1f6feb', visible: true },
  { id: 'leaf', name: 'Leaf', position: { x: 240, y: 60 }, size: 28, fill: '#2da44e', visible: true },
])
const picked = ref(['sun', 'sea'])
const toggle = (id: string) => {
  picked.value = picked.value.includes(id) ? picked.value.filter((p) => p !== id) : [...picked.value, id]
}

// The selection goes in as objects; edits come back as the edited copies
const selection = computed(() => stickers.value.filter((s) => picked.value.includes(s.id)))
function apply(next: Record<string, unknown>[]) {
  const byId = new Map(next.map((s) => [s.id, s]))
  stickers.value = stickers.value.map((s) => (byId.get(s.id) as typeof s) ?? s)
}

const schema: PropertyField[] = [
  { key: 'name', type: 'text' },
  { key: 'position', type: 'vector', components: ['x', 'y'] },
  { key: 'size', type: 'slider', min: 8, max: 60 },
  { key: 'fill', type: 'color' },
  { key: 'visible', type: 'boolean' },
]`

// ── 8. Drilling into nested data ─────────────────────────────────────────────────────────────────────
const configPath = ref('server')
const config = ref({
  name: 'orders-api',
  release: '2026-12-11',
  server: {
    host: '0.0.0.0',
    port: 8080,
    workers: 4,
    tls: { enabled: true, cert: '/etc/ssl/orders.pem', minVersion: '1.2' },
  },
  database: { url: 'postgres://db:5432/orders', pool: { min: 2, max: 20 }, logQueries: false },
  features: [
    { flag: 'new-checkout', enabled: true, rollout: 50 },
    { flag: 'gift-cards', enabled: false, rollout: 0 },
  ],
  theme: { accent: '#6750a4', radius: 12 },
})
const drillCode = `<p class="text-label-large text-on-surface-variant">
  Showing: <code>{{ path || '(root)' }}</code>
</p>
<MPropertyGrid
  v-model="config"
  v-model:path="path"
  drillable
  root-label="app.config"
  density="compact"
  searchable
  :collapsed="['server.tls', 'features']"
/>`
const drillScript = `import { ref } from 'vue'
import { MPropertyGrid } from '@m3ui-vue/m3ui-vue'

// Where the inspector is: '' is the root. Setting it moves the inspector there
const path = ref('server')
const config = ref({
  name: 'orders-api',
  release: '2026-12-11',
  server: {
    host: '0.0.0.0',
    port: 8080,
    workers: 4,
    tls: { enabled: true, cert: '/etc/ssl/orders.pem', minVersion: '1.2' },
  },
  database: { url: 'postgres://db:5432/orders', pool: { min: 2, max: 20 }, logQueries: false },
  features: [
    { flag: 'new-checkout', enabled: true, rollout: 50 },
    { flag: 'gift-cards', enabled: false, rollout: 0 },
  ],
  theme: { accent: '#6750a4', radius: 12 },
})`

// ── 9. Readonly inspector of a selection ─────────────────────────────────────────────────────────────
const orders = [
  { id: 'A-1042', status: 'shipped', carrier: 'DHL', total: 89.9, customer: { country: 'AR', vip: true } },
  { id: 'A-1043', status: 'shipped', carrier: 'DHL', total: 34.5, customer: { country: 'AR', vip: false } },
  { id: 'A-1051', status: 'shipped', carrier: 'UPS', total: 120, customer: { country: 'AR', vip: true } },
]
const ordersMeta: Record<string, Partial<PropertyField>> = {
  total: { format: (v) => `$${(v as number).toFixed(2)}` },
}
const selectionCode = `<MPropertyGrid
  :objects="orders"
  :meta="meta"
  readonly
  density="compact"
  class="w-full max-w-md rounded-lg bg-surface-container-low p-2 font-mono"
/>`
const selectionScript = `import { MPropertyGrid, type PropertyField } from '@m3ui-vue/m3ui-vue'

// Three orders picked in a table: shared values print, the rest show as mixed
const orders = [
  { id: 'A-1042', status: 'shipped', carrier: 'DHL', total: 89.9, customer: { country: 'AR', vip: true } },
  { id: 'A-1043', status: 'shipped', carrier: 'DHL', total: 34.5, customer: { country: 'AR', vip: false } },
  { id: 'A-1051', status: 'shipped', carrier: 'UPS', total: 120, customer: { country: 'AR', vip: true } },
]
const meta: Record<string, Partial<PropertyField>> = {
  total: { format: (v) => \`$\${(v as number).toFixed(2)}\` },
}`

const shapeTransform = computed(() => {
  const s = shape.value
  return `rotate(${s.rotation} ${s.position.x + s.size.w / 2} ${s.position.y + s.size.h / 2})`
})

// ── API ──────────────────────────────────────────────────────────────────────────────────────────────
const props: PropDef[] = [
  { name: 'modelValue', type: 'Record<string, unknown>', description: 'The object being edited (v-model). Never mutated: every edit emits a copy where only the changed path is copied. Not needed with objects' },
  { name: 'objects', type: 'Record<string, unknown>[]', description: 'Several objects edited at once (v-model:objects), as when a design tool has more than one layer selected. Values they all share show as usual; values that differ read as mixed (a dash on screen, “Mixed” for screen readers). An edit sets the value on every object; changing one component of a vector leaves each object its own value for the others. Takes over from modelValue' },
  { name: 'schema', type: 'PropertyField[]', description: 'The properties. Left out, it\'s inferred from modelValue, or from all of objects (text, number, boolean, #rrggbb colors, YYYY-MM-DD dates, { x, y } / { w, h } vectors, nested objects, arrays)' },
  { name: 'meta', type: 'Record<string, Partial<PropertyField>>', description: "Overrides for single properties by full dot path, merged into the schema or the inferred one; * stands for any array index ('stops.*.color'). Tunes an inferred object without writing a schema: an enum's options, units, limits, labels, format" },
  { name: 'drillable', type: 'boolean', default: 'false', description: 'Nested objects and arrays get an open button that shows only them, with breadcrumbs back to the root' },
  { name: 'path', type: 'string', description: "With drillable: the dot path of the nested object or array on show (v-model:path); '' is the root" },
  { name: 'rootLabel', type: 'string', description: "With drillable: the root's breadcrumb. Defaults to the locale's propertyRoot" },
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
  { name: 'update:objects', payload: 'Record<string, unknown>[]', description: 'With objects: the new array after an edit (only the objects that changed are copies)' },
  { name: 'update:path', payload: 'string', description: "With drillable: the nested object or array on show ('' is the root)" },
  { name: 'change', payload: '(path: string, value: unknown, oldValue: unknown)', description: 'A property changed (with objects, oldValue is undefined when it was mixed)' },
]
const slots: SlotDef[] = [
  { name: 'field-{path}', description: 'Replaces one property\'s editor, by its full dot path (#[`field-style.fill`] for nested ones). Scope: { field, path, value, update, id, labelId, disabled, readonly, error, density, mixed }: mixed is true when editing objects and the value differs across them (value is then undefined)' },
  { name: 'field', description: 'The editor of every type: \'custom\' property. Same scope' },
  { name: 'group-header', description: 'A group\'s header content, inside its toggle button. Scope: { group, open, count }' },
  { name: 'empty', description: 'Shown when no property is (nothing matched the search)' },
]
const exposedRows: PropDef[] = [
  { name: 'reset(path?)', type: 'void', description: 'Resets one property (by path) to its default, or every top-level property that has one' },
  { name: 'set(path, value)', type: 'void', description: 'Sets a property by path (an immutable update, emitted like an edit)' },
  { name: 'drill(path)', type: 'void', description: "With drillable: shows the nested object or array at a path ('' for the root)" },
  { name: 'errors', type: 'Record<string, string>', description: 'The validation messages by path' },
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
      title="Tuning an inferred object with meta"
      description="No schema, but some keys need help: a string can't tell it's an enum, numbers want units and limits, and each gradient stop can use a better label (* stands for any array index). meta is merged into the inferred properties by path, so you describe only what inference can't work out."
      :code="metaCode"
      :script="metaScript"
    >
      <div class="flex w-full flex-wrap items-start gap-4">
        <div class="flex min-h-40 min-w-56 flex-1 items-center justify-center self-stretch rounded-lg bg-surface-container-low p-6">
          <div class="max-w-full break-words px-6 py-3 text-center text-white" :style="buttonStyle">{{ button.label }}</div>
        </div>
        <MPropertyGrid
          v-model="button"
          :meta="buttonMeta"
          density="compact"
          :label-width="96"
          class="w-80 max-w-full rounded-lg bg-surface-container p-2"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Editing several objects at once"
      description="Pick more than one sticker and edit them together, as in a design tool: v-model:objects takes the array. Shared values show as usual, values that differ show as mixed, and an edit sets every one. Change only x of the position and each sticker keeps its own y."
      :code="multiCode"
      :script="multiScript"
    >
      <div class="flex w-full flex-wrap items-start gap-4">
        <div class="flex min-w-56 flex-1 flex-col gap-2">
          <div class="flex flex-wrap gap-x-4">
            <MCheckbox
              v-for="s in stickers"
              :key="s.id"
              :model-value="picked.includes(s.id)"
              :label="s.name"
              @update:model-value="togglePick(s.id)"
            />
          </div>
          <svg viewBox="0 0 300 160" class="rounded-lg bg-surface-container-low">
            <circle
              v-for="s in stickers"
              :key="s.id"
              :cx="s.position.x"
              :cy="s.position.y"
              :r="Math.max(1, s.size)"
              :fill="s.fill"
              :opacity="s.visible ? 1 : 0.15"
              :stroke="picked.includes(s.id) ? 'var(--color-primary)' : 'none'"
              stroke-width="3"
            />
          </svg>
        </div>
        <MPropertyGrid
          v-if="picked.length"
          :objects="selection"
          :schema="stickerSchema"
          density="compact"
          :label-width="88"
          class="w-80 max-w-full rounded-lg bg-surface-container p-2"
          @update:objects="applyStickers"
        />
        <p v-else class="w-80 max-w-full text-body-medium text-on-surface-variant">Pick a sticker to edit it.</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Drilling into nested data"
      description="For deep objects (a JSON config, an API response, a scene graph), drillable gives every nested object and array an open button that shows only it, with breadcrumbs back to the root. v-model:path reports where the inspector is, and setting it moves the inspector there."
      :code="drillCode"
      :script="drillScript"
    >
      <div class="flex w-full max-w-xl flex-col gap-2">
        <p class="text-label-large text-on-surface-variant">Showing: <code>{{ configPath || '(root)' }}</code></p>
        <MPropertyGrid
          v-model="config"
          v-model:path="configPath"
          drillable
          root-label="app.config"
          density="compact"
          searchable
          :collapsed="['server.tls', 'features']"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Readonly inspector of a selection"
      description="readonly plus objects: a devtools-style panel over several records, here three orders picked in a table. Shared values print, values that differ show as mixed."
      :code="selectionCode"
      :script="selectionScript"
    >
      <MPropertyGrid
        :objects="orders"
        :meta="ordersMeta"
        readonly
        density="compact"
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

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed methods</h3>
    <PropsTable :props="exposedRows" />

    <ComponentPager current="MPropertyGrid" />
  </div>
</template>
