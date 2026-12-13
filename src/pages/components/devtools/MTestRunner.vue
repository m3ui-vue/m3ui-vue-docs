<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MTestRunner } from '@m3ui-vue/m3ui-vue'
import type { TestNode, TestStatus } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// The suite and how each test will end up (the demo "runs" them on timers)
interface Plan { name: string; result: TestStatus; ms: number; error?: TestNode['error'] }
const plan: { file: string; suites: { name: string; tests: Plan[] }[] }[] = [
  { file: 'src/cart.test.ts', suites: [
    { name: 'adding items', tests: [
      { name: 'adds a product with quantity 1', result: 'passed', ms: 12 },
      { name: 'merges the same product into one line', result: 'passed', ms: 8 },
      { name: 'rejects a quantity above stock', result: 'passed', ms: 15 },
    ] },
    { name: 'totals', tests: [
      { name: 'sums line totals', result: 'passed', ms: 4 },
      {
        name: 'applies a percentage coupon', result: 'failed', ms: 31,
        error: {
          message: 'AssertionError: expected { subtotal: 100, discount: 10, total: 90 } to deeply equal { subtotal: 100, discount: 20, total: 80 }',
          expected: '{\n  "subtotal": 100,\n  "discount": 20,\n  "total": 80,\n  "currency": "EUR"\n}',
          actual: '{\n  "subtotal": 100,\n  "discount": 10,\n  "total": 90,\n  "currency": "EUR"\n}',
          stack: 'AssertionError: expected { subtotal: 100, … } to deeply equal { subtotal: 100, … }\n    at src/cart.test.ts:48:31\n    at runTest (node_modules/vitest/dist/runner.js:1102:11)\n    at runSuite (node_modules/vitest/dist/runner.js:1240:15)',
        },
      },
      { name: 'rounds to cents', result: 'passed', ms: 3 },
    ] },
  ] },
  { file: 'src/checkout.test.ts', suites: [
    { name: 'payment', tests: [
      { name: 'charges the card', result: 'passed', ms: 1240 },
      { name: 'retries a declined card once', result: 'skipped', ms: 0 },
      { name: 'shows 3-D Secure', result: 'todo', ms: 0 },
    ] },
    { name: 'shipping', tests: [
      { name: 'offers pickup for local addresses', result: 'passed', ms: 22 },
      {
        name: 'formats the address label', result: 'failed', ms: 18,
        error: {
          message: "Expected: \"Ada Lovelace\\n12 Analytical St\\nLondon\"\nReceived: \"Ada Lovelace, 12 Analytical St, London\"",
          expected: 'Ada Lovelace\n12 Analytical St\nLondon',
          actual: 'Ada Lovelace, 12 Analytical St, London',
          stack: '    at src/checkout.test.ts:91:24',
        },
      },
    ] },
  ] },
  { file: 'src/user.test.ts', suites: [
    { name: 'sign in', tests: [
      { name: 'accepts a valid password', result: 'passed', ms: 64 },
      { name: 'locks after 5 attempts', result: 'passed', ms: 112 },
      { name: 'sends a magic link', result: 'passed', ms: 47 },
    ] },
  ] },
]

function build(statusOf: (p: Plan, id: string) => Partial<TestNode>): TestNode[] {
  return plan.map((f, fi) => ({
    id: `f${fi}`, name: f.file.split('/').pop()!, caption: f.file.replace(/\/[^/]+$/, ''), kind: 'file' as const,
    children: f.suites.map((s, si) => ({
      id: `f${fi}s${si}`, name: s.name,
      children: s.tests.map((t, ti) => { const id = `f${fi}s${si}t${ti}`; return { id, name: t.name, ...statusOf(t, id) } }),
    })),
  }))
}
const ids = plan.flatMap((f, fi) => f.suites.flatMap((s, si) => s.tests.map((t, ti) => ({ id: `f${fi}s${si}t${ti}`, plan: t }))))

const state = ref<Record<string, Partial<TestNode>>>({})
const tests = ref<TestNode[]>([])
const running = ref(false)
const selected = ref<string | null>(null)
let timers: ReturnType<typeof setTimeout>[] = []
function render() {
  tests.value = build((_, id) => state.value[id] ?? { status: 'pending' })
}
function run(only?: Set<string>) {
  timers.forEach(clearTimeout)
  timers = []
  running.value = true
  const queue = ids.filter((x) => !only || only.has(x.id))
  for (const x of queue) state.value[x.id] = { status: 'pending' }
  render()
  let at = 150
  queue.forEach((x, k) => {
    timers.push(setTimeout(() => { state.value[x.id] = { status: 'running' }; render() }, at))
    at += 120 + Math.min(900, x.plan.ms)
    timers.push(setTimeout(() => {
      state.value[x.id] = { status: x.plan.result, duration: x.plan.ms || undefined, error: x.plan.error }
      render()
      if (k === queue.length - 1) running.value = false
    }, at))
  })
}
function onRun(node: TestNode | null) {
  if (!node) return run()
  const leaves = new Set<string>()
  const walk = (n: TestNode) => (n.children ? n.children.forEach(walk) : leaves.add(n.id))
  walk(node)
  run(leaves)
}
function stop() {
  timers.forEach(clearTimeout)
  timers = []
  for (const x of ids) if (state.value[x.id]?.status === 'running' || state.value[x.id]?.status === 'pending') state.value[x.id] = { status: 'skipped' }
  running.value = false
  render()
}
// Start with a finished run
for (const x of ids) state.value[x.id] = { status: x.plan.result, duration: x.plan.ms || undefined, error: x.plan.error }
render()
selected.value = 'f0s1t1'
onBeforeUnmount(() => timers.forEach(clearTimeout))

