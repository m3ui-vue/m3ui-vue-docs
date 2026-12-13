<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, MTaskExecution, type TaskStep } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// ── A coding agent working through a plan ──
const plan = (): TaskStep[] => [
  { id: 'read', title: 'Read the issue and the failing test', description: 'Issue #412: the slider thumb runs against the finger in RTL' },
  {
    id: 'find',
    title: 'Find the cause',
    substeps: [
      { id: 'find-a', title: 'Search for :dir(rtl) in the styles' },
      { id: 'find-b', title: 'Check how the thumb position is computed' },
    ],
  },
  { id: 'fix', title: 'Write the fix in MSlider.vue' },
  { id: 'test', title: 'Run the test suite' },
  { id: 'pr', title: 'Open a pull request' },
]
const steps = ref<TaskStep[]>(plan())
const failTests = ref(true)
const running = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))

function patch(id: string, change: Partial<TaskStep>) {
  const walk = (list: TaskStep[]): TaskStep[] =>
    list.map((s) => (s.id === id ? { ...s, ...change } : s.substeps ? { ...s, substeps: walk(s.substeps) } : s))
  steps.value = walk(steps.value)
}
const start = (id: string) => patch(id, { status: 'running', startedAt: Date.now(), duration: undefined })
const finish = (id: string, ms: number, extra: Partial<TaskStep> = {}) => patch(id, { status: 'done', duration: ms, ...extra })

function reset() {
  timers.forEach(clearTimeout)
  timers = []
  steps.value = plan()
  running.value = false
}

function runTests(t0: number) {
  start('test')
  at(t0 + 2600, () => {
    if (failTests.value) {
      patch('test', {
        status: 'error',
        duration: 2600,
        error: '1 test failed: MSlider > moves with the finger in RTL',
        logs: ['RUN  v5.1.1', '✓ MSlider.test.ts (31 tests) 410ms', '× MSlider rtl.test.ts > moves with the finger in RTL', '  expected 30 to be 70', '', 'Test Files  1 failed | 1 passed (2)'],
      })
      running.value = false
      failTests.value = false // so Retry passes
      return
    }
    finish('test', 2400, { logs: ['RUN  v5.1.1', '✓ MSlider.test.ts (31 tests) 410ms', '✓ MSlider rtl.test.ts (4 tests) 96ms', '', 'Test Files  2 passed (2)'] })
    start('pr')
    at(t0 + 4000, () => {
      finish('pr', 1300, { description: 'Pull request #418 opened' })
      running.value = false
    })
  })
}

function run() {
  reset()
  running.value = true
  start('read')
  at(1200, () => { finish('read', 1200); start('find'); start('find-a') })
  at(2400, () => { finish('find-a', 1200, { logs: 'src/components/MSlider.vue:412  .m3-slider:dir(rtl) .thumb { … }' }); start('find-b') })
  at(3800, () => { finish('find-b', 1400); finish('find', 2600, { description: 'lightningcss lowers :dir(rtl) to :lang(ar, he…), so a page with dir="rtl" and lang="en" isn\'t mirrored' }); start('fix') })
  at(5600, () => { finish('fix', 1800, { logs: ['- .m3-slider:dir(rtl) .thumb', '+ multiply the offset by var(--m3-dir, 1)'] }); runTests(5600) })
}
function onRetry() {
  running.value = true
  timers.forEach(clearTimeout)
  timers = []
  runTests(0)
}
onBeforeUnmount(() => timers.forEach(clearTimeout))

// ── A finished plan ──
const done = ref<TaskStep[]>([
  { id: '1', title: 'Collect last month\'s invoices', status: 'done', duration: 3400, description: '23 invoices from 4 mailboxes' },
  { id: '2', title: 'Match them to bank transactions', status: 'done', duration: 5100 },
  { id: '3', title: 'Flag the ones without a match', status: 'done', duration: 800, description: '2 flagged for review' },
  { id: '4', title: 'Email the accountant', status: 'skipped', description: 'Skipped: no accountant set in Settings' },
])

