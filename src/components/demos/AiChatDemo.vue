<script setup lang="ts">
// The AI chat kit's full demo: a thread with streamed markdown replies, reasoning and tool call cards, an approval
// request, sources, regenerated versions, suggestion chips and the composer (model selector, context meter,
// attachments, slash commands, stop). Replies are canned and "streamed" with timers.
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import {
  MAiMessage,
  MApprovalRequest,
  MBranchNavigator,
  MChatThread,
  MIconButton,
  MModelSelector,
  MPromptInput,
  MSourceList,
  MSuggestionChips,
  MThinking,
  MTokenMeter,
  MToolCallCard,
  type AiModel,
  type AiSource,
  type ConversationNode,
  type PromptAttachment,
  type PromptCommand,
} from '@m3ui-vue/m3ui-vue'
import { MAiMarkdownMessage } from '@m3ui-vue/m3ui-vue/markdown'

interface ToolRun {
  name: string
  status: 'running' | 'done' | 'error'
  args: unknown
  result?: unknown
}
interface Approval {
  tool: string
  description: string
  args: unknown
  status: 'pending' | 'approved' | 'denied' | 'always'
}
// What a reply shows; kept per version so regenerating doesn't lose the earlier answers
interface Reply {
  content: string
  thinking?: { status: 'running' | 'done'; content: string }
  tools?: ToolRun[]
  approval?: Approval
  sources?: AiSource[]
  feedback?: 'up' | 'down' | null
}
interface Message extends Reply {
  id: number
  role: 'user' | 'assistant'
  streaming?: boolean
  attachments?: PromptAttachment[]
  prompt?: string
  /** Earlier and current versions (after a regenerate), and which one shows */
  versions?: (Reply & { id: string })[]
  version?: string
}
interface Script {
  thinking: string
  tool?: { name: string; args: unknown; result: unknown }
  approval?: { tool: string; description: string; args: unknown; result: unknown; denied: string }
  sources?: AiSource[]
  answer: string
}

