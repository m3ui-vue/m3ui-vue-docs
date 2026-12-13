<script setup lang="ts">
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'
import ComponentDemo from '@/components/ComponentDemo.vue'
import EditorVariantPicker from '@/components/demos/EditorVariantPicker.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const markdownSource = `# Hello World

This is **bold** and this is *italic*.

- Item one
- Item two
- Item three

## Syntax Highlighting

\`\`\`typescript copy {3-5}
interface User {
  name: string
  age: number
  active: boolean
}

function greet(user: User): string {
  // Return a personalized greeting
  const prefix = user.active ? "Welcome back" : "Hello"
  return \`\${prefix}, \${user.name}! You are \${user.age} years old.\`
}

const admin: User = { name: "Alice", age: 30, active: true }
console.log(greet(admin))
\`\`\`

\`\`\`html copy {3}
<template>
  <div class="container">
    <h1>{{ title }}</h1>
    <MButton variant="filled" @click="onClick">
      Click me
    </MButton>
  </div>
</template>
\`\`\`

> Add \\\`copy\\\` for a copy button, and \\\`{1,3-5}\\\` to highlight lines.

## Table Example

| Component | Category | Status |
|-----------|----------|--------|
| MButton | Actions | Stable |
| MCard | Containers | Stable |
| MMarkdown | Editors | Beta |
| MDataTable | Data | Stable |

[Visit Google](https://google.com)`

const linkifySource = `Auto-linked when linkify is on: https://m3ui.dev\nNot auto-linked when it's off.\n\nA line break here\nbecomes a <br> when breaks is on.`

const mathSource = `The roots of $ax^2 + bx + c = 0$ are

$$
x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}
$$

and a ticket still costs $5 to $10, with \\$ signs kept as they are.`
const loadKatex = () => import('katex')

const markdownProps: PropDef[] = [
  { name: 'source', type: 'string', description: 'Markdown source text' },
  { name: 'breaks', type: 'boolean', default: 'true', description: 'Convert single newlines to <br>' },
  { name: 'linkify', type: 'boolean', default: 'true', description: 'Auto-detect bare URLs and turn them into links' },
  { name: 'copyCode', type: 'boolean', default: 'false', description: 'Give every fenced code block a copy button that stays visible (without it, only blocks whose info string has copy get one, shown on hover)' },
  { name: 'math', type: 'boolean | (() => Promise<katex>)', default: 'false', description: "Typesets $…$ inline and $$…$$ as a block with KaTeX: a loader (() => import('katex')), or true to use the KaTeX of /math-tex once the app imports it. Without KaTeX the TeX shows as code, with one console warning" },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look of its blocks: 'standard'; 'expressive' draws code blocks, quotes, tables and the copy button on tonal surfaces with the increased shape scale (no outlines); 'expressive-contained' also puts the whole document in a tonal card. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default." },
]

// The Expressive demo
const xSource = ['## Expressive blocks', '', 'Inline `code` reads as a tonal chip.', '', '> Quotes sit in a rounded tonal block.', '', '```ts copy {2}', 'const greeting = \'Hello\'', 'console.log(greeting)', '```', '', '| Editor | Entry |', '| --- | --- |', '| MCodeEditor | /code-editor |', '| MMarkdown | /markdown |', '', '---', '', 'And a pill rule above.'].join('\n')
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMarkdown</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Renders markdown source as styled HTML — headings, lists, tables, blockquotes, links, and fenced code blocks
        with optional syntax highlighting, line highlighting, and a copy button.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Markdown Renderer"
      description="Render markdown content with syntax highlighting, lists, links, and more. Install highlight.js for code coloring."
      :code="`<div class=&quot;w-full&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;p-6&quot;>
    <MMarkdown :source=&quot;markdownSource&quot; />
  </MCard>
</div>`"
      :script="`import { MCard } from '@m3ui-vue/m3ui-vue'
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'

