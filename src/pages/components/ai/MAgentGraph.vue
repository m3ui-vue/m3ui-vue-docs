<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MAgentGraph, type AgentGraphLink, type AgentGraphNode } from '@m3ui-vue/m3ui-vue/flow'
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

// A research run: a planner fans out to two researchers with their tools, a writer drafts, a reviewer checks
const initial = (): AgentGraphNode[] => [
  { id: 'user', label: 'Request', kind: 'human', status: 'done', subtitle: 'Compare EV charging costs', detail: 'Compare the cost of charging an EV at home vs. public fast chargers in Portugal, with sources.' },
  { id: 'planner', label: 'Planner', kind: 'agent' },
  { id: 'r1', label: 'Researcher · home', kind: 'agent' },
  { id: 'r2', label: 'Researcher · public', kind: 'agent' },
  { id: 'web', label: 'web_search', kind: 'tool' },
  { id: 'calc', label: 'run_python', kind: 'tool' },
  { id: 'writer', label: 'Writer', kind: 'agent' },
  { id: 'review', label: 'Reviewer', kind: 'model', icon: 'fact_check' },
]
const linksBase: AgentGraphLink[] = [
  { id: 'u-p', source: 'user', target: 'planner' },
  { id: 'p-r1', source: 'planner', target: 'r1', label: 'home rates' },
  { id: 'p-r2', source: 'planner', target: 'r2', label: 'public rates' },
  { id: 'r1-web', source: 'r1', target: 'web' },
  { id: 'r2-web', source: 'r2', target: 'web' },
  { id: 'r1-calc', source: 'r1', target: 'calc' },
  { id: 'web-w', source: 'web', target: 'writer', label: 'results' },
  { id: 'calc-w', source: 'calc', target: 'writer', label: 'kWh math' },
  { id: 'w-rev', source: 'writer', target: 'review', label: 'draft' },
]

const nodes = ref<AgentGraphNode[]>(initial())
const links = ref<AgentGraphLink[]>(linksBase.map((l) => ({ ...l })))
const selected = ref<string | null>(null)
const failSearch = ref(false)
const running = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []

function set(id: string, patch: Partial<AgentGraphNode>) {
  nodes.value = nodes.value.map((n) => (n.id === id ? { ...n, ...patch } : n))
}
function flow(ids: string[], on: boolean, error = false) {
  links.value = links.value.map((l) => (ids.includes(l.id!) ? { ...l, active: on, error } : l))
}
const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))

function reset() {
  timers.forEach(clearTimeout)
  timers = []
  nodes.value = initial()
  links.value = linksBase.map((l) => ({ ...l }))
  running.value = false
}

function run() {
  reset()
  running.value = true
  flow(['u-p'], true)
  set('planner', { status: 'running' })
  at(1400, () => {
    flow(['u-p'], false)
    set('planner', { status: 'done', duration: '1.4 s', detail: { steps: ['Find average home electricity price', 'Find fast-charger prices', 'Compute cost per 100 km', 'Write a comparison'] } })
    flow(['p-r1', 'p-r2'], true)
    set('r1', { status: 'running' })
    set('r2', { status: 'running' })
  })
  at(2600, () => {
    flow(['p-r1', 'p-r2'], false)
    flow(['r1-web', 'r2-web', 'r1-calc'], true)
    set('web', { status: 'running' })
    set('calc', { status: 'running' })
  })
  at(4200, () => {
    set('calc', { status: 'done', duration: '1.6 s', detail: { home: '€3.10 / 100 km', fast: '€8.90 / 100 km', assumptions: { consumption: '17 kWh/100 km', homeRate: 0.182, fastRate: 0.52 } } })
    flow(['r1-calc'], false)
  })
  at(4800, () => {
    flow(['r1-web', 'r2-web'], false)
    if (failSearch.value) {
      set('web', { status: 'error', duration: '2.2 s', detail: 'HTTP 429: rate limited by the search provider. Retry in 30 s.' })
      flow(['r2-web'], false, true)
      set('r2', { status: 'error', subtitle: 'No search results' })
      set('r1', { status: 'done', duration: '2.2 s' })
      running.value = false
      return
    }
    set('web', { status: 'done', duration: '2.2 s', detail: { results: 6, top: ['ERSE tariffs 2026', 'Mobi.E price list', 'Ionity Portugal'] } })
    set('r1', { status: 'done', duration: '2.2 s' })
    set('r2', { status: 'done', duration: '2.2 s' })
    flow(['web-w', 'calc-w'], true)
    set('writer', { status: 'running' })
  })
  at(6800, () => {
    flow(['web-w', 'calc-w'], false)
    set('writer', { status: 'done', duration: '2.0 s', detail: 'Charging at home costs about a third of fast charging: roughly €3 vs €9 per 100 km…' })
    flow(['w-rev'], true)
    set('review', { status: 'running' })
  })
  at(8200, () => {
    flow(['w-rev'], false)
    set('review', { status: 'done', duration: '1.4 s', detail: { verdict: 'approved', notes: ['Sources cited for both prices', 'Numbers add up'] } })
    running.value = false
  })
}
onBeforeUnmount(() => timers.forEach(clearTimeout))

