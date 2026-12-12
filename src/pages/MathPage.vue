<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MFunctionPlot', description: 'Curves y = f(x), parametric and polar on a grid you pan and pinch: tracing, roots and extremes, areas with their integral, tangents, draggable points.', entry: '/math' },
  { name: 'MPlot3D', description: 'A 3D surface z = f(x, y) or parametric, shaded with an M3 color ramp in a box with its numbers: orbit, pinch, keys, tracing. No WebGL.', entry: '/math' },
  { name: 'MVectorField', description: 'F(x, y) as arrows colored by strength, streamlines through draggable seeds and particles flowing along the field.', entry: '/math' },
  { name: 'MComplexPlane', description: 'Complex numbers as draggable vectors, sums and products drawn with their construction, and domain coloring of f(z).', entry: '/math' },
  { name: 'MGeometryBoard', description: 'A GeoGebra-style board: points, lines, circles, polygons, intersections, perpendiculars that stay true while you drag. JSON v-model.', entry: '/math' },
  { name: 'MGraph', description: 'Graph theory nodes and edges, directed and weighted, with force, circular, layered and tree layouts and highlighted shortest paths.', entry: '/math' },
  { name: 'MMatrix', description: 'A matrix editor between brackets with determinant, inverse, rank and echelon form, every row operation listed in exact fractions.', entry: '/math' },
  { name: 'MProofSteps', description: 'A step-by-step solution or proof: expressions with their justification, collapsible substeps, revealed one step at a time.', entry: '/math' },
  { name: 'MMath', description: 'A formula typeset by KaTeX, inline or as a block, from TeX or a plain expression. Also the v-math directive.', entry: '/math-tex' },
  { name: 'MMathField', description: 'A field for typing a formula, with its typeset preview, a symbol keyboard and the parse error where it is.', entry: '/math-tex' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Math</h1>
      <p class="mb-4 text-body-large text-on-surface-variant">
        Formulas, plots and matrices for teaching apps, calculators and notebooks. Expressions are read by a parser of
        the library's own (<code>2x^2 - sin(x)/3</code>, <code>√(1-x²)</code>, <code>|x| + 3!</code>): no
        <code>eval</code>, no dependency; the same parser evaluates, plots, differentiates and writes TeX
        (<router-link to="/composables/usemathexpr">useMathExpr</router-link>).
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/math" />
  </div>
</template>
