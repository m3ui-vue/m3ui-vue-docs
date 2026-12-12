<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { MAiMarkdownMessage } from '@m3ui-vue/m3ui-vue/markdown'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'

const answer = `## Three ways to share state

| Approach | Best for | Boilerplate |
|---|---|---|
| Props and events | Parent and child | None |
| \`provide\` / \`inject\` | A subtree | Low |
| A store (Pinia) | The whole app | Some |

For a **theme toggle**, a module-level ref is enough:

\`\`\`ts
// useTheme.ts
import { ref } from 'vue'
export const dark = ref(false)
\`\`\`

> Reach for a store once several unrelated screens edit the same data.`

const content = ref(answer)
const streaming = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
function stream() {
  clearTimeout(timer)
  content.value = ''
  streaming.value = true
  let i = 0
  const step = () => {
    i = Math.min(answer.length, i + 2 + Math.floor(Math.random() * 12))
    content.value = answer.slice(0, i)
    if (i < answer.length) timer = setTimeout(step, 40 + Math.random() * 80)
    else streaming.value = false
  }
  step()
}
onBeforeUnmount(() => clearTimeout(timer))

const props: PropDef[] = [
  { name: '…', type: '', description: 'Every MAiMessage prop (role, content, streaming, smooth, name, avatar, avatarSrc, avatarIcon, actions, feedback, error), event and slot except #content' },
  { name: 'breaks', type: 'boolean', default: 'true', description: 'Convert single newlines to <br>' },
  { name: 'linkify', type: 'boolean', default: 'true', description: 'Turn bare URLs into links' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAiMarkdownMessage</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        <router-link to="/components/ai/maimessage">MAiMessage</router-link> with its text rendered as markdown by
        <router-link to="/components/editors/mmarkdown">MMarkdown</router-link>: headings, lists, tables, quotes,
        links and highlighted code blocks, each with a copy button. It re-renders as every chunk streams in, and the
        cursor follows the last paragraph. It lives in <code>@m3ui-vue/m3ui-vue/markdown</code> so markdown-it (an
        optional peer dependency) stays out of the main entry. Raw HTML in the text is never rendered.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Streamed markdown"
      description="Press the button to stream the reply again: tables, the code block and the quote take shape as the text arrives."
      :code="`<MAiMarkdownMessage :content=&quot;content&quot; :streaming=&quot;streaming&quot; avatar-icon=&quot;auto_awesome&quot; />`"
      :script="`import { ref } from 'vue'
import { MAiMarkdownMessage } from '@m3ui-vue/m3ui-vue/markdown'

const content = ref('')
const streaming = ref(false)`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-4">
        <MButton variant="tonal" icon="replay" class="self-start" :disabled="streaming" @click="stream">Stream it again</MButton>
        <MAiMarkdownMessage :content="content" :streaming="streaming" avatar-icon="auto_awesome" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <ComponentPager current="MAiMarkdownMessage" />
  </div>
</template>
