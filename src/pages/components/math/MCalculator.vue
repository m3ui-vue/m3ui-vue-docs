<script setup lang="ts">
import { ref } from 'vue'
import { MCalculator } from '@m3ui-vue/m3ui-vue/math'
import type { CalculatorEntry } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const angle = ref<'deg' | 'rad'>('deg')
const history = ref<CalculatorEntry[]>([
  { expression: '2×sin(30)', result: 1 },
  { expression: '√(2)', result: Math.SQRT2 },
])
const log = ref<string[]>([])
function onEvaluate(expression: string, result: number) {
  log.value = [`${expression} = ${result}`, ...log.value].slice(0, 4)
}

const props: PropDef[] = [
  { name: 'angle', type: "'deg' | 'rad'", default: "'deg'", description: 'Degrees or radians for trigonometry (v-model:angle)' },
  { name: 'history', type: 'CalculatorEntry[]', description: 'The calculations so far, newest first: { expression, result } (v-model:history)' },
  { name: 'historySize', type: 'number', default: '50', description: 'Most calculations kept' },
  { name: 'scientific', type: 'boolean', default: 'true', description: 'The scientific keys over the basic keypad' },
  { name: 'memory', type: 'boolean', default: 'true', description: 'The memory keys (MC, MR, M+, M−)' },
  { name: 'showHistory', type: 'boolean', default: 'true', description: 'The history: beside the keypad when there is room, behind a button otherwise' },
  { name: 'locale', type: 'string', description: "BCP-47 language for the numbers; defaults to the app's" },
]
const events: EventDef[] = [
  { name: 'evaluate', payload: '(expression: string, result: number)', description: 'A calculation finished' },
  { name: 'update:angle', payload: "'deg' | 'rad'", description: 'The DEG/RAD key was pressed' },
  { name: 'update:history', payload: 'CalculatorEntry[]', description: 'After each calculation and when the history is cleared' },
]
const slots: SlotDef[] = [
  { name: 'history', scope: '{ entries, use, clear }', description: 'Replaces the history list; use(entry) puts its result in the expression' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCalculator</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A scientific calculator on the library's own expression parser (no <code>eval</code>): precedence and
        parentheses, a live preview of the result, degrees or radians, inverse functions behind <code>2nd</code>,
        memory keys, <code>Ans</code> and a history you tap to reuse a result. Keys are M3 Expressive buttons that
        morph when pressed. With focus, the keyboard works too: digits, operators, <code>^</code>, parentheses,
        <code>%</code>, Enter, Backspace, Escape, and pasting an expression. From <code>/math</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Scientific, with History"
      description="Wide enough, the history sits beside the keypad; tap an entry to reuse its result. The angle unit and the history are v-models."
      :code="`<MCalculator v-model:angle=&quot;angle&quot; v-model:history=&quot;history&quot; class=&quot;w-full&quot; @evaluate=&quot;onEvaluate&quot; />`"
      :script="`import { ref } from 'vue'
import { MCalculator } from '@m3ui-vue/m3ui-vue/math'

const angle = ref('deg')
const history = ref([
  { expression: '2×sin(30)', result: 1 },
  { expression: '√(2)', result: Math.SQRT2 },
])
function onEvaluate(expression, result) {
  console.log(expression, '=', result)
}`"
    >
      <div class="flex w-full flex-col gap-3">
        <MCalculator v-model:angle="angle" v-model:history="history" class="w-full" @evaluate="onEvaluate" />
        <pre v-if="log.length" class="rounded-lg bg-surface-container p-3 text-body-small text-on-surface-variant">evaluate · {{ log.join('\n') }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Phone Size"
      description="On a narrow calculator the history hides behind the clock button at the top."
      :code="`<MCalculator class=&quot;w-full max-w-sm&quot; />`"
      :script="`import { MCalculator } from '@m3ui-vue/m3ui-vue/math'`"
    >
      <MCalculator class="w-full max-w-sm" />
    </ComponentDemo>

    <ComponentDemo
      title="Basic"
      description="Without the scientific and memory keys, and without the history."
      :code="`<MCalculator :scientific=&quot;false&quot; :memory=&quot;false&quot; :show-history=&quot;false&quot; class=&quot;w-full max-w-xs&quot; />`"
      :script="`import { MCalculator } from '@m3ui-vue/m3ui-vue/math'`"
    >
      <MCalculator :scientific="false" :memory="false" :show-history="false" class="w-full max-w-xs" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MCalculator" />
  </div>
</template>
