<script setup lang="ts">
import { ref } from 'vue'
import { MDatePickerInline } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const date = ref<string | null>(null)
const typed = ref<string | null>(null)
const weekday = ref<string | null>(null)
const bare = ref<string | null>(null)
// Compose's SelectableDates sample: no weekends, and years from 2023
const noWeekends = (iso: string) => ![0, 6].includes(new Date(`${iso}T00:00:00`).getDay())
const from2023 = (year: number) => year > 2022

const props: PropDef[] = [
  { name: 'modelValue', type: 'string | null', default: 'null', description: 'Selected date in YYYY-MM-DD format (v-model). Changes as soon as a day is picked or a whole valid date is typed; null while a typed date is incomplete or not allowed' },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "The month grid, or the date typed in the locale's order (Compose's DisplayMode). v-model:display-mode keeps the toggle's choice" },
  { name: 'showModeToggle', type: 'boolean', default: 'true', description: "Show the header's toggle between picking and typing (Compose's showModeToggle)" },
  { name: 'title', type: 'string | false', description: "The title over the headline; false hides it (Compose's title = null). Default: the locale's \"Select date\"" },
  { name: 'showHeadline', type: 'boolean', default: 'true', description: 'Show the headline with the picked date ("Selected date" / "Entered date" while there is none)' },
  { name: 'min', type: 'string', description: 'Minimum selectable date (YYYY-MM-DD)' },
  { name: 'max', type: 'string', description: 'Maximum selectable date (YYYY-MM-DD)' },
  { name: 'selectableDates', type: '(iso: string) => boolean', description: "Which days can be picked, on top of min/max (Compose's SelectableDates.isSelectableDate): called with each day as YYYY-MM-DD; false shows it disabled and refuses it when typed" },
  { name: 'selectableYears', type: '(year: number) => boolean', description: 'Which years can be picked (SelectableDates.isSelectableYear): a year left out is disabled in the year grid, with all its days' },
  { name: 'yearRange', type: '[number, number]', default: '[1900, 2100]', description: 'First and last year the year grid offers and a typed date may fall in' },
  { name: 'locale', type: 'string', description: "Locale for month/day names and the typed date's order. Falls back to the app's configured locale (createM3UI({ locale }))" },
  { name: 'prevMonthLabel', type: 'string', description: "Aria label for the previous-month button — defaults to the current locale's string" },
  { name: 'nextMonthLabel', type: 'string', description: "Aria label for the next-month button — defaults to the current locale's string" },
]

const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | null', description: 'The picked date — powers v-model' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: 'The mode the toggle switched to — powers v-model:display-mode' },
]

const slots: SlotDef[] = [
  { name: 'title', scope: "{ displayMode }", description: 'The title over the headline' },
  { name: 'headline', scope: "{ displayMode, start, end }", description: 'The headline: the picked date by default' },
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">MDatePickerInline</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      The date picker laid out in the page, Compose's <code>DatePicker</code>: a header with the title, the picked
      date as the headline and a toggle to typing it, over the month grid. The value changes right away, with no OK
      button. For a field that opens it, use MDatePicker; for a dialog with Cancel / OK, MDatePickerModal (the same
      insides).
    </p>

    <ComponentDemo
      title="Date Picker"
      description="Pick a day and it's the value. The month title opens the year grid; the pencil switches to typing the date."
      :code="`<template>
  <MDatePickerInline v-model=&quot;date&quot; />
</template>`"
    >
      <div class="flex flex-wrap items-start gap-6">
        <MDatePickerInline v-model="date" class="rounded-[28px]" />
        <span class="text-body-medium text-on-surface-variant">{{ date ?? 'no selection' }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Date Input"
      description="display-mode=&quot;input&quot; starts on Compose's DateInput: digits only, the locale's delimiters drawn as you type, and an error under the field when the date doesn't exist, falls outside yearRange or isn't allowed."
      :code="`<template>
  <MDatePickerInline v-model=&quot;date&quot; display-mode=&quot;input&quot; />
</template>`"
    >
      <div class="flex flex-wrap items-start gap-6">
        <MDatePickerInline v-model="typed" display-mode="input" class="rounded-[28px]" />
        <span class="text-body-medium text-on-surface-variant">{{ typed ?? 'no input' }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Selectable dates"
      description="Compose's SelectableDates sample: selectableDates blocks Saturdays and Sundays, selectableYears allows 2023 onwards (earlier years are disabled in the year grid)."
      :code="`<script setup lang=&quot;ts&quot;>
const noWeekends = (iso: string) => ![0, 6].includes(new Date(\`\${iso}T00:00:00\`).getDay())
const from2023 = (year: number) => year > 2022
</script>

<template>
  <MDatePickerInline v-model=&quot;date&quot; :selectable-dates=&quot;noWeekends&quot; :selectable-years=&quot;from2023&quot; />
</template>`"
    >
      <div class="flex flex-wrap items-start gap-6">
        <MDatePickerInline v-model="weekday" :selectable-dates="noWeekends" :selectable-years="from2023" class="rounded-[28px]" />
        <span class="text-body-medium text-on-surface-variant">{{ weekday ?? 'no selection' }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Without header"
      description="title false, show-headline false and show-mode-toggle false leave only the calendar, as Compose with title = null, headline = null, showModeToggle = false."
      :code="`<template>
  <MDatePickerInline v-model=&quot;date&quot; :title=&quot;false&quot; :show-headline=&quot;false&quot; :show-mode-toggle=&quot;false&quot; />
</template>`"
    >
      <MDatePickerInline v-model="bare" :title="false" :show-headline="false" :show-mode-toggle="false" class="rounded-[28px]" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MDatePickerInline" />
  </div>
</template>
