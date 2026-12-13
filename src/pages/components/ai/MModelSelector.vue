<script setup lang="ts">
import { ref } from 'vue'
import { MModelSelector, MPromptInput, type AiModel } from '@m3ui-vue/m3ui-vue'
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

const models: AiModel[] = [
  { value: 'flash', label: 'Lumen Flash', provider: 'Lumen', providerIcon: 'auto_awesome', description: 'Fast answers for everyday questions', capabilities: ['vision', 'tools'], context: 128_000, speed: 3, cost: 1 },
  { value: 'pro', label: 'Lumen Pro', provider: 'Lumen', providerIcon: 'auto_awesome', description: 'Deeper answers with web search', capabilities: ['vision', 'tools', 'web'], context: 1_000_000, speed: 2, cost: 2 },
  { value: 'reason', label: 'Lumen Reasoning', provider: 'Lumen', providerIcon: 'auto_awesome', description: 'Thinks step by step before it answers', capabilities: ['reasoning', 'tools'], context: 200_000, speed: 1, cost: 3, badge: 'New' },
  { value: 'fjord', label: 'Fjord Large', provider: 'Fjord', description: 'Open weights, strong at code', capabilities: ['code', 'tools'], context: 256_000, speed: 2, cost: 2 },
  { value: 'fjord-coder', label: 'Fjord Coder', provider: 'Fjord', description: 'Small and quick for completions', capabilities: ['code'], context: 64_000, speed: 3, cost: 1 },
  { value: 'tide', label: 'Tide Voice', provider: 'Tide Labs', description: 'Talks and listens in real time', capabilities: ['audio', 'tools'], context: 32_000, speed: 3, cost: 2 },
  { value: 'tide-legacy', label: 'Tide 1', provider: 'Tide Labs', description: 'Retired: kept for old chats', context: 16_000, disabled: true },
  { value: 'nano', label: 'Pocket Nano', provider: 'On device', providerIcon: 'smartphone', description: 'Runs in your browser, nothing leaves it', context: 8_000, speed: 3, cost: 1 },
]

const menuModel = ref('reason')
const listModel = ref('fjord')
const composerModel = ref('flash')
const composerText = ref('')
const log = ref<string[]>([])
function onSend(text: string) {
  log.value.unshift(`send (${composerModel.value}): "${text}"`)
}

