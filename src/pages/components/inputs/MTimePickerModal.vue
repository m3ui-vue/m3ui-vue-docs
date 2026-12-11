<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTimePickerModal, MAlert } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const showTimePicker = ref(false)
const timeModalVal = ref<string | null>(null)
const showTimePicker24h = ref(false)
const timeModalVal24h = ref<string | null>(null)
const showTimeScroll = ref(false)
const timeScrollVal = ref<string | null>('07:30')
const showVibrant = ref(false)
const vibrantVal = ref<string | null>('18:45')
const showInput = ref(false)
const inputVal = ref<string | null>('08:15')
const showLandscape = ref(false)
const landscapeVal = ref<string | null>('16:20')

const timePickerModalProps: PropDef[] = [
  { name: 'modelValue', type: 'string | null', description: 'Selected time in HH:MM format (v-model)' },
  { name: 'show', type: 'boolean', default: 'false', description: 'Controls dialog visibility (v-model:show)' },
  { name: 'use24h', type: 'boolean', default: 'false', description: 'Use 24-hour format (shows inner ring 13-23)' },
  { name: 'minuteStep', type: 'number', default: '5', description: 'Minute increment step' },
  { name: 'title', type: 'string', default: "'Select time'", description: 'Dialog title' },
  { name: 'mode', type: "'dial' | 'scroll'", default: "'dial'", description: 'How the time is picked before switching to keyboard input: a clock dial, or scroll wheels (MTimeScroll)' },
  { name: 'vibrant', type: 'boolean', default: 'false', description: "M3 Expressive's vibrant time picker (Compose's VibrantTimePickerDialog + TimePicker(shapes)): a surface-container dialog without a headline, 12dp around, the dial and time fields on surface-container-lowest, 100 × 120dp fields with 16dp corners and the selected one's digits and 2dp border in primary, AM/PM 8dp apart" },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "What it opens on (Compose's TimePickerDisplayMode): the picker (the dial, or the wheels with mode scroll) or the keyboard input, headed \"Enter time\". The toggle switches between them (v-model:display-mode)" },
  { name: 'layout', type: "'vertical' | 'horizontal' | 'auto'", default: "'vertical'", description: "The dial's layout (Compose's TimePickerLayoutType): the time fields over the dial, beside it (horizontal: AM/PM in a row under the fields, a wider dialog), or auto: beside it while the viewport is wider than tall, as Compose does on Android. A landscape dial shrinks to 238 / 200dp on short viewports" },
]

const timePickerModalEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | null', description: 'Emitted when a time is confirmed — powers v-model' },
  { name: 'update:show', payload: 'boolean', description: 'Emitted when the dialog opens or closes — powers v-model:show' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: 'Emitted when the toggle switches between the picker and the keyboard input — powers v-model:display-mode' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTimePickerModal</h1>
    </PageHeader>
    <MAlert type="warning" title="Deprecated since 2.0.0" class="mb-6">
      MTimePickerModal keeps working but will be removed in a later major. Use <code class="font-mono">MTimePicker</code> with <code class="font-mono">mode="modal"</code>, or <code class="font-mono">MTimePickerInline</code> inside an <code class="font-mono">MDialog</code> instead.
    </MAlert>
    <p class="mb-8 text-body-large text-on-surface-variant">
      A modal, centered time picker with a clock dial (or, with <code>mode="scroll"</code>, M3 Expressive's scroll
      wheels from MTimeScroll) and a keyboard input mode. Supports AM/PM toggle and 24h
      format. The same picker opens under a field as MTimePicker, and sits on the page as MTimePickerInline.
    </p>

    <ComponentDemo
      title="Time Picker Modal"
      description="Modal time picker with clock dial and keyboard input modes. Supports AM/PM toggle and 24h format."
      :code="`<div class=&quot;flex flex-col gap-3&quot;>
  <div class=&quot;flex items-center gap-4&quot;>
    <MButton @click=&quot;show = true&quot;>Pick time (12h)</MButton>
    <span v-if=&quot;time&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ time }}</span>
  </div>
  <div class=&quot;flex items-center gap-4&quot;>
    <MButton @click=&quot;show24 = true&quot;>Pick time (24h)</MButton>
    <span v-if=&quot;time24&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ time24 }}</span>
  </div>
</div>
<MTimePickerModal v-model=&quot;time&quot; v-model:show=&quot;show&quot; />
<MTimePickerModal v-model=&quot;time24&quot; v-model:show=&quot;show24&quot; use24h />`"
      :script="`import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>(null)
