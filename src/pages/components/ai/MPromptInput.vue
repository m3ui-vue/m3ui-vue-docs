<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MPromptInput, type PromptAttachment, type PromptCommand, type PromptModel } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// ── Send and stop ──
const basicText = ref('')
const basicStreaming = ref(false)
const basicLog = ref<string[]>([])
let basicTimer: ReturnType<typeof setTimeout> | undefined
function basicSend(text: string) {
  basicLog.value.unshift(`send: "${text}"`)
  basicStreaming.value = true
  basicTimer = setTimeout(() => {
    basicStreaming.value = false
    basicLog.value.unshift('reply finished')
  }, 4000)
}
function basicStop() {
  clearTimeout(basicTimer)
  basicStreaming.value = false
  basicLog.value.unshift('stop')
}
onBeforeUnmount(() => clearTimeout(basicTimer))

// ── Attachments, models and a limit ──
const fullText = ref('')
const files = ref<PromptAttachment[]>([])
const model = ref('pro')
const models: PromptModel[] = [
  { value: 'flash', label: 'Flash', description: 'Fast answers', icon: 'bolt' },
  { value: 'pro', label: 'Pro', description: 'Deeper answers', icon: 'auto_awesome' },
  { value: 'reason', label: 'Reasoning', description: 'Thinks before answering', icon: 'psychology' },
]
const fullLog = ref<string[]>([])
function fullSend(text: string, list: PromptAttachment[]) {
  fullLog.value.unshift(`send (${model.value}): "${text}" + ${list.length} file(s)`)
}
function onReject(rejected: File[], reason: string) {
  fullLog.value.unshift(`rejected ${rejected.map((f) => f.name).join(', ')}: ${reason}`)
}

// ── Commands and mentions ──
const cmdText = ref('')
const commands: PromptCommand[] = [
  { trigger: '/', value: 'summarize', description: 'Summarize a text or a page', icon: 'summarize' },
  { trigger: '/', value: 'translate', description: 'Translate into another language', icon: 'translate' },
  { trigger: '/', value: 'image', description: 'Generate an image', icon: 'image' },
  { trigger: '@', value: 'ana', label: 'Ana Souza', description: 'Design', icon: 'person' },
  { trigger: '@', value: 'li', label: 'Li Wei', description: 'Engineering', icon: 'person' },
  { trigger: '@', value: 'docs', label: '@docs', description: 'Search the documentation', icon: 'menu_book' },
]
const cmdLog = ref<string[]>([])