const props: PropDef[] = [
  { name: 'tests', type: 'TestNode[]', description: '{ id, name, status?, duration?, children?, error?, kind?, caption? }. A group without status or duration rolls them up from its children' },
  { name: 'selected', type: 'string | null', default: 'null', description: 'The selected node (v-model:selected), shown in the details pane' },
  { name: 'filter', type: "'all' | 'failed' | 'passed' | 'skipped'", default: "'all'", description: 'Status filter (v-model:filter)' },
  { name: 'running', type: 'boolean', default: 'false', description: 'A run is in progress: Run all becomes Stop' },
  { name: 'search', type: 'boolean', default: 'true', description: 'Show the search field (a group\'s name matching keeps all of it)' },
  { name: 'breakpoint', type: 'number', default: '760', description: 'From this width (px, its own) the details sit beside the tree, below it otherwise' },
  { name: 'maxHeight', type: 'string', description: 'Limit the tree\'s height (CSS), scrolling inside' },
  { name: 'details', type: 'boolean', default: 'true', description: 'Show the details pane' },
]
const errorProps: PropDef[] = [
  { name: 'message', type: 'string', description: 'The failure message' },
  { name: 'expected / actual', type: 'string', description: 'Shown as an Expected / Received diff (MDiffViewer, unified). Serialize objects first, e.g. JSON.stringify(v, null, 2)' },
  { name: 'stack', type: 'string', description: 'The stack trace, in a collapsible block' },
]
const slots: SlotDef[] = [
  { name: 'details', description: 'Replaces the details pane', scope: '{ node, path }' },
  { name: 'empty', description: 'Shown when no test matches the filter and search' },
]
const events: EventDef[] = [
  { name: 'run', payload: 'TestNode | null', description: 'Run a node (a row\'s play button, R on a focused row, the details\' rerun) or everything (null, Run all)' },
  { name: 'run-failed', payload: 'TestNode[]', description: 'Rerun failed was pressed: the failed tests' },
  { name: 'stop', description: 'Stop was pressed while running' },
  { name: 'select', payload: 'TestNode', description: 'A node was selected' },
  { name: 'update:selected', payload: 'string', description: 'The selected node changed' },
  { name: 'update:filter', payload: 'TestFilter', description: 'The status filter changed' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTestRunner</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A test explorer like an editor's Testing panel: files, suites and tests in a tree with status icons (running
        tests show MLoadingIndicator), durations (slow tests in the warning color) and a summary bar with a segmented
        progress bar. Filter by status, search by name, and select a failure to see its message, an Expected /
        Received diff and the stack. It runs nothing itself: its buttons emit <code>run</code>, <code>run-failed</code>
        and <code>stop</code>, and you update <code>tests</code> as your runner reports (Vitest's or Jest's JSON
        reporter, a WebSocket from a test server…). Arrow keys move in the tree, right and left open and close groups,
        R reruns the focused row. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A test run"
      description="Run all replays the run on timers; Rerun failed only reruns the two failures; hover a row for its play button; Stop mid-run skips the rest."
      flush
      :code="`<MTestRunner
  v-model:selected=&quot;selected&quot;
  :tests=&quot;tests&quot;
  :running=&quot;running&quot;
  max-height=&quot;460px&quot;
  @run=&quot;run&quot;
  @run-failed=&quot;(nodes) => run(nodes)&quot;
  @stop=&quot;stop&quot;
/>`"
      :script="`const tests = ref([
  { id: 'cart', name: 'cart.test.ts', kind: 'file', children: [
    { id: 'totals', name: 'totals', children: [
      { id: 't1', name: 'sums line totals', status: 'passed', duration: 4 },
      { id: 't2', name: 'applies a percentage coupon', status: 'failed', duration: 31, error: {
        message: 'AssertionError: expected … to deeply equal …',
        expected: JSON.stringify(expected, null, 2),
        actual: JSON.stringify(actual, null, 2),
        stack: 'at src/cart.test.ts:48:31',
      } },
    ] },
  ] },
])`"
    >
      <div class="w-full p-3 sm:p-4">
        <MTestRunner
          v-model:selected="selected"
          :tests="tests"
          :running="running"
          max-height="460px"
          @run="onRun"
          @run-failed="(nodes) => run(new Set(nodes.map((n) => n.id)))"
          @stop="stop"
        />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">TestError</h3>
    <PropsTable :props="errorProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <ComponentPager current="MTestRunner" />
  </div>
</template>
