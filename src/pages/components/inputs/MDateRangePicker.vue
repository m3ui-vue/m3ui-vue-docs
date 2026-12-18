<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePicker } from '@m3ui-vue/m3ui-vue'
import type { DateRange } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref<{ start: Date | null; end: Date | null }>({ start: null, end: null })
const dateRange = ref<DateRange>({ start: null, end: null })
const autoModeVal = ref<DateRange>({ start: null, end: null })
const typedRange = ref<DateRange>({ start: null, end: null })
const fullRange = ref<DateRange>({ start: null, end: null })

const dateRangeProps: PropDef[] = [
  { name: 'modelValue', type: 'DateRange', description: 'Selected date range (v-model) — see the type below' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: "How it opens: a panel under the field, or the range picker as a dialog (Compose's DateRangePicker under a close / Save row; its title is the label; the value changes on Save); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise" },
  { name: 'dialogTitle', type: 'string', description: "The dialog's title (mode=\"modal\"); defaults to the label, then the locale's 'Select range'" },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "What the dialog (mode=\"modal\") opens on: the month grid, or the two dates typed in the locale's order (Compose's initialDisplayMode = DisplayMode.Input). v-model:display-mode keeps the toggle's choice for the next time" },
  { name: 'showModeToggle', type: 'boolean', default: 'true', description: "Show the dialog's header toggle between picking and typing (mode=\"modal\", Compose's showModeToggle)" },
  { name: 'fullscreen', type: "boolean | 'auto'", default: "'auto'", description: "The dialog (mode=\"modal\"). 'auto': full screen on phones, a dialog on wider windows (full screen while the window's shorter side is at most 480px, MDC-Android MaterialDatePicker's rule for range pickers), switching live on resize without losing the selection. true always fills the screen, as Compose's DateRangePickerSample (fillMaxSize); false always opens a centered 360px dialog at most 568dp tall" },
  { name: 'confirmText', type: 'string', description: "The dialog's confirm button text (mode=\"modal\") — defaults to the current locale's 'Save'" },
  { name: 'placeholder', type: 'string', description: "Placeholder shown when no range is selected — falls back to label, then the current locale's string" },
  { name: 'min', type: 'string', description: 'Minimum date (YYYY-MM-DD)' },
  { name: 'max', type: 'string', description: 'Maximum date (YYYY-MM-DD)' },
  { name: 'yearRange', type: '[number, number]', default: '[1900, 2100]', description: 'The years offered: in the panel, by the year grid (opened from the month title; years with no day inside min/max disabled); in the dialog, the months its list scrolls through' },
  { name: 'monthPicker', type: 'boolean', default: 'false', description: 'Split the month title into a month button (a grid of the twelve months, to jump to one in one tap) and a year button (the year grid), in the docked panel (the dialog\'s months scroll). Not in M3, whose pickers only jump by year; settable app-wide with createM3UI({ defaults: { MDateRangePicker: { monthPicker: true } } })' },
  { name: 'selectableDates', type: '(iso: string) => boolean', description: "Which days can be picked, on top of min/max (Compose's SelectableDates.isSelectableDate): called with each day as YYYY-MM-DD; false shows it disabled" },
  { name: 'selectableYears', type: '(year: number) => boolean', description: "Which years can be picked (SelectableDates.isSelectableYear): a year left out is disabled in the year grid, with all its days" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the picker' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors()): 12dp corners and the label inside the box; outlined with an outline-variant border, filled on surface-container with no indicator line" },
  { name: 'variant', type: "'outlined' | 'filled'", default: "'outlined'", description: "The field's box: outlined, or filled (surface-container-highest with a bottom indicator, as Compose's TextField; with tonal, the tonal filled box on surface-container with no indicator)" },
  { name: 'labelPosition', type: "'cutout' | 'inside' | 'above'", default: "outlined: 'cutout', filled/tonal: 'inside'", description: "Where the always-small label sits (Compose's TextFieldLabelPosition): cut into the outlined border, inside the box, or above it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label (Compose's minimizedAlignment / Above(alignment))" },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'hint', type: 'string', description: 'Hint text below the field' },
  { name: 'locale', type: 'string', description: "Locale for month/day names. Falls back to the app's configured locale (createM3UI({ locale })) — same pattern as MRelativeTime" },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the border' },
  { name: 'prevMonthLabel', type: 'string', description: "Aria label for the previous-month button — defaults to the current locale's string" },
  { name: 'nextMonthLabel', type: 'string', description: "Aria label for the next-month button — defaults to the current locale's string" },
  { name: 'pickStartText', type: 'string', description: "Header text shown while picking the start date — defaults to the current locale's string" },
  { name: 'pickEndText', type: 'string', description: "Header text shown while picking the end date — defaults to the current locale's string" },
]

const dateRangeEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'DateRange', description: 'Emitted with the picked range — powers v-model' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: "The mode the dialog's toggle switched to (mode=\"modal\") — powers v-model:display-mode" },
  { name: 'blur', payload: '—', description: 'Emitted when the focus leaves the field (not while its picker is open)' },
]

const dateRangeTypes: TypeDef[] = [
  {
    name: 'DateRange',
    description: 'Also used by MDateRangePickerModal',
    fields: [
      { name: 'start', type: 'string | null', required: true, description: 'Start date in YYYY-MM-DD format, or null if unset' },
      { name: 'end', type: 'string | null', required: true, description: 'End date in YYYY-MM-DD format, or null if unset' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDateRangePicker</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An inline, dropdown-anchored calendar for selecting a start and end date, with range highlighting.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Date Range"
      description="Select a start and end date. Tap the month title to jump to another year."
      :code="`<div class=&quot;w-full max-w-sm&quot;>
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Period&quot; />
</div>
<p v-if=&quot;range.start&quot; class=&quot;mt-2 text-body-medium text-on-surface-variant&quot;>
  {{ range.start }} — {{ range.end ?? '...' }}
</p>`"
      :script="`import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="w-full max-w-sm">
        <MDateRangePicker v-model="dateRange" label="Period" />
      </div>
      <p v-if="dateRange.start" class="mt-2 text-body-medium text-on-surface-variant">
        {{ dateRange.start }} — {{ dateRange.end ?? '...' }}
      </p>
    </ComponentDemo>

    <ComponentDemo
      title="Variants & Label Position"
      description="variant=&quot;filled&quot; gives the field Compose's filled TextField box (its label inside); label-position=&quot;above&quot; puts the label above the box, and label-alignment aligns it (Compose's TextFieldLabelPosition). With tonal, filled is the tonal filled box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Filled&quot; variant=&quot;filled&quot; />
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Filled tonal&quot; variant=&quot;filled&quot; tonal />
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Outlined tonal&quot; tonal />
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Above&quot; label-position=&quot;above&quot; />
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Centered&quot; label-alignment=&quot;center&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MDateRangePicker v-model="dateRange" label="Filled" variant="filled" />
        <MDateRangePicker v-model="dateRange" label="Filled tonal" variant="filled" tonal />
        <MDateRangePicker v-model="dateRange" label="Outlined tonal" tonal />
        <MDateRangePicker v-model="dateRange" label="Above" label-position="above" />
        <MDateRangePicker v-model="dateRange" label="Centered" label-alignment="center" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the trigger M3 Expressive's look, as MTextField's outlined one (Compose's roundedShape and tonalColors()): 12dp corners, a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MDateRangePicker v-model=&quot;tonalSel&quot; label=&quot;Label&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePicker } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<{ start: Date | null; end: Date | null }>({ start: null, end: null })`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MDateRangePicker v-model="tonalSel" label="Label" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal mode"
      description="With mode=&quot;modal&quot; the field opens Compose's DateRangePicker instead of the panel under it, full screen on phones and a dialog on wider windows (resize the window while it's open to see it switch): a row with a close button and Save over the header (titled by the label, or dialog-title), the weekdays fixed on top and the months scrolling under them, one after another. The value only changes on Save. Handy on small screens."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Trip&quot; mode=&quot;modal&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="w-full sm:w-80">
        <MDateRangePicker v-model="dateRange" label="Trip" mode="modal" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Trip&quot; mode=&quot;auto&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePicker } from '@m3ui-vue/m3ui-vue'
import type { DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="w-full sm:w-80">
        <MDateRangePicker v-model="autoModeVal" label="Trip" mode="auto" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Typing the range"
      description="display-mode=&quot;input&quot; opens the dialog on Compose's DateRangeInput: a start and an end field in the locale's order. An end before the start (or a start after the end) shows &quot;Invalid date range input&quot; and isn't taken. The header's toggle switches back to the calendar (v-model:display-mode keeps that choice); show-mode-toggle=&quot;false&quot; hides it."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Trip&quot; mode=&quot;modal&quot; display-mode=&quot;input&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="w-full sm:w-80">
        <MDateRangePicker v-model="typedRange" label="Trip" mode="modal" display-mode="input" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Always a dialog, or always full screen"
      description=":fullscreen=&quot;false&quot; always opens the picker in a centered 360px dialog, at most 568dp tall (DatePickerModalTokens.ContainerHeight) plus its close / Save row, the months scrolling inside it, even on a phone; :fullscreen=&quot;true&quot; always fills the screen. The default, 'auto', picks by the window's size."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Stay&quot; mode=&quot;modal&quot; :fullscreen=&quot;false&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePicker, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="w-full sm:w-80">
        <MDateRangePicker v-model="fullRange" label="Stay" mode="modal" :fullscreen="false" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="dateRangeProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="dateRangeEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="dateRangeTypes" />

    <ComponentPager current="MDateRangePicker" />
  </div>
</template>
