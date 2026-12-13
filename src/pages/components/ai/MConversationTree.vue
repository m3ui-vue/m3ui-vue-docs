<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MAiMessage,
  MBranchNavigator,
  MConversationTree,
  MIconButton,
  branchFrom,
  conversationPath,
  type ConversationNode,
} from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

// A trip-planning chat where the user already edited a question and regenerated a reply
const nodes = ref<ConversationNode[]>([
  { id: 'u1', parentId: null, role: 'user', content: 'Plan a 3-day trip to Lisbon in spring.' },
  { id: 'a1', parentId: 'u1', role: 'assistant', content: 'Day 1: Alfama and the castle. Day 2: Belém and the LX Factory. Day 3: a day trip to Sintra.' },
  { id: 'u2', parentId: 'a1', role: 'user', content: 'Swap Sintra for something by the sea.' },
  { id: 'a2', parentId: 'u2', role: 'assistant', content: 'Day 3: take the train along the coast to Cascais, walk to Boca do Inferno and have lunch by the beach.' },
  { id: 'a2b', parentId: 'u2', role: 'assistant', content: 'Day 3: cross the river to Costa da Caparica for 30 km of beaches and seafood shacks.' },
  { id: 'u2b', parentId: 'a1', role: 'user', content: 'Make it cheaper.' },
  { id: 'a3', parentId: 'u2b', role: 'assistant', content: 'Get a Lisboa Card for transport and museums, eat the prato do dia at tascas, and skip the tram 28 queue by walking.' },
  { id: 'a1b', parentId: 'u1', role: 'assistant', content: 'Here is a relaxed plan: one neighborhood a day, long lunches, and sunsets at the miradouros.' },
])
const active = ref<string | undefined>('a2')
const thread = computed(() => conversationPath(nodes.value, active.value))

let seq = 0
const alternatives = [
  'Day 3: rent a bike along the Tagus to Belém and end at the Cascais beaches by train.',
  'Day 3: spend the morning at Praia da Ursa (a steep walk down) and the evening in Ericeira.',
  'Day 3: head south to Arrábida for turquoise coves and a boat trip from Setúbal.',
]
function regenerate(id: string) {
  const r = branchFrom(nodes.value, id, { id: `r${++seq}`, content: alternatives[seq % alternatives.length]! })
  nodes.value = r.nodes
  active.value = r.node.id
}

