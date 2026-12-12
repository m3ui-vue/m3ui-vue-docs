<script setup lang="ts">
// The AI chat kit's full demo: a thread with streamed markdown replies, reasoning and tool call cards, suggestion
// chips and the composer (models, attachments, slash commands, stop). Replies are canned and "streamed" with timers.
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import {
  MAiMessage,
  MChatThread,
  MIconButton,
  MPromptInput,
  MSuggestionChips,
  MThinking,
  MToolCallCard,
  type PromptAttachment,
  type PromptCommand,
  type PromptModel,
} from '@m3ui-vue/m3ui-vue'
import { MAiMarkdownMessage } from '@m3ui-vue/m3ui-vue/markdown'

interface ToolRun {
  name: string
  status: 'running' | 'done' | 'error'
  args: unknown
  result?: unknown
}
interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
  thinking?: { status: 'running' | 'done'; content: string }
  tools?: ToolRun[]
  attachments?: PromptAttachment[]
  feedback?: 'up' | 'down' | null
  prompt?: string
}
interface Script {
  thinking: string
  tool?: { name: string; args: unknown; result: unknown }
  answer: string
}

const models: PromptModel[] = [
  { value: 'flash', label: 'Flash', description: 'Fast answers for everyday questions', icon: 'bolt' },
  { value: 'pro', label: 'Pro', description: 'Deeper answers, a bit slower', icon: 'auto_awesome' },
  { value: 'reason', label: 'Reasoning', description: 'Thinks step by step first', icon: 'psychology' },
]
const commands: PromptCommand[] = [
  { trigger: '/', value: 'summarize', description: 'Summarize a text or a page', icon: 'summarize' },
  { trigger: '/', value: 'translate', description: 'Translate into another language', icon: 'translate' },
  { trigger: '/', value: 'code', description: 'Write or explain code', icon: 'code' },
  { trigger: '/', value: 'weather', description: 'Check the forecast (calls a tool)', icon: 'partly_cloudy_day' },
  { trigger: '@', value: 'docs', label: '@docs', description: 'The m3ui-vue documentation', icon: 'menu_book' },
  { trigger: '@', value: 'web', label: '@web', description: 'Search the web', icon: 'travel_explore' },
]
const suggestions = [
  { label: 'Write a Vue counter', value: '/code A Vue 3 counter component with a reset button', icon: 'code' },
  { label: 'Weather in Lisbon', value: '/weather What should I wear in Lisbon this weekend?', icon: 'partly_cloudy_day' },
  { label: 'Compare frameworks', value: 'Compare Vue, React and Svelte in a table', icon: 'table_chart' },
  { label: 'Explain M3 color roles', value: 'Explain Material 3 color roles briefly', icon: 'palette' },
]

