<script setup lang="ts">
import { computed, ref } from 'vue'
import { MFunctionPlot } from '@m3ui-vue/m3ui-vue/math'
import { MMathField } from '@m3ui-vue/m3ui-vue/math-tex'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const expr = ref('sin(x)^2 + x/4')
const fns = computed(() => [{ fn: expr.value }])
const texSrc = ref('\\frac{1}{\\sqrt{2\\pi}} e^{-\\frac{x^2}{2}}')
const typed = ref('2(x+1)')

const props: PropDef[] = [
  { name: 'modelValue', type: 'string', description: 'The text (v-model)' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'mode', type: "'expr' | 'tex'", default: "'expr'", description: 'expr: an expression the field parses (to evaluate or plot); tex: TeX, shown as typed' },
  { name: 'variables', type: 'string[]', description: 'Names kept whole in expr mode (rate instead of r·a·t·e)' },
  { name: 'functions', type: 'string[]', description: 'Your own functions\' names in expr mode, so f(x) is a call' },
  { name: 'preview', type: 'boolean', default: 'true', description: 'The typeset preview under the field; while the text doesn\'t parse it keeps the last formula, dimmed' },
  { name: 'keyboard', type: "'toggle' | 'always' | 'none'", default: "'toggle'", description: 'The symbol keyboard: behind the button at the field\'s end, always open, or none' },
  { name: 'keys', type: 'MathKeyGroup[]', description: 'Your own keyboard pages instead of the built-in ones (exprKeyGroups / texKeyGroups are exported)' },
  { name: 'variant / hint / error / disabled / placeholder', type: '', description: 'As on MTextField; other attributes (inputmode, name…) go to the input' },
  { name: 'tonal / labelPosition / labelAlwaysMinimized / labelAlignment / labelExpandedAlignment', type: '…', description: 'The expressive field options, as on MTextField, passed on to its field(s)' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string', description: 'On every change' },
  { name: 'parsed', payload: '{ node, tex, error }', description: 'In expr mode after each change: the tree, its TeX, and the parse error (with its position) while it doesn\'t parse' },
]
const types: TypeDef[] = [
  {
    name: 'MathKeyGroup',
    fields: [
      { name: 'label', type: 'string', required: true, description: 'The page\'s tab' },
      { name: 'keys', type: 'MathKey[]', required: true, description: 'Its keys' },
    ],
  },
  {
    name: 'MathKey',
    fields: [
      { name: 'label', type: 'string', required: true, description: 'What the key shows' },
      { name: 'insert', type: 'string', required: true, description: 'What it types at the caret' },
      { name: 'caretBack', type: 'number', description: 'Caret position after typing, counted back from the end (into sin())' },
      { name: 'tex', type: 'boolean', description: 'Show the label typeset' },
      { name: 'accent', type: 'boolean', description: 'Tonal look, for functions and operators' },
      { name: 'ariaLabel', type: 'string', description: 'Accessible name when the label isn\'t one' },
    ],
  },
]

const variantsVal = ref<string>('x^2 + 1')
const variantsCode = `<div class="grid w-full gap-4 sm:grid-cols-2">
  <MMathField v-model="value" label="Filled" variant="filled" />
  <MMathField v-model="value" label="Outlined" variant="outlined" />
  <MMathField v-model="value" label="Tonal filled" variant="filled" tonal />
  <MMathField v-model="value" label="Tonal outlined" variant="outlined" tonal />
</div>`
const variantsScript = `import { ref } from 'vue'\nimport { MMathField } from '@m3ui-vue/m3ui-vue'\n\nconst value = ref<string>('x^2 + 1')`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMathField</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A field for typing a formula, with its typeset preview as you type and a keyboard of math symbols that types at
        the caret without taking the focus. In <code>expr</code> mode it reads what a calculator would
        (<code>2x^2 - sin(x)/3</code>, <code>√(1-x²)</code>) and says where it's wrong after a pause in typing. Pass
        <code>inputmode="none"</code> to keep a phone's own keyboard away. From <code>/math-tex</code> (needs
        <code>katex</code>, see MMath).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Expression into a Plot"
      description="The field's text goes straight to MFunctionPlot. Open the keyboard with the f button."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MMathField v-model=&quot;expr&quot; label=&quot;y = f(x)&quot; />
  <MFunctionPlot :functions=&quot;fns&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MFunctionPlot } from '@m3ui-vue/m3ui-vue/math'
import { MMathField } from '@m3ui-vue/m3ui-vue/math-tex'

const expr = ref('sin(x)^2 + x/4')
const fns = computed(() => [{ fn: expr.value }])`"
    >
      <div class="flex w-full flex-col gap-3">
        <MMathField v-model="expr" label="y = f(x)" />
        <MFunctionPlot :functions="fns" class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="TeX Mode, Keyboard Open"
      description="mode tex: the keyboard types TeX snippets and puts the caret in their first gap."
      :code="`<MMathField v-model=&quot;texSrc&quot; label=&quot;TeX&quot; mode=&quot;tex&quot; keyboard=&quot;always&quot; variant=&quot;outlined&quot; class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MMathField } from '@m3ui-vue/m3ui-vue/math-tex'

const texSrc = ref('\\\\frac{1}{\\\\sqrt{2\\\\pi}} e^{-\\\\frac{x^2}{2}}')`"
    >
      <MMathField v-model="texSrc" label="TeX" mode="tex" keyboard="always" variant="outlined" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Only the On-Screen Keyboard"
      description="inputmode none keeps the phone's keyboard closed; the always-open keyboard has digits too."
      :code="`<MMathField v-model=&quot;typed&quot; label=&quot;Answer&quot; keyboard=&quot;always&quot; inputmode=&quot;none&quot; class=&quot;w-full max-w-md&quot; />`"
      :script="`import { ref } from 'vue'
import { MMathField } from '@m3ui-vue/m3ui-vue/math-tex'

const typed = ref('2(x+1)')`"
    >
      <MMathField v-model="typed" label="Answer" keyboard="always" inputmode="none" class="w-full max-w-md" />
    </ComponentDemo>

    <ComponentDemo
      title="Variants"
      description="Filled or outlined, each also in M3 Expressive's tonal look (Compose's roundedShape and tonalColors()): 12dp corners, filled on surface-container without an indicator line, outlined with a soft outline-variant border and its label inside the box."
      :code="variantsCode"
      :script="variantsScript"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MMathField v-model="variantsVal" label="Filled" variant="filled" />
        <MMathField v-model="variantsVal" label="Outlined" variant="outlined" />
        <MMathField v-model="variantsVal" label="Tonal filled" variant="filled" tonal />
        <MMathField v-model="variantsVal" label="Tonal outlined" variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code>node</code>, <code>tex</code>, <code>error</code> (right away, not after the
      pause), <code>insert(text)</code> and <code>focus()</code>.
    </p>

    <ComponentPager current="MMathField" />
  </div>
</template>
