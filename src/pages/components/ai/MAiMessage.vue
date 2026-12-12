<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MAiMessage, MButton, MIconButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const answer = `Sure. A debounced search keeps the request count down while the user types:

\`\`\`ts
import { ref, watch } from 'vue'
import { useDebounce } from '@m3ui-vue/m3ui-vue'

const query = ref('')
const debounced = useDebounce(query, 300)
watch(debounced, (q) => search(q))
\`\`\`

The watcher only runs 300 ms after the last keystroke.`

// ── Streaming ──
const content = ref('')
const streaming = ref(false)
const smooth = ref(true)
let timer: ReturnType<typeof setTimeout> | undefined
function stream() {
  clearTimeout(timer)
  content.value = ''
  streaming.value = true
  let i = 0
  const step = () => {
    // Bursty chunks, like tokens off the network
    i = Math.min(answer.length, i + 3 + Math.floor(Math.random() * 25))
    content.value = answer.slice(0, i)
    if (i < answer.length) timer = setTimeout(step, 80 + Math.random() * 220)
    else streaming.value = false
  }
  timer = setTimeout(step, 600)
}
onBeforeUnmount(() => clearTimeout(timer))

// ── Actions ──
const feedback = ref<'up' | 'down' | null>(null)
const log = ref<string[]>([])

const props: PropDef[] = [
  { name: 'role', type: "'assistant' | 'user'", default: "'assistant'", description: 'Who wrote it: the assistant (full-width text) or the user (a bubble at the end side)' },
  { name: 'content', type: 'string', default: "''", description: 'The text. While streaming, append each chunk to it' },
  { name: 'streaming', type: 'boolean', default: 'false', description: 'The reply is still arriving: a cursor follows the text and the actions wait' },
  { name: 'smooth', type: 'boolean', default: 'false', description: 'Reveals text at an even pace instead of in the bursts chunks arrive in, catching up faster the further behind it is. Off with reduced motion' },
  { name: 'name', type: 'string', description: 'A name shown above the message' },
  { name: 'avatar', type: 'string', description: 'Initials for an avatar beside the message (assistant only)' },
  { name: 'avatarSrc', type: 'string', description: 'A photo for the avatar' },
  { name: 'avatarIcon', type: 'string', description: 'A Material Symbol for the avatar (auto_awesome…)' },
  { name: 'actions', type: "('copy' | 'regenerate' | 'like' | 'dislike')[]", default: 'all four (assistant), none (user)', description: 'The built-in actions, in order; [] hides the row' },
  { name: 'feedback (v-model)', type: "'up' | 'down' | null", default: 'null', description: 'The thumbs\' state' },
  { name: 'error', type: 'string', description: 'An error under the message, with a retry button that emits regenerate' },
]

const events: EventDef[] = [
  { name: 'copy', payload: 'string', description: 'The copy action wrote content to the clipboard' },
  { name: 'regenerate', description: 'The regenerate action, or the error\'s retry, was pressed' },
  { name: 'update:feedback', payload: "'up' | 'down' | null", description: 'A thumb was pressed (null when pressed again)' },
]

