<script setup lang="ts">
import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref<string | null>(null)
const timeVal = ref<string | null>(null)
const autoModeVal = ref<string | null>(null)
const timeStep = ref<string | null>(null)
const scrollVal = ref<string | null>('07:30')
const typedVal = ref<string | null>(null)
const vibrantVal = ref<string | null>('18:45')
const landscapeVal = ref<string | null>('16:20')
const modal12Val = ref<string | null>(null)

const timePickerProps: PropDef[] = [
  { name: 'modelValue', type: 'string | null', description: 'Selected time (HH:MM, v-model)' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'vibrant', type: 'boolean', default: 'false', description: "M3 Expressive's vibrant picker (Compose's VibrantTimePickerDialog look) in the panel and in the dialog: no headline, surface-container, the dial and fields on surface-container-lowest" },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: 'How it opens: a panel under the field, or the same picker as a dialog (its title is the label; the value changes on OK); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise' },
  { name: 'dialogTitle', type: 'string', description: "The dialog's title (mode=\"modal\"); defaults to the label, then the locale's 'Select time' ('Enter time' when typing)" },
  { name: 'picker', type: "'dial' | 'scroll'", default: "'dial'", description: "How the time is picked before switching to keyboard input, in the panel and in the dialog: a clock dial, or scroll wheels (MTimeScroll). MTimePickerModal's mode" },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "What it opens on (Compose's TimePickerDisplayMode): the picker or the keyboard input. The toggle switches between them (v-model:display-mode keeps the choice)" },
  { name: 'layout', type: "'vertical' | 'horizontal' | 'auto'", default: "'vertical'", description: "With mode modal, the dial's layout (Compose's TimePickerLayoutType): fields over the dial, beside it, or by the viewport's orientation" },
  { name: 'placeholder', type: 'string', description: "Placeholder shown when no time is selected — falls back to label, then the current locale's string" },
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
  { name: 'minuteStep', type: 'number', default: '5', description: 'Minute increment step' },
  { name: 'use24h', type: 'boolean', default: 'true', description: 'Use 24-hour format' },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the border' },
]

const timePickerEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | null', description: 'Emitted with the picked time — powers v-model' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: 'Emitted when the toggle switches between the picker and the keyboard input — powers v-model:display-mode' },
  { name: 'blur', payload: '—', description: 'Emitted when the focus leaves the field (not while its picker is open)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTimePicker</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A time field whose picker opens under it: M3's time picker, a clock dial with a keyboard toggle to typed hour
        and minute (the same content as MTimePickerModal), in 24-hour or 12-hour format with AM/PM. OK sets the value,
        Cancel or Escape leave it.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Time Picker"
      description="Pick the hour on the dial, then the minutes, and press OK. With use24h false the dial has AM/PM and the field shows a 12-hour time."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MTimePicker v-model=&quot;time&quot; label=&quot;Time (24h)&quot; />
  <MTimePicker v-model=&quot;time&quot; label=&quot;Time (12h)&quot; :use24h=&quot;false&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTimePicker v-model="timeVal" label="Time (24h)" />
        <MTimePicker v-model="timeVal" label="Time (12h)" :use24h="false" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Variants & Label Position"
      description="variant=&quot;filled&quot; gives the field Compose's filled TextField box (its label inside); label-position=&quot;above&quot; puts the label above the box, and label-alignment aligns it (Compose's TextFieldLabelPosition). With tonal, filled is the tonal filled box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MTimePicker v-model=&quot;time&quot; label=&quot;Filled&quot; variant=&quot;filled&quot; />
  <MTimePicker v-model=&quot;time&quot; label=&quot;Filled tonal&quot; variant=&quot;filled&quot; tonal />
  <MTimePicker v-model=&quot;time&quot; label=&quot;Outlined tonal&quot; tonal />
  <MTimePicker v-model=&quot;time&quot; label=&quot;Above&quot; label-position=&quot;above&quot; />
  <MTimePicker v-model=&quot;time&quot; label=&quot;Centered&quot; label-alignment=&quot;center&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>(null)`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MTimePicker v-model="timeVal" label="Filled" variant="filled" />
        <MTimePicker v-model="timeVal" label="Filled tonal" variant="filled" tonal />
        <MTimePicker v-model="timeVal" label="Outlined tonal" tonal />
        <MTimePicker v-model="timeVal" label="Above" label-position="above" />
        <MTimePicker v-model="timeVal" label="Centered" label-alignment="center" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the trigger M3 Expressive's look, as MTextField's outlined one (Compose's roundedShape and tonalColors()): 12dp corners, a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MTimePicker v-model=&quot;tonalSel&quot; label=&quot;Label&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<string | null>(null)`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MTimePicker v-model="tonalSel" label="Label" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Minute step"
      description="minuteStep controls the increment offered when picking minutes."
      :code="`<div class=&quot;w-full sm:w-64&quot;>
  <MTimePicker v-model=&quot;time&quot; label=&quot;Appointment&quot; :minute-step=&quot;15&quot; hint=&quot;15-minute increments&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>(null)`"
    >
      <div class="w-full sm:w-64">
        <MTimePicker v-model="timeStep" label="Appointment" :minute-step="15" hint="15-minute increments" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal mode"
      description="With mode=&quot;modal&quot; the field opens the time picker as a dialog (clock dial and keyboard input) instead of the panel under it, titled by the label (or dialog-title); the value only changes on OK. Handy on small screens. With use24h false the dial has AM/PM."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MTimePicker v-model=&quot;timeVal&quot; label=&quot;Alarm&quot; mode=&quot;modal&quot; />
  <MTimePicker v-model=&quot;modal12Val&quot; label=&quot;Alarm (12h)&quot; mode=&quot;modal&quot; :use24h=&quot;false&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const timeVal = ref<string | null>(null)
const modal12Val = ref<string | null>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTimePicker v-model="timeVal" label="Alarm" mode="modal" />
        <MTimePicker v-model="modal12Val" label="Alarm (12h)" mode="modal" :use24h="false" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MTimePicker v-model=&quot;time&quot; label=&quot;Alarm&quot; mode=&quot;auto&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>(null)`"
    >
      <div class="w-full sm:w-80">
        <MTimePicker v-model="autoModeVal" label="Alarm" mode="auto" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Scroll wheels and keyboard input"
      description="picker=&quot;scroll&quot; puts MTimeScroll's wheels in the panel instead of the dial; display-mode=&quot;input&quot; opens straight on the typed hour and minute. Both reach the dialog of mode=&quot;modal&quot; too."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MTimePicker v-model=&quot;scrollVal&quot; label=&quot;Wake up&quot; picker=&quot;scroll&quot; :use24h=&quot;false&quot; />
  <MTimePicker v-model=&quot;typedVal&quot; label=&quot;Typed&quot; display-mode=&quot;input&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const scrollVal = ref<string | null>('07:30')
const typedVal = ref<string | null>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTimePicker v-model="scrollVal" label="Wake up" picker="scroll" :use24h="false" />
        <MTimePicker v-model="typedVal" label="Typed" display-mode="input" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vibrant"
      description="M3 Expressive's vibrant time picker, as Compose's VibrantTimePickerDialog with TimePicker(shapes = TimePickerDefaults.shapes()): no headline, a surface-container surface, the dial and the hour / minute fields on surface-container-lowest with 16dp corners and the selected digits in primary. In the panel and in the dialog; works with picker scroll and the keyboard input too."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MTimePicker v-model=&quot;time&quot; label=&quot;Dinner&quot; vibrant />
  <MTimePicker v-model=&quot;time&quot; label=&quot;Dinner (dialog)&quot; mode=&quot;modal&quot; vibrant />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('18:45')`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTimePicker v-model="vibrantVal" label="Dinner" vibrant />
        <MTimePicker v-model="vibrantVal" label="Dinner (dialog)" mode="modal" vibrant />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Landscape"
      description="In the dialog, the dial beside the time fields (Compose's TimePickerLayoutType.Horizontal), with AM/PM in a row under them. layout=&quot;auto&quot; picks it while the viewport is wider than tall: turn a phone sideways."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MTimePicker v-model=&quot;time&quot; label=&quot;Meeting&quot; mode=&quot;modal&quot; layout=&quot;horizontal&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePicker } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('16:20')`"
    >
      <div class="w-full sm:w-80">
        <MTimePicker v-model="landscapeVal" label="Meeting" mode="modal" layout="horizontal" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Accessibility</h3>
    <p class="mb-6 text-body-medium text-on-surface-variant">
      As in Compose's TimePicker: the hour and minute fields are radios in one group (&quot;Select hour, 9 o'clock&quot;),
      the clock face is a radio group where only the selected number is in the tab order and the arrow keys move
      round it (across both rings in 24-hour mode); Enter or Space picks without jumping to the minutes. The typed
      fields are labeled by their &quot;Hour&quot; / &quot;Minute&quot; supporting text, and long localized AM/PM labels shrink to fit.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="timePickerProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="timePickerEvents" />

    <ComponentPager current="MTimePicker" />
  </div>
</template>
