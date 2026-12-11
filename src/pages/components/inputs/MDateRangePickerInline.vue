<script setup lang="ts">
import { ref } from 'vue'
import { MDateRangePickerInline } from '@m3ui-vue/m3ui-vue'
import type { DateRange } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const range = ref<DateRange>({ start: null, end: null })
const typed = ref<DateRange>({ start: null, end: null })

const props: PropDef[] = [
  { name: 'modelValue', type: 'DateRange', description: 'Selected range (v-model) — see the DateRange type on the MDateRangePicker page. Changes at each step: end is null while the range is half picked' },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "The month grid, or the two dates typed in the locale's order (Compose's DisplayMode). v-model:display-mode keeps the toggle's choice" },
  { name: 'showModeToggle', type: 'boolean', default: 'true', description: "Show the header's toggle between picking and typing (Compose's showModeToggle)" },
  { name: 'title', type: 'string | false', description: "The title over the headline; false hides it. Default: the locale's \"Select range\" (\"Enter dates\" while typing)" },
  { name: 'showHeadline', type: 'boolean', default: 'true', description: 'Show the headline with the range ("Start date - End date" while there is none)' },
  { name: 'min', type: 'string', description: 'Minimum selectable date (YYYY-MM-DD)' },
  { name: 'max', type: 'string', description: 'Maximum selectable date (YYYY-MM-DD)' },
  { name: 'selectableDates', type: '(iso: string) => boolean', description: "Which days can be picked, on top of min/max (Compose's SelectableDates.isSelectableDate); false shows it disabled and refuses it when typed" },
  { name: 'selectableYears', type: '(year: number) => boolean', description: 'Which years can be picked (SelectableDates.isSelectableYear): a year left out is disabled with all its days' },
  { name: 'yearRange', type: '[number, number]', default: '[1900, 2100]', description: 'The months the list scrolls through (every month of these years) and the years a typed date may fall in' },
  { name: 'locale', type: 'string', description: "Locale for month/day names and the typed dates' order. Falls back to the app's configured locale (createM3UI({ locale }))" },
  { name: 'prevMonthLabel', type: 'string', description: "Aria label for the previous-month button — defaults to the current locale's string" },
  { name: 'nextMonthLabel', type: 'string', description: "Aria label for the next-month button — defaults to the current locale's string" },
]

const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'DateRange', description: 'The range at each step — powers v-model' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: 'The mode the toggle switched to — powers v-model:display-mode' },
]

const slots: SlotDef[] = [
  { name: 'title', scope: "{ displayMode }", description: 'The title over the headline' },
  { name: 'headline', scope: "{ displayMode, start, end }", description: 'The headline: "start - end" by default' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDateRangePickerInline</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The date range picker laid out in the page, Compose's <code>DateRangePicker</code>: a header with the title,
        the range as the headline and a toggle to typing both dates, over the months: the weekdays fixed on top and
        every month of yearRange one under another, scrolling (Compose's VerticalMonthsList; no arrows or year grid).
        While picking it's 568dp tall (ContainerHeight); give it a height class to change that. A click starts the range, the
        next one ends it, and an earlier day starts it again. For a field that opens it, use MDateRangePicker; for a
        dialog, MDateRangePicker with mode="modal" (the same insides).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Date Range Picker"
      description="Pick a start and an end; the band joins them. Picking again starts a new range."
      :code="`<div class=&quot;flex flex-wrap items-start gap-6&quot;>
  <MDateRangePickerInline v-model=&quot;range&quot; class=&quot;rounded-[28px]&quot; />
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ range.start ?? '…' }} → {{ range.end ?? '…' }}</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePickerInline, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="flex flex-wrap items-start gap-6">
        <MDateRangePickerInline v-model="range" class="rounded-[28px]" />
        <span class="text-body-medium text-on-surface-variant">{{ range.start ?? '…' }} → {{ range.end ?? '…' }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Date Range Input"
      description="display-mode=&quot;input&quot; starts on Compose's DateRangeInput: start and end fields side by side. An end before the start shows &quot;Invalid date range input&quot; and the range isn't changed."
      :code="`<div class=&quot;flex flex-wrap items-start gap-6&quot;>
  <MDateRangePickerInline v-model=&quot;range&quot; display-mode=&quot;input&quot; class=&quot;rounded-[28px]&quot; />
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ range.start ?? '…' }} → {{ range.end ?? '…' }}</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MDateRangePickerInline, type DateRange } from '@m3ui-vue/m3ui-vue'

const range = ref<DateRange>({ start: null, end: null })`"
    >
      <div class="flex flex-wrap items-start gap-6">
        <MDateRangePickerInline v-model="typed" display-mode="input" class="rounded-[28px]" />
        <span class="text-body-medium text-on-surface-variant">{{ typed.start ?? '…' }} → {{ typed.end ?? '…' }}</span>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MDateRangePickerInline" />
  </div>
</template>
