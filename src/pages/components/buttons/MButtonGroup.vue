<script setup lang="ts">
import { ref } from 'vue'
import { MButtonGroup, MIcon } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

const buttonGroupProps: PropDef[] = [
  { name: 'modelValue', type: 'T | null | T[]', description: "Selected value (null when none), or values with multiSelect (v-model) — any type, typed after the options' values (MButtonGroup is generic over T)" },
  { name: 'options', type: 'ButtonGroupOption<T>[]', description: 'See the type below' },
  { name: 'variant', type: "'standard' | 'connected'", default: "'standard'", description: 'Standard (separated) or connected (joined)' },
  { name: 'overflow', type: 'boolean', default: 'false', description: "Options that don't fit the group's width go into a ⋮ menu (Compose's overflowIndicator: a filled icon button), by label and icon; choosing one there selects or toggles it. The first options stay. The group then takes its container's width at most. Horizontal only" },
  { name: 'overflowLabel', type: 'string', description: "Accessible name and tooltip of the ⋮ button — defaults to the locale's moreOptions" },
  { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: "A row or a column (Compose's VerticalButtonGroupSample: 2dp apart when connected, full outer corners on the top and bottom buttons). In a column the buttons share the widest one's width" },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'sm'", description: 'Button size' },
  { name: 'multiSelect', type: 'boolean', default: 'false', description: 'Allow multiple selections' },
  { name: 'selectionRequired', type: 'boolean', default: 'false', description: 'At least one must be selected' },
  { name: 'buttonVariant', type: "'filled' | 'tonal' | 'outlined' | 'elevated' | 'text'", default: "'filled'", description: "The buttons' style, as MToggleButton's (Compose's ToggleButton, FilledTonalToggleButton, OutlinedToggleButton, ElevatedToggleButton). 'text' is not M3 (there's no text toggle button): no container and a primary label, a secondary-container fill when selected" },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary'", default: "'primary'", description: 'Selected button color, for the filled style' },
  { name: 'rippleColor', type: 'string', description: "Any CSS color for the press ripple; defaults to the button's content color. Same ripple as the v-ripple directive" },
  { name: 'checkmark', type: 'boolean', default: 'false', description: "A ✓ in place of a selected button's icon, as the older segmented buttons did. Off by default: like Compose's ToggleButtons, a selected button shows its checkedIcon, or its icon filled" },
]

const buttonGroupEvents = [
  { name: 'update:modelValue', payload: 'unknown', description: 'Emitted on selection change — powers v-model' },
]

// Keyboard (single select = WAI-ARIA APG radio group)
const groupKeys: [string, string][] = [
  ['Tab', 'Single select: into the group on the selected button (or the first enabled one), then out. Multi select: each button'],
  ['→ ↓ / ← ↑', 'Single select: the next / previous enabled button, selecting it (wraps; ← → follow the page direction)'],
  ['Space / Enter', 'Selects (single) or toggles (multi) the focused button'],
]

const buttonGroupTypes: TypeDef[] = [
  {
    name: 'ButtonGroupOption<T = unknown>',
    fields: [
      { name: 'value', type: 'T', required: true, description: 'Any type — deep equality via JSON.stringify' },
      { name: 'label', type: 'string', description: 'Button text' },
      { name: 'icon', type: 'string', description: 'Material Symbol icon name' },
      { name: 'ariaLabel', type: 'string', description: 'Accessible name of an icon-only option (no label)' },
      { name: 'checkedIcon', type: 'string', description: 'Icon while selected (default: icon, filled)' },
      { name: 'disabled', type: 'boolean', description: 'Disables the option' },
    ],
  },
]

const bgSingle = ref<string | null>('left')
const bgMulti = ref<string[]>(['bold', 'italic'])
const bgDay = ref<string | null>('mon')
const bgDays = [
  { value: 'mon', label: 'Monday', icon: 'work' },
  { value: 'tue', label: 'Tuesday', icon: 'school' },
  { value: 'wed', label: 'Wednesday', icon: 'fitness_center' },
  { value: 'thu', label: 'Thursday', icon: 'restaurant' },
  { value: 'fri', label: 'Friday', icon: 'local_bar' },
  { value: 'sat', label: 'Saturday', icon: 'hiking' },
]

const bgOptions = [
  { value: 'left', label: 'Left', icon: 'format_align_left' },
  { value: 'center', label: 'Center', icon: 'format_align_center' },
  { value: 'right', label: 'Right', icon: 'format_align_right' },
  { value: 'justify', label: 'Justify', icon: 'format_align_justify' },
]

const bgFormatOptions = [
  { value: 'bold', icon: 'format_bold' },
  { value: 'italic', icon: 'format_italic' },
  { value: 'underline', icon: 'format_underlined' },
  { value: 'strike', icon: 'strikethrough_s' },
]

const viewMode = ref<string | null>('grid')
const sortBy = ref<string | null>('name')
const fileFilters = ref<string[]>(['images'])

