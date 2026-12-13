<script setup lang="ts">
import { ref } from 'vue'
import { MDiffViewer, MTextField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import EditorVariantPicker from '@/components/demos/EditorVariantPicker.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const original = ref(`import { ref } from 'vue'

export function useCart() {
  const items = ref([])
  const total = ref(0)

  function add(item) {
    items.value.push(item)
    total.value += item.price
  }

  function remove(id) {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear() {
    items.value = []
  }

  return { items, total, add, remove, clear }
}`)
const modified = ref(`import { computed, ref } from 'vue'

export function useCart() {
  const items = ref([])
  const total = computed(() => items.value.reduce((sum, i) => sum + i.price * i.qty, 0))

  function add(item, qty = 1) {
    items.value.push({ ...item, qty })
  }

  function remove(id) {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear() {
    items.value = []
  }

  return { items, total, add, remove, clear }
}`)
// A tiny highlighter for this page only (the docs don't ship highlight.js): JavaScript keywords, strings, numbers
// and comments as highlight.js' class names, which MDiffViewer colors with M3 roles
const KEYWORDS = /^(import|export|from|function|const|let|return|if|else|new)$/
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
function highlightJs(code: string) {
  return code.replace(/(\/\/.*$)|('[^']*'|`[^`]*`)|(\b\d+\b)|([A-Za-z_$][\w$]*)(?=\s*\()|([A-Za-z_$][\w$]*)|([^\w'`/]+|\/)/gm,
    (m, comment, str, num, fn, word) => {
      const cls = comment ? 'comment' : str ? 'string' : num ? 'number' : fn && !KEYWORDS.test(fn) ? 'title function_' : (fn || word) && KEYWORDS.test(m) ? 'keyword' : ''
      return cls ? `<span class="hljs-${cls}">${esc(m)}</span>` : esc(m)
    })
}

const v1 = ref('The quick brown fox jumps over the lazy dog.')
const v2 = ref('The quick red fox leaps over the sleepy dog.')

const diffProps: PropDef[] = [
  { name: 'original / modified', type: 'string', description: 'The texts before and after. Required.' },
  { name: 'mode', type: "'split' | 'unified'", default: "'split'", description: 'Side by side or unified (v-model:mode with the toggle).' },
  { name: 'toggle', type: 'boolean', default: 'true', description: 'The split / unified toggle in the header.' },
  { name: 'originalLabel / modifiedLabel', type: 'string', description: 'Names in the header (file names, versions).' },
  { name: 'context', type: 'number', default: '3', description: 'Unchanged lines kept around each change; longer stretches fold behind "Show N unchanged lines" (-1: never fold).' },
  { name: 'wordDiff', type: 'boolean', default: 'true', description: 'Highlight the changed words inside changed lines.' },
  { name: 'lineNumbers / wrap', type: 'boolean', default: 'true / false', description: 'Line numbers; wrap long lines instead of scrolling.' },
  { name: 'breakpoint', type: 'number', default: '640', description: 'Below this width (its own) side by side shows unified.' },
  { name: 'maxHeight', type: 'string', description: 'Limit the height, scrolling inside.' },
  { name: 'highlight', type: '(code: string, language?: string) => string | SyntaxToken[][]', description: 'Syntax highlighting from your own highlighter, called once per whole text: highlighted HTML (highlight.js, Prism, Shiki\'s codeToHtml) or tokens per line ({ text, class?, style? }, e.g. from Shiki\'s codeToTokens). The word marks are laid over it; highlight.js and Prism class names get M3 colors.' },
  { name: 'language', type: 'string', description: 'Passed to highlight.' },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look: 'standard' is the outlined viewer; 'expressive' a tonal tile whose changes are rounded hunks in success / error containers, with count pills, a connected split / unified toggle and pill fold rows; 'expressive-contained' puts the lines in a surface tile inside a tonal frame. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default." },
]

// The Expressive demo
const xBefore = ['import { ref } from \'vue\'', '', 'const count = ref(0)', 'const step = 1', '', 'function increment() {', '  count.value += step', '}', '', 'function reset() {', '  count.value = 0', '}', '', 'export { count, increment, reset }'].join('\n')
const xAfter = ['import { ref, computed } from \'vue\'', '', 'const count = ref(0)', 'const step = 2', 'const double = computed(() => count.value * 2)', '', 'function increment() {', '  count.value += step', '}', '', 'function reset() {', '  count.value = 0', '}', '', 'export { count, double, increment, reset }'].join('\n')
const diffEvents: EventDef[] = [{ name: 'update:mode', payload: "'split' | 'unified'", description: 'The view changed from the toggle.' }]
const diffSlots: SlotDef[] = [{ name: 'header', scope: '{ added, removed }', description: 'The header\'s title area instead of the labels.' }]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDiffViewer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        What changed between two texts: side by side or unified, changed words highlighted inside changed lines, line
        numbers, counts, and long unchanged stretches folded. It has its own line and word diff, so it needs no editor or
        extra dependency and renders on the server; diffLines() and diffWords() are exported too. Syntax highlighting
        comes from your own highlighter, if you want it.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A code review"
      description="A composable before and after: the folded rows open on click. Narrow, it switches to unified."
      :code="`<MDiffViewer :original=&quot;original&quot; :modified=&quot;modified&quot; original-label=&quot;useCart.js (main)&quot; modified-label=&quot;useCart.js (feature/qty)&quot; class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MDiffViewer } from '@m3ui-vue/m3ui-vue'

const original = ref(\`import { ref } from 'vue'

export function useCart() {
  const items = ref([])
  const total = ref(0)

  function add(item) {
    items.value.push(item)
    total.value += item.price
  }

  function remove(id) {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear() {
    items.value = []
  }

  return { items, total, add, remove, clear }
}\`)
const modified = ref(\`import { computed, ref } from 'vue'

export function useCart() {
  const items = ref([])
  const total = computed(() => items.value.reduce((sum, i) => sum + i.price * i.qty, 0))

  function add(item, qty = 1) {
    items.value.push({ ...item, qty })
  }

  function remove(id) {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear() {
    items.value = []
  }

  return { items, total, add, remove, clear }
}\`)`"
    >
      <MDiffViewer :original="original" :modified="modified" original-label="useCart.js (main)" modified-label="useCart.js (feature/qty)" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Syntax highlighting"
      description="Bring your own highlighter through highlight: it gets each whole text, so multi-line comments and strings stay right, and the changed words are marked over its colors. HTML from highlight.js, Prism or Shiki works as is; htmlToTokens() is exported for other uses."
      :code="`<MDiffViewer :original=&quot;original&quot; :modified=&quot;modified&quot; :highlight=&quot;highlightJs&quot; language=&quot;javascript&quot; original-label=&quot;useCart.js (main)&quot; modified-label=&quot;useCart.js (feature/qty)&quot; class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MDiffViewer } from '@m3ui-vue/m3ui-vue'

const original = ref(\`import { ref } from 'vue'

export function useCart() {
  const items = ref([])
  const total = ref(0)

  function add(item) {
    items.value.push(item)
    total.value += item.price
  }

  function remove(id) {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear() {
    items.value = []
  }

  return { items, total, add, remove, clear }
}\`)
const modified = ref(\`import { computed, ref } from 'vue'

export function useCart() {
  const items = ref([])
  const total = computed(() => items.value.reduce((sum, i) => sum + i.price * i.qty, 0))

  function add(item, qty = 1) {
    items.value.push({ ...item, qty })
  }

  function remove(id) {
    items.value = items.value.filter((i) => i.id !== id)
  }

  function clear() {
    items.value = []
  }

  return { items, total, add, remove, clear }
}\`)
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
function highlightJs(code: string) {
  return code.replace(/(\\/\\/.*$)|('[^']*'|\`[^\`]*\`)|(\\b\\d+\\b)|([A-Za-z_$][\\w$]*)(?=\\s*\\()|([A-Za-z_$][\\w$]*)|([^\\w'\`/]+|\\/)/gm,
    (m, comment, str, num, fn, word) => {
      const cls = comment ? 'comment' : str ? 'string' : num ? 'number' : fn && !KEYWORDS.test(fn) ? 'title function_' : (fn || word) && KEYWORDS.test(m) ? 'keyword' : ''
      return cls ? \`<span class=&quot;hljs-\${cls}&quot;>\${esc(m)}</span>\` : esc(m)
    })
}`"
    >
      <MDiffViewer :original="original" :modified="modified" :highlight="highlightJs" language="javascript" original-label="useCart.js (main)" modified-label="useCart.js (feature/qty)" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Prose, live"
      description="Edit either version: the diff follows as you type. Unified, wrapped, without line numbers."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;grid gap-3 md:grid-cols-2&quot;>
    <MTextField v-model=&quot;v1&quot; label=&quot;Before&quot; multiline :rows=&quot;2&quot; />
    <MTextField v-model=&quot;v2&quot; label=&quot;After&quot; multiline :rows=&quot;2&quot; />
  </div>
  <MDiffViewer :original=&quot;v1&quot; :modified=&quot;v2&quot; mode=&quot;unified&quot; :toggle=&quot;false&quot; :line-numbers=&quot;false&quot; wrap />
</div>`"
      :script="`import { ref } from 'vue'
import { MDiffViewer, MTextField } from '@m3ui-vue/m3ui-vue'

const v1 = ref('The quick brown fox jumps over the lazy dog.')
const v2 = ref('The quick red fox leaps over the sleepy dog.')`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="grid gap-3 md:grid-cols-2">
          <MTextField v-model="v1" label="Before" multiline :rows="2" />
          <MTextField v-model="v2" label="After" multiline :rows="2" />
        </div>
        <MDiffViewer :original="v1" :modified="v2" mode="unified" :toggle="false" :line-numbers="false" wrap />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot; draws each run of added or removed lines as a rounded hunk in the success / error containers, with count pills, a connected split / unified toggle and pill rows for the folded stretches. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default."
      :code="`<MDiffViewer :original=&quot;before&quot; :modified=&quot;after&quot; original-label=&quot;counter.ts&quot; modified-label=&quot;counter.ts&quot; variant=&quot;expressive&quot; />`"
    >
      <EditorVariantPicker v-slot="{ variant }">
        <MDiffViewer :original="xBefore" :modified="xAfter" original-label="counter.ts" modified-label="counter.ts" :context="1" :variant="variant" />
      </EditorVariantPicker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="diffProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="diffEvents" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="diffSlots" />

    <ComponentPager current="MDiffViewer" />
  </div>
</template>
