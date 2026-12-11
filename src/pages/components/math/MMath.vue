<script setup lang="ts">
import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { MMath, vMath } from '@m3ui-vue/m3ui-vue/math-tex'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tex = ref('\\int_0^\\infty e^{-x^2}\\,dx = \\frac{\\sqrt{\\pi}}{2}')

const props: PropDef[] = [
  { name: 'tex', type: 'string', description: 'The formula as TeX' },
  { name: 'expr', type: 'string', description: 'Or a plain expression (2x^2 - sqrt(x)/3), written as TeX for you; ignored when tex is set' },
  { name: 'display', type: 'boolean', default: 'false', description: 'A centered block of its own, in display style, instead of inline' },
  { name: 'macros', type: 'Record<string, string>', description: "Your own TeX macros: { '\\\\R': '\\\\mathbb{R}' }" },
  { name: 'output', type: "'htmlAndMathml' | 'html' | 'mathml'", default: "'htmlAndMathml'", description: 'What KaTeX writes: typeset HTML plus hidden MathML for screen readers, only HTML, or only MathML (no stylesheet needed, plainer look)' },
  { name: 'tag', type: 'string', description: 'Equation number at the end of a display formula' },
]
const events: EventDef[] = [
  { name: 'error', payload: 'string | null', description: "KaTeX's message when the TeX doesn't parse, null once it does again" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMath</h1>
      <p class="mb-4 text-body-large text-on-surface-variant">
        A formula typeset by KaTeX, inline in a sentence or as a block. Broken TeX shows its source in the error color,
        with the message as a tooltip. Renders on the server too. From <code>/math-tex</code>, which needs
        <code>katex</code>:
      </p>
    </PageHeader>
    <pre class="mb-8 overflow-x-auto rounded-lg bg-surface-container p-4 text-body-small"><code>pnpm add katex

// main.ts
import 'katex/dist/katex.min.css'</code></pre>

    <ComponentDemo
      title="Inline and Display"
      description="Inline it follows the text's size and color; display centers it in display style, with an optional tag."
      :code="`<div class=&quot;w-full text-body-large text-on-surface&quot;>
  <p>The roots of <MMath tex=&quot;ax^2 + bx + c = 0&quot; /> are</p>
  <MMath display tag=&quot;1&quot; tex=&quot;x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}&quot; />
</div>`"
      :script="`import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'`"
    >
      <div class="w-full text-body-large text-on-surface">
        <p>The roots of <MMath tex="ax^2 + bx + c = 0" /> are</p>
        <MMath display tag="1" tex="x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="From an Expression"
      description="expr takes what people type in a calculator and writes the TeX (mathToTeX)."
      :code="`<MMath display expr=&quot;sin(x)^2 + sqrt(1 - x^2)/(2pi) + |x|&quot; class=&quot;w-full&quot; />`"
      :script="`import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'`"
    >
      <MMath display expr="sin(x)^2 + sqrt(1 - x^2)/(2pi) + |x|" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Live TeX"
      description="Type TeX: an error keeps the source visible in the error color."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MTextField v-model=&quot;tex&quot; label=&quot;TeX&quot; class=&quot;font-mono&quot; />
  <MMath :tex=&quot;tex&quot; display />
</div>`"
      :script="`import { ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'

const tex = ref('\\\\int_0^\\\\infty e^{-x^2}\\\\,dx = \\\\frac{\\\\sqrt{\\\\pi}}{2}')`"
    >
      <div class="flex w-full flex-col gap-3">
        <MTextField v-model="tex" label="TeX" class="font-mono" />
        <MMath :tex="tex" display />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="The v-math Directive"
      description="Typesets an element's own text, or the TeX it's given. .display for a block."
      :code="`<div class=&quot;w-full text-body-large text-on-surface&quot;>
  <p>Euler: <span v-math>e^{i\\pi} + 1 = 0</span></p>
  <div v-math.display=&quot;'\\\\sum_{n=1}^{\\\\infty} \\\\frac{1}{n^2} = \\\\frac{\\\\pi^2}{6}'&quot; />
</div>`"
      :script="``"
    >
      <div class="w-full text-body-large text-on-surface">
        <p>Euler: <span v-math>e^{i\pi} + 1 = 0</span></p>
        <div v-math.display="'\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}'" />
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MMath" />
  </div>
</template>