const props: PropDef[] = [
  { name: 'modelValue (v-model)', type: 'string', default: "''", description: 'The text' },
  { name: 'attachments (v-model)', type: 'PromptAttachment[]', default: '[]', description: 'The attached files. Images added from a file get an object URL preview (revoked when removed; sent ones are yours to revoke)' },
  { name: 'model (v-model)', type: 'string', description: 'The chosen model\'s value (the first one when unset)' },
  { name: 'placeholder', type: 'string', default: "locale's 'Ask anything'", description: 'Placeholder' },
  { name: 'label', type: 'string', description: 'The textarea\'s accessible name (default: the placeholder)' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables everything' },
  { name: 'streaming', type: 'boolean', default: 'false', description: 'A reply is streaming: the send button becomes a stop button and sending waits' },
  { name: 'maxLength', type: 'number', description: 'Character limit: a counter shows, and past it the counter turns red and sending is blocked (typing isn\'t)' },
  { name: 'minRows', type: 'number', default: '1', description: 'Fewest rows' },
  { name: 'maxRows', type: 'number', default: '8', description: 'Most rows before it scrolls' },
  { name: 'submitOn', type: "'enter' | 'mod-enter'", default: "'enter'", description: 'Enter sends (Shift+Enter breaks the line), or Ctrl/⌘+Enter sends (Enter breaks the line)' },
  { name: 'clearOnSend', type: 'boolean', default: 'true', description: 'Clear the text and attachments after send' },
  { name: 'attachable', type: 'boolean', default: 'false', description: 'Shows the attach button and takes dropped and pasted files' },
  { name: 'accept', type: 'string', description: 'File types taken, as in <input accept> (image/*,.pdf)' },
  { name: 'maxFiles', type: 'number', description: 'Most attachments at once' },
  { name: 'maxFileSize', type: 'number', description: 'Largest file taken, in bytes' },
  { name: 'models', type: 'PromptModel[]', description: 'Models for the picker; it shows when there are any' },
  { name: 'commands', type: 'PromptCommand[]', description: 'Slash commands and mentions, opened by typing their trigger at the start of a word' },
  { name: 'filterCommands', type: 'boolean', default: 'true', description: 'Filter commands by the typed query; turn off when you load them already filtered (see the trigger event)' },
]

const events: EventDef[] = [
  { name: 'send', payload: '(text: string, attachments: PromptAttachment[])', description: 'Send was pressed (or Enter). Both are cleared after it unless clearOnSend is false' },
  { name: 'stop', description: 'The stop button was pressed while streaming' },
  { name: 'attach', payload: 'File[]', description: 'Files were added (picker, drop or paste), after filtering' },
  { name: 'reject', payload: "(files: File[], reason: 'type' | 'size' | 'count')", description: 'Files were turned away by accept, maxFileSize or maxFiles' },
  { name: 'remove', payload: 'PromptAttachment', description: 'An attachment was removed' },
  { name: 'command', payload: 'PromptCommand', description: 'A command was chosen from the list' },
  { name: 'trigger', payload: '{ trigger, query } | null', description: 'The token being typed changed, for loading commands as the user types' },
]

const slots: SlotDef[] = [
  { name: 'leading', description: 'Buttons at the start of the bottom row, after the attach button' },
  { name: 'model', scope: '{ disabled }', description: 'Replaces the built-in model picker, e.g. with an MModelSelector (provider groups, capabilities, search)' },
  { name: 'actions', description: 'Buttons in the bottom row, before the send button' },
  { name: 'command', scope: '{ command, active }', description: 'Replaces a command row\'s content' },
  { name: 'attachment', scope: '{ attachment, remove }', description: 'Replaces an attachment tile\'s content' },
]

const exposed: PropDef[] = [
  { name: 'focus()', type: 'void', description: 'Focuses the textarea' },
  { name: 'openFilePicker()', type: 'void', description: 'Opens the file picker' },
  { name: 'addFiles(files)', type: 'void', description: 'Adds files as attachments, as a drop would' },
]

const types: TypeDef[] = [
  {
    name: 'PromptAttachment',
    description: 'A file attached to the prompt',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Unique id' },
      { name: 'name', type: 'string', required: true, description: 'File name' },
      { name: 'size', type: 'number', description: 'Size in bytes' },
      { name: 'type', type: 'string', description: 'MIME type' },
      { name: 'url', type: 'string', description: 'A preview URL (images added from a file get an object URL)' },
      { name: 'file', type: 'File', description: 'The file itself, when it came from the picker, a drop or a paste' },
      { name: 'status', type: "'uploading' | 'done' | 'error'", description: 'Uploading shows a progress ring and holds back sending; error outlines it in red' },
      { name: 'progress', type: 'number', description: 'Upload progress 0–100 (indeterminate when unset)' },
    ],
  },
  {
    name: 'PromptModel',
    description: 'A model the picker offers',
    fields: [
      { name: 'value', type: 'string', required: true, description: 'What v-model:model takes' },
      { name: 'label', type: 'string', required: true, description: 'The name shown' },
      { name: 'description', type: 'string', description: 'A line under the name in the menu' },
      { name: 'icon', type: 'string', description: 'A Material Symbol in the menu' },
    ],
  },
  {
    name: 'PromptCommand',
    description: 'A slash command or mention',
    fields: [
      { name: 'trigger', type: 'string', required: true, description: 'The character that opens it: / for commands, @ for mentions' },
      { name: 'value', type: 'string', required: true, description: 'What follows the trigger' },
      { name: 'label', type: 'string', description: 'The name shown (default: trigger + value)' },
      { name: 'description', type: 'string', description: 'A line under the name' },
      { name: 'icon', type: 'string', description: 'A Material Symbol before it' },
      { name: 'insert', type: 'string', description: 'The text that replaces the typed token (default: trigger + value + a space)' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPromptInput</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The composer of an AI chat. The textarea grows with the text; Enter sends and Shift+Enter breaks the line (or
        Ctrl/⌘+Enter sends with <code>submitOn="mod-enter"</code>). While a reply streams the send button becomes a
        stop button. Optional: attachments from the picker, a drop or a pasted screenshot, shown as tiles with
        previews; a model picker; a character limit; and slash commands and mentions, a list the arrow keys move
        through. Not an M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Send and stop"
      description="Type and press Enter. The fake reply streams for four seconds: the button turns into stop, and Enter waits until it's done."
      :code="`<MPromptInput v-model=&quot;text&quot; :streaming=&quot;streaming&quot; @send=&quot;send&quot; @stop=&quot;stop&quot; />`"
      :script="`import { ref } from 'vue'
import { MPromptInput } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const streaming = ref(false)
let timer
function send(text) {
  streaming.value = true
  timer = setTimeout(() => (streaming.value = false), 4000)
}
function stop() {
  clearTimeout(timer)
  streaming.value = false
}`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <MPromptInput v-model="basicText" :streaming="basicStreaming" @send="basicSend" @stop="basicStop" />
        <pre class="h-24 overflow-auto rounded-xl bg-surface-container px-3 py-2 text-body-small text-on-surface-variant">{{ basicLog.join('\n') || 'Events show here' }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Attachments, models and a limit"
      description="Attach with +, drop files on the composer, or paste a screenshot. Images show a preview; other files their name and size. Only images, PDFs and text files are taken (others are rejected), at most three. The model picker sits in the bottom row, and the counter turns red past 280 characters."
      :code="`<MPromptInput
  v-model=&quot;text&quot;
  v-model:attachments=&quot;files&quot;
  v-model:model=&quot;model&quot;
  :models=&quot;models&quot;
  :max-length=&quot;280&quot;
  attachable
  accept=&quot;image/*,.pdf,.txt,.md&quot;
  :max-files=&quot;3&quot;
  @send=&quot;send&quot;
  @reject=&quot;onReject&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MPromptInput, type PromptAttachment, type PromptModel } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const files = ref<PromptAttachment[]>([])
const model = ref('pro')
const models: PromptModel[] = [
  { value: 'flash', label: 'Flash', description: 'Fast answers', icon: 'bolt' },
  { value: 'pro', label: 'Pro', description: 'Deeper answers', icon: 'auto_awesome' },
  { value: 'reason', label: 'Reasoning', description: 'Thinks before answering', icon: 'psychology' },
]
function send(text: string, attachments: PromptAttachment[]) {
  // upload attachments[i].file, then call your model
}
function onReject(files: File[], reason: 'type' | 'size' | 'count') {}`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <MPromptInput
          v-model="fullText"
          v-model:attachments="files"
          v-model:model="model"
          :models="models"
          :max-length="280"
          attachable
          accept="image/*,.pdf,.txt,.md"
          :max-files="3"
          @send="fullSend"
          @reject="onReject"
        />
        <pre class="h-24 overflow-auto rounded-xl bg-surface-container px-3 py-2 text-body-small text-on-surface-variant">{{ fullLog.join('\n') || 'Events show here' }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Slash commands and mentions"
      description="Type / at the start of a word for commands, or @ for people. ↑/↓ move, Enter or Tab inserts, Escape closes the list. Load commands from a server through the trigger event (with filter-commands off)."
      :code="`<MPromptInput
  v-model=&quot;text&quot;
  :commands=&quot;commands&quot;
  placeholder=&quot;Type / or @&quot;
  @command=&quot;(c) => log.unshift('command: ' + c.trigger + c.value)&quot;
  @send=&quot;(t) => log.unshift('send: ' + t)&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MPromptInput, type PromptCommand } from '@m3ui-vue/m3ui-vue'

const text = ref('')
const log = ref<string[]>([])
const commands: PromptCommand[] = [
  { trigger: '/', value: 'summarize', description: 'Summarize a text or a page', icon: 'summarize' },
  { trigger: '/', value: 'translate', description: 'Translate into another language', icon: 'translate' },
  { trigger: '/', value: 'image', description: 'Generate an image', icon: 'image' },
  { trigger: '@', value: 'ana', label: 'Ana Souza', description: 'Design', icon: 'person' },
  { trigger: '@', value: 'li', label: 'Li Wei', description: 'Engineering', icon: 'person' },
  { trigger: '@', value: 'docs', label: '@docs', description: 'Search the documentation', icon: 'menu_book' },
]`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3 pt-48">
        <MPromptInput
          v-model="cmdText"
          :commands="commands"
          placeholder="Type / or @"
          @command="(c) => cmdLog.unshift('command: ' + c.trigger + c.value)"
          @send="(t) => cmdLog.unshift('send: ' + t)"
        />
        <pre class="h-20 overflow-auto rounded-xl bg-surface-container px-3 py-2 text-body-small text-on-surface-variant">{{ cmdLog.join('\n') || 'Events show here' }}</pre>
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

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MPromptInput" />
  </div>
</template>