const props: PropDef[] = [
  { name: 'models', type: 'AiModel[]', description: 'The models (see the type below)' },
  { name: 'modelValue (v-model)', type: 'string', description: 'The chosen model\'s value' },
  { name: 'variant', type: "'menu' | 'list'", default: "'menu'", description: 'A pill button that opens a dropdown, or the list inline' },
  { name: 'searchable', type: 'boolean', default: 'more than 5 models', description: 'The search field (filters by name, provider, description and capability)' },
  { name: 'grouped', type: 'boolean', default: 'true', description: 'Groups the models under their provider' },
  { name: 'details', type: 'boolean', default: 'true', description: 'Capability chips, context window and speed / cost hints' },
  { name: 'label', type: 'string', default: "locale 'Model'", description: 'Accessible name' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the menu button' },
  { name: 'buttonVariant', type: "'text' | 'tonal'", default: "'text'", description: 'The menu button: quiet (like MPromptInput\'s own picker) or a tonal pill' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string', description: 'A model was picked' },
  { name: 'change', payload: 'AiModel', description: 'A model was picked, with the whole model' },
]
const slots: SlotDef[] = [
  { name: 'trigger', scope: '{ model, open, toggle }', description: 'Replaces the menu\'s button' },
  { name: 'model', scope: '{ model, selected, active }', description: 'Replaces a row\'s content' },
]
const types: TypeDef[] = [
  {
    name: 'AiModel',
    fields: [
      { name: 'value', type: 'string', required: true, description: 'What v-model takes' },
      { name: 'label', type: 'string', required: true, description: 'The name shown' },
      { name: 'provider', type: 'string', description: 'Who makes it; models are grouped by it' },
      { name: 'providerIcon', type: 'string', description: 'A Material Symbol for the provider\'s avatar (else its initial)' },
      { name: 'providerSrc', type: 'string', description: 'A logo URL for the avatar' },
      { name: 'description', type: 'string', description: 'A line under the name' },
      { name: 'capabilities', type: "('vision' | 'tools' | 'reasoning' | 'audio' | 'code' | 'web' | string)[]", description: 'Chips with an icon; other words show as plain chips' },
      { name: 'context', type: 'number', description: 'Context window in tokens, shown compact ("200K context")' },
      { name: 'speed', type: '1 | 2 | 3', description: 'Relative speed, as bolts' },
      { name: 'cost', type: '1 | 2 | 3', description: 'Relative cost, as $ signs' },
      { name: 'badge', type: 'string', description: 'A tag after the name ("New")' },
      { name: 'disabled', type: 'boolean', description: 'Shown but can\'t be picked' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MModelSelector</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A model picker for an AI chat. Each model shows its provider's avatar, a description, what it can do (vision,
        tools, reasoning…), its context window and how fast and how expensive it is; models are grouped by provider and
        a search field filters them. Use it as a dropdown button (in
        <router-link to="/components/ai/mpromptinput">MPromptInput</router-link>'s <code>#model</code> slot) or as an
        inline list. Arrow keys move from the search field, Enter picks, Escape closes. Not an M3 component; built from
        M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="In the composer"
      description="MPromptInput's #model slot takes the selector in place of its simple menu. Open it, type to search (try “code” or “vision”), and send a message: the log shows the model it went to."
      :code="`<MPromptInput v-model=&quot;text&quot; @send=&quot;send&quot;>
  <template #model=&quot;{ disabled }&quot;>
    <MModelSelector v-model=&quot;model&quot; :models=&quot;models&quot; :disabled=&quot;disabled&quot; />
  </template>
</MPromptInput>`"
      :script="`const model = ref('flash')
const models = [
  { value: 'flash', label: 'Lumen Flash', provider: 'Lumen', providerIcon: 'auto_awesome',
    description: 'Fast answers for everyday questions',
    capabilities: ['vision', 'tools'], context: 128_000, speed: 3, cost: 1 },
  { value: 'reason', label: 'Lumen Reasoning', provider: 'Lumen', providerIcon: 'auto_awesome',
    capabilities: ['reasoning', 'tools'], context: 200_000, speed: 1, cost: 3, badge: 'New' },
  { value: 'fjord', label: 'Fjord Large', provider: 'Fjord', capabilities: ['code', 'tools'], context: 256_000 },
  // …
]`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <MPromptInput v-model="composerText" placeholder="Ask anything" @send="onSend">
          <template #model="{ disabled }">
            <MModelSelector v-model="composerModel" :models="models" :disabled="disabled" />
          </template>
        </MPromptInput>
        <pre v-if="log.length" class="max-h-28 overflow-auto rounded-lg bg-surface-container px-3 py-2 font-mono text-body-small text-on-surface-variant">{{ log.join('\n') }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Menu button"
      description="buttonVariant=&quot;tonal&quot; for a toolbar or a header. The retired Tide 1 shows but can't be picked."
      :code="`<MModelSelector v-model=&quot;model&quot; :models=&quot;models&quot; button-variant=&quot;tonal&quot; @change=&quot;(m) => …&quot; />`"
    >
      <div class="flex flex-col items-center gap-3">
        <MModelSelector v-model="menuModel" :models="models" button-variant="tonal" />
        <span class="text-body-small text-on-surface-variant">v-model: {{ menuModel }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Inline list"
      description="variant=&quot;list&quot; for a settings page or a side panel; it grows with its rows, so give it a height and overflow if you need it to scroll."
      :code="`<MModelSelector v-model=&quot;model&quot; :models=&quot;models&quot; variant=&quot;list&quot; class=&quot;max-h-[420px] overflow-y-auto&quot; />`"
    >
      <div class="w-full max-w-md overflow-hidden rounded-2xl bg-surface-container-low py-2">
        <MModelSelector v-model="listModel" :models="models" variant="list" class="max-h-[420px] overflow-y-auto" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MModelSelector" />
  </div>
</template>
