<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MCodeEditor', description: 'A syntax-highlighted code editor built on CodeMirror 6.' },
  { name: 'MDiffViewer', description: 'What changed between two texts: side by side or unified, word highlights, folded context.' },
  { name: 'MPropertyGrid', description: 'Edit an object through a schema, or one inferred from it: grouped, searchable, compact for design tools.' },
  { name: 'MJsonEditor', description: 'A JSON-aware editor with live validation and format/minify shortcuts.' },
  { name: 'MJsonViewer', description: 'A read-only, expandable tree view for inspecting JSON data.' },
  { name: 'MLogViewer', description: 'A virtualized log viewer: levels, search with regex, ANSI colors, follow tail, expandable data.' },
  { name: 'MMarkdown', description: 'Renders markdown source as styled HTML, with syntax-highlighted code blocks.' },
  { name: 'MTerminal', description: 'A terminal emulator built on xterm.js, static or fully interactive.' },
  { name: 'MRichTextEditor', description: 'A WYSIWYG editor built on tiptap with a formatting toolbar.' },
  { name: 'MCurveEditor', description: 'Shape easings, springs and curves through points: draggable handles, presets, live preview, CSS.' },
  { name: 'MGradientEditor', description: 'Color stops on a bar for linear, radial and conic gradients: opacity, angle, presets, CSS in and out.' },
  { name: 'MTextAnnotator', description: 'Highlight and label ranges of a text: overlaps, notes, shortcuts and suggestions to accept or reject.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Editors &amp; Viewers</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Components for editing and displaying code, JSON, markdown, and terminal output.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/editors" />
  </div>
</template>
