<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import AiChatDemo from '@/components/demos/AiChatDemo.vue'

const components = [
  { name: 'MChatThread', description: 'The scrolling column: follows streamed text while you are at the bottom, stops when you scroll up, and offers a jump-to-latest FAB.' },
  { name: 'MAiMessage', description: 'An assistant reply or a user bubble, with a streaming cursor, code blocks with copy, and copy, regenerate and thumbs actions.' },
  { name: 'MAiMarkdownMessage', description: 'MAiMessage rendered as markdown (tables, lists, highlighted code), from the /markdown entry.', entry: '/markdown' },
  { name: 'MPromptInput', description: 'The composer: grows with the text, send and stop, attachments by picker, drop or paste, a model picker, slash commands and mentions.' },
  { name: 'MSuggestionChips', description: 'A row of prompt suggestions that scrolls sideways or wraps.' },
  { name: 'MThinking', description: 'The model\'s reasoning collapsed to one line: "Thinking…" while it runs, "Thought for 12s" after.' },
  { name: 'MToolCallCard', description: 'A tool call with its status, duration, arguments and result as JSON trees.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">AI chat</h1>
      <p class="mb-4 text-body-large text-on-surface-variant">
        The pieces of an AI assistant's chat, built from Material 3 parts (none of them is an M3 spec component).
        They don't talk to any model: you stream the reply from your backend and append each chunk to a message's
        <code>content</code>; the components take care of the cursor, the auto-scroll, the stop button and the rest.
        Everything is in the main entry except <code>MAiMarkdownMessage</code>, which lives in
        <code>@m3ui-vue/m3ui-vue/markdown</code> so markdown-it stays optional.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A whole assistant"
      description="Pick a suggestion or type a message. Replies stream in, with the Reasoning model's thinking first and, for the weather, a tool call. Try the stop button mid-reply, scroll up while it streams, type / or @ in the composer, switch the model, and drop or paste an image."
      flush
      :code="`<MChatThread ref=&quot;thread&quot; :busy=&quot;streaming&quot; class=&quot;flex-1&quot; content-class=&quot;mx-auto flex max-w-3xl flex-col gap-6 p-4&quot;>
  <template v-for=&quot;m in messages&quot; :key=&quot;m.id&quot;>
    <MAiMessage v-if=&quot;m.role === 'user'&quot; role=&quot;user&quot; :content=&quot;m.content&quot; />
    <MAiMarkdownMessage
      v-else
      v-model:feedback=&quot;m.feedback&quot;
      :content=&quot;m.content&quot;
      :streaming=&quot;m.streaming&quot;
      smooth
      avatar-icon=&quot;auto_awesome&quot;
      @regenerate=&quot;regenerate(m)&quot;
    >
      <MThinking v-if=&quot;m.thinking&quot; :status=&quot;m.thinking.status&quot; :content=&quot;m.thinking.content&quot; />
      <MToolCallCard v-for=&quot;t in m.tools&quot; :name=&quot;t.name&quot; :status=&quot;t.status&quot; :args=&quot;t.args&quot; :result=&quot;t.result&quot; />
    </MAiMarkdownMessage>
  </template>
</MChatThread>

<MSuggestionChips v-if=&quot;!streaming&quot; :suggestions=&quot;suggestions&quot; @select=&quot;(prompt) => send(prompt, [])&quot; />
<MPromptInput
  v-model=&quot;text&quot;
  v-model:attachments=&quot;attachments&quot;
  v-model:model=&quot;model&quot;
  :models=&quot;models&quot;
  :commands=&quot;commands&quot;
  :streaming=&quot;streaming&quot;
  :max-length=&quot;2000&quot;
  attachable
  accept=&quot;image/*,.pdf,.txt,.md&quot;
  @send=&quot;send&quot;
  @stop=&quot;stop&quot;
/>`"
      :script="`import { nextTick, ref } from 'vue'
import { MAiMessage, MChatThread, MPromptInput, MSuggestionChips, MThinking, MToolCallCard } from '@m3ui-vue/m3ui-vue'
import { MAiMarkdownMessage } from '@m3ui-vue/m3ui-vue/markdown'

const messages = ref([])
const streaming = ref(false)
const thread = ref()
let controller

async function send(text, attachments) {
  messages.value.push({ id: crypto.randomUUID(), role: 'user', content: text, attachments })
  messages.value.push({ id: crypto.randomUUID(), role: 'assistant', content: '', streaming: true })
  const reply = messages.value.at(-1) // the reactive proxy, so each chunk renders
  nextTick(() => thread.value.scrollToBottom(true))
  streaming.value = true
  controller = new AbortController()
  try {
    // Any streaming API works: fetch + ReadableStream, SSE, a WebSocket…
    const res = await fetch('/api/chat', { method: 'POST', body: JSON.stringify({ text }), signal: controller.signal })
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      reply.content += value
    }
  } finally {
    reply.streaming = false
    streaming.value = false
  }
}
function stop() {
  controller?.abort()
}`"
    >
      <div class="w-full bg-surface-container-low p-2 sm:p-4">
        <AiChatDemo />
      </div>
    </ComponentDemo>

    <h2 class="mb-4 mt-10 text-headline-small font-medium">Components</h2>
    <OverviewGrid :items="components" base="/components/ai" />
  </div>
</template>
