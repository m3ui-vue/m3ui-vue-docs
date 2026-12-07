<script setup lang="ts">
import { MCard, MIcon } from '@m3ui-vue/m3ui-vue'
import { iconMap } from '@/nav/sections'

const components = [
  { name: 'MFunctionPlot', description: 'Curves y = f(x), parametric and polar on a grid you pan and pinch: tracing, roots and extremes, areas with their integral, tangents, draggable points.', entry: '/math' },
  { name: 'MMatrix', description: 'A matrix editor between brackets with determinant, inverse, rank and echelon form, every row operation listed in exact fractions.', entry: '/math' },
  { name: 'MMath', description: 'A formula typeset by KaTeX, inline or as a block, from TeX or a plain expression. Also the v-math directive.', entry: '/math-tex' },
  { name: 'MMathField', description: 'A field for typing a formula, with its typeset preview, a symbol keyboard and the parse error where it is.', entry: '/math-tex' },
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">Math</h1>
    <p class="mb-4 text-body-large text-on-surface-variant">
      Formulas, plots and matrices for teaching apps, calculators and notebooks. Expressions are read by a parser of
      the library's own (<code>2x^2 - sin(x)/3</code>, <code>√(1-x²)</code>, <code>|x| + 3!</code>): no
      <code>eval</code>, no dependency; the same parser evaluates, plots, differentiates and writes TeX
      (<router-link to="/composables/usemathexpr">useMathExpr</router-link>).
    </p>
    <p class="mb-8 text-body-large text-on-surface-variant">
      Two entry points: <code>/math</code> (plotter, matrix, parser) needs nothing; <code>/math-tex</code> (typeset
      formulas) needs <code>katex</code> and its stylesheet, <code>import 'katex/dist/katex.min.css'</code>.
    </p>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <router-link
        v-for="c in components"
        :key="c.name"
        :to="`/components/math/${c.name.toLowerCase()}`"
        class="no-underline"
      >
        <MCard clickable class="flex h-full flex-col gap-2 p-4">
          <div class="flex items-center gap-2">
            <MIcon :name="iconMap[c.name] ?? 'code'" :size="22" class="text-primary" />
            <span class="text-title-medium font-medium">{{ c.name }}</span>
            <code class="ms-auto text-label-small text-on-surface-variant">{{ c.entry }}</code>
          </div>
          <p class="text-body-small text-on-surface-variant">{{ c.description }}</p>
        </MCard>
      </router-link>
    </div>
  </div>
</template>