const scripts: Record<string, Script> = {
  code: {
    thinking:
      'The user wants a small Vue 3 component. I should use <script setup> with a ref, show the template with two buttons, and keep it short. Mention that the reset button can be disabled at zero.',
    answer: `Here's a counter with \`<script setup>\` and a reset button:

\`\`\`vue
<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
<\/script>

<template>
  <div class="flex items-center gap-3">
    <MButton @click="count++">Clicked {{ count }} times</MButton>
    <MButton variant="text" :disabled="count === 0" @click="count = 0">
      Reset
    </MButton>
  </div>
</template>
\`\`\`

A few notes:

- \`ref(0)\` makes \`count\` reactive; the template unwraps it, so no \`.value\` there.
- The reset button is **disabled at zero**, so it never does nothing.
- Swap \`MButton\` for a plain \`<button>\` if you don't use m3ui-vue.`,
  },
  weather: {
    thinking:
      'I need the forecast for Lisbon for Saturday and Sunday. Call the weather tool with the city and the dates, then turn the numbers into clothing advice.',
    tool: {
      name: 'get_forecast',
      args: { city: 'Lisbon', days: ['Saturday', 'Sunday'], units: 'metric' },
      result: {
        Saturday: { high: 21, low: 14, sky: 'sunny', wind: '18 km/h N' },
        Sunday: { high: 18, low: 13, sky: 'showers', rain: '70%' },
      },
    },
    answer: `Lisbon looks mild this weekend:

| Day | High | Low | Sky |
|---|---|---|---|
| Saturday | 21 °C | 14 °C | Sunny, breezy |
| Sunday | 18 °C | 13 °C | Showers likely |

**What to wear:** a T-shirt with a light jacket for Saturday (the north wind makes evenings cool), and a rain jacket plus closed shoes for Sunday. Lisbon's hills and cobblestones get slippery when wet.`,
  },
  table: {
    thinking:
      'A comparison table works best. Columns: reactivity model, templates, bundle size, learning curve. Keep it neutral and short.',
    answer: `| | Vue | React | Svelte |
|---|---|---|---|
| Reactivity | Proxies, fine-grained | Re-render + hooks | Compiler, signals (runes) |
| Templates | HTML-based SFCs | JSX | HTML-based components |
| Runtime size | Small | Medium | Tiny |
| Learning curve | Gentle | Moderate | Gentle |

All three are great choices. **Vue** shines with single-file components and an approachable API; **React** has the largest ecosystem; **Svelte** compiles most of the framework away.`,
  },
  default: {
    thinking:
      'Material 3 color roles: primary, secondary, tertiary, error, surfaces and their "on" pairs, plus containers. Explain the pairing rule and give an example.',
    answer: `Material 3 names colors by **role**, not by hue, so a whole app can change palette (or go dark) without touching components:

1. **Primary / secondary / tertiary**: accents, from most to least prominent.
2. **Containers** (\`primary-container\`…): softer fills for chips, cards and selected states.
3. **Surfaces**: backgrounds, in five tonal steps from \`surface-container-lowest\` to \`-highest\`.
4. **On-colors**: text and icons drawn *on* a role (\`on-primary\` on \`primary\`), always with enough contrast.

The rule of thumb: put content in the role's *on* color, and the pair stays readable in every palette.`,
  },
}

function pick(prompt: string): Script {
  const p = prompt.toLowerCase()
  if (p.includes('/weather') || p.includes('weather') || p.includes('wear')) return scripts.weather!
  if (p.includes('/code') || (p.includes('vue') && p.includes('component')) || p.includes('counter')) return scripts.code!
  if (p.includes('compare') || p.includes('table')) return scripts.table!
  return scripts.default!
}

const thread = ref<InstanceType<typeof MChatThread>>()
const text = ref('')
const attachments = ref<PromptAttachment[]>([])
const model = ref('reason')
const messages = ref<Message[]>([])
const streaming = ref(false)
let seq = 0
let timers: ReturnType<typeof setTimeout>[] = []
const later = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))

function stop() {
  timers.forEach(clearTimeout)
  timers = []
  const last = messages.value.at(-1)
  if (last?.role === 'assistant') {
    last.streaming = false
    if (last.thinking?.status === 'running') last.thinking.status = 'done'
    last.tools?.forEach((t) => { if (t.status === 'running') { t.status = 'error'; t.result = 'Cancelled' } })
  }
  streaming.value = false
}

// Streams `full` into `target.content` in uneven bursts, like tokens off the network
function streamText(msg: Message, full: string, done: () => void) {
  let i = 0
  const step = () => {
    i = Math.min(full.length, i + 2 + Math.floor(Math.random() * 10))
    msg.content = full.slice(0, i)
    if (i < full.length) later(30 + Math.random() * 70, step)
    else done()
  }
  step()
}
function streamThinking(msg: Message, full: string, done: () => void) {
  const words = full.split(' ')
  let i = 0
  const step = () => {
    i = Math.min(words.length, i + 1 + Math.floor(Math.random() * 3))
    msg.thinking!.content = words.slice(0, i).join(' ')
    if (i < words.length) later(60 + Math.random() * 90, step)
    else done()
  }
  step()
}

function reply(msg: Message, prompt: string) {
  const s = pick(prompt)
  streaming.value = true
  msg.streaming = true
  msg.content = ''
  msg.tools = undefined
  msg.feedback = null
  const answer = () => streamText(msg, s.answer, () => {
    msg.streaming = false
    streaming.value = false
  })
  const tool = () => {
    if (!s.tool) return answer()
    const run: ToolRun = { name: s.tool.name, status: 'running', args: s.tool.args }
    msg.tools = [run]
    later(1400, () => {
      const r = msg.tools![0]!
      r.status = 'done'
      r.result = s.tool!.result
      answer()
    })
  }
  if (model.value === 'reason') {
    msg.thinking = { status: 'running', content: '' }
    later(300, () => streamThinking(msg, s.thinking, () => {
      later(400, () => {
        msg.thinking!.status = 'done'
        tool()
      })
    }))
  } else {
    msg.thinking = undefined
    later(500, tool)
  }
}

