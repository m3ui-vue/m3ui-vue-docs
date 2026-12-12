<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, MThinking } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const reasoning =
  'The user asks for a weekend plan in Porto. Saturday: Ribeira and a boat ride under the six bridges. Sunday is forecast to rain, so museums: Serralves in the morning, then the Bolhão market for lunch. Keep walking distances short.'
const status = ref<'running' | 'done'>('done')
const content = ref(reasoning)
const open = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
function think() {
  clearTimeout(timer)
  status.value = 'running'
  content.value = ''
  const words = reasoning.split(' ')
  let i = 0
  const step = () => {
    i++
    content.value = words.slice(0, i).join(' ')
    if (i < words.length) timer = setTimeout(step, 90 + Math.random() * 120)
    else timer = setTimeout(() => (status.value = 'done'), 500)
  }
  step()
}
onBeforeUnmount(() => clearTimeout(timer))

const props: PropDef[] = [
  { name: 'status', type: "'running' | 'done'", default: "'done'", description: 'Still reasoning (the label shimmers), or finished' },
  { name: 'content', type: 'string', default: "''", description: 'The reasoning text, or use the default slot. With neither, the header doesn\'t open' },
  { name: 'duration', type: 'number', description: 'How long it took, in ms. Unset: measured while status is running' },
  { name: 'label', type: 'string', description: 'Replaces "Thinking…" / "Thought for {duration}"' },
  { name: 'icon', type: 'string', default: "'lightbulb'", description: 'Material Symbol before the label; empty for none' },
  { name: 'open (v-model)', type: 'boolean', default: 'false', description: 'Open or collapsed' },
]
const events: EventDef[] = [{ name: 'update:open', payload: 'boolean', description: 'Opened or collapsed' }]
const slots: SlotDef[] = [
  { name: 'default', description: 'The reasoning, instead of the content text' },
  { name: 'icon', description: 'Replaces the leading icon' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MThinking</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A model's reasoning collapsed to one line: "Thinking…" with a shimmer while it runs, "Thought for 12s" once it's
        done, opening to the reasoning text. The time is measured from when <code>status</code> turns
        <code>running</code> until it changes, or comes from <code>duration</code>. Labels come from the locale. Not an
        M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Thinking, then done"
      description="Start it and open the header to watch the reasoning stream in; once it's done the label says how long it took."
      :code="`<MThinking v-model:open=&quot;open&quot; :status=&quot;status&quot; :content=&quot;content&quot; />
<MThinking :duration=&quot;83000&quot; content=&quot;Given duration: no timing needed.&quot; />`"
      :script="`import { ref } from 'vue'
import { MThinking } from '@m3ui-vue/m3ui-vue'

const status = ref<'running' | 'done'>('running')
const content = ref('')
const open = ref(false)
// append reasoning chunks to content, then status.value = 'done'`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <MButton variant="tonal" icon="psychology" class="self-start" :disabled="status === 'running'" @click="think">Think</MButton>
        <MThinking v-model:open="open" :status="status" :content="content" />
        <MThinking :duration="83000" content="Given duration: no timing needed." />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MThinking" />
  </div>
</template>
