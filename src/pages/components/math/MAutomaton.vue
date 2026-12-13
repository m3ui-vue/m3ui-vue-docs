<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSegmentedButton, MChip } from '@m3ui-vue/m3ui-vue'
import { MAutomaton, determinizeAutomaton, minimizeAutomaton, automatonKind, type Automaton } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// Binary numbers divisible by 3
const div3 = ref<Automaton>({
  states: [{ id: 'r0', label: '0', accept: true }, { id: 'r1', label: '1' }, { id: 'r2', label: '2' }],
  start: 'r0',
  transitions: [
    { from: 'r0', to: 'r0', symbol: '0' }, { from: 'r0', to: 'r1', symbol: '1' },
    { from: 'r1', to: 'r2', symbol: '0' }, { from: 'r1', to: 'r0', symbol: '1' },
    { from: 'r2', to: 'r1', symbol: '0' }, { from: 'r2', to: 'r2', symbol: '1' },
  ],
})
const input = ref('1001')
const samples = ['110', '1001', '111', '10101', '1100']
const verdict = ref('')
function onResult(r: { input: string; accepted: boolean }) {
  verdict.value = `${r.input} = ${parseInt(r.input || '0', 2)} → ${r.accepted ? 'divisible by 3' : 'not divisible by 3'}`
}

// An NFA and what the subset construction and minimization make of it
const nfa: Automaton = {
  states: [{ id: 'q0' }, { id: 'q1' }, { id: 'q2' }, { id: 'q3', accept: true }],
  start: 'q0',
  transitions: [
    { from: 'q0', to: 'q0', symbol: 'a, b' },
    { from: 'q0', to: 'q1', symbol: 'a' },
    { from: 'q1', to: 'q2', symbol: 'b' },
    { from: 'q2', to: 'q3', symbol: 'ε' },
    { from: 'q3', to: 'q3', symbol: 'a, b' },
  ],
}
const view = ref<'nfa' | 'dfa' | 'min'>('nfa')
const views = [
  { value: 'nfa', label: 'NFA' },
  { value: 'dfa', label: 'Subset construction' },
  { value: 'min', label: 'Minimized' },
]
const shown = computed(() => (view.value === 'nfa' ? nfa : view.value === 'dfa' ? determinizeAutomaton(nfa) : minimizeAutomaton(nfa)))
const nfaInput = ref('babab')

// Editor
const draft = ref<Automaton>({
  states: [{ id: 'even', accept: true, x: 0, y: 0 }, { id: 'odd', x: 170, y: 0 }],
  start: 'even',
  transitions: [
    { from: 'even', to: 'odd', symbol: 'a' }, { from: 'odd', to: 'even', symbol: 'a' },
    { from: 'even', to: 'even', symbol: 'b' }, { from: 'odd', to: 'odd', symbol: 'b' },
  ],
})
const draftInput = ref('abab')
const draftJson = computed(() => JSON.stringify({ start: draft.value.start, states: draft.value.states.map(({ id, accept }) => ({ id, accept })), transitions: draft.value.transitions }, null, 1))