const slots: SlotDef[] = [
  { name: 'default', description: 'Above the text: MThinking, MToolCallCard, attachments' },
  { name: 'content', scope: '{ content, streaming }', description: 'Replaces the text rendering (content is the text shown so far)' },
  { name: 'avatar', description: 'Replaces the avatar' },
  { name: 'footer', description: 'Below the text, above the actions: sources, follow-up chips' },
  { name: 'actions', scope: '{ content }', description: 'Extra buttons at the end of the actions row' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAiMessage</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        One message of an AI chat. An assistant reply is full-width text with an optional avatar and a row of actions
        (copy, regenerate, thumbs up and down); a user message is a bubble on the end side. Append each streamed chunk
        to <code>content</code>: a cursor follows the text and the actions wait until <code>streaming</code> turns off.
        Fenced <code>```</code> code blocks get their own box with a copy button, without a markdown parser; for full
        markdown use <router-link to="/components/ai/maimarkdownmessage">MAiMarkdownMessage</router-link>. Not an M3
        component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Streaming"
      description="The chunks arrive in uneven bursts. With smooth on, the text is revealed at an even pace that catches up with what has arrived; turn it off to see the raw bursts."
      :code="`<MAiMessage :content=&quot;content&quot; :streaming=&quot;streaming&quot; :smooth=&quot;smooth&quot; avatar-icon=&quot;auto_awesome&quot; />`"
      :script="`import { ref } from 'vue'
import { MAiMessage } from '@m3ui-vue/m3ui-vue'

const content = ref('')
const streaming = ref(false)
const smooth = ref(true)

async function ask() {
  content.value = ''
  streaming.value = true
  for await (const chunk of streamFromYourApi()) content.value += chunk
  streaming.value = false
}`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="play_arrow" :disabled="streaming" @click="stream">Stream a reply</MButton>
          <MButton :variant="smooth ? 'filled' : 'outlined'" :icon="smooth ? 'check' : undefined" @click="smooth = !smooth">Smooth</MButton>
        </div>
        <MAiMessage role="user" content="How do I debounce a search field in Vue?" />
        <MAiMessage :content="content" :streaming="streaming" :smooth="smooth" avatar-icon="auto_awesome" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Actions, names and errors"
      description="Thumbs are a v-model; regenerate and copy are events. Choose which actions show, and add your own in the #actions slot. An error shows a retry."
      :code="`<MAiMessage role=&quot;user&quot; name=&quot;You&quot; content=&quot;Name three Material 3 color roles.&quot; />
<MAiMessage
  v-model:feedback=&quot;feedback&quot;
  name=&quot;Lumen&quot;
  avatar=&quot;Lumen&quot;
  content=&quot;Primary, secondary and tertiary: accents from most to least prominent.&quot;
  @regenerate=&quot;log.unshift('regenerate')&quot;
  @copy=&quot;log.unshift('copied')&quot;
>
  <template #actions>
    <MIconButton icon=&quot;volume_up&quot; label=&quot;Read aloud&quot; vibrant @click=&quot;log.unshift('read aloud')&quot; />
  </template>
</MAiMessage>
<MAiMessage :actions=&quot;['copy']&quot; content=&quot;Only a copy action here.&quot; />
<MAiMessage error=&quot;The connection dropped. Try again.&quot; @regenerate=&quot;log.unshift('retry')&quot; />`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-4">
        <MAiMessage role="user" name="You" content="Name three Material 3 color roles." />
        <MAiMessage
          v-model:feedback="feedback"
          name="Lumen"
          avatar="Lumen"
          content="Primary, secondary and tertiary: accents from most to least prominent."
          @regenerate="log.unshift('regenerate')"
          @copy="log.unshift('copied')"
        >
          <template #actions>
            <MIconButton icon="volume_up" label="Read aloud" vibrant @click="log.unshift('read aloud')" />
          </template>
        </MAiMessage>
        <MAiMessage :actions="['copy']" content="Only a copy action here." />
        <MAiMessage error="The connection dropped. Try again." @regenerate="log.unshift('retry')" />
        <p class="text-body-small text-on-surface-variant">feedback: {{ feedback ?? 'none' }} · {{ log.slice(0, 4).join(', ') || 'no events yet' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own rendering"
      description="The #content slot gets the text shown so far: render it with your own markdown or rich component. Here a list of sources goes in #footer."
      :code="`<MAiMessage :content=&quot;text&quot; avatar-icon=&quot;auto_awesome&quot;>
  <template #content=&quot;{ content }&quot;>
    <p class=&quot;text-title-medium&quot;>{{ content.toUpperCase() }}</p>
  </template>
  <template #footer>
    <div class=&quot;mt-2 flex gap-2&quot;>
      <a v-for=&quot;s in sources&quot; :href=&quot;s.url&quot; class=&quot;rounded-full bg-surface-container-high px-3 py-1 text-label-medium&quot;>{{ s.title }}</a>
    </div>
  </template>
</MAiMessage>`"
    >
      <div class="w-full max-w-2xl">
        <MAiMessage content="Rendered your way" avatar-icon="auto_awesome">
          <template #content="{ content: shown }">
            <p class="text-title-medium">{{ shown.toUpperCase() }}</p>
          </template>
          <template #footer>
            <div class="mt-2 flex flex-wrap gap-2">
              <a href="https://m3ui.dev" class="rounded-full bg-surface-container-high px-3 py-1 text-label-medium text-on-surface">m3ui.dev</a>
              <a href="https://m3.material.io" class="rounded-full bg-surface-container-high px-3 py-1 text-label-medium text-on-surface">m3.material.io</a>
            </div>
          </template>
        </MAiMessage>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MAiMessage" />
  </div>
</template>
