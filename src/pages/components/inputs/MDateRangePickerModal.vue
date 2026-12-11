<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDateRangePickerModal, MAlert } from '@m3ui-vue/m3ui-vue'
import type { DateRange } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const showDateRangePicker = ref(false)
const dateRangeModalVal = ref<DateRange>({ start: null, end: null })
const showTypedRange = ref(false)
const typedRange = ref<DateRange>({ start: null, end: null })

const dateRangePickerModalProps: PropDef[] = [
  { name: 'modelValue', type: 'DateRange', description: 'Selected date range (v-model) — see the DateRange type on the MDateRangePicker page' },
  { name: 'show', type: 'boolean', default: 'false', description: 'Controls dialog visibility (v-model:show)' },
  { name: 'min', type: 'string', description: 'Minimum selectable date (YYYY-MM-DD)' },
  { name: 'max', type: 'string', description: 'Maximum selectable date (YYYY-MM-DD)' },
  { name: 'yearRange', type: '[number, number]', default: '[1900, 2100]', description: 'The months the list scrolls through (every month of these years) and the years a typed date may fall in' },
  { name: 'selectableDates', type: '(iso: string) => boolean', description: "Which days can be picked, on top of min/max (Compose's SelectableDates.isSelectableDate): called with each day as YYYY-MM-DD; false shows it disabled and refuses it when typed" },
  { name: 'selectableYears', type: '(year: number) => boolean', description: "Which years can be picked (SelectableDates.isSelectableYear): a year left out is disabled in the year grid, with all its days" },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "The mode it opens in: the month grid, or the date typed in the locale's order (Compose's initialDisplayMode = DisplayMode.Input). v-model:display-mode keeps the toggle's choice for the next time" },
  { name: 'showModeToggle', type: 'boolean', default: 'true', description: "Show the header's toggle between picking and typing (Compose's showModeToggle)" },
  { name: 'locale', type: 'string', description: "Locale for month/day names. Falls back to the app's configured locale (createM3UI({ locale })) — same pattern as MRelativeTime" },
  { name: 'title', type: 'string', default: "'Select range'", description: 'Dialog title' },
  { name: 'fullscreen', type: "boolean | 'auto'", default: "'auto'", description: "'auto': full screen on phones, a dialog on wider windows (full screen while the window's shorter side is at most 480px, MDC-Android MaterialDatePicker's rule for range pickers), switching live on resize without losing the selection. true always fills the screen (Compose's DateRangePickerSample, fillMaxSize); false always opens a centered 360px dialog at most 568dp tall" },
  { name: 'confirmText', type: 'string', description: "The confirm button's text — defaults to the current locale's 'Save'" },
]

const dateRangePickerModalEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'DateRange', description: 'Emitted when the end date is confirmed — powers v-model' },
  { name: 'update:show', payload: 'boolean', description: 'Emitted when the dialog opens or closes — powers v-model:show' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: 'The mode the toggle switched to — powers v-model:display-mode' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDateRangePickerModal</h1>
    </PageHeader>
    <MAlert type="warning" title="Deprecated since 2.0.0" class="mb-6">
      MDateRangePickerModal keeps working but will be removed in a later major. Use <code class="font-mono">MDateRangePicker</code> with <code class="font-mono">mode="modal"</code>, or <code class="font-mono">MDateRangePickerInline</code> inside an <code class="font-mono">MDialog</code> instead.
    </MAlert>
    <p class="mb-8 text-body-large text-on-surface-variant">
      A modal, centered date range picker, Compose's DateRangePicker in a dialog: the month grid with the range
      highlighted or, with the header's toggle, the two dates typed, under a row with a close button and Save (as
      Compose's DateRangePickerSample lays it out). Its insides are the same as
      MDateRangePickerInline's (the picker laid out in the page) and MDateRangePicker's mode="modal".
    </p>

    <ComponentDemo
      title="Date Range Picker Modal"
      description="Modal date range picker. Select start and end dates within a dialog with range highlighting. The weekdays stay on top while the months scroll under them. Full screen on phones, a dialog on wider windows: resize the window while it's open to see it switch."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Pick range</MButton>
  <span v-if=&quot;range.start&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>
    {{ range.start }} → {{ range.end ?? '...' }}
  </span>
</div>
<MDateRangePickerModal v-model=&quot;range&quot; v-model:show=&quot;show&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MDateRangePickerModal, type DateRange } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showDateRangePicker = true">Pick range</MButton>
        <span v-if="dateRangeModalVal.start" class="text-body-medium text-on-surface-variant">
          {{ dateRangeModalVal.start }} → {{ dateRangeModalVal.end ?? '...' }}
        </span>
      </div>
      <MDateRangePickerModal v-model="dateRangeModalVal" v-model:show="showDateRangePicker" />
    </ComponentDemo>

    <ComponentDemo
      title="Typing the range"
      description="display-mode=&quot;input&quot; opens it on Compose's DateRangeInput: a start and an end field in the locale's order. An end before the start (or a start after the end) shows &quot;Invalid date range input&quot; and isn't taken."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Type a range</MButton>
  <span v-if=&quot;range.start&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>
    {{ range.start }} → {{ range.end ?? '...' }}
  </span>
</div>
<MDateRangePickerModal v-model=&quot;range&quot; v-model:show=&quot;show&quot; display-mode=&quot;input&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MDateRangePickerModal, type DateRange } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showTypedRange = true">Type a range</MButton>
        <span v-if="typedRange.start" class="text-body-medium text-on-surface-variant">
          {{ typedRange.start }} → {{ typedRange.end ?? '...' }}
        </span>
      </div>
      <MDateRangePickerModal v-model="typedRange" v-model:show="showTypedRange" display-mode="input" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="dateRangePickerModalProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="dateRangePickerModalEvents" />

    <ComponentPager current="MDateRangePickerModal" />
  </div>
</template>
