<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButtonGroup, MIcon, MMenuItem, MToggleButton } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const buttonGroupProps: PropDef[] = [
  { name: 'modelValue', type: 'T | null | T[]', description: "Selected value (null when none), or values with multiSelect (v-model) — any type, typed after the options' values (MButtonGroup is generic over T)" },
  { name: 'options', type: 'ButtonGroupOption<T>[]', description: 'See the type below' },
  { name: 'variant', type: "'standard' | 'connected'", default: "'standard'", description: 'Standard (separated) or connected (joined)' },
  { name: 'overflow', type: 'boolean', default: 'false', description: "Options that don't fit the group's width go into a ⋮ menu (Compose's overflowIndicator: a filled icon button), by label and icon, as plain rows (Compose's DropdownMenuItem, no state shown); choosing one there selects or toggles it. The first options stay. The group then takes its container's width at most; weighted options count at their share of the room. Horizontal only" },
  { name: 'overflowItemState', type: 'boolean', default: 'false', description: "Not M3: overflow rows of select and toggleable options show their state (a ✓ for multi select and toggles, the selected highlight for single select), as before 2.0.0. Off by default, as Compose's plain DropdownMenuItem rows" },
  { name: 'overflowLabel', type: 'string', description: "Accessible name and tooltip of the ⋮ button — defaults to the locale's moreOptions" },
  { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: "A row or a column (Compose's VerticalButtonGroupSample: 2dp apart when connected, full outer corners on the top and bottom buttons). In a column the buttons share the widest one's width" },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'sm'", description: 'Button size' },
  { name: 'multiSelect', type: 'boolean', default: 'false', description: 'Allow multiple selections' },
  { name: 'selectionRequired', type: 'boolean', default: 'false', description: 'At least one must be selected' },
  { name: 'buttonVariant', type: "'filled' | 'tonal' | 'outlined' | 'elevated' | 'text'", default: "'filled'", description: "The buttons' style, as MToggleButton's (Compose's ToggleButton, FilledTonalToggleButton, OutlinedToggleButton, ElevatedToggleButton). 'text' is not M3 (there's no text toggle button): no container and a primary label, a secondary-container fill when selected" },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary'", default: "'primary'", description: 'Selected button color, for the filled style' },
  { name: 'rippleColor', type: 'string', description: "Any CSS color for the press ripple; defaults to the button's content color. Same ripple as the v-ripple directive" },
  { name: 'checkmark', type: 'boolean', default: 'false', description: "A ✓ in place of a selected button's icon, as the older segmented buttons did. Off by default: like Compose's ToggleButtons, a selected button shows its checkedIcon, or its icon filled" },
  { name: 'fill', type: "boolean | 'compact' | number", default: 'false', description: "Full width: the group takes its container's whole width and the options without a weight share it equally (each at weight 1; weighted options keep theirs). true always; 'compact' only while the group's container (its parent) is narrower than 600px, M3's compact width class; a number, while it's narrower than that many px. In a column the buttons stretch to the full width. Like weights, a filled row never overflows. A plus over Compose, where you'd give every item Modifier.weight(1f)" },
  { name: 'expandedRatio', type: 'number', default: '0.15', description: "How much a pressed button grows, as a fraction of its width, taken from its neighbors (Compose's expandedRatio, ButtonGroupDefaults.ExpandedRatio). 0 turns it off; each neighbor still gives at most its content padding. Standard horizontal groups only" },
]

const buttonGroupEvents = [
  { name: 'update:modelValue', payload: 'unknown', description: 'Emitted on selection change — powers v-model' },
  { name: 'item-click', payload: 'ButtonGroupOption<T>', description: "A kind: 'clickable' option was clicked, in the group or the overflow menu" },
  { name: 'item-checked-change', payload: '[ButtonGroupOption<T>, boolean]', description: "A kind: 'toggleable' option asks for a new checked state" },
]

const buttonGroupSlots: SlotDef[] = [
  { name: '#custom-item', scope: '{ option, index, pressed }', description: "A kind: 'custom' option's content in the group (Compose's buttonGroupContent). With animateWidth on the option, give its root w-full so it follows the press growth" },
  { name: '#custom-menu-item', scope: '{ option, index, close }', description: "A kind: 'custom' option's row in the overflow menu (Compose's menuContent); close() dismisses the menu" },
]

