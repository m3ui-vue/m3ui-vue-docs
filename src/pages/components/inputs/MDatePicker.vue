<script setup lang="ts">
import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref<Date | null>(null)
const dateVal = ref<string | null>(null)
const autoModeVal = ref<string | null>(null)
const dateMinMax = ref<string | null>(null)
const birthVal = ref<string | null>('1990-05-14')
const todayIso = new Date().toISOString().slice(0, 10)
const typedVal = ref<string | null>(null)
const monthVal = ref<string | null>(null)
const monthModalVal = ref<string | null>(null)
const weekdayVal = ref<string | null>(null)
// Compose's SelectableDates sample: no weekends
const noWeekends = (iso: string) => ![0, 6].includes(new Date(`${iso}T00:00:00`).getDay())

const datePickerProps: PropDef[] = [
  { name: 'modelValue', type: 'string | null', description: 'Selected date (YYYY-MM-DD, v-model)' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: "How it opens: a panel under the field, or the picker as a dialog (Compose's DatePickerDialog: header with the mode toggle, Cancel / OK; its title is the label; the value changes on OK); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise" },
  { name: 'dialogTitle', type: 'string', description: "The dialog's title (mode=\"modal\"); defaults to the label, then the locale's 'Select date'" },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "What the dialog (mode=\"modal\") opens on: the month grid, or the date typed in the locale's order (Compose's initialDisplayMode = DisplayMode.Input). v-model:display-mode keeps the toggle's choice for the next time" },
  { name: 'showModeToggle', type: 'boolean', default: 'true', description: "Show the dialog's header toggle between picking and typing (mode=\"modal\", Compose's showModeToggle)" },
  { name: 'placeholder', type: 'string', description: "Placeholder shown when no date is selected — falls back to label, then the current locale's string" },
  { name: 'min', type: 'string', description: 'Minimum selectable date (YYYY-MM-DD)' },
  { name: 'max', type: 'string', description: 'Maximum selectable date (YYYY-MM-DD)' },
  { name: 'yearRange', type: '[number, number]', default: '[1900, 2100]', description: 'First and last year the year grid (opened from the month title) offers; years with no day inside min/max are disabled' },
  { name: 'monthPicker', type: 'boolean', default: 'false', description: 'Split the month title into a month button (a grid of the twelve months, to jump to one in one tap) and a year button (the year grid). Not in M3, whose pickers only jump by year; settable app-wide with createM3UI({ defaults: { MDatePicker: { monthPicker: true } } })' },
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
]

const datePickerEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | null', description: 'Emitted with the picked date — powers v-model' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: "The mode the dialog's toggle switched to (mode=\"modal\") — powers v-model:display-mode" },
  { name: 'blur', payload: '—', description: 'Emitted when the focus leaves the field (not while its picker is open)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDatePicker</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An inline, dropdown-anchored calendar date picker with locale support and min/max range clamping.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Date Picker"
      description="Calendar-based date selection. Month/day names follow the app's configured locale by default (left), or pass locale to override it independently (right)."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Date&quot; />
  <MDatePicker v-model=&quot;date&quot; label=&quot;Date (en)&quot; locale=&quot;en-US&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MDatePicker v-model="dateVal" label="Date" />
        <MDatePicker v-model="dateVal" label="Date (en)" locale="en-US" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Variants & Label Position"
      description="variant=&quot;filled&quot; gives the field Compose's filled TextField box (its label inside); label-position=&quot;above&quot; puts the label above the box, and label-alignment aligns it (Compose's TextFieldLabelPosition). With tonal, filled is the tonal filled box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Filled&quot; variant=&quot;filled&quot; />
  <MDatePicker v-model=&quot;date&quot; label=&quot;Filled tonal&quot; variant=&quot;filled&quot; tonal />
  <MDatePicker v-model=&quot;date&quot; label=&quot;Outlined tonal&quot; tonal />
  <MDatePicker v-model=&quot;date&quot; label=&quot;Above&quot; label-position=&quot;above&quot; />
  <MDatePicker v-model=&quot;date&quot; label=&quot;Centered&quot; label-alignment=&quot;center&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MDatePicker v-model="dateVal" label="Filled" variant="filled" />
        <MDatePicker v-model="dateVal" label="Filled tonal" variant="filled" tonal />
        <MDatePicker v-model="dateVal" label="Outlined tonal" tonal />
        <MDatePicker v-model="dateVal" label="Above" label-position="above" />
        <MDatePicker v-model="dateVal" label="Centered" label-alignment="center" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the trigger M3 Expressive's look, as MTextField's outlined one (Compose's roundedShape and tonalColors()): 12dp corners, a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MDatePicker v-model=&quot;tonalSel&quot; label=&quot;Label&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<Date | null>(null)`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MDatePicker v-model="tonalSel" label="Label" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Min/Max range"
      description="Dates outside min/max are shown disabled in the calendar grid, and so are the years outside them in the year grid the month title opens."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Appointment&quot; min=&quot;2026-01-01&quot; max=&quot;2026-12-31&quot; hint=&quot;Only 2026 dates are selectable&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)`"
    >
      <div class="w-full sm:w-80">
        <MDatePicker v-model="dateMinMax" label="Appointment" min="2026-01-01" max="2026-12-31" hint="Only 2026 dates are selectable" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal mode"
      description="With mode=&quot;modal&quot; the field opens the picker as a dialog (Compose's DatePickerDialog: the month grid, or the typed date with the header's edit icon) instead of the panel under it, titled by the label (or dialog-title); the value only changes on OK. Tap the month title to jump to another year. Handy on small screens."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Birthday&quot; mode=&quot;modal&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)`"
    >
      <div class="w-full sm:w-80">
        <MDatePicker v-model="dateVal" label="Birthday" mode="modal" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Birthday&quot; mode=&quot;auto&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)`"
    >
      <div class="w-full sm:w-80">
        <MDatePicker v-model="autoModeVal" label="Birthday" mode="auto" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Year Selection"
      description="The month title (with ▾) opens a grid of years, as in M3: pick one to jump there keeping the month, then choose the day. Arrow keys move through the grid. Here, a birth date in the dialog: yearRange lists 1920 to 2100 and max (today) disables the years after this one, as Compose does with its selectable dates."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDatePicker v-model=&quot;birth&quot; label=&quot;Birth date&quot; mode=&quot;modal&quot; :max=&quot;today&quot; :year-range=&quot;[1920, 2100]&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const birth = ref<string | null>('1990-05-14')
const today = new Date().toISOString().slice(0, 10)`"
    >
      <div class="w-full sm:w-80">
        <MDatePicker v-model="birthVal" label="Birth date" mode="modal" :max="todayIso" :year-range="[1920, 2100]" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Month Selection"
      description="month-picker splits the month title in two: the month opens a grid of the twelve months, to jump to one in one tap instead of stepping with the arrows (while it is open, the arrows step the year), and the year opens the year grid. Months with no day inside min/max are disabled, this month is outlined and arrow keys move through the grid. A plus on M3, whose pickers only jump by year: off by default, or on app-wide with createM3UI({ defaults: { MDatePicker: { monthPicker: true } } })."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Docked&quot; month-picker />
  <MDatePicker v-model=&quot;date2&quot; label=&quot;Dialog&quot; mode=&quot;modal&quot; month-picker />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
const date2 = ref<string | null>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MDatePicker v-model="monthVal" label="Docked" month-picker />
        <MDatePicker v-model="monthModalVal" label="Dialog" mode="modal" month-picker />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Typing the date"
      description="display-mode=&quot;input&quot; opens the dialog on Compose's DateInput: an outlined field that takes digits only and draws the locale's delimiters (DD/MM/YYYY in Spain, MM/DD/YYYY in the US). A date that isn't one, falls outside yearRange or isn't allowed shows Compose's error and leaves OK disabled. The header's calendar icon goes back to the grid (v-model:display-mode keeps that choice); show-mode-toggle=&quot;false&quot; hides it."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Date&quot; mode=&quot;modal&quot; display-mode=&quot;input&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)`"
    >
      <div class="w-full sm:w-80">
        <MDatePicker v-model="typedVal" label="Date" mode="modal" display-mode="input" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Selectable dates"
      description="selectableDates decides day by day which ones can be picked, on top of min/max (Compose's SelectableDates): here weekdays only, in the panel and in the dialog. Typed weekends are refused with &quot;Date not allowed&quot;. selectableYears does the same for whole years."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MDatePicker v-model=&quot;date&quot; label=&quot;Weekday&quot; :selectable-dates=&quot;noWeekends&quot; />
  <MDatePicker v-model=&quot;date&quot; label=&quot;Weekday (dialog)&quot; mode=&quot;modal&quot; :selectable-dates=&quot;noWeekends&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDatePicker } from '@m3ui-vue/m3ui-vue'

const date = ref<string | null>(null)
// Compose's SelectableDates sample: no weekends
const noWeekends = (iso: string) => ![0, 6].includes(new Date(\`\${iso}T00:00:00\`).getDay())`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MDatePicker v-model="weekdayVal" label="Weekday" :selectable-dates="noWeekends" />
        <MDatePicker v-model="weekdayVal" label="Weekday (dialog)" mode="modal" :selectable-dates="noWeekends" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="datePickerProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="datePickerEvents" />

    <ComponentPager current="MDatePicker" />
  </div>
</template>