const props: PropDef[] = [
  { name: 'steps (v-model)', type: 'TaskStep[]', default: '[]', description: 'The plan; update a step\'s status as the agent reports it' },
  { name: 'title', type: 'string', description: 'A title over the plan' },
  { name: 'interactive', type: 'boolean', default: 'false', description: 'Retry (failed), Mark as done and Skip on the steps; they update the model and emit' },
  { name: 'elapsed', type: 'boolean', default: 'true', description: 'Each step\'s time and the total' },
  { name: 'header', type: 'boolean', default: 'true', description: 'The header: title, "3 of 7 steps", total time, progress bar' },
  { name: 'logsOnError', type: 'boolean', default: 'true', description: 'Opens a step\'s logs when it fails' },
]
const events: EventDef[] = [
  { name: 'update:steps', payload: 'TaskStep[]', description: 'A step was retried, skipped or marked done' },
  { name: 'retry', payload: 'TaskStep', description: 'Retry on a failed step (it\'s set back to pending)' },
  { name: 'skip', payload: 'TaskStep', description: 'Skip (it\'s set to skipped)' },
  { name: 'done', payload: 'TaskStep', description: 'Mark as done (it\'s set to done)' },
]
const slots: SlotDef[] = [
  { name: 'title', description: 'Replaces the header\'s title' },
  { name: 'step', scope: '{ step, depth }', description: 'Replaces a step\'s title / description / error block' },
]
const types: TypeDef[] = [
  {
    name: 'TaskStep',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique id' },
      { name: 'title', type: 'string', required: true, description: 'What the step does' },
      { name: 'description', type: 'string', description: 'A line under it' },
      { name: 'status', type: "'pending' | 'running' | 'done' | 'error' | 'skipped'", description: 'Default pending' },
      { name: 'startedAt', type: 'number', description: 'Date.now() when it started: its time ticks while running' },
      { name: 'duration', type: 'number', description: 'How long it took, in ms (wins over startedAt)' },
      { name: 'error', type: 'string', description: 'Why it failed' },
      { name: 'logs', type: 'string | string[]', description: 'Output behind a "Logs" toggle' },
      { name: 'substeps', type: 'TaskStep[]', description: 'Steps inside it' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTaskExecution</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An AI agent's plan as a live checklist: each step with its status on a rail that fills as the work advances, its
        elapsed time, substeps, an error and collapsible logs, under a header with the progress, a bar and the total
        time. <code>steps</code> is a v-model: update a step as the agent reports it. With <code>interactive</code> the
        user can retry a failed step, skip one or mark it done. Not an M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A coding agent at work"
      description="Run the plan. The tests fail the first time (their logs open by themselves): press Retry on that step and the agent carries on to the pull request."
      :code="`<MTaskExecution v-model:steps=&quot;steps&quot; title=&quot;Fix #412: RTL slider&quot; interactive @retry=&quot;(step) => agent.retry(step.id)&quot; />`"
      :script="`const steps = ref([
  { id: 'read', title: 'Read the issue and the failing test' },
  { id: 'find', title: 'Find the cause', substeps: [
    { id: 'find-a', title: 'Search for :dir(rtl) in the styles' },
    { id: 'find-b', title: 'Check how the thumb position is computed' },
  ] },
  { id: 'fix', title: 'Write the fix in MSlider.vue' },
  // …
])

// As the agent reports progress:
step.status = 'running'; step.startedAt = Date.now()
step.status = 'done'; step.duration = 1800
step.status = 'error'; step.error = '1 test failed'; step.logs = [...]`"
    >
      <div class="flex w-full max-w-xl flex-col gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <MButton icon="play_arrow" :disabled="running" @click="run">Run</MButton>
          <MButton variant="text" icon="restart_alt" @click="reset(); failTests = true">Reset</MButton>
        </div>
        <div class="rounded-2xl bg-surface-container-low p-4">
          <MTaskExecution v-model:steps="steps" title="Fix #412: RTL slider" interactive @retry="onRetry" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Finished, with a skipped step"
      description="Durations add up in the header; skipped steps count as finished."
      :code="`<MTaskExecution v-model:steps=&quot;steps&quot; title=&quot;Monthly bookkeeping&quot; />`"
    >
      <div class="w-full max-w-xl rounded-2xl bg-surface-container-low p-4">
        <MTaskExecution v-model:steps="done" title="Monthly bookkeeping" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MTaskExecution" />
  </div>
</template>