function send(value: string, files: PromptAttachment[]) {
  messages.value.push({ id: ++seq, role: 'user', content: value, attachments: files })
  messages.value.push({ id: ++seq, role: 'assistant', content: '', prompt: value })
  // The reactive proxy (not the plain object pushed), so the timers' writes render
  const live = messages.value.at(-1)!
  nextTick(() => thread.value?.scrollToBottom(true))
  reply(live, value)
}

function regenerate(m: Message) {
  if (streaming.value) return
  reply(m, m.prompt ?? '')
}

function useSuggestion(value: string) {
  send(value, [])
}

const empty = computed(() => messages.value.length === 0)

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  for (const m of messages.value) m.attachments?.forEach((a) => a.url && URL.revokeObjectURL(a.url))
})

function clear() {
  stop()
  messages.value = []
}
</script>

<template>
  <div class="flex h-[680px] w-full flex-col overflow-hidden rounded-3xl bg-surface">
    <div class="flex h-14 shrink-0 items-center gap-2 px-4">
      <span class="text-title-medium text-on-surface">Lumen</span>
      <span class="rounded-full bg-secondary-container px-2 py-0.5 text-label-small text-on-secondary-container">demo</span>
      <span class="flex-1" />
      <MIconButton icon="edit_square" label="New chat" :disabled="empty" @click="clear" />
    </div>

    <MChatThread ref="thread" :busy="streaming" class="flex-1" content-class="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-4">
      <div v-if="empty" class="flex flex-col items-start gap-6 pt-10 sm:pt-20">
        <h2 class="text-display-small text-on-surface">
          <span class="bg-gradient-to-r from-primary to-tertiary bg-clip-text text-transparent">Hi there.</span><br />
          What shall we make?
        </h2>
        <MSuggestionChips :suggestions="suggestions" layout="wrap" @select="useSuggestion" />
      </div>

      <template v-for="m in messages" :key="m.id">
        <MAiMessage v-if="m.role === 'user'" role="user" :content="m.content">
          <div v-if="m.attachments?.length" class="mb-2 flex flex-wrap justify-end gap-2">
            <template v-for="a in m.attachments" :key="a.id">
              <img v-if="a.url" :src="a.url" :alt="a.name" class="h-24 w-24 rounded-xl object-cover" />
              <span v-else class="flex h-12 items-center gap-2 rounded-xl bg-surface-container-high px-3 text-label-large text-on-surface">
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">description</span>{{ a.name }}
              </span>
            </template>
          </div>
        </MAiMessage>
        <MAiMarkdownMessage
          v-else
          v-model:feedback="m.feedback"
          :content="m.content"
          :streaming="m.streaming"
          smooth
          avatar-icon="auto_awesome"
          @regenerate="regenerate(m)"
        >
          <div v-if="m.thinking || m.tools?.length" class="mb-3 flex flex-col gap-2">
            <MThinking v-if="m.thinking" :status="m.thinking.status" :content="m.thinking.content" />
            <MToolCallCard v-for="(t, i) in m.tools" :key="i" :name="t.name" :status="t.status" :args="t.args" :result="t.result" />
          </div>
        </MAiMarkdownMessage>
      </template>
    </MChatThread>

    <div class="mx-auto w-full max-w-3xl shrink-0 px-4 pb-4">
      <MSuggestionChips
        v-if="!empty && !streaming"
        :suggestions="suggestions"
        class="mb-2"
        @select="useSuggestion"
      />
      <MPromptInput
        v-model="text"
        v-model:attachments="attachments"
        v-model:model="model"
        :models="models"
        :commands="commands"
        :streaming="streaming"
        :max-length="2000"
        attachable
        accept="image/*,.pdf,.txt,.md"
        :max-files="4"
        placeholder="Ask Lumen, or type / for commands"
        @send="send"
        @stop="stop"
      />
      <p class="mt-2 text-center text-body-small text-on-surface-variant">Replies are canned and streamed with timers; nothing leaves your browser.</p>
    </div>
  </div>
</template>