const props: PropDef[] = [
  { name: 'nodes', type: 'ConversationNode[]', description: 'The messages: { id, parentId, role?, content? }, a flat list where each points at the message it follows' },
  { name: 'active (v-model)', type: 'string', description: 'The active leaf: the end of the thread on screen (default: the newest leaf of the first root)' },
  { name: 'colGap', type: 'number', default: '24', description: 'Space between columns, in px' },
  { name: 'rowGap', type: 'number', default: '22', description: 'Space between rows, in px' },
  { name: 'dotSize', type: 'number', default: '12', description: 'Dot diameter, in px' },
  { name: 'label', type: 'string', default: "locale 'Conversation branches'", description: 'Accessible name' },
]
const events: EventDef[] = [
  { name: 'update:active', payload: 'string', description: 'A dot was chosen: the newest leaf under it (or the one on the current path)' },
  { name: 'select', payload: 'ConversationNode', description: 'A dot was chosen' },
]
const slots: SlotDef[] = [{ name: 'node', scope: '{ node, active, current }', description: 'Replaces a dot\'s content' }]
const helpers: PropDef[] = [
  { name: 'conversationPath(nodes, leafId)', type: 'N[]', description: 'The messages from the root down to a leaf' },
  { name: 'conversationSiblings(nodes, id)', type: 'N[]', description: 'The versions of a message (same parent), itself included' },
  { name: 'branchPosition(nodes, id)', type: '{ index, count }', description: 'Which version a message is (1-based)' },
  { name: 'deepestLeaf(nodes, fromId, prefer?)', type: 'string', description: 'The leaf reached going down, taking the child on prefer\'s path, else the newest' },
  { name: 'switchBranch(nodes, activeLeaf, nodeId, delta)', type: 'string', description: 'The new active leaf after moving a message delta versions over' },
  { name: 'branchFrom(nodes, id, node)', type: '{ nodes, node }', description: 'Adds a new version of a message (an edit, a regenerated reply) as its sibling' },
  { name: 'layoutConversationTree(nodes)', type: '{ positions, cols, rows }', description: 'A column and row for each message, for your own drawing' },
  { name: 'indexConversation(nodes)', type: '{ byId, children }', description: 'Maps of nodes by id and children by parent id' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MConversationTree</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A map of a branching AI conversation. Editing a message or regenerating a reply adds a version instead of
        replacing it; this draws every message as a dot (yours and the assistant's in their own colors), one row per
        turn, versions stepping to the side, and the thread on screen in primary. Click a dot, or walk the tree with
        the arrow keys and Enter, to jump to that branch.
        <router-link to="/components/ai/mbranchnavigator">MBranchNavigator</router-link> is the “‹ 2/3 ›” switch under
        each message, and pure helpers (<code>conversationPath</code>, <code>switchBranch</code>,
        <code>branchFrom</code>…) work on the same flat list. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Branches of a trip plan"
      description="The thread follows the active leaf. Use the arrows under a message to switch versions, regenerate the last reply to add one, or click a dot in the map."
      :code="`<MAiMessage v-for=&quot;m in thread&quot; :key=&quot;m.id&quot; :role=&quot;m.role&quot; :content=&quot;m.content&quot; :actions=&quot;[]&quot;>
  <template #actions>
    <MBranchNavigator v-model:active=&quot;active&quot; :nodes=&quot;nodes&quot; :node-id=&quot;m.id&quot; />
  </template>
</MAiMessage>

<MConversationTree v-model:active=&quot;active&quot; :nodes=&quot;nodes&quot; />`"
      :script="`import { branchFrom, conversationPath } from '@m3ui-vue/m3ui-vue'

const nodes = ref([
  { id: 'u1', parentId: null, role: 'user', content: 'Plan a 3-day trip to Lisbon in spring.' },
  { id: 'a1', parentId: 'u1', role: 'assistant', content: 'Day 1: Alfama…' },
  { id: 'a1b', parentId: 'u1', role: 'assistant', content: 'Here is a relaxed plan…' }, // a regenerated reply
  // …
])
const active = ref('a2')
const thread = computed(() => conversationPath(nodes.value, active.value))

function regenerate(id) {
  const r = branchFrom(nodes.value, id, { id: crypto.randomUUID(), content: newReply })
  nodes.value = r.nodes
  active.value = r.node.id
}`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-[1fr_auto]">
        <div class="flex min-w-0 flex-col gap-4 rounded-2xl bg-surface p-4">
          <MAiMessage
            v-for="(m, i) in thread"
            :key="m.id"
            :role="m.role === 'user' ? 'user' : 'assistant'"
            :content="m.content"
            :avatar-icon="m.role === 'user' ? undefined : 'auto_awesome'"
            :actions="[]"
          >
            <template #actions>
              <MBranchNavigator v-model:active="active" :nodes="nodes" :node-id="m.id" />
              <MIconButton
                v-if="m.role === 'assistant' && i === thread.length - 1"
                icon="refresh"
                label="Regenerate"
                size="sm"
                @click="regenerate(m.id)"
              />
            </template>
          </MAiMessage>
        </div>
        <div class="flex flex-col gap-2 rounded-2xl bg-surface-container p-3">
          <span class="px-1 text-label-large text-on-surface-variant">Branches</span>
          <MConversationTree v-model:active="active" :nodes="nodes" class="max-h-80" />
          <span class="flex items-center gap-3 px-1 text-label-small text-on-surface-variant">
            <span class="flex items-center gap-1"><span class="size-2.5 rounded-full bg-secondary" />You</span>
            <span class="flex items-center gap-1"><span class="size-2.5 rounded-full bg-primary" />Assistant</span>
          </span>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <p class="mb-3 text-body-medium text-on-surface-variant">Pure functions exported from the main entry, on the same <code>ConversationNode</code> list (no Vue needed).</p>
    <PropsTable :props="helpers" />

    <ComponentPager current="MConversationTree" />
  </div>
</template>
