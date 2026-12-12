<script setup lang="ts">
import { ref } from 'vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
import { MProofSteps, type ProofStep } from '@m3ui-vue/m3ui-vue/math'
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

// Solving an equation, plain text
const equation: ProofStep[] = [
  { expr: '3(x − 2) + 4 = 2x + 7' },
  {
    expr: '3x − 2 = 2x + 7',
    reason: 'expand and collect',
    substeps: [
      { expr: '3x − 6 + 4 = 2x + 7', reason: 'distribute the 3' },
      { expr: '3x − 2 = 2x + 7', reason: '−6 + 4 = −2' },
    ],
  },
  { expr: 'x − 2 = 7', reason: 'subtract 2x from both sides' },
  { expr: 'x = 9', reason: 'add 2 to both sides' },
]

// A proof, typeset with MMath, one step at a time
const proof: ProofStep[] = [
  { tex: '(a+b)^2 = (a+b)(a+b)', reason: 'definition of a square' },
  { tex: '= a(a+b) + b(a+b)', reason: 'distribute' },
  { tex: '= a^2 + ab + ba + b^2', reason: 'distribute again' },
  { tex: '= a^2 + 2ab + b^2', reason: 'ab = ba, collect like terms' },
]
const revealed = ref(1)

const props: PropDef[] = [
  { name: 'steps', type: 'ProofStep[]', default: '[]', description: 'The steps' },
  { name: 'stepwise', type: 'boolean', default: 'false', description: 'One step at a time, with Next / Show all / Start over; each reveal is announced to screen readers' },
  { name: 'revealed', type: 'number', default: '1', description: 'How many steps are shown in stepwise mode (v-model:revealed)' },
  { name: 'numbered', type: 'boolean', default: 'true', description: 'Step numbers down a rail (substeps as 2.1, 2.2…)' },
  { name: 'expandAll', type: 'boolean', default: 'false', description: 'Substeps start unfolded' },
  { name: 'controls', type: 'boolean', default: 'true', description: 'The buttons in stepwise mode' },
]
const types: TypeDef[] = [{ name: 'ProofStep', fields: [
  { name: 'expr', type: 'string', description: 'The expression, shown as written' },
  { name: 'tex', type: 'string', description: 'The same in TeX for the #expr slot (e.g. MMath); shown as is without one' },
  { name: 'text', type: 'string', description: 'Words instead of, or after, the expression' },
  { name: 'reason', type: 'string', description: 'Why it follows' },
  { name: 'substeps', type: 'ProofStep[]', description: 'Finer steps behind a Show details toggle' },
  { name: 'id', type: 'string', description: 'A key for the step' },
] }]
const events: EventDef[] = [
  { name: 'update:revealed', payload: 'number', description: 'How many steps are shown, in stepwise mode' },
  { name: 'complete', payload: '—', description: 'Every step is shown (stepwise mode)' },
]
const slots: SlotDef[] = [
  { name: 'expr', description: 'Replaces a step\'s expression: { step, index, path } (path: indexes from the top, for substeps)' },
  { name: 'reason', description: 'Replaces a step\'s justification: { step, index, path }' },
  { name: 'controls', description: 'Replaces the stepwise buttons: { next, showAll, restart, revealed, total }' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MProofSteps</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A step-by-step solution or proof: each expression with its justification, numbered down a rail, finer substeps
        folded away. <code>stepwise</code> reveals one step at a time. Expressions show as written unless the
        <code>#expr</code> slot typesets them with <router-link to="/components/math/mmath">MMath</router-link>. From
        <code>/math</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Solution"
      description="Plain expressions with their reasons; step 2 folds its details."
      :code="`<MProofSteps :steps=&quot;equation&quot; class=&quot;w-full&quot; />`"
      :script="`import { MProofSteps, type ProofStep } from '@m3ui-vue/m3ui-vue/math'

const equation: ProofStep[] = [
  { expr: '3(x − 2) + 4 = 2x + 7' },
  {
    expr: '3x − 2 = 2x + 7',
    reason: 'expand and collect',
    substeps: [
      { expr: '3x − 6 + 4 = 2x + 7', reason: 'distribute the 3' },
      { expr: '3x − 2 = 2x + 7', reason: '−6 + 4 = −2' },
    ],
  },
  { expr: 'x − 2 = 7', reason: 'subtract 2x from both sides' },
  { expr: 'x = 9', reason: 'add 2 to both sides' },
]`"
    >
      <MProofSteps :steps="equation" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Typeset, One Step at a Time"
      description="stepwise with v-model:revealed; the #expr slot typesets each step's tex with MMath from /math-tex."
      :code="`<MProofSteps v-model:revealed=&quot;revealed&quot; :steps=&quot;proof&quot; stepwise class=&quot;w-full&quot;>
  <template #expr=&quot;{ step }&quot;>
    <MMath :tex=&quot;step.tex&quot; />
  </template>
</MProofSteps>`"
      :script="`import { ref } from 'vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
import { MProofSteps, type ProofStep } from '@m3ui-vue/m3ui-vue/math'

const proof: ProofStep[] = [
  { tex: '(a+b)^2 = (a+b)(a+b)', reason: 'definition of a square' },
  { tex: '= a(a+b) + b(a+b)', reason: 'distribute' },
  { tex: '= a^2 + ab + ba + b^2', reason: 'distribute again' },
  { tex: '= a^2 + 2ab + b^2', reason: 'ab = ba, collect like terms' },
]
const revealed = ref(1)`"
    >
      <MProofSteps v-model:revealed="revealed" :steps="proof" stepwise class="w-full">
        <template #expr="{ step }">
          <MMath :tex="step.tex" />
        </template>
      </MProofSteps>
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
      A template ref exposes <code>next()</code>, <code>showAll()</code> and <code>restart()</code>.
    </p>

    <ComponentPager current="MProofSteps" />
  </div>
</template>