// Keyboard (single select = WAI-ARIA APG radio group)
const groupKeys: [string, string][] = [
  ['Tab', 'Single select: into the group on the selected button (or the first enabled one), then out. Multi select: each button'],
  ['→ ↓ / ← ↑', 'Single select: the next / previous enabled button, selecting it (wraps; ← → follow the page direction)'],
  ['Space / Enter', "Presses the focused button (it morphs and grows as under a finger, as Compose's key presses), then selects (single), toggles (multi or toggleable) or runs it (clickable)"],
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
      { name: 'kind', type: "'select' | 'clickable' | 'toggleable' | 'custom'", description: "As ButtonGroupScope's builders. 'select' (default): part of the v-model selection. 'clickable' (clickableItem): a plain action Button, never selected, always Compose's filled Button whatever buttonVariant. 'toggleable' (toggleableItem): a toggle with its own checked state. 'custom' (customItem): drawn by #custom-item, and in the overflow menu by #custom-menu-item" },
      { name: 'onClick', type: '() => void', description: "clickable: the action (also emitted as item-click)" },
      { name: 'checked', type: 'boolean', description: 'toggleable: whether it is checked' },
      { name: 'onCheckedChange', type: '(checked: boolean) => void', description: 'toggleable: called with the new state (also emitted as item-checked-change)' },
      { name: 'weight', type: 'number', description: "Compose's Modifier.weight: once any option has one, the group fills its container's width and the weighted options share what the others leave, in proportion. Horizontal only" },
      { name: 'animateWidth', type: 'boolean', description: "custom: grows when pressed and lets its neighbors compress it (Compose's Modifier.animateWidth). Off by default, so a custom item neither grows nor gives way" },
    ],
  },
]

// Compose's ButtonGroupSample: plain action buttons that overflow into the ⋮ menu
const bgActionLog = ref('')
const bgActions: ButtonGroupOption<number>[] = Array.from({ length: 10 }, (_, i) => ({
  value: i,
  label: String(i),
  kind: 'clickable',
  onClick: () => { bgActionLog.value = `Clicked ${i}` },
}))

// One group mixing actions, toggles and a selection, with weights
const bgAlign = ref<string | null>('left')
const bgBold = ref(true)
const bgItalic = ref(false)
const bgEditorItems = computed<ButtonGroupOption<string>[]>(() => [
  { value: 'undo', icon: 'undo', ariaLabel: 'Undo', kind: 'clickable', onClick: () => { bgActionLog.value = 'Undo' } },
  { value: 'bold', label: 'Bold', icon: 'format_bold', kind: 'toggleable', checked: bgBold.value, onCheckedChange: (c) => { bgBold.value = c }, weight: 1 },
  { value: 'italic', label: 'Italic', icon: 'format_italic', kind: 'toggleable', checked: bgItalic.value, onCheckedChange: (c) => { bgItalic.value = c }, weight: 1 },
  { value: 'left', icon: 'format_align_left', ariaLabel: 'Align left' },
  { value: 'center', icon: 'format_align_center', ariaLabel: 'Center' },
])

// Compose's ButtonGroupWithCustomItemSample: custom toggle buttons, their own menu rows, expandedRatio = 1
const bgPlaces = [
  { value: 'work', label: 'Work', icon: 'work' },
  { value: 'restaurant', label: 'Restaurant', icon: 'restaurant' },
  { value: 'home', label: 'Home', icon: 'home' },
]
const bgPlaceChecked = ref<Record<string, boolean>>({ work: false, restaurant: false, home: false })
const bgCustomItems: ButtonGroupOption<string>[] = bgPlaces.map((p) => ({ value: p.value, label: p.label, kind: 'custom', animateWidth: true }))
const bgPlace = (v: unknown) => bgPlaces.find((p) => p.value === v)!

const bgSingle = ref<string | null>('left')
const bgFill = ref<string | null>('left')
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
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MButtonGroup</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A set of buttons that share selection state — standard (separated) or connected (joined into one pill),
        single or multi select, any value type. The shapes react as in Material 3 Expressive: in a standard group a
        selected button squares off and the one you press grows a little, pushing its neighbors aside; in a
        connected group the inner corners tighten while pressed and a selected button becomes a pill.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Variants"
      description="Standard (separated with gaps) and connected (joined, replaces segmented button). Shape morphs on selection."
      :code="`<div class=&quot;flex flex-col gap-4&quot;>
  <div>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Standard</p>
    <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;standard&quot; />
  </div>
  <div>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Connected</p>
    <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;connected&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const val = ref<string | null>('left')