const props: PropDef[] = [
  { name: 'modelValue', type: 'Automaton', default: 'empty', description: 'The automaton (v-model): states, start, transitions' },
  { name: 'editable', type: 'boolean', default: 'false', description: 'Tool palette (move, add state, add transition), an inspector for the selection (rename, accepting, start, symbols, delete), Delete key, double tap toggles accepting' },
  { name: 'simulate', type: 'boolean', default: 'true', description: 'The simulator under the diagram: input field, tape, step controls, verdict' },
  { name: 'input', type: 'string', description: 'The input to run (v-model:input). Read symbol by symbol, by the longest symbol of the alphabet when they have several characters, or split on spaces' },
  { name: 'position', type: 'number', description: 'Symbols read so far (v-model:position)' },
  { name: 'speed', type: 'number', default: '700', description: 'Milliseconds per symbol while playing' },
  { name: 'layout', type: "'layered' | 'circular'", default: "'layered'", description: 'Where states without x / y go: left to right in layers from the start, or on a circle' },
  { name: 'stateRadius', type: 'number', default: '24', description: 'State radius, px' },
  { name: 'distance', type: 'number', default: '130', description: 'Spacing for the layout, px' },
  { name: 'draggable', type: 'boolean', default: 'true', description: 'States drag (and move with the arrow keys); an edit only when editable' },
  { name: 'zoomable', type: 'boolean', default: 'true', description: 'Pan, pinch and Ctrl + wheel to zoom' },
  { name: 'wheel', type: "'pan' | 'zoom' | 'page'", default: "'page'", description: 'What a plain mouse wheel does' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'Zoom and fit buttons' },
  { name: 'showKind', type: 'boolean', default: 'true', description: 'The DFA / NFA chip' },
  { name: 'tool', type: "'move' | 'state' | 'transition'", description: 'The editing tool (v-model:tool)' },
  { name: 'ariaLabel', type: 'string', description: 'Accessible description' },
]
const types: TypeDef[] = [
  { name: 'Automaton', fields: [
    { name: 'states', type: 'AutomatonState[]', required: true, description: '{ id, label?, accept?, x?, y? }' },
    { name: 'start', type: 'string | null', required: true, description: 'The start state' },
    { name: 'transitions', type: 'AutomatonTransition[]', required: true, description: '{ from, to, symbol }: symbol can list several ("0,1"); "" or "ε" is an ε-move' },
  ] },
  { name: 'AutomatonRun', description: 'What runAutomaton(automaton, input) returns', fields: [
    { name: 'symbols', type: 'string[]', required: true, description: 'The input split into symbols' },
    { name: 'steps', type: 'AutomatonStep[]', required: true, description: '{ index, symbol, states, transitions } per symbol read, plus the start' },
    { name: 'accepted', type: 'boolean', required: true, description: 'An accepting state is active at the end' },
    { name: 'deadAt', type: 'number', required: true, description: 'The step where no state was left, or -1' },
  ] },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'Automaton', description: 'After an edit or a state drag (when editable)' },
  { name: 'update:input', payload: 'string', description: 'The input typed in the simulator' },
  { name: 'update:position', payload: 'number', description: 'Symbols read' },
  { name: 'result', payload: '{ input, accepted }', description: 'The run reached the end of the input' },
  { name: 'state-click', payload: 'string', description: 'A state was clicked, tapped or Enter was pressed on it' },
]
const slots: SlotDef[] = [
  { name: 'default', description: 'Drawn over the diagram; its gestures leave it alone' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAutomaton</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Finite automata for a theory-of-computation course: deterministic or not, with ε-moves. Run an input and watch
        it symbol by symbol, the active states and the transitions just taken lit up, then accepted or rejected. Turn on
        <code>editable</code> to build one. The engine underneath is exported too: <code>runAutomaton</code>,
        <code>determinizeAutomaton</code> (subset construction), <code>minimizeAutomaton</code>,
        <code>completeAutomaton</code>. From <code>/math</code>; arrows and loops are
        <router-link to="/components/math/mgraph">MGraph</router-link>'s.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Run an Input"
      description="A DFA for binary numbers divisible by 3: each state is the remainder so far. Play, step forward and back, or jump to the end; the result event reports the verdict."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MChip v-for=&quot;s in samples&quot; :key=&quot;s&quot; type=&quot;suggestion&quot; @click=&quot;input = s&quot;>{{ s }}</MChip>
  </div>
  <MAutomaton v-model=&quot;div3&quot; v-model:input=&quot;input&quot; @result=&quot;onResult&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ verdict }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MChip } from '@m3ui-vue/m3ui-vue'
import { MAutomaton, type Automaton } from '@m3ui-vue/m3ui-vue/math'

const div3 = ref<Automaton>({
  states: [{ id: 'r0', label: '0', accept: true }, { id: 'r1', label: '1' }, { id: 'r2', label: '2' }],
  start: 'r0',
  transitions: [
    { from: 'r0', to: 'r0', symbol: '0' }, { from: 'r0', to: 'r1', symbol: '1' },
    { from: 'r1', to: 'r2', symbol: '0' }, { from: 'r1', to: 'r0', symbol: '1' },
    { from: 'r2', to: 'r1', symbol: '0' }, { from: 'r2', to: 'r2', symbol: '1' },
  ],
})
const input = ref('1001')
const samples = ['110', '1001', '111', '10101', '1100']
const verdict = ref('')
function onResult(r: { input: string; accepted: boolean }) {
  verdict.value = \`\${r.input} = \${parseInt(r.input || '0', 2)} → \${r.accepted ? 'divisible by 3' : 'not divisible by 3'}\`
}`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap gap-2">
          <MChip v-for="s in samples" :key="s" type="suggestion" @click="input = s">{{ s }}</MChip>
        </div>
        <MAutomaton v-model="div3" v-model:input="input" @result="onResult" />
        <p class="text-body-medium text-on-surface-variant">{{ verdict }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="NFA, Subset Construction, Minimization"
      description="Strings over {a, b} that contain ab. The NFA keeps several states active at once and follows the dashed ε-move by itself; determinizeAutomaton and minimizeAutomaton turn it into the equivalent DFAs, which accept exactly the same inputs."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MSegmentedButton v-model=&quot;view&quot; :options=&quot;views&quot; />
  <MAutomaton :model-value=&quot;shown&quot; v-model:input=&quot;nfaInput&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ shown.states.length }} states · {{ automatonKind(shown).toUpperCase() }}</p>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MAutomaton, determinizeAutomaton, minimizeAutomaton, automatonKind, type Automaton } from '@m3ui-vue/m3ui-vue/math'