const props: PropDef[] = [
  { name: 'nodes', type: 'AgentGraphNode[]', description: 'The agents, tools and models' },
  { name: 'links', type: 'AgentGraphLink[]', description: 'Who talks to whom; active animates the edge, error colors it' },
  { name: 'selected (v-model)', type: 'string | null', default: 'null', description: 'The node whose details panel is open' },
  { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Which way the run flows' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'MFlow\'s zoom / fit controls' },
  { name: 'details', type: 'boolean', default: 'true', description: 'The details panel for the selected node' },
  { name: 'label', type: 'string', default: "locale 'Agent run'", description: 'Accessible name' },
]
const events: EventDef[] = [
  { name: 'node-click', payload: 'AgentGraphNode', description: 'A node was clicked (it also becomes selected)' },
  { name: 'update:selected', payload: 'string | null', description: 'The details panel opened or closed' },
]
const slots: SlotDef[] = [
  { name: 'node', scope: '{ node, selected }', description: 'Replaces a node\'s content inside its card (default: its duration)' },
  { name: 'details', scope: '{ node, close }', description: 'Replaces the details panel\'s body' },
  { name: 'default', description: 'Drawn over the canvas, as in MFlow' },
]
const types: TypeDef[] = [
  {
    name: 'AgentGraphNode',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique id' },
      { name: 'label', type: 'string', required: true, description: 'Its name' },
      { name: 'kind', type: "'agent' | 'tool' | 'model' | 'human' | 'data' | string", description: 'Picks the default icon' },
      { name: 'icon', type: 'string', description: 'A Material Symbol instead of the kind\'s' },
      { name: 'status', type: "'idle' | 'running' | 'done' | 'error'", description: 'Colors the card; running pulses and spins' },
      { name: 'subtitle', type: 'string', description: 'A line under the name (default: the status)' },
      { name: 'detail', type: 'unknown', description: 'The details panel: text, or an object as a JSON tree' },
      { name: 'duration', type: 'string', description: 'How long it ran, formatted' },
    ],
  },
  {
    name: 'AgentGraphLink',
    fields: [
      { name: 'source', type: 'string', required: true, description: 'The node it starts from' },
      { name: 'target', type: 'string', required: true, description: 'The node it goes to' },
      { name: 'id', type: 'string', description: 'Unique id' },
      { name: 'label', type: 'string', description: 'A label on the edge' },
      { name: 'active', type: 'boolean', description: 'A message is in flight: the edge animates in primary' },
      { name: 'error', type: 'boolean', description: 'It failed: the edge turns to the error color' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAgentGraph</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A multi-agent or workflow run drawn as a graph on
        <router-link to="/components/flow/mflow">MFlow</router-link>: agents, tools and models as nodes with their live
        status (idle, running with a pulse and a spinner, done, failed), edges that animate while a message is in flight,
        laid out automatically and fitted to view as the run grows. Click a node for its details. From
        <code>@m3ui-vue/m3ui-vue/flow</code>. Not an M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A research run"
      description="Play the run: the planner fans out to two researchers, their tools run, a writer drafts and a reviewer checks it. Click any node for its details; turn on the failure to see an error spread."
      flush
      :code="`<MAgentGraph v-model:selected=&quot;selected&quot; :nodes=&quot;nodes&quot; :links=&quot;links&quot; class=&quot;h-[460px]&quot; />`"
      :script="`import { MAgentGraph } from '@m3ui-vue/m3ui-vue/flow'

const nodes = ref([
  { id: 'planner', label: 'Planner', kind: 'agent', status: 'done', duration: '1.4 s', detail: { steps: […] } },
  { id: 'web', label: 'web_search', kind: 'tool', status: 'running' },
  // …
])
const links = ref([
  { source: 'planner', target: 'r1', label: 'home rates' },
  { source: 'r1', target: 'web', active: true }, // a message in flight
  // …
])
// As the agents report: update a node's status, flip a link's active`"
    >
      <div class="flex w-full flex-col gap-3 p-4">
        <div class="flex flex-wrap items-center gap-3">
          <MButton icon="play_arrow" :disabled="running" @click="run">Run</MButton>
          <MButton variant="text" icon="restart_alt" @click="reset">Reset</MButton>
          <MSwitch v-model="failSearch" label="Make web_search fail" />
        </div>
        <MAgentGraph v-model:selected="selected" :nodes="nodes" :links="links" class="h-[460px]" />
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

    <ComponentPager current="MAgentGraph" />
  </div>
</template>