const models: AiModel[] = [
  { value: 'flash', label: 'Lumen Flash', provider: 'Lumen', providerIcon: 'auto_awesome', description: 'Fast answers for everyday questions', capabilities: ['vision', 'tools'], context: 128_000, speed: 3, cost: 1 },
  { value: 'pro', label: 'Lumen Pro', provider: 'Lumen', providerIcon: 'auto_awesome', description: 'Deeper answers, a bit slower', capabilities: ['vision', 'tools', 'web'], context: 1_000_000, speed: 2, cost: 2 },
  { value: 'reason', label: 'Lumen Reasoning', provider: 'Lumen', providerIcon: 'auto_awesome', description: 'Thinks step by step first', capabilities: ['reasoning', 'tools'], context: 200_000, speed: 1, cost: 3, badge: 'New' },
  { value: 'fjord', label: 'Fjord Large', provider: 'Fjord', description: 'Open weights, strong at code', capabilities: ['code', 'tools'], context: 256_000, speed: 2, cost: 2 },
  { value: 'fjord-coder', label: 'Fjord Coder', provider: 'Fjord', description: 'Small and quick for completions', capabilities: ['code'], context: 64_000, speed: 3, cost: 1 },
  { value: 'nano', label: 'Pocket Nano', provider: 'On device', providerIcon: 'smartphone', description: 'Runs in your browser; a tiny context fills up fast', context: 8_000, speed: 3, cost: 1 },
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
  { label: 'Clean up old branches', value: 'Delete the merged branches older than 30 days', icon: 'delete_sweep' },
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
    sources: [
      { title: 'Lisbon 7-day forecast', url: 'https://www.ipma.pt/en/otempo/prev.localidade.hora/', site: 'IPMA', snippet: 'Saturday sunny with a moderate north wind; showers likely from Sunday morning.' },
      { title: 'What to pack for Lisbon in spring', url: 'https://www.visitlisboa.com/en', site: 'Visit Lisboa', snippet: 'Layers and comfortable, grippy shoes: the hills and calçada get slippery in the rain.' },
      { title: 'Lisbon climate by month', url: 'https://en.wikipedia.org/wiki/Lisbon#Climate', site: 'Wikipedia', snippet: 'Mild winters and warm summers; spring days average 18–22 °C.' },
    ],
    answer: `Lisbon looks mild this weekend:

| Day | High | Low | Sky |
|---|---|---|---|
| Saturday | 21 °C | 14 °C | Sunny, breezy |
| Sunday | 18 °C | 13 °C | Showers likely |

**What to wear:** a T-shirt with a light jacket for Saturday (the north wind makes evenings cool), and a rain jacket plus closed shoes for Sunday. Lisbon's hills and cobblestones get slippery when wet.`,
  },
  branches: {
    thinking:
      'Deleting branches can\'t be undone from here, so I must ask before running the tool. List the merged branches older than 30 days and show them in the arguments so the user can drop any they want to keep.',
    approval: {
      tool: 'delete_branches',
      description: 'Deletes 3 merged branches from origin. They can only be restored from a local clone.',
      args: { repo: 'm3ui-vue/m3ui-vue', branches: ['old-ui', 'spike-carousel', 'fix-1234'], mergedOnly: true, olderThanDays: 30 },
      result: { deleted: 3, remote: 'origin' },
      denied: 'Okay, I left every branch where it was. Say the word if you want to delete only some of them.',
    },
    answer: `Done: the merged branches older than 30 days are gone from \`origin\`.

- Your local clones still have them until you run \`git fetch --prune\`.
- \`main\` and every open pull request's branch were never on the list.`,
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
  if (p.includes('branch')) return scripts.branches!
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
  waiting.clear()
  const last = messages.value.at(-1)
  if (last?.role === 'assistant') {
    last.streaming = false
    if (last.approval?.status === 'pending') last.approval.status = 'denied'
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

// Approvals waiting for the user, by message id
const waiting = new Map<number, (approved: boolean, args?: unknown) => void>()

function reply(msg: Message, prompt: string) {
  const s = pick(prompt)
  streaming.value = true
  msg.streaming = true
  msg.content = ''
  msg.tools = undefined
  msg.approval = undefined
  msg.sources = undefined
  msg.feedback = null
  const finish = () => {
    msg.streaming = false
    streaming.value = false
    saveVersion(msg)
  }
  const answer = (text = s.answer) => streamText(msg, text, () => {
    if (s.sources && text === s.answer) msg.sources = s.sources
    finish()
  })
  const tool = () => {
    if (s.approval) {
      const a = s.approval
      msg.approval = { tool: a.tool, description: a.description, args: a.args, status: 'pending' }
      waiting.set(msg.id, (approved, args) => {
        waiting.delete(msg.id)
        if (!approved) return answer(a.denied)
        const run: ToolRun = { name: a.tool, status: 'running', args }
        msg.tools = [run]
        later(1600, () => {
          msg.tools![0]!.status = 'done'
          msg.tools![0]!.result = a.result
          answer()
        })
      })
      return
    }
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

// ── Versions: regenerating keeps the earlier replies, and MBranchNavigator switches between them ──
const snapshot = (m: Message): Reply => ({ content: m.content, thinking: m.thinking, tools: m.tools, approval: m.approval, sources: m.sources, feedback: m.feedback })
function saveVersion(m: Message) {
  const v = m.versions?.find((x) => x.id === m.version)
  if (v) Object.assign(v, snapshot(m))
}
function regenerate(m: Message) {
  if (streaming.value) return
  if (!m.versions) {
    m.versions = [{ id: `${m.id}-1`, ...snapshot(m) }]
    m.version = `${m.id}-1`
  }
  saveVersion(m)
  const id = `${m.id}-${m.versions.length + 1}`
  m.versions.push({ id, content: '' })
  m.version = id
  reply(m, m.prompt ?? '')
}
// Each message's versions as a tiny conversation tree: siblings under the message
const versionNodes = (m: Message): ConversationNode[] => [
  { id: `q${m.id}`, parentId: null },
  ...(m.versions ?? []).map((v) => ({ id: v.id, parentId: `q${m.id}` })),
]
function showVersion(m: Message, id: string | undefined) {
  const v = m.versions?.find((x) => x.id === id)
  if (!v || streaming.value) return
  saveVersion(m)
  m.version = v.id
  Object.assign(m, { content: v.content, thinking: v.thinking, tools: v.tools, approval: v.approval, sources: v.sources, feedback: v.feedback })
}

function decide(m: Message, approved: boolean, args?: unknown) {
  waiting.get(m.id)?.(approved, args)
}

// ── The context meter: a rough estimate (about 4 characters a token) ──
const contextLimit = computed(() => models.find((x) => x.value === model.value)?.context ?? 128_000)
const tokens = computed(() => {
  const history = messages.value.reduce((n, m) => n + Math.ceil(m.content.length / 4) + (m.thinking ? Math.ceil(m.thinking.content.length / 4) : 0), 0)
  const files = messages.value.reduce((n, m) => n + (m.attachments?.length ?? 0), 0) + attachments.value.length
  return [
    { key: 'system', tokens: 1_200 },
    { key: 'history', tokens: history + Math.ceil(text.value.length / 4) },
    { key: 'attachments', tokens: files * 1_500 },
    { key: 'output', tokens: Math.min(4_096, Math.round(contextLimit.value * 0.1)) },
  ]
})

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
          <div v-if="m.thinking || m.tools?.length || m.approval" class="mb-3 flex flex-col gap-2">
            <MThinking v-if="m.thinking" :status="m.thinking.status" :content="m.thinking.content" />
            <MApprovalRequest
              v-if="m.approval"
              v-model:status="m.approval.status"
              :tool="m.approval.tool"
              :description="m.approval.description"
              :args="m.approval.args"
              risk="high"
              editable
              :allow-always="false"
              @approve="(args) => decide(m, true, args)"
              @deny="decide(m, false)"
            />
            <MToolCallCard v-for="(t, i) in m.tools" :key="i" :name="t.name" :status="t.status" :args="t.args" :result="t.result" />
          </div>
          <template #footer>
            <MSourceList v-if="m.sources" :sources="m.sources" variant="cards" class="mt-3" />
          </template>
          <template #actions>
            <MBranchNavigator
              v-if="m.versions"
              :nodes="versionNodes(m)"
              :node-id="m.version!"
              :active="m.version"
              :disabled="streaming"
              @update:active="showVersion(m, $event)"
            />
          </template>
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
        :commands="commands"
        :streaming="streaming"
        :max-length="2000"
        attachable
        accept="image/*,.pdf,.txt,.md"
        :max-files="4"
        placeholder="Ask Lumen, or type / for commands"
        @send="send"
        @stop="stop"
      >
        <template #model="{ disabled }">
          <MModelSelector v-model="model" :models="models" :disabled="disabled" />
        </template>
        <template #actions>
          <MTokenMeter :limit="contextLimit" :segments="tokens" variant="ring" label="Context window" />
        </template>
      </MPromptInput>
      <p class="mt-2 text-center text-body-small text-on-surface-variant">Replies are canned and streamed with timers; nothing leaves your browser.</p>
    </div>
  </div>
</template>