const show24 = ref(false)
const time24 = ref<string | null>(null)`"
    >
      <div class="flex flex-col gap-3">
        <div class="flex items-center gap-4">
          <MButton @click="showTimePicker = true">Pick time (12h)</MButton>
          <span v-if="timeModalVal" class="text-body-medium text-on-surface-variant">{{ timeModalVal }}</span>
        </div>
        <div class="flex items-center gap-4">
          <MButton @click="showTimePicker24h = true">Pick time (24h)</MButton>
          <span v-if="timeModalVal24h" class="text-body-medium text-on-surface-variant">{{ timeModalVal24h }}</span>
        </div>
      </div>
      <MTimePickerModal v-model="timeModalVal" v-model:show="showTimePicker" />
      <MTimePickerModal v-model="timeModalVal24h" v-model:show="showTimePicker24h" use24h />
    </ComponentDemo>

    <ComponentDemo
      title="Scroll mode"
      description="M3 Expressive's scroll wheels (MTimeScroll) instead of the dial, as Compose's TimePickerDisplayMode.Scroll. The toggle switches between the wheels and keyboard input."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Pick time (scroll)</MButton>
  <span v-if=&quot;time&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ time }}</span>
</div>
<MTimePickerModal v-model=&quot;time&quot; v-model:show=&quot;show&quot; mode=&quot;scroll&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>('07:30')`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showTimeScroll = true">Pick time (scroll)</MButton>
        <span v-if="timeScrollVal" class="text-body-medium text-on-surface-variant">{{ timeScrollVal }}</span>
      </div>
      <MTimePickerModal v-model="timeScrollVal" v-model:show="showTimeScroll" mode="scroll" />
    </ComponentDemo>

    <ComponentDemo
      title="Vibrant"
      description="M3 Expressive's vibrant time picker, as Compose's VibrantTimePickerDialog with TimePicker(shapes = TimePickerDefaults.shapes()): no headline, a surface-container dialog, the dial and the hour / minute fields on surface-container-lowest with 16dp corners and the selected digits in primary. Works with mode scroll and the keyboard input too."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Pick time (vibrant)</MButton>
  <span v-if=&quot;time&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ time }}</span>
</div>
<MTimePickerModal v-model=&quot;time&quot; v-model:show=&quot;show&quot; vibrant />`"
      :script="`import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>('18:45')`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showVibrant = true">Pick time (vibrant)</MButton>
        <span v-if="vibrantVal" class="text-body-medium text-on-surface-variant">{{ vibrantVal }}</span>
      </div>
      <MTimePickerModal v-model="vibrantVal" v-model:show="showVibrant" vibrant />
    </ComponentDemo>

    <ComponentDemo
      title="Keyboard input first"
      description="Opens straight on the keyboard input, as Compose's TimePickerDialog with TimePickerDisplayMode.Input (headed &quot;Enter time&quot;). Bind v-model:display-mode to remember the user's last choice."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Enter time</MButton>
  <span v-if=&quot;time&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ time }}</span>
</div>
<MTimePickerModal v-model=&quot;time&quot; v-model:show=&quot;show&quot; display-mode=&quot;input&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>('08:15')`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showInput = true">Enter time</MButton>
        <span v-if="inputVal" class="text-body-medium text-on-surface-variant">{{ inputVal }}</span>
      </div>
      <MTimePickerModal v-model="inputVal" v-model:show="showInput" display-mode="input" />
    </ComponentDemo>

    <ComponentDemo
      title="Landscape"
      description="The dial beside the time fields (Compose's TimePickerLayoutType.Horizontal), with AM/PM in a row under them. layout=&quot;auto&quot; picks it while the viewport is wider than tall: turn a phone sideways."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton @click=&quot;show = true&quot;>Pick time (landscape)</MButton>
  <span v-if=&quot;time&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>{{ time }}</span>
</div>
<MTimePickerModal v-model=&quot;time&quot; v-model:show=&quot;show&quot; layout=&quot;horizontal&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MTimePickerModal } from '@m3ui-vue/m3ui-vue'

const show = ref(false)
const time = ref<string | null>('16:20')`"
    >
      <div class="flex items-center gap-4">
        <MButton @click="showLandscape = true">Pick time (landscape)</MButton>
        <span v-if="landscapeVal" class="text-body-medium text-on-surface-variant">{{ landscapeVal }}</span>
      </div>
      <MTimePickerModal v-model="landscapeVal" v-model:show="showLandscape" layout="horizontal" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Accessibility</h3>
    <p class="mb-6 text-body-medium text-on-surface-variant">
      As in Compose's TimePicker: the hour and minute fields are radios in one group (&quot;Select hour, 9 o'clock&quot;),
      the clock face is a radio group where only the selected number is in the tab order and the arrow keys move
      round it (across both rings in 24-hour mode); Enter or Space picks without jumping to the minutes. The typed
      fields are labeled by their &quot;Hour&quot; / &quot;Minute&quot; supporting text, and long localized AM/PM labels shrink to fit.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="timePickerModalProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="timePickerModalEvents" />

    <ComponentPager current="MTimePickerModal" />
  </div>
</template>