const nfa: Automaton = {
  states: [{ id: 'q0' }, { id: 'q1' }, { id: 'q2' }, { id: 'q3', accept: true }],
  start: 'q0',
  transitions: [
    { from: 'q0', to: 'q0', symbol: 'a, b' },
    { from: 'q0', to: 'q1', symbol: 'a' },
    { from: 'q1', to: 'q2', symbol: 'b' },
    { from: 'q2', to: 'q3', symbol: 'ε' },
    { from: 'q3', to: 'q3', symbol: 'a, b' },
  ],
}
const view = ref<'nfa' | 'dfa' | 'min'>('nfa')
const views = [
  { value: 'nfa', label: 'NFA' },
  { value: 'dfa', label: 'Subset construction' },
  { value: 'min', label: 'Minimized' },
]
const shown = computed(() => (view.value === 'nfa' ? nfa : view.value === 'dfa' ? determinizeAutomaton(nfa) : minimizeAutomaton(nfa)))
const nfaInput = ref('babab')`"
    >
      <div class="flex w-full flex-col gap-3">
        <MSegmentedButton v-model="view" :options="views" />
        <MAutomaton :model-value="shown" v-model:input="nfaInput" />
        <p class="text-body-medium text-on-surface-variant">{{ shown.states.length }} states · {{ automatonKind(shown).toUpperCase() }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Editor"
      description="editable adds the tools: tap empty space to add a state, drag from one state to another (or onto itself) for a transition, select one to rename it, change its symbols, make it accepting or the start, or delete it. Double tap a state to toggle accepting. The automaton is plain JSON."
      :code="`<div class=&quot;grid w-full gap-3 md:grid-cols-[1fr_16rem]&quot;>
  <MAutomaton v-model=&quot;draft&quot; v-model:input=&quot;draftInput&quot; editable />
  <pre class=&quot;max-h-[28rem] overflow-auto rounded-lg bg-surface-container p-3 text-body-small&quot;>{{ draftJson }}</pre>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MAutomaton, type Automaton } from '@m3ui-vue/m3ui-vue/math'

// An even number of a's
const draft = ref<Automaton>({
  states: [{ id: 'even', accept: true, x: 0, y: 0 }, { id: 'odd', x: 170, y: 0 }],
  start: 'even',
  transitions: [
    { from: 'even', to: 'odd', symbol: 'a' }, { from: 'odd', to: 'even', symbol: 'a' },
    { from: 'even', to: 'even', symbol: 'b' }, { from: 'odd', to: 'odd', symbol: 'b' },
  ],
})
const draftInput = ref('abab')
const draftJson = computed(() => JSON.stringify({ start: draft.value.start, states: draft.value.states.map(({ id, accept }) => ({ id, accept })), transitions: draft.value.transitions }, null, 1))`"
    >
      <div class="grid w-full gap-3 md:grid-cols-[1fr_16rem]">
        <MAutomaton v-model="draft" v-model:input="draftInput" editable />
        <pre class="max-h-[28rem] overflow-auto rounded-lg bg-surface-container p-3 text-body-small">{{ draftJson }}</pre>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code>step()</code>, <code>back()</code>, <code>reset()</code>, <code>runToEnd()</code>,
      <code>play()</code>, <code>pause()</code>, <code>fit()</code> and <code>relayout()</code>. Keyboard: Tab to a state,
      arrows move it, Enter selects (or, with the transition tool, picks the source and then the target), Delete removes.
      Also exported from <code>/math</code>: <code>runAutomaton</code>, <code>acceptsAutomaton</code>,
      <code>automatonStep</code>, <code>epsilonClosure</code>, <code>automatonAlphabet</code>, <code>automatonKind</code>,
      <code>isCompleteAutomaton</code>, <code>completeAutomaton</code>, <code>determinizeAutomaton</code>,
      <code>minimizeAutomaton</code>, <code>mergeTransitions</code>, <code>tokenizeInput</code>.
    </p>

    <ComponentPager current="MAutomaton" />
  </div>
</template>
