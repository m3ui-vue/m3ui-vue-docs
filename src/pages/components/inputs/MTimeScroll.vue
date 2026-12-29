<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MIconButton, MTimeScroll } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const time = ref('09:30')
const time24 = ref('18:45')
const stepped = ref('14:15')
const uncontained = ref('07:45')
const vibrantTime = ref('10:10')

const props: PropDef[] = [
  { name: 'modelValue', type: 'string | null', description: 'Selected time in HH:MM, 24-hour (v-model); null shows 12:00 AM (00:00 in 24-hour mode)' },
  { name: 'use24h', type: 'boolean', default: 'false', description: '24-hour wheel (00–23) instead of 1–12 with AM/PM' },
  { name: 'minuteStep', type: 'number', default: '1', description: 'Minute increment; the minute wheel shows only multiples of it' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the wheels and the AM/PM toggle' },
  { name: 'vibrant', type: 'boolean', default: 'false', description: "M3 Expressive's vibrant shapes (Compose's TimeScroll(shapes = …)): a 16dp separator and a 56 × 120dp AM/PM stack 8dp away (standard: 24dp, 52 × 72dp, 4dp)" },
]
const slots: SlotDef[] = [
  { name: 'toggle', description: "Compose's uncontained TimeScroll(toggle = …): a control under AM/PM in a side column beside taller wheels (136dp, items 60dp apart), e.g. an icon button switching to keyboard input. MTimePickerInline's toggle prop uses it" },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string', description: 'The time as HH:MM (24-hour), whenever a wheel or AM/PM changes' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTimeScroll</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3 Expressive's scrolling time picker: an hour wheel and a minute wheel side by side, plus an AM/PM
        toggle in 12-hour mode. Drag, flick, use the mouse wheel or the arrow keys. It updates as the wheels turn,
        so put it in a dialog or a form for the confirm step. For a ready-made dialog with OK/Cancel and keyboard
        input, use <code>MTimePicker</code> with <code>mode="modal" picker="scroll"</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="12-hour"
      description="The value is always 24-hour HH:MM, whatever the wheels show. AM and PM come in the app's language."
      :code="`<MCard variant=&quot;filled&quot; class=&quot;flex flex-col items-center gap-4 p-6&quot;>
  <MTimeScroll v-model=&quot;time&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong></p>
</MCard>`"
      :script="`import { ref } from 'vue'
import { MCard, MTimeScroll } from '@m3ui-vue/m3ui-vue'

const time = ref('09:30')`"
    >
      <MCard variant="filled" class="flex flex-col items-center gap-4 p-6">
        <MTimeScroll v-model="time" />
        <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ time }}</strong></p>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="24-hour"
      description="use24h shows 00–23 and drops the AM/PM toggle."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MTimeScroll v-model=&quot;time&quot; use24h />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong></p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTimeScroll } from '@m3ui-vue/m3ui-vue'

const time = ref('18:45')`"
    >
      <div class="flex flex-col items-center gap-4">
        <MTimeScroll v-model="time24" use24h />
        <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ time24 }}</strong></p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Minute step"
      description="minuteStep keeps the minute wheel to multiples of it, e.g. quarter hours for a booking."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MTimeScroll v-model=&quot;time&quot; :minute-step=&quot;15&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong></p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTimeScroll } from '@m3ui-vue/m3ui-vue'

const time = ref('14:15')`"
    >
      <div class="flex flex-col items-center gap-4">
        <MTimeScroll v-model="stepped" :minute-step="15" />
        <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ stepped }}</strong></p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Uncontained, with a toggle"
      description="Filling the toggle slot gives Compose's uncontained TimeScroll: taller wheels and a side column with the AM/PM pills and the slot's control under them. MTimePickerInline with mode=&quot;scroll&quot; and toggle wires it to the keyboard input."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MTimeScroll v-model=&quot;time&quot;>
    <template #toggle>
      <MIconButton icon=&quot;keyboard&quot; label=&quot;Switch to text input mode&quot; />
    </template>
  </MTimeScroll>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Value: <strong class=&quot;text-on-surface&quot;>{{ time }}</strong></p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTimeScroll, MIconButton } from '@m3ui-vue/m3ui-vue'

const time = ref('07:45')`"
    >
      <div class="flex flex-col items-center gap-4">
        <MTimeScroll v-model="uncontained">
          <template #toggle>
            <MIconButton icon="keyboard" label="Switch to text input mode" />
          </template>
        </MTimeScroll>
        <p class="text-body-medium text-on-surface-variant">Value: <strong class="text-on-surface">{{ uncontained }}</strong></p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vibrant"
      description="vibrant uses the M3 Expressive shapes: a narrower separator and a taller AM/PM stack as tall as the wheels."
      :code="`<MCard variant=&quot;filled&quot; class=&quot;flex flex-col items-center gap-4 p-6&quot;>
  <MTimeScroll v-model=&quot;time&quot; vibrant />
</MCard>`"
      :script="`import { ref } from 'vue'
import { MCard, MTimeScroll } from '@m3ui-vue/m3ui-vue'

const time = ref('10:10')`"
    >
      <MCard variant="filled" class="flex flex-col items-center gap-4 p-6">
        <MTimeScroll v-model="vibrantTime" vibrant />
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MTimeScroll" />
  </div>
</template>
