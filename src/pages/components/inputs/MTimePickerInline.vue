<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MTimePickerInline } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const dial = ref<string | null>('09:30')
const dial24 = ref<string | null>('18:45')
const typed = ref<string | null>('07:15')
const scroll = ref<string | null>('06:30')
const scrollMode = ref<'picker' | 'input'>('picker')
const vibrant = ref<string | null>('21:10')

const props: PropDef[] = [
  { name: 'modelValue', type: 'string | null', description: 'The time (HH:MM, 24-hour; v-model), updated on every change. Null shows 12:00' },
  { name: 'use24h', type: 'boolean', default: 'false', description: '24-hour clock (an inner 13–23 ring on the dial, a 00–23 wheel) instead of 1–12 with AM/PM' },
  { name: 'minuteStep', type: 'number', default: '5', description: "Minute increment for the dial's drag, the wheels and typed minutes" },
  { name: 'mode', type: "'dial' | 'scroll'", default: "'dial'", description: "The picker: a clock dial (Compose's TimePicker) or scroll wheels (TimeScroll)" },
  { name: 'displayMode', type: "'picker' | 'input'", default: "'picker'", description: "Shows the picker or the keyboard input (Compose's TimeInput); v-model:display-mode" },
  { name: 'layout', type: "'vertical' | 'horizontal' | 'auto'", default: "'vertical'", description: "The dial's layout (Compose's TimePickerLayoutType): fields over the dial, beside it, or auto by the viewport's orientation" },
  { name: 'vibrant', type: 'boolean', default: 'false', description: "M3 Expressive's vibrant look (Compose's TimePicker(shapes) / vibrantColors())" },
  { name: 'toggle', type: 'boolean', default: 'false', description: "A button switching between the picker and the keyboard input. With mode scroll it's Compose's uncontained form (taller fields, a side column with AM/PM and the toggle); with the dial it sits under it" },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string', description: 'The time (HH:MM, 24-hour) on every change — powers v-model' },
  { name: 'update:displayMode', payload: "'picker' | 'input'", description: 'Emitted when the toggle switches between the picker and the keyboard input — powers v-model:display-mode' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTimePickerInline</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        M3's time picker inline, on the page: Compose's <code>TimePicker</code> (clock dial), <code>TimeInput</code>
        (typed hour and minute) and <code>TimeScroll</code> (wheels) without a dialog, a headline or OK / Cancel. The
        value follows every change. For a dialog use <code>MTimePicker mode="modal"</code>; for a field with a dropdown,
        <code>MTimePicker</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Clock dial"
      description="Pick the hour, then the minutes; v-model updates as you go. Keyboard: Tab to the dial, arrows move round it, Enter picks."
      :code="`<div class=&quot;flex flex-wrap justify-center gap-6&quot;>
  <MCard variant=&quot;filled&quot; class=&quot;flex flex-col items-center gap-4 p-6&quot;>
    <MTimePickerInline v-model=&quot;time&quot; />
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong></p>
  </MCard>
  <MCard variant=&quot;filled&quot; class=&quot;flex flex-col items-center gap-4 p-6&quot;>
    <MTimePickerInline v-model=&quot;time24&quot; use24h />
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time24 }}</strong></p>
  </MCard>
</div>`"
      :script="`import { ref } from 'vue'
import { MCard, MTimePickerInline } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('09:30')
const time24 = ref<string | null>('18:45')`"
    >
      <div class="flex flex-wrap justify-center gap-6">
        <MCard variant="filled" class="flex flex-col items-center gap-4 p-6">
          <MTimePickerInline v-model="dial" />
          <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ dial }}</strong></p>
        </MCard>
        <MCard variant="filled" class="flex flex-col items-center gap-4 p-6">
          <MTimePickerInline v-model="dial24" use24h />
          <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ dial24 }}</strong></p>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Keyboard input"
      description="display-mode=&quot;input&quot; is Compose's TimeInput: the typed hour and minute, each labeled, applied as soon as they're valid."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MTimePickerInline v-model=&quot;time&quot; display-mode=&quot;input&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong></p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePickerInline } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('07:15')`"
    >
      <div class="flex flex-col items-center gap-4">
        <MTimePickerInline v-model="typed" display-mode="input" />
        <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ typed }}</strong></p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Uncontained scroll with a toggle"
      description="Compose's UncontainedTimePickerSample: the wheels with AM/PM and a keyboard toggle in a side column; the toggle switches to the typed fields and back."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MTimePickerInline v-model=&quot;time&quot; v-model:display-mode=&quot;display&quot; mode=&quot;scroll&quot; toggle vibrant />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong> ({{ display }})</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTimePickerInline } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('06:30')
const display = ref<'picker' | 'input'>('picker')`"
    >
      <div class="flex flex-col items-center gap-4">
        <MTimePickerInline v-model="scroll" v-model:display-mode="scrollMode" mode="scroll" toggle vibrant />
        <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ scroll }}</strong> ({{ scrollMode }})</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vibrant, landscape"
      description="vibrant gives M3 Expressive's look; layout=&quot;horizontal&quot; puts the dial beside the time fields (Compose's TimePickerLayoutType.Horizontal)."
      :code="`<MCard variant=&quot;filled&quot; class=&quot;flex flex-col items-center gap-4 overflow-x-auto p-6&quot;>
  <MTimePickerInline v-model=&quot;time&quot; vibrant layout=&quot;horizontal&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong></p>
</MCard>`"
      :script="`import { ref } from 'vue'
import { MCard, MTimePickerInline } from '@m3ui-vue/m3ui-vue'

const time = ref<string | null>('21:10')`"
    >
      <MCard variant="filled" class="flex flex-col items-center gap-4 overflow-x-auto p-6">
        <MTimePickerInline v-model="vibrant" vibrant layout="horizontal" />
        <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ vibrant }}</strong></p>
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MTimePickerInline" />
  </div>
</template>
