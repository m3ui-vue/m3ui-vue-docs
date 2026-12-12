<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MSwitch, MTextField } from '@m3ui-vue/m3ui-vue'
import { MTruthTable, truthTable } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const expr = ref('(p -> q) and not q -> not p')
const steps = ref(true)
const kind = computed(() => {
  try { return truthTable(expr.value).kind } catch { return '' }
})

const answers = ref([false, false, false, false])
const check = ref(false)

const outputs = ref([false, false, false, true, false, true, true, true])

const props: PropDef[] = [
  { name: 'expression', type: 'string', description: 'The boolean expression (and/or/not/xor/implies/iff/nand/nor in words, symbols or code)' },
  { name: 'variables', type: 'string[]', description: "The variables' order with an expression, or the inputs of a table you fill in without one" },
  { name: 'modelValue', type: 'boolean[]', description: 'Outputs per row (v-model), when editable' },
  { name: 'editable', type: 'boolean', default: 'false', description: 'The output column becomes buttons that toggle each row' },
  { name: 'check', type: 'boolean', default: 'false', description: 'With editable and an expression: marks each output right or wrong' },
  { name: 'steps', type: 'boolean', default: 'false', description: 'A column for each compound part of the expression, innermost first' },
  { name: 'format', type: "'10' | 'tf'", default: "'10'", description: "1/0, or the language's true/false letters (T/F, V/F…)" },
  { name: 'order', type: "'false-first' | 'true-first'", default: "'false-first'", description: 'First row all false (computing) or all true (logic textbooks)' },
  { name: 'highlight', type: "'true' | 'false' | number[] | (row) => boolean", description: 'Marks rows: where the output is true, false, the given indexes, or a test' },
  { name: 'outputLabel', type: 'string', description: 'Header of the output column; defaults to the expression in symbols' },
  { name: 'maxVariables', type: 'number', default: '8', description: 'Most variables it will tabulate (2ⁿ rows)' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean[]', description: 'The outputs, one per row (editable)' },
  { name: 'row-click', payload: '(index, { values, result })', description: 'A row was clicked' },
  { name: 'error', payload: 'string | null', description: "The parse error when the expression doesn't parse, null once it does again" },
]
const slots: SlotDef[] = [
  { name: 'cell', scope: '{ value, row, column }', description: 'Replaces how a value reads (column -1 is the output)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTruthTable</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Truth tables from a boolean expression written the way people write them: in words
        (<code>p and not q</code>), with logic symbols (<code>A ∧ ¬B → C</code>), as code
        (<code>(a || b) &amp;&amp; !c</code>) or as digital logic (<code>AB' + C</code>). Step columns, highlighted
        rows, and an editable output column for exercises. The parser is exported too (<code>parseLogic</code>,
        <code>truthTable</code>, <code>logicToString</code>…). From <code>/math</code>, no dependencies.
      </p>
    </PageHeader>

    <ComponentDemo
      title="From an Expression"
      description="Type any expression. steps adds a column per part; the rows where the result is true are highlighted."
      :code="`<MTextField v-model=&quot;expr&quot; label=&quot;Expression&quot; />
<MSwitch v-model=&quot;steps&quot; label=&quot;Steps&quot; />
<MTruthTable :expression=&quot;expr&quot; :steps=&quot;steps&quot; highlight=&quot;true&quot; format=&quot;tf&quot; />
<p>{{ kind }}</p>`"
      :script="`import { computed, ref } from 'vue'
import { MSwitch, MTextField } from '@m3ui-vue/m3ui-vue'
import { MTruthTable, truthTable } from '@m3ui-vue/m3ui-vue/math'

const expr = ref('(p -> q) and not q -> not p')
const steps = ref(true)
// 'tautology' | 'contradiction' | 'contingency'
const kind = computed(() => truthTable(expr.value).kind)`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-4">
          <MTextField v-model="expr" label="Expression" class="min-w-64 flex-1" />
          <MSwitch v-model="steps" label="Steps" />
        </div>
        <MTruthTable :expression="expr" :steps="steps" highlight="true" format="tf" />
        <p v-if="kind" class="text-body-large text-on-surface-variant">This is a <strong class="text-on-surface">{{ kind }}</strong>.</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Exercise"
      description="editable turns the outputs into toggles; with the expression and check, each answer is marked right or wrong."
      :code="`<MTruthTable v-model=&quot;answers&quot; expression=&quot;p xor q&quot; editable :check=&quot;check&quot; output-label=&quot;?&quot; />
<MButton variant=&quot;tonal&quot; @click=&quot;check = !check&quot;>{{ check ? 'Hide answers' : 'Check' }}</MButton>`"
      :script="`import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MTruthTable } from '@m3ui-vue/m3ui-vue/math'

const answers = ref([false, false, false, false])
const check = ref(false)`"
    >
      <div class="flex w-full flex-col gap-3">
        <p class="text-body-large text-on-surface">Fill in <strong>p xor q</strong>:</p>
        <MTruthTable v-model="answers" expression="p xor q" editable :check="check" output-label="?" class="max-w-sm" />
        <MButton variant="tonal" class="self-start" @click="check = !check">{{ check ? 'Hide answers' : 'Check' }}</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Design a Function"
      description="Without an expression, variables give the inputs and the outputs are yours to set, here a majority gate."
      :code="`<MTruthTable v-model=&quot;outputs&quot; :variables=&quot;['A', 'B', 'C']&quot; editable output-label=&quot;Y&quot; highlight=&quot;true&quot; />
<pre>{{ outputs.map(Number).join('') }}</pre>`"
      :script="`import { ref } from 'vue'
import { MTruthTable } from '@m3ui-vue/m3ui-vue/math'

const outputs = ref([false, false, false, true, false, true, true, true])`"
    >
      <div class="flex w-full flex-col gap-3">
        <MTruthTable v-model="outputs" :variables="['A', 'B', 'C']" editable output-label="Y" highlight="true" class="max-w-md" />
        <pre class="text-body-medium text-on-surface-variant">Y = {{ outputs.map(Number).join('') }}</pre>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Operators</h3>
    <p class="mb-6 text-body-large text-on-surface-variant">
      not: <code>not ! ¬ ~</code> and a postfix <code>'</code> · and: <code>and &amp;&amp; &amp; ∧ · *</code> or side by
      side · or: <code>or || | ∨ +</code> · xor: <code>xor ^ ⊕ !=</code> · implies: <code>-&gt; =&gt; →</code> (right
      associative) · iff: <code>&lt;-&gt; &lt;=&gt; ↔ ==</code> · nand <code>↑</code> · nor <code>↓</code> · constants
      <code>1 0 true false</code>. Precedence from tightest: not, and, xor, or, implies, iff.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MTruthTable" />
  </div>
</template>
