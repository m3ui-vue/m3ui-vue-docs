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
  { name: 'MNumberLine', description: 'A number line with ticks labeled in your language, open and closed intervals, rays, and points you drag that snap.', entry: '/math' },
  { name: 'MUnitCircle', description: 'Drag an angle round the unit circle and see sine, cosine and tangent as segments, with exact values at the special angles.', entry: '/math' },
  { name: 'MFractionBar', description: 'Fractions as bars or pies you tap to shade, for comparing and finding equivalent fractions, wholes included.', entry: '/math' },
  { name: 'MCalculator', description: 'A scientific calculator with live preview, degrees or radians, memory, Ans, keyboard input and a history, on expressive buttons.', entry: '/math' },
  { name: 'MTruthTable', description: 'Truth tables from a boolean expression in words, symbols or code, with step columns, highlights and exercises.', entry: '/math' },
  { name: 'MAutomaton', description: 'Finite automata (DFA and NFA) as state diagrams you edit and run on an input step by step, with determinize and minimize.', entry: '/math' },
  { name: 'MStatsSummary', description: 'A sample at a glance: count, mean, median, mode, standard deviation, quartiles, min and max, formatted in the app’s language.', entry: '/math' },
  { name: 'MHistogram', description: 'How a sample spreads: bins by rule, count or edges, counts / percents / density, a normal curve, mean and median lines, tooltips.', entry: '/math' },
  { name: 'MBoxPlot', description: 'Box-and-whisker plots to compare groups: quartiles, Tukey whiskers, outliers and the mean, vertical or horizontal.', entry: '/math' },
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
        Formulas, plots, matrices and descriptive statistics for teaching apps, calculators, notebooks and reports. Expressions are read by a parser of
        the library's own (<code>2x^2 - sin(x)/3</code>, <code>√(1-x²)</code>, <code>|x| + 3!</code>): no
        <code>eval</code>, no dependency; the same parser evaluates, plots, differentiates and writes TeX
        (<router-link to="/composables/usemathexpr">useMathExpr</router-link>).
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/math" />

    <p class="mt-8 text-body-large text-on-surface-variant">
      Also: <router-link to="/composables/useunits">useUnits</router-link> converts and formats units, and
      <router-link to="/components/editors/mmarkdown">MMarkdown</router-link> typesets <code>$…$</code> and
      <code>$$…$$</code> with its <code>math</code> prop.
    </p>
  </div>
</template>