const options = [
  { value: 'left', label: 'Left', icon: 'format_align_left' },
  { value: 'center', label: 'Center', icon: 'format_align_center' },
  { value: 'right', label: 'Right', icon: 'format_align_right' },
  { value: 'justify', label: 'Justify', icon: 'format_align_justify' },
]`"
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
      :code="`<div class=&quot;flex flex-col gap-4&quot;>
  <div>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Multi select (standard)</p>
    <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; :multi-select=&quot;true&quot; variant=&quot;standard&quot; />
  </div>
  <div>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Multi select (connected, selection required)</p>
    <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; :multi-select=&quot;true&quot; :selection-required=&quot;true&quot; variant=&quot;connected&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const val = ref<string[]>(['bold', 'italic'])
const options = [
  { value: 'bold', icon: 'format_bold' },
  { value: 'italic', icon: 'format_italic' },
  { value: 'underline', icon: 'format_underlined' },
  { value: 'strike', icon: 'strikethrough_s' },
]`"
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
      :code="`<div class=&quot;flex flex-col gap-4&quot;>
  <div v-for=&quot;bv in (['filled', 'tonal', 'outlined', 'elevated', 'text'] as const)&quot; :key=&quot;bv&quot;>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>{{ bv }}</p>
    <div class=&quot;flex flex-wrap gap-6&quot;>
      <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; :button-variant=&quot;bv&quot; />
      <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; :button-variant=&quot;bv&quot; variant=&quot;connected&quot; />
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const val = ref<string | null>('left')
const options = [
  { value: 'left', label: 'Left', icon: 'format_align_left' },
  { value: 'center', label: 'Center', icon: 'format_align_center' },
  { value: 'right', label: 'Right', icon: 'format_align_right' },
  { value: 'justify', label: 'Justify', icon: 'format_align_justify' },
]`"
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
      description="With overflow, the options that don't fit go into a ⋮ menu (Compose's ButtonGroup overflowIndicator). Drag the frame's corner: the first options stay as buttons, the rest show in the menu by label and icon, and choosing one there selects it. The rows are plain, as Compose's (overflow-item-state shows each one's state)."
      :code="`<div class=&quot;w-[520px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4&quot;>
  <MButtonGroup v-model=&quot;day&quot; :options=&quot;days&quot; overflow />
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const day = ref<string | null>('mon')
const days = [
  { value: 'mon', label: 'Monday', icon: 'work' },
  { value: 'tue', label: 'Tuesday', icon: 'school' },
  { value: 'wed', label: 'Wednesday', icon: 'fitness_center' },
  { value: 'thu', label: 'Thursday', icon: 'restaurant' },
  { value: 'fri', label: 'Friday', icon: 'local_bar' },
  { value: 'sat', label: 'Saturday', icon: 'hiking' },
]`"
    >
      <div class="w-[520px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4">
        <MButtonGroup v-model="bgDay" :options="bgDays" overflow />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Actions, Toggles and Custom Items"
      description="Like Compose's ButtonGroupScope, an option's kind makes it a plain action button (clickable, ButtonGroupSample: ten actions overflowing into the ⋮ menu), a toggle with its own checked state (toggleable), so one group mixes actions, toggles and a selection, or custom content with its own menu row (custom, ButtonGroupWithCustomItemSample with expanded-ratio 1). weight shares the row's room like Modifier.weight."
      :code="`<div class=&quot;flex flex-col gap-6&quot;>
  <div>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Clickable items, overflowing</p>
    <div class=&quot;w-[420px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4&quot;>
      <MButtonGroup :model-value=&quot;null&quot; :options=&quot;bgActions&quot; overflow />
    </div>
  </div>
  <div>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Mixed, with weights ({{ bgActionLog || 'nothing clicked' }} · bold {{ bgBold }} · italic {{ bgItalic }} · {{ align }})</p>
    <div class=&quot;w-[560px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4&quot;>
      <MButtonGroup v-model=&quot;align&quot; :options=&quot;bgEditorItems&quot; />
    </div>
  </div>
  <div>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Custom items, expanded-ratio 1</p>
    <div class=&quot;w-[420px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4&quot;>
      <MButtonGroup :model-value=&quot;null&quot; :options=&quot;bgCustomItems&quot; :expanded-ratio=&quot;1&quot; overflow>
        <template #custom-item=&quot;{ option }&quot;>
          <MToggleButton v-model:checked=&quot;bgPlaceChecked[option.value as string]&quot; :icon=&quot;place(option.value).icon&quot; class=&quot;w-full&quot;>
            {{ place(option.value).label }}
          </MToggleButton>
        </template>
        <template #custom-menu-item=&quot;{ option, close }&quot;>
          <MMenuItem :icon=&quot;place(option.value).icon&quot; @click=&quot;bgPlaceChecked[option.value as string] = !bgPlaceChecked[option.value as string]; close()&quot;>
            {{ place(option.value).label }}
          </MMenuItem>
        </template>
      </MButtonGroup>
    </div>
  </div>
</div>`"
      :script="`import { ref, computed } from 'vue'
import { MButtonGroup, MToggleButton, MMenuItem, type ButtonGroupOption } from '@m3ui-vue/m3ui-vue'

// Compose's ButtonGroupSample: plain action buttons that overflow into the ⋮ menu
const bgActionLog = ref('')
const bgActions: ButtonGroupOption<number>[] = Array.from({ length: 10 }, (_, i) => ({
  value: i,
  label: String(i),
  kind: 'clickable',
  onClick: () => { bgActionLog.value = \`Clicked \${i}\` },
}))
// One group mixing actions, toggles and a selection, with weights
const align = ref<string | null>('left')
const bgBold = ref(true)
const bgItalic = ref(false)
const bgEditorItems = computed<ButtonGroupOption<string>[]>(() => [
  { value: 'undo', icon: 'undo', ariaLabel: 'Undo', kind: 'clickable', onClick: () => { bgActionLog.value = 'Undo' } },
  { value: 'bold', label: 'Bold', icon: 'format_bold', kind: 'toggleable', checked: bgBold.value, onCheckedChange: (c) => { bgBold.value = c }, weight: 1 },
  { value: 'italic', label: 'Italic', icon: 'format_italic', kind: 'toggleable', checked: bgItalic.value, onCheckedChange: (c) => { bgItalic.value = c }, weight: 1 },
  { value: 'left', icon: 'format_align_left', ariaLabel: 'Align left' },
  { value: 'center', icon: 'format_align_center', ariaLabel: 'Center' },
])
// Compose's ButtonGroupWithCustomItemSample: custom toggle buttons, their own menu rows, expandedRatio = 1
const bgPlaces = [
  { value: 'work', label: 'Work', icon: 'work' },
  { value: 'restaurant', label: 'Restaurant', icon: 'restaurant' },
  { value: 'home', label: 'Home', icon: 'home' },
]
const bgPlaceChecked = ref<Record<string, boolean>>({ work: false, restaurant: false, home: false })
const bgCustomItems: ButtonGroupOption<string>[] = bgPlaces.map((p) => ({ value: p.value, label: p.label, kind: 'custom', animateWidth: true }))
const place = (v: unknown) => bgPlaces.find((p) => p.value === v)!`"
    >
      <div class="flex flex-col gap-6">
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Clickable items, overflowing</p>
          <div class="w-[420px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4">
            <MButtonGroup :model-value="null" :options="bgActions" overflow />
          </div>
        </div>
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Mixed, with weights ({{ bgActionLog || 'nothing clicked' }} · bold {{ bgBold }} · italic {{ bgItalic }} · {{ bgAlign }})</p>
          <div class="w-[560px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4">
            <MButtonGroup v-model="bgAlign" :options="bgEditorItems" />
          </div>
        </div>
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Custom items, expanded-ratio 1</p>
          <div class="w-[420px] max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4">
            <MButtonGroup :model-value="null" :options="bgCustomItems" :expanded-ratio="1" overflow>
              <template #custom-item="{ option }">
                <MToggleButton v-model:checked="bgPlaceChecked[option.value as string]" :icon="bgPlace(option.value).icon" class="w-full">
                  {{ bgPlace(option.value).label }}
                </MToggleButton>
              </template>
              <template #custom-menu-item="{ option, close }">
                <MMenuItem :icon="bgPlace(option.value).icon" @click="bgPlaceChecked[option.value as string] = !bgPlaceChecked[option.value as string]; close()">
                  {{ bgPlace(option.value).label }}
                </MMenuItem>
              </template>
            </MButtonGroup>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Full width"
      description="fill makes the group take its container's whole width, every button an equal share (as giving each one weight: 1; an option with its own weight keeps it). fill=&quot;compact&quot; does that only while the container is narrower than 600px, M3's compact width: drag the box's corner to see it switch; a number sets your own breakpoint in px. Not in Compose as such (a plus): there you'd put Modifier.weight(1f) on every item."
      :code="`<MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;connected&quot; fill />

<div class=&quot;w-full max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4&quot;>
  <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; fill=&quot;compact&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const val = ref<string | null>('left')
const options = [
  { value: 'left', label: 'Left', icon: 'format_align_left' },
  { value: 'center', label: 'Center', icon: 'format_align_center' },
  { value: 'right', label: 'Right', icon: 'format_align_right' },
]`"
    >
      <div class="flex w-full flex-col gap-6">
        <MButtonGroup v-model="bgFill" :options="bgOptions.slice(0, 3)" variant="connected" fill />
        <div class="w-full max-w-full resize-x overflow-hidden rounded-xl border border-outline-variant p-4">
          <MButtonGroup v-model="bgFill" :options="bgOptions.slice(0, 3)" fill="compact" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical"
      description="orientation=&quot;vertical&quot; stacks the buttons, as Compose's VerticalButtonGroupSample: connected ones sit 2dp apart with full corners at the top and bottom, and the selected one becomes a pill."
      :code="`<div class=&quot;flex flex-wrap items-start gap-8&quot;>
  <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;connected&quot; orientation=&quot;vertical&quot; />
  <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; variant=&quot;connected&quot; orientation=&quot;vertical&quot; button-variant=&quot;tonal&quot; />
  <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; orientation=&quot;vertical&quot; button-variant=&quot;outlined&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const val = ref<string | null>('left')
const options = [
  { value: 'left', label: 'Left', icon: 'format_align_left' },
  { value: 'center', label: 'Center', icon: 'format_align_center' },
  { value: 'right', label: 'Right', icon: 'format_align_right' },
  { value: 'justify', label: 'Justify', icon: 'format_align_justify' },
]`"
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
      :code="`<div class=&quot;flex flex-col gap-3&quot;>
  <div v-for=&quot;sz in (['xs', 'sm', 'md', 'lg', 'xl'] as const)&quot; :key=&quot;sz&quot; class=&quot;flex items-center gap-4&quot;>
    <span class=&quot;w-8 text-label-medium text-on-surface-variant&quot;>{{ sz }}</span>
    <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; :size=&quot;sz&quot; variant=&quot;connected&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const val = ref<string | null>('left')
const options = [
  { value: 'left', label: 'Left', icon: 'format_align_left' },
  { value: 'center', label: 'Center', icon: 'format_align_center' },
  { value: 'right', label: 'Right', icon: 'format_align_right' },
  { value: 'justify', label: 'Justify', icon: 'format_align_justify' },
]`"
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
      :code="`<div class=&quot;flex flex-wrap gap-4&quot;>
  <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; color=&quot;primary&quot; variant=&quot;connected&quot; />
  <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; color=&quot;secondary&quot; variant=&quot;connected&quot; />
  <MButtonGroup v-model=&quot;val&quot; :options=&quot;options&quot; color=&quot;tertiary&quot; variant=&quot;connected&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'

const val = ref<string | null>('left')
const options = [
  { value: 'left', label: 'Left', icon: 'format_align_left' },
  { value: 'center', label: 'Center', icon: 'format_align_center' },
  { value: 'right', label: 'Right', icon: 'format_align_right' },
  { value: 'justify', label: 'Justify', icon: 'format_align_justify' },
]`"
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
      :code="`<div class=&quot;flex flex-col gap-3&quot;>
  <MButtonGroup v-model=&quot;selected&quot; :options=&quot;options&quot; variant=&quot;connected&quot; :selection-required=&quot;true&quot; />
  <div class=&quot;flex items-center gap-3 rounded-lg bg-surface-container-lowest px-4 py-3&quot;>
    <span
      v-if=&quot;selected&quot;
      class=&quot;h-3 w-3 rounded-full&quot;
      :style=&quot;{ backgroundColor: selected.color }&quot;
    />
    <span class=&quot;text-body-medium text-on-surface&quot;>
      Priority: <strong>{{ selected?.level ?? 'none' }}</strong>
    </span>
    <span class=&quot;text-body-small text-on-surface-variant&quot;>
      (value is an object: {{ JSON.stringify(selected) }})
    </span>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup, type ButtonGroupOption } from '@m3ui-vue/m3ui-vue'

interface Priority { level: string; color: string }
const selected = ref<Priority | null>({ level: 'medium', color: '#f59e0b' })
const options: ButtonGroupOption<Priority>[] = [
  { value: { level: 'low', color: '#22c55e' }, label: 'Low', icon: 'arrow_downward' },
  { value: { level: 'medium', color: '#f59e0b' }, label: 'Medium', icon: 'remove' },
  { value: { level: 'high', color: '#ef4444' }, label: 'High', icon: 'arrow_upward' },
  { value: { level: 'critical', color: '#dc2626' }, label: 'Critical', icon: 'priority_high' },
]`"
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
      :code="`<div class=&quot;w-full rounded-xl bg-surface-container p-5&quot;>
  <div class=&quot;mb-5 flex flex-wrap items-center gap-4&quot;>
    <div class=&quot;flex flex-col gap-1.5&quot;>
      <span class=&quot;text-label-small text-on-surface-variant&quot;>View</span>
      <MButtonGroup
        v-model=&quot;viewMode&quot;
        :options=&quot;[
          { value: 'list', icon: 'view_list' },
          { value: 'grid', icon: 'grid_view' },
          { value: 'columns', icon: 'view_column' },
        ]&quot;
        variant=&quot;connected&quot;
        :selection-required=&quot;true&quot;
        size=&quot;xs&quot;
      />
    </div>
    <div class=&quot;flex flex-col gap-1.5&quot;>
      <span class=&quot;text-label-small text-on-surface-variant&quot;>Sort by</span>
      <MButtonGroup
        v-model=&quot;sortBy&quot;
        :options=&quot;[
          { value: 'name', label: 'Name' },
          { value: 'date', label: 'Date' },
          { value: 'size', label: 'Size' },
          { value: 'type', label: 'Type' },
        ]&quot;
        variant=&quot;connected&quot;
        :selection-required=&quot;true&quot;
        size=&quot;xs&quot;
      />
    </div>
    <div class=&quot;flex flex-col gap-1.5&quot;>
      <span class=&quot;text-label-small text-on-surface-variant&quot;>Show</span>
      <MButtonGroup
        v-model=&quot;fileFilters&quot;
        :options=&quot;[
          { value: 'images', label: 'Images', icon: 'image' },
          { value: 'docs', label: 'Docs', icon: 'description' },
          { value: 'videos', label: 'Videos', icon: 'movie' },
        ]&quot;
        :multi-select=&quot;true&quot;
        size=&quot;xs&quot;
      />
    </div>
  </div>

  <div class=&quot;rounded-lg bg-surface-container-lowest p-4&quot;>
    <div class=&quot;flex items-center gap-2 text-body-small text-on-surface-variant&quot;>
      <MIcon :name=&quot;viewMode === 'list' ? 'view_list' : viewMode === 'grid' ? 'grid_view' : 'view_column'&quot; :size=&quot;16&quot; />
      <span>{{ viewMode }} view</span>
      <span class=&quot;text-outline&quot;>·</span>
      <span>sorted by {{ sortBy }}</span>
      <span class=&quot;text-outline&quot;>·</span>
      <span>showing: {{ (fileFilters as string[]).join(', ') || 'all' }}</span>
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButtonGroup, MIcon } from '@m3ui-vue/m3ui-vue'

const viewMode = ref<string | null>('grid')
const sortBy = ref<string | null>('name')
const fileFilters = ref<string[]>(['images'])`"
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

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="buttonGroupSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="buttonGroupTypes" />

    <ComponentPager current="MButtonGroup" />
  </div>
</template>
