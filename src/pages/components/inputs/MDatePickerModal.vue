<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MDatePickerModal, MAlert } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const showDatePicker = ref(false)
const dateModalVal = ref<string | null>(null)
const showBirth = ref(false)
const birthVal = ref<string | null>('1990-05-14')
const todayIso = new Date().toISOString().slice(0, 10)
const showTyped = ref(false)
const typedVal = ref<string | null>(null)
const showWeekday = ref(false)
const weekdayVal = ref<string | null>(null)
// Compose's SelectableDates sample: no weekends
const noWeekends = (iso: string) => ![0, 6].includes(new Date(`${iso}T00:00:00`).getDay())

const datePickerModalProps: PropDef[] = [
  { name: 'modelValue', type: 'string | null', description: 'Selected date in YYYY-MM-DD format (v-model)' },
  { name: 'show', type: 'boolean', default: 'false', description: 'Controls dialog visibility (v-model:show)' },
  { name: 'min', type: 'string', description: 'Minimum selectable date (YYYY-MM-DD)' },
  { name: 'max', type: 'string', description: 'Maximum selectable date (YYYY-MM-DD)' },
  { name: 'locale', type: 'string', description: "Locale for month/day names. Falls back to the app's configured locale (createM3UI({ locale })) — same pattern as MRelativeTime" },
  { name: 'title', type: 'string', default: "'Select date'", description: 'Dialog title' },
  { name: 'yearRange', type: '[number, number]', default: '[1900, 2100]', description: 'First and last year the year grid (opened from the month title) offers and a typed date may fall in; years with no day inside min/max are disabled' },
  { name: 'monthPicker', type: 'boolean', default: 'false', description: 'Split the month title into a month button (a grid of the twelve months, to jump to one in one tap) and a year button (the year grid). Not in M3, whose pickers only jump by year; settable app-wide with createM3UI({ defaults: { MDatePickerModal: { monthPicker: true } } })' },
  { name: 'selectableDates', type: '(iso: string) => boolean', description: "Which days can be picked, on top of min/max (Compose's SelectableDates.isSelectableDate): called with each day as YYYY-MM-DD; false shows it disabled and refuses it when typed" },
  { name: 'selectableYears', type: '(year: number) => boolean', description: "Which years can be picked (SelectableDates.isSelectableYear): a year left out is disabled in the year grid, with all its days" },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "The mode it opens in: the month grid, or the date typed in the locale's order (Compose's initialDisplayMode = DisplayMode.Input). v-model:display-mode keeps the toggle's choice for the next time" },
  { name: 'showModeToggle', type: 'boolean', default: 'true', description: "Show the header's toggle between picking and typing (Compose's showModeToggle)" },
]

const datePickerModalEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | null', description: 'Emitted when a date is confirmed — powers v-model' },
  { name: 'update:show', payload: 'boolean', description: 'Emitted when the dialog opens or closes — powers v-model:show' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: 'The mode the toggle switched to — powers v-model:display-mode' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDatePickerModal</h1>
    </PageHeader>
    <MAlert type="warning" title="Deprecated since 2.0.0" class="mb-6">
      MDatePickerModal keeps working but will be removed in a later major. Use <code class="font-mono">MDatePicker</code> with <code class="font-mono">mode="modal"</code> (a field that opens this same dialog), or <code class="font-mono">MDatePickerInline</code> inside an <code class="font-mono">MDialog</code> instead.
    </MAlert>
    <p class="mb-8 text-body-large text-on-surface-variant">
      A modal, centered date picker, Compose's DatePickerDialog around a DatePicker: the month grid or, with the
      header's toggle, the date typed in the locale's order, then Cancel / OK. Its insides are the same as
      MDatePickerInline's (the picker laid out in the page) and MDatePicker's mode="modal".
    </p>

    <ComponentDemo
      title="Date Picker Modal"
      description="Modal date picker with calendar and keyboard input modes. Toggle between calendar view and text input with the edit icon. Tap the month title to jump to another year."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Pick date</MButton>
  <span v-if=&quot;date&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ date }}</span>
</div>
<MDatePickerModal v-model=&quot;date&quot; v-model:show=&quot;show&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const date = ref<string | null>(null)`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showDatePicker = true">Pick date</MButton>
        <span v-if="dateModalVal" class="text-body-medium text-on-surface-variant">{{ dateModalVal }}</span>
      </div>
      <MDatePickerModal v-model="dateModalVal" v-model:show="showDatePicker" />
    </ComponentDemo>

    <ComponentDemo
      title="Year Selection"
      description="The month title (with ▾) opens a grid of years, as in M3: pick one to jump there keeping the month, then choose the day. Arrow keys move through the grid. Here, a birth date: yearRange lists 1920 to 2100 and max (today) disables the years after this one, as Compose does with its selectable dates."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Birth date</MButton>
  <span v-if=&quot;birth&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ birth }}</span>
</div>
<MDatePickerModal v-model=&quot;birth&quot; v-model:show=&quot;show&quot; title=&quot;Birth date&quot; :max=&quot;today&quot; :year-range=&quot;[1920, 2100]&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const birth = ref<string | null>('1990-05-14')
const today = new Date().toISOString().slice(0, 10)`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showBirth = true">Birth date</MButton>
        <span v-if="birthVal" class="text-body-medium text-on-surface-variant">{{ birthVal }}</span>
      </div>
      <MDatePickerModal v-model="birthVal" v-model:show="showBirth" title="Birth date" :max="todayIso" :year-range="[1920, 2100]" />
    </ComponentDemo>

    <ComponentDemo
      title="Typing the date"
      description="display-mode=&quot;input&quot; opens it on Compose's DateInput: an outlined field that takes digits only and draws the locale's delimiters (DD/MM/YYYY in Spain, MM/DD/YYYY in the US). A date that isn't one, falls outside yearRange or isn't allowed shows Compose's error and leaves OK disabled. The header's calendar icon goes back to the grid."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Type a date</MButton>
  <span v-if=&quot;date&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ date }}</span>
</div>
<MDatePickerModal v-model=&quot;date&quot; v-model:show=&quot;show&quot; display-mode=&quot;input&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const date = ref<string | null>(null)`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showTyped = true">Type a date</MButton>
        <span v-if="typedVal" class="text-body-medium text-on-surface-variant">{{ typedVal }}</span>
      </div>
      <MDatePickerModal v-model="typedVal" v-model:show="showTyped" display-mode="input" />
    </ComponentDemo>

    <ComponentDemo
      title="Selectable dates"
      description="selectableDates decides day by day which ones can be picked, on top of min/max (Compose's SelectableDates): here weekdays only. Typed weekends are refused with &quot;Date not allowed&quot;. selectableYears does the same for whole years."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Pick a weekday</MButton>
  <span v-if=&quot;date&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ date }}</span>
</div>
<MDatePickerModal v-model=&quot;date&quot; v-model:show=&quot;show&quot; :selectable-dates=&quot;noWeekends&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MDatePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const date = ref<string | null>(null)
// Compose's SelectableDates sample: no weekends
const noWeekends = (iso: string) => ![0, 6].includes(new Date(\`\${iso}T00:00:00\`).getDay())`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showWeekday = true">Pick a weekday</MButton>
        <span v-if="weekdayVal" class="text-body-medium text-on-surface-variant">{{ weekdayVal }}</span>
      </div>
      <MDatePickerModal v-model="weekdayVal" v-model:show="showWeekday" :selectable-dates="noWeekends" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="datePickerModalProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="datePickerModalEvents" />

    <ComponentPager current="MDatePickerModal" />
  </div>
</template>
