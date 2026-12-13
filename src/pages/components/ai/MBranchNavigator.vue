<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAiMessage, MBranchNavigator, branchFrom, type ConversationNode } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const replies = [
  'A haiku about autumn:\n\nMaple leaves let go,\nthe wind writes their names in red\nacross the still pond.',
  'A haiku about autumn:\n\nCold rain on the roof,\nthe last pear swells on its branch,\nsmoke from a neighbor.',
  'A haiku about autumn:\n\nGeese stitch the gray sky,\nbelow, a child kicks through leaves\nlouder than the geese.',
  'A haiku about autumn:\n\nShorter afternoons,\nthe cat follows the sunlight\nfrom chair to warm chair.',
]
const nodes = ref<ConversationNode[]>([
  { id: 'q', parentId: null, role: 'user', content: 'Write a haiku about autumn' },
  { id: 'v1', parentId: 'q', role: 'assistant', content: replies[0] },
])
const active = ref<string | undefined>('v1')
const current = computed(() => nodes.value.find((n) => n.id === active.value))
function regenerate() {
  const n = nodes.value.filter((x) => x.parentId === 'q').length
  const r = branchFrom(nodes.value, 'v1', { id: `v${n + 1}`, content: replies[n % replies.length] })
  nodes.value = r.nodes
  active.value = r.node.id
}

const props: PropDef[] = [
  { name: 'nodes', type: 'ConversationNode[]', description: 'The whole conversation (the same list MConversationTree takes)' },
  { name: 'nodeId', type: 'string', description: 'The message on the active thread whose versions it switches' },
  { name: 'active (v-model)', type: 'string', description: 'The active leaf\'s id' },
  { name: 'alwaysShow', type: 'boolean', default: 'false', description: 'Show it with a single version too' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the arrows (while a reply streams)' },
]
const events: EventDef[] = [
  { name: 'update:active', payload: 'string', description: 'The thread moved to another version (its newest leaf)' },
  { name: 'change', payload: 'string', description: 'Same, as a plain event' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MBranchNavigator</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The “‹ 2/3 ›” switch under a message with several versions (it was edited, or its reply regenerated). The arrows
        move the thread to the previous or next version, followed down to that version's newest reply; it hides itself
        while there's only one. It works on the same flat list as
        <router-link to="/components/ai/mconversationtree">MConversationTree</router-link>. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Regenerated replies"
      description="Press regenerate a few times, then step back through the versions."
      :code="`<MAiMessage :content=&quot;current.content&quot; avatar-icon=&quot;auto_awesome&quot; :actions=&quot;['copy', 'regenerate']&quot; @regenerate=&quot;regenerate&quot;>
  <template #actions>
    <MBranchNavigator v-model:active=&quot;active&quot; :nodes=&quot;nodes&quot; :node-id=&quot;active&quot; />
  </template>
</MAiMessage>`"
      :script="`import { branchFrom } from '@m3ui-vue/m3ui-vue'

function regenerate() {
  const r = branchFrom(nodes.value, active.value, { id: crypto.randomUUID(), content: await newReply() })
  nodes.value = r.nodes
  active.value = r.node.id
}`"
    >
      <div class="flex w-full max-w-xl flex-col gap-4">
        <MAiMessage role="user" content="Write a haiku about autumn" />
        <MAiMessage
          :content="current?.content"
          avatar-icon="auto_awesome"
          :actions="['copy', 'regenerate']"
          @regenerate="regenerate"
        >
          <template #actions>
            <MBranchNavigator v-model:active="active" :nodes="nodes" :node-id="active!" />
          </template>
        </MAiMessage>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MBranchNavigator" />
  </div>
</template>