interface Priority { level: string; color: string }
const selectedPriority = ref<Priority | null>({ level: 'medium', color: '#f59e0b' })
const priorityOptions: ButtonGroupOption<Priority>[] = [
  { value: { level: 'low', color: '#22c55e' }, label: 'Low', icon: 'arrow_downward' },
  { value: { level: 'medium', color: '#f59e0b' }, label: 'Medium', icon: 'remove' },
  { value: { level: 'high', color: '#ef4444' }, label: 'High', icon: 'arrow_upward' },
  { value: { level: 'critical', color: '#dc2626' }, label: 'Critical', icon: 'priority_high' },
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">MButtonGroup</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      A set of buttons that share selection state — standard (separated) or connected (joined into one pill),
      single or multi select, any value type. The shapes react as in Material 3 Expressive: in a standard group a
      selected button squares off and the one you press grows a little, pushing its neighbors aside; in a
      connected group the inner corners tighten while pressed and a selected button becomes a pill.
    </p>

    <ComponentDemo
      title="Variants"
      description="Standard (separated with gaps) and connected (joined, replaces segmented button). Shape morphs on selection."
      :code="`<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;standard&quot; />
<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;connected&quot; />`"
    >
      <div class="flex flex-col gap-4">
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Standard</p>
          <MButtonGroup v-model="bgSingle" :options="bgOptions" variant="standard" />
        </div>
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Connected</p>
          <MButtonGroup v-model="bgSingle" :options="bgOptions" variant="connected" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Multi Select"
      description="Allow multiple selections. With selection-required, at least one must remain selected."
      :code="`<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; :multi-select=&quot;true&quot; />`"
    >
      <div class="flex flex-col gap-4">
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Multi select (standard)</p>
          <MButtonGroup v-model="bgMulti" :options="bgFormatOptions" :multi-select="true" variant="standard" />
        </div>
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Multi select (connected, selection required)</p>
          <MButtonGroup v-model="bgMulti" :options="bgFormatOptions" :multi-select="true" :selection-required="true" variant="connected" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Button Styles"
      description="button-variant gives the buttons MToggleButton's styles: filled (default), tonal, outlined or elevated, each with its own unselected and selected colors. text is not M3 (there's no text toggle button): no container until selected, then a secondary-container fill."
      :code="`<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; button-variant=&quot;tonal&quot; />
<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; button-variant=&quot;outlined&quot; variant=&quot;connected&quot; />`"
    >
      <div class="flex flex-col gap-4">
        <div v-for="bv in (['filled', 'tonal', 'outlined', 'elevated', 'text'] as const)" :key="bv">
          <p class="mb-2 text-label-medium text-on-surface-variant">{{ bv }}</p>
          <div class="flex flex-wrap gap-6">
            <MButtonGroup v-model="bgSingle" :options="bgOptions" :button-variant="bv" />
            <MButtonGroup v-model="bgSingle" :options="bgOptions" :button-variant="bv" variant="connected" />
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Overflow"
      description="With overflow, the options that don't fit go into a ⋮ menu (Compose's ButtonGroup overflowIndicator). Drag the frame's corner: the first options stay as buttons, the rest show in the menu by label and icon, and choosing one there selects it."
      :code="`<MButtonGroup v-model=&quot;day&quot; :options=&quot;days&quot; overflow />`"
    >
      <div class="w-[520px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4">
        <MButtonGroup v-model="bgDay" :options="bgDays" overflow />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical"
      description="orientation=&quot;vertical&quot; stacks the buttons, as Compose's VerticalButtonGroupSample: connected ones sit 2dp apart with full corners at the top and bottom, and the selected one becomes a pill."
      :code="`<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;connected&quot; orientation=&quot;vertical&quot; />`"
    >
      <div class="flex flex-wrap items-start gap-8">
        <MButtonGroup v-model="bgSingle" :options="bgOptions" variant="connected" orientation="vertical" />
        <MButtonGroup v-model="bgSingle" :options="bgOptions" variant="connected" orientation="vertical" button-variant="tonal" />
        <MButtonGroup v-model="bgSingle" :options="bgOptions" orientation="vertical" button-variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="All five sizes, shown in connected variant."
      :code="`<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; size=&quot;xs&quot; variant=&quot;connected&quot; />`"
    >
      <div class="flex flex-col gap-3">
        <div v-for="sz in (['xs', 'sm', 'md', 'lg', 'xl'] as const)" :key="sz" class="flex items-center gap-4">
          <span class="w-8 text-label-medium text-on-surface-variant">{{ sz }}</span>
          <MButtonGroup v-model="bgSingle" :options="bgOptions" :size="sz" variant="connected" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Colors"
      description="Primary, secondary, and tertiary."
      :code="`<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; color=&quot;primary&quot; />`"
    >
      <div class="flex flex-wrap gap-4">
        <MButtonGroup v-model="bgSingle" :options="bgOptions" color="primary" variant="connected" />
        <MButtonGroup v-model="bgSingle" :options="bgOptions" color="secondary" variant="connected" />
        <MButtonGroup v-model="bgSingle" :options="bgOptions" color="tertiary" variant="connected" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Object Values"
      description="Values can be any type — objects, arrays, etc. Comparison uses deep equality (JSON.stringify)."
      :code="`<script setup>
const selected = ref({ level: 'medium', color: '#f59e0b' })
const options = [
  { value: { level: 'low', color: '#22c55e' }, label: 'Low' },
  { value: { level: 'medium', color: '#f59e0b' }, label: 'Medium' },
  { value: { level: 'high', color: '#ef4444' }, label: 'High' },
]
</script>

<MButtonGroup v-model=&quot;selected&quot; :options=&quot;options&quot; variant=&quot;connected&quot; />`"
    >
      <div class="flex flex-col gap-3">
        <MButtonGroup v-model="selectedPriority" :options="priorityOptions" variant="connected" :selection-required="true" />
        <div class="flex items-center gap-3 rounded-lg bg-surface-container-lowest px-4 py-3">
          <span
            v-if="selectedPriority"
            class="h-3 w-3 rounded-full"
            :style="{ backgroundColor: selectedPriority.color }"
          />
          <span class="text-body-medium text-on-surface">
            Priority: <strong>{{ selectedPriority?.level ?? 'none' }}</strong>
          </span>
          <span class="text-body-small text-on-surface-variant">
            (value is an object: {{ JSON.stringify(selectedPriority) }})
          </span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Practical Example"
      description="A file manager toolbar using button groups for view mode, sort order, and file type filters — driven entirely by v-model."
      :code="`<script setup>
const viewMode = ref('grid')
const sortBy = ref('name')
const fileFilters = ref(['images'])
</script>

<template>
  <MButtonGroup v-model=&quot;viewMode&quot; :options=&quot;viewOptions&quot; variant=&quot;connected&quot; :selection-required=&quot;true&quot; />
  <MButtonGroup v-model=&quot;sortBy&quot; :options=&quot;sortOptions&quot; variant=&quot;connected&quot; :selection-required=&quot;true&quot; />
  <MButtonGroup v-model=&quot;fileFilters&quot; :options=&quot;filterOptions&quot; :multi-select=&quot;true&quot; />
</template>`"
    >
      <div class="w-full rounded-xl bg-surface-container p-5">
        <div class="mb-5 flex flex-wrap items-center gap-4">
          <div class="flex flex-col gap-1.5">
            <span class="text-label-small text-on-surface-variant">View</span>
            <MButtonGroup
              v-model="viewMode"
              :options="[
                { value: 'list', icon: 'view_list' },
                { value: 'grid', icon: 'grid_view' },
                { value: 'columns', icon: 'view_column' },
              ]"
              variant="connected"
              :selection-required="true"
              size="xs"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <span class="text-label-small text-on-surface-variant">Sort by</span>
            <MButtonGroup
              v-model="sortBy"
              :options="[
                { value: 'name', label: 'Name' },
                { value: 'date', label: 'Date' },
                { value: 'size', label: 'Size' },
                { value: 'type', label: 'Type' },
              ]"
              variant="connected"
              :selection-required="true"
              size="xs"
            />
          </div>
          <div class="flex flex-col gap-1.5">
            <span class="text-label-small text-on-surface-variant">Show</span>
            <MButtonGroup
              v-model="fileFilters"
              :options="[
                { value: 'images', label: 'Images', icon: 'image' },
                { value: 'docs', label: 'Docs', icon: 'description' },
                { value: 'videos', label: 'Videos', icon: 'movie' },
              ]"
              :multi-select="true"
              size="xs"
            />
          </div>
        </div>

        <div class="rounded-lg bg-surface-container-lowest p-4">
          <div class="flex items-center gap-2 text-body-small text-on-surface-variant">
            <MIcon :name="viewMode === 'list' ? 'view_list' : viewMode === 'grid' ? 'grid_view' : 'view_column'" :size="16" />
            <span>{{ viewMode }} view</span>
            <span class="text-outline">·</span>
            <span>sorted by {{ sortBy }}</span>
            <span class="text-outline">·</span>
            <span>showing: {{ (fileFilters as string[]).join(', ') || 'all' }}</span>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <p class="mb-3 text-body-medium text-on-surface-variant">A single-select group is a radio group (role radiogroup, each button a radio, as Compose's samples give them Role.RadioButton); a multi-select one is a group of toggle buttons (aria-pressed).</p>
    <div class="overflow-hidden rounded-lg border border-outline-variant">
      <table class="w-full text-body-medium">
        <tbody>
          <tr v-for="[k, what] in groupKeys" :key="k" class="border-b border-outline-variant last:border-0">
            <td class="w-48 px-4 py-2 font-mono text-label-large">{{ k }}</td>
            <td class="px-4 py-2 text-on-surface-variant">{{ what }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="buttonGroupProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="buttonGroupEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="buttonGroupTypes" />

    <ComponentPager current="MButtonGroup" />
  </div>
</template>
