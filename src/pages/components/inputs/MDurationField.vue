<script setup lang="ts">
import { ref } from 'vue'
import { MDurationField, MCard, formatDuration, parseDuration, MTextField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const worked = ref<number | string | null>(90)
const pause = ref<number | string | null>(null)

const meeting = ref<number | string | null>(30)

const lap = ref<number | string | null>(94)

const trip = ref<number | string | null>('PT36H')

const workout = ref<number | string | null>(10)
const longEnough = (v: number | null) => v === null || v >= 20 || 'Make it 20 minutes at least'

const typed = ref('2h 5m 30s')

const componentProps: PropDef[] = [
  { name: "modelValue", type: "number | string | null", default: "null", description: "The duration (v-model): a number in unit, or an ISO 8601 string with iso. null while the field is empty or its text is not a duration" },
  { name: "label", type: "string", description: "Field label" },
  { name: "unit", type: "'ms' | 'seconds' | 'minutes' | 'hours' | 'days'", default: "'minutes'", description: "The unit of the v-model's number, of min, max, step and options, and of a number typed on its own" },
  { name: "iso", type: "boolean", default: "false", description: "v-model as an ISO 8601 string (PT1H30M) instead of a number" },
  { name: "bareUnit", type: "DurationUnit", default: "unit", description: "What a number typed with no unit is, when it is not unit (a v-model in seconds, typed in minutes)" },
  { name: "colon", type: "'h:mm' | 'm:ss'", default: "'h:mm'", description: "What 1:30 means: an hour and a half, or a minute and a half. 1:30:00 is always hours, minutes and seconds" },
  { name: "format", type: "'narrow' | 'short' | 'long' | 'digital' | 'iso'", default: "'narrow'", description: "How the value is written: 1h 30m, 1 hr, 30 min, 1 hour, 30 minutes, 1:30 or PT1H30M" },
  { name: "largest", type: "'days' | 'hours' | 'minutes' | 'seconds'", default: "'hours'", description: "The largest unit written: with days, 36 hours reads 1d 12h" },
  { name: "min", type: "number | string", default: "0", description: "Shortest duration: a number in unit or text like 15m. What is typed below it becomes it" },
  { name: "max", type: "number | string", description: "Longest duration, given like min. What is typed above it becomes it" },
  { name: "step", type: "number | string", default: "one of the unit under the caret", description: "What the arrows and buttons add. On a larger unit the arrows add at least one of it" },
  { name: "options", type: "(number | string | { value, label? })[]", description: "Quick options shown as chips under the field" },
  { name: "placeholder", type: "string", description: "Shown while the field is empty and focused, or its label is always small" },
  { name: "stepper", type: "boolean", default: "false", description: "Show +/- buttons" },
  { name: "clearable", type: "boolean", default: "false", description: "Show a clear button (not together with stepper)" },
  { name: "variant", type: "'filled' | 'outlined'", default: "'filled'", description: "Visual style" },
  { name: "tonal", type: "boolean", default: "false", description: "M3 Expressive's look: 12dp corners, softer container or border. Can be set for the whole app (Setup, Global defaults)" },
  { name: "labelPosition", type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits: inside the box, cut into the outlined border, or above the box" },
  { name: "labelAlwaysMinimized", type: "boolean", default: "false", description: "Keeps the label small even when the field is empty and unfocused, so the placeholder shows next to it" },
  { name: "labelAlignment", type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small" },
  { name: "labelExpandedAlignment", type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty box" },
  { name: "prefix", type: "string", description: "Text before the value, shown while the field is focused or has a value" },
  { name: "suffix", type: "string", description: "Text after the value, shown like prefix" },
  { name: "hint", type: "string", description: "Supporting text under the field, replaced by an error" },
  { name: "error", type: "boolean | string", description: "Error state. A string is also the message" },
  { name: "errorLabel", type: "string", description: "Error message shown when error is true" },
  { name: "rules", type: "ValidationRule | ValidationRule[]", description: "Validation rules or a Standard Schema, checked on the v-model value. See MForm" },
  { name: "validateOn", type: "'blur' | 'input' | 'submit'", default: "'blur'", description: "When the rules are checked and shown" },
  { name: "validateDebounce", type: "number", description: "Wait this long (ms) after the value stops changing before checking again" },
  { name: "name", type: "string", description: "Native name; also the key of this field in its MForm" },
  { name: "required", type: "boolean", default: "false", description: "Marks as required; inside an MForm or with rules, also validates it" },
  { name: "leadingIcon", type: "string", description: "Material Symbol icon (or any content in the #leading slot)" },
  { name: "leadingIconFilled", type: "boolean", default: "false", description: "Fills the leading icon" },
  { name: "fieldBg", type: "string", description: "Overrides the detected background color used to cut the label out of the outlined border" },
  { name: "debounce", type: "number", default: "0", description: "Delay (ms) before firing the @debounced event" },
  { name: "disabled", type: "boolean", default: "false", description: "Disables the field" },
  { name: "readonly", type: "boolean", default: "false", description: "Shows the value without letting it change; it can still be focused and copied" },
]
const componentEvents: EventDef[] = [
  { name: "update:modelValue", payload: "number | string | null", description: "The duration changed: by typing, the arrows, the buttons or an option" },
  { name: "debounced", payload: "number | string | null", description: "Emitted debounce ms after the user stops typing (only when debounce > 0)" },
  { name: "blur", description: "Focus left the field, its buttons and options included" },
]
const componentSlots: SlotDef[] = [
  { name: "leading", description: "Any content in the place of the leading icon: a box at least 48dp wide" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDurationField</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A text field for a length of time, typed the way people write it: <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1h 30m</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">90 min</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1h30</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1.5h</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1:30</code>, ISO 8601
        <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">PT1H30M</code>, or the units of the app's language (<code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">2 horas y 15 minutos</code>). On leaving the field the text is rewritten in one
        tidy format. The v-model is a number in the unit you choose, or an ISO string. Not an M3 component of its own: it's the M3
        text field with a duration in it.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Type it as you like"
      description="Try 1h30, 90 min, 1.5h or 1:30, then leave the field. Text that is not a duration stays, with an error, so it can be corrected."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MDurationField v-model=&quot;worked&quot; label=&quot;Time worked&quot; leading-icon=&quot;schedule&quot; :hint=&quot;\`v-model: \${worked} minutes\`&quot; />
  <MDurationField v-model=&quot;pause&quot; label=&quot;Break&quot; variant=&quot;outlined&quot; placeholder=&quot;15m&quot; clearable />
</div>`"
      :script="`import { ref } from 'vue'
import { MDurationField } from '@m3ui-vue/m3ui-vue'

const worked = ref<number | string | null>(90)
const pause = ref<number | string | null>(null)`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MDurationField v-model="worked" label="Time worked" leading-icon="schedule" :hint="`v-model: ${worked} minutes`" />
        <MDurationField v-model="pause" label="Break" variant="outlined" placeholder="15m" clearable />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Quick options and limits"
      description="Durations for the options, min, max and step can be numbers in the unit or text. With step 15m the arrows move the minutes by 15 and the hours by 1; anything over 4h becomes 4h."
      :code="`<div class=&quot;w-full max-w-md&quot;>
  <MDurationField
    v-model=&quot;meeting&quot;
    label=&quot;Meeting length&quot;
    :options=&quot;[15, 30, 45, '1h', { value: '4h', label: 'Half a day' }]&quot;
    min=&quot;15m&quot;
    max=&quot;4h&quot;
    step=&quot;15m&quot;
    stepper
    tonal
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MDurationField } from '@m3ui-vue/m3ui-vue'

const meeting = ref<number | string | null>(30)`"
    >
      <div class="w-full max-w-md">
        <MDurationField
          v-model="meeting"
          label="Meeting length"
          :options="[15, 30, 45, '1h', { value: '4h', label: 'Half a day' }]"
          min="15m"
          max="4h"
          step="15m"
          stepper
          tonal
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Minutes and seconds"
      description="For a song or a lap, colon=&quot;m:ss&quot; makes 1:30 a minute and a half, and format=&quot;digital&quot; writes it the same way. Here the v-model is in seconds."
      :code="`<div class=&quot;w-full max-w-xs&quot;>
  <MDurationField v-model=&quot;lap&quot; label=&quot;Lap time&quot; unit=&quot;seconds&quot; colon=&quot;m:ss&quot; format=&quot;digital&quot; :hint=&quot;\`\${lap} seconds\`&quot; variant=&quot;outlined&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MDurationField } from '@m3ui-vue/m3ui-vue'

const lap = ref<number | string | null>(94)`"
    >
      <div class="w-full max-w-xs">
        <MDurationField v-model="lap" label="Lap time" unit="seconds" colon="m:ss" format="digital" :hint="`${lap} seconds`" variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="ISO 8601"
      description="With iso the v-model is a string like PT1H30M, which many APIs and calendars use. largest=&quot;days&quot; writes long ones with days, and format=&quot;long&quot; in words."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <MDurationField v-model=&quot;trip&quot; label=&quot;Trip&quot; iso largest=&quot;days&quot; format=&quot;long&quot; leading-icon=&quot;luggage&quot; />
  <code class=&quot;rounded-md bg-surface-container-high px-3 py-2 text-body-small&quot;>{{ trip ?? 'null' }}</code>
</div>`"
      :script="`import { ref } from 'vue'
import { MDurationField } from '@m3ui-vue/m3ui-vue'

const trip = ref<number | string | null>('PT36H')`"
    >
      <div class="flex w-full max-w-md flex-col gap-3">
        <MDurationField v-model="trip" label="Trip" iso largest="days" format="long" leading-icon="luggage" />
        <code class="rounded-md bg-surface-container-high px-3 py-2 text-body-small">{{ trip ?? 'null' }}</code>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Rules"
      description="The library's rules get the v-model value, minutes here. Leave the field with less than 20 minutes to see it."
      :code="`<div class=&quot;w-full max-w-md&quot;>
  <MDurationField v-model=&quot;workout&quot; label=&quot;Workout&quot; :rules=&quot;longEnough&quot; validate-on=&quot;input&quot; required />
</div>`"
      :script="`import { ref } from 'vue'
import { MDurationField } from '@m3ui-vue/m3ui-vue'

const workout = ref<number | string | null>(10)
const longEnough = (v: number | null) => v === null || v >= 20 || 'Make it 20 minutes at least'`"
    >
      <div class="w-full max-w-md">
        <MDurationField v-model="workout" label="Workout" :rules="longEnough" validate-on="input" required />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="The helpers on their own"
      description="parseDuration and formatDuration are plain functions, for a table, a store or a server. They work in minutes unless told otherwise."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-4&quot;>
  <MTextField v-model=&quot;typed&quot; label=&quot;Any text&quot; />
  <MCard variant=&quot;filled&quot; class=&quot;p-4 text-body-medium&quot;>
    <div>parseDuration: {{ parseDuration(typed) ?? 'null' }}</div>
    <div>in seconds: {{ parseDuration(typed, { unit: 'seconds' }) ?? 'null' }}</div>
    <div>in Spanish: {{ formatDuration(parseDuration(typed) ?? 0, { style: 'long', lang: 'es' }) }}</div>
  </MCard>
</div>`"
      :script="`import { ref } from 'vue'
import { MCard, formatDuration, parseDuration, MTextField } from '@m3ui-vue/m3ui-vue'

const typed = ref('2h 5m 30s')`"
    >
      <div class="flex w-full max-w-md flex-col gap-4">
        <MTextField v-model="typed" label="Any text" />
        <MCard variant="filled" class="p-4 text-body-medium">
          <div>parseDuration: {{ parseDuration(typed) ?? 'null' }}</div>
          <div>in seconds: {{ parseDuration(typed, { unit: 'seconds' }) ?? 'null' }}</div>
          <div>in Spanish: {{ formatDuration(parseDuration(typed) ?? 0, { style: 'long', lang: 'es' }) }}</div>
        </MCard>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="componentProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="componentEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="componentSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <ul class="list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Up</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Down</code>: step the unit under the caret, the hours in 1h 30m with the caret on the 1</li>
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code>: rewrite what was typed in the field's format</li>
    </ul>

    <h3 class="mb-3 mt-6 text-title-large font-medium">What it understands</h3>
    <ul class="list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1h 30m</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1h30</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">90 min</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1.5h</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1,5h</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">2 days</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1 hour and 30 minutes</code>, and the names and short names of the units in the app's language</li>
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1:30</code> is an hour and a half, or a minute and a half with <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">colon="m:ss"</code>. A unit after it decides: <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">1:30 min</code></li>
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">90</code> alone is in <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">unit</code>, or in <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">bareUnit</code></li>
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">PT1H30M</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">P1DT2H</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">P2W</code>. ISO years and months are refused, because they have no fixed length. A day is always 24 hours</li>
    </ul>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">parseDuration(text, { unit, bareUnit, colon, lang })</code> returns a number in <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">unit</code> (minutes by default), or null when the text
      isn't a duration. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">formatDuration(value, { unit, style, colon, largest, lang })</code> writes one. Nothing is rounded away, down to the
      millisecond, so what one writes the other reads back as the same value.
    </p>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">blur()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">select()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">validate()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">resetValidation()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">inputEl</code>.
    </p>

    <ComponentPager current="MDurationField" />
  </div>
</template>
