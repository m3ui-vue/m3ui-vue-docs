<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MAiMessage, MButton, MChatThread } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

interface Msg { id: number; role: 'user' | 'assistant'; content: string; streaming?: boolean }
const lorem =
  'Material 3 builds every screen from the same small set of roles. Surfaces carry the content, containers group it, and the accent colors point at what matters. Because components only ever ask for a role, the whole palette can change at once, in light or dark, and every pair of colors stays readable. '
const messages = ref<Msg[]>(
  Array.from({ length: 6 }, (_, i) => ({ id: i, role: i % 2 ? 'assistant' : 'user', content: i % 2 ? lorem : `Question ${i / 2 + 1}?` })),
)
const thread = ref<InstanceType<typeof MChatThread>>()
const atBottom = ref(true)
const streaming = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let id = 100

function ask() {
  messages.value.push({ id: id++, role: 'user', content: 'Tell me more, at length.' })
  messages.value.push({ id: id++, role: 'assistant', content: '', streaming: true })
  const reply = messages.value.at(-1)!
  thread.value?.scrollToBottom(true)
  streaming.value = true
  const full = lorem.repeat(4)
  let i = 0
  const step = () => {
    i = Math.min(full.length, i + 4 + Math.floor(Math.random() * 14))
    reply.content = full.slice(0, i)
    if (i < full.length) timer = setTimeout(step, 60)
    else {
      reply.streaming = false
      streaming.value = false
    }
  }
  step()
}
onBeforeUnmount(() => clearTimeout(timer))

const props: PropDef[] = [
  { name: 'follow', type: 'boolean', default: 'true', description: 'Follow new content while the user is at the bottom' },
  { name: 'threshold', type: 'number', default: '48', description: 'How close to the bottom (px) still counts as at the bottom' },
  { name: 'jumpButton', type: 'boolean', default: 'true', description: 'Show the jump-to-latest FAB while scrolled up' },
  { name: 'contentClass', type: 'string', description: 'Classes for the box around the messages (padding, max width, gap)' },
  { name: 'busy', type: 'boolean', default: 'false', description: 'A reply is streaming: marks the log busy so screen readers read it once complete' },
]
const events: EventDef[] = [{ name: 'update:atBottom', payload: 'boolean', description: 'The user reached or left the bottom' }]
const slots: SlotDef[] = [
  { name: 'default', description: 'The messages' },
  { name: 'jump', scope: '{ visible, jump }', description: 'Replaces the jump-to-latest FAB' },
]
const exposed: PropDef[] = [
  { name: 'scrollToBottom(smooth?)', type: 'void', description: 'Scrolls to the newest message and follows again; call it after the user sends' },
  { name: 'atBottom', type: 'Ref<boolean>', description: 'Whether the user is at the bottom (following)' },
  { name: 'update()', type: 'void', description: 'Follows to the bottom after a change it couldn\'t see, if the user is there' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MChatThread</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The scrolling column of a chat. It keeps to the bottom while messages and streamed text come in, stops following
        the moment the user scrolls up to read, and shows a jump-to-latest FAB that takes them back down (and follows
        again). Give it a height (<code>flex-1</code> in a column, or a fixed one) and call
        <code>scrollToBottom()</code> after the user sends, so their own message is always in view. Not an M3
        component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Following and jumping back"
      description="Ask: the long reply streams and the thread follows it. Scroll up while it streams: following stops and the FAB appears; press it to jump back."
      :code="`<MChatThread
  ref=&quot;thread&quot;
  :busy=&quot;streaming&quot;
  class=&quot;h-96 rounded-2xl bg-surface-container-low&quot;
  content-class=&quot;flex flex-col gap-4 p-4&quot;
  @update:at-bottom=&quot;(v) => (atBottom = v)&quot;
>
  <MAiMessage v-for=&quot;m in messages&quot; :key=&quot;m.id&quot; :role=&quot;m.role&quot; :content=&quot;m.content&quot; :streaming=&quot;m.streaming&quot; :actions=&quot;[]&quot; />
</MChatThread>`"
      :script="`import { ref } from 'vue'
import { MAiMessage, MChatThread } from '@m3ui-vue/m3ui-vue'

const thread = ref<InstanceType<typeof MChatThread>>()
function ask() {
  messages.value.push({ id: id++, role: 'user', content: 'Tell me more' })
  thread.value?.scrollToBottom(true)
  // …stream the reply into a new assistant message
}`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <MButton variant="tonal" icon="send" :disabled="streaming" @click="ask">Ask</MButton>
          <span class="text-body-small text-on-surface-variant">{{ atBottom ? 'Following' : 'Scrolled up' }}</span>
        </div>
        <MChatThread
          ref="thread"
          :busy="streaming"
          class="h-96 rounded-2xl bg-surface-container-low"
          content-class="flex flex-col gap-4 p-4"
          @update:at-bottom="(v) => (atBottom = v)"
        >
          <MAiMessage v-for="m in messages" :key="m.id" :role="m.role" :content="m.content" :streaming="m.streaming" :actions="[]" />
        </MChatThread>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed methods</h3>
    <PropsTable :props="exposed" />

    <ComponentPager current="MChatThread" />
  </div>
</template>