const markdownSource = \`# Hello World

This is **bold** and this is *italic*.

- Item one
- Item two
- Item three

## Syntax Highlighting

\\\`\\\`\\\`typescript copy {3-5}
interface User {
  name: string
  age: number
  active: boolean
}

function greet(user: User): string {
  // Return a personalized greeting
  const prefix = user.active ? &quot;Welcome back&quot; : &quot;Hello&quot;
  return \\\`\\\${prefix}, \\\${user.name}! You are \\\${user.age} years old.\\\`
}

const admin: User = { name: &quot;Alice&quot;, age: 30, active: true }
console.log(greet(admin))
\\\`\\\`\\\`

\\\`\\\`\\\`html copy {3}
<template>
  <div class=&quot;container&quot;>
    <h1>{{ title }}</h1>
    <MButton variant=&quot;filled&quot; @click=&quot;onClick&quot;>
      Click me
    </MButton>
  </div>
</template>
\\\`\\\`\\\`

> Add \\\\\\\`copy\\\\\\\` for a copy button, and \\\\\\\`{1,3-5}\\\\\\\` to highlight lines.

## Table Example

| Component | Category | Status |
|-----------|----------|--------|
| MButton | Actions | Stable |
| MCard | Containers | Stable |
| MMarkdown | Editors | Beta |
| MDataTable | Data | Stable |

[Visit Google](https://google.com)\``"
    >
      <div class="w-full">
        <MCard variant="outlined" class="p-6">
          <MMarkdown :source="markdownSource" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Breaks & Linkify"
      description="With linkify off, bare URLs render as plain text instead of links; breaks controls whether a single newline becomes a <br>."
      :code="`<div class=&quot;flex w-full flex-col gap-4 sm:flex-row&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;w-full p-4&quot;>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>linkify: true (default)</p>
    <MMarkdown :source=&quot;linkifySource&quot; :linkify=&quot;true&quot; :breaks=&quot;true&quot; />
  </MCard>
  <MCard variant=&quot;outlined&quot; class=&quot;w-full p-4&quot;>
    <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>linkify: false</p>
    <MMarkdown :source=&quot;linkifySource&quot; :linkify=&quot;false&quot; :breaks=&quot;true&quot; />
  </MCard>
</div>`"
      :script="`import { MCard } from '@m3ui-vue/m3ui-vue'
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'

const linkifySource = \`Auto-linked when linkify is on: https://m3ui.dev\\nNot auto-linked when it's off.\\n\\nA line break here\\nbecomes a <br> when breaks is on.\``"
    >
      <div class="flex w-full flex-col gap-4 sm:flex-row">
        <MCard variant="outlined" class="w-full p-4">
          <p class="mb-2 text-label-medium text-on-surface-variant">linkify: true (default)</p>
          <MMarkdown :source="linkifySource" :linkify="true" :breaks="true" />
        </MCard>
        <MCard variant="outlined" class="w-full p-4">
          <p class="mb-2 text-label-medium text-on-surface-variant">linkify: false</p>
          <MMarkdown :source="linkifySource" :linkify="false" :breaks="true" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Math"
      description="With math, $…$ is typeset inline and $$…$$ as a centered block by KaTeX. KaTeX stays optional: /markdown never imports it, you hand it a loader (or just math once anything from /math-tex is imported). A $ followed by a space, or a closing one followed by a digit, stays a dollar sign. Import katex/dist/katex.min.css yourself."
      :code="`<MMarkdown :source=&quot;mathSource&quot; :math=&quot;loadKatex&quot; />`"
      :script="`import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'
import 'katex/dist/katex.min.css'

const loadKatex = () => import('katex')
const mathSource = \`The roots of $ax^2 + bx + c = 0$ are

$$
x = \\\\frac{-b \\\\pm \\\\sqrt{b^2 - 4ac}}{2a}
$$

and a ticket still costs $5 to $10, with \\\\$ signs kept as they are.\``"
    >
      <MMarkdown :source="mathSource" :math="loadKatex" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot; restyles the blocks: tonal code blocks with a pill copy button, quotes in SecondaryContainer, segmented tables, a pill rule. variant=&quot;expressive-contained&quot; also sets the document in a tonal card. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default."
      :code="`<MMarkdown :source=&quot;source&quot; variant=&quot;expressive&quot; />`"
    >
      <EditorVariantPicker v-slot="{ variant }">
        <MMarkdown :source="xSource" :variant="variant" />
      </EditorVariantPicker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="markdownProps" />

    <ComponentPager current="MMarkdown" />
  </div>
</template>
