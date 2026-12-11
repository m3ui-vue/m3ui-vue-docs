<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { useMathExpr, mathToString } from '@m3ui-vue/m3ui-vue/math'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const source = ref('x^2 sin(x)')
const x = ref('1.5')
const { tex, error, variables, evaluate, derivative } = useMathExpr(source)
const value = computed(() => evaluate({ x: Number(x.value) }))
const d = computed(() => derivative('x'))

const api: PropDef[] = [
  { name: 'node / error', type: 'ComputedRef', description: 'The tree (null while it doesn\'t parse) and the MathExprError, with its index in the text' },
  { name: 'tex', type: 'ComputedRef<string>', description: 'TeX for MMath' },
  { name: 'variables', type: 'ComputedRef<string[]>', description: 'The names it uses that aren\'t constants or functions' },
  { name: 'evaluate(scope)', type: 'function', description: 'The value with these variables; NaN when it doesn\'t parse or a name is missing' },
  { name: 'compile(params?, functions?)', type: 'function', description: 'A plain JS function of params (default [\'x\']), for evaluating it many times' },
  { name: 'derivative(variable?)', type: 'function', description: 'The derivative\'s tree, simplified (null when there is none)' },
]
const fns: PropDef[] = [
  { name: 'parseMath(src, { variables?, functions? })', type: 'MathNode', description: 'Parses or throws MathExprError (message + index). Implicit products (2x, xy, 2(x+1)), sin x without parentheses, sin^2 x, |x|, n!, √, π, superscripts (x²)' },
  { name: 'evaluateMath(expr, scope?)', type: 'number', description: 'Evaluates; scope gives variables (numbers) and your own functions' },
  { name: 'compileMath(expr, params?, functions?)', type: '(...args) => number', description: 'A fast closure, built without eval (CSP safe)' },
  { name: 'mathToTeX / mathToString', type: 'string', description: 'Back to TeX or to text with only the parentheses it needs' },
  { name: 'derivativeMath(expr, variable?) / simplifyMath(expr)', type: 'MathNode', description: 'Symbolic derivative; constant folding and trivial terms dropped' },
  { name: 'integrate(f, a, b) / findRoots(f, a, b) / numericDerivative(f, x)', type: 'number / number[]', description: 'Numeric helpers (adaptive Simpson, bisection, central difference)' },
  { name: 'mathFunctions / mathConstants', type: 'Record', description: 'What every expression knows: sin…atanh, ln, log(x, b), sqrt, root(x, n), abs, floor, min, max, mod, gcd, nCr…; pi, e, tau, phi, inf' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useMathExpr</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An expression people type, parsed as it changes: its tree, the error with its position while it's unfinished,
        its TeX, its variables, and functions to evaluate, compile and differentiate it. Nothing throws. The same parser
        is exported as plain functions. From <code>/math</code>, no dependencies.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Parse, Evaluate, Differentiate"
      description="Type an expression of x."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;grid grid-cols-1 gap-3 sm:grid-cols-[1fr_8rem]&quot;>
    <MTextField v-model=&quot;source&quot; label=&quot;Expression&quot; class=&quot;font-mono&quot; :error=&quot;error ? \`\${error.message} (at \${error.index})\` : undefined&quot; />
    <MTextField v-model=&quot;x&quot; label=&quot;x =&quot; type=&quot;number&quot; />
  </div>
  <div class=&quot;grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-body-medium&quot;>
    <span class=&quot;text-on-surface-variant&quot;>TeX</span><MMath v-if=&quot;tex&quot; :tex=&quot;tex&quot; />
    <span class=&quot;text-on-surface-variant&quot;>Variables</span><span class=&quot;font-mono&quot;>{{ variables.join(', ') || '—' }}</span>
    <span class=&quot;text-on-surface-variant&quot;>Value</span><span class=&quot;font-mono&quot;>{{ Number.isNaN(value) ? 'NaN' : +value.toPrecision(10) }}</span>
    <span class=&quot;text-on-surface-variant&quot;>d/dx</span><MMath v-if=&quot;d&quot; :expr=&quot;mathToString(d)&quot; />
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { useMathExpr, mathToString } from '@m3ui-vue/m3ui-vue/math'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'

const source = ref('x^2 sin(x)')
const x = ref('1.5')
const { tex, error, variables, evaluate, derivative } = useMathExpr(source)
const value = computed(() => evaluate({ x: Number(x.value) }))
const d = computed(() => derivative('x'))`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_8rem]">
          <MTextField v-model="source" label="Expression" class="font-mono" :error="error ? `${error.message} (at ${error.index})` : undefined" />
          <MTextField v-model="x" label="x =" type="number" />
        </div>
        <div class="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-body-medium">
          <span class="text-on-surface-variant">TeX</span><MMath v-if="tex" :tex="tex" />
          <span class="text-on-surface-variant">Variables</span><span class="font-mono">{{ variables.join(', ') || '—' }}</span>
          <span class="text-on-surface-variant">Value</span><span class="font-mono">{{ Number.isNaN(value) ? 'NaN' : +value.toPrecision(10) }}</span>
          <span class="text-on-surface-variant">d/dx</span><MMath v-if="d" :expr="mathToString(d)" />
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Returns</h3>
    <PropsTable :props="api" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Functions</h3>
    <PropsTable :props="fns" />

    <ComponentPager current="useMathExpr" />
  </div>
</template>
