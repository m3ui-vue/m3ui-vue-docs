<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, MToolCallCard } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const status = ref<'running' | 'done' | 'error'>('done')
const result = ref<unknown>({ hits: 3, top: { title: 'Material 3 color roles', url: 'https://m3.material.io/styles/color/roles' } })
let timer: ReturnType<typeof setTimeout> | undefined
function run(fail: boolean) {
  clearTimeout(timer)
  status.value = 'running'
  result.value = undefined
  timer = setTimeout(() => {
    status.value = fail ? 'error' : 'done'
    result.value = fail ? undefined : { hits: 3, top: { title: 'Material 3 color roles', url: 'https://m3.material.io/styles/color/roles' } }
  }, 1800)
}
onBeforeUnmount(() => clearTimeout(timer))

const props: PropDef[] = [
  { name: 'name', type: 'string', description: 'The tool\'s name (search_web)' },
  { name: 'title', type: 'string', description: 'A readable title instead of "Running {name}" / "Ran {name}" / "{name} failed"' },
  { name: 'status', type: "'running' | 'done' | 'error'", default: "'done'", description: 'A spinner, a check or an error icon' },
  { name: 'duration', type: 'number', description: 'How long it took, in ms. Unset: measured while status is running' },
  { name: 'args', type: 'unknown', description: 'The arguments: an object or array shows as a JSON tree, a string as text' },
  { name: 'result', type: 'unknown', description: 'What it returned, shown the same way' },
  { name: 'error', type: 'string', description: 'Why it failed, shown in the body' },
  { name: 'expandDepth', type: 'number', default: '1', description: 'Levels of the JSON trees expanded at first' },
  { name: 'open (v-model)', type: 'boolean', default: 'false', description: 'Open or collapsed' },
]
const events: EventDef[] = [{ name: 'update:open', payload: 'boolean', description: 'Opened or collapsed' }]
const slots: SlotDef[] = [
  { name: 'args', scope: '{ args }', description: 'Replaces the arguments view' },
  { name: 'result', scope: '{ result }', description: 'Replaces the result view (a table, a preview…)' },
  { name: 'default', description: 'Extra content at the end of the body' },
  { name: 'icon', scope: '{ status }', description: 'Replaces the status icon' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MToolCallCard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A tool call an AI agent made, on a collapsible card: its name, a spinner while it runs, a check or an error icon
        after, and how long it took. Open it for the arguments and the result, shown as
        <router-link to="/components/editors/mjsonviewer">MJsonViewer</router-link> trees (strings as plain text), or
        your own views through slots. Not an M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Running, done, failed"
      description="Run the call (it takes about two seconds) or make it fail. Open the card for the arguments and the result."
      :code="`<MToolCallCard
  name=&quot;search_docs&quot;
  :status=&quot;status&quot;
  :args=&quot;{ query: 'color roles', limit: 3 }&quot;
  :result=&quot;result&quot;
  :error=&quot;status === 'error' ? 'The search service timed out after 10 s' : undefined&quot;
/>
<MToolCallCard name=&quot;read_file&quot; title=&quot;Read README.md&quot; :duration=&quot;240&quot; :args=&quot;{ path: 'README.md' }&quot; result=&quot;# m3ui-vue&#10;Material Design 3 for Vue…&quot; />`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-3">
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="play_arrow" :disabled="status === 'running'" @click="run(false)">Run</MButton>
          <MButton variant="text" icon="error" :disabled="status === 'running'" @click="run(true)">Fail</MButton>
        </div>
        <MToolCallCard
          name="search_docs"
          :status="status"
          :args="{ query: 'color roles', limit: 3 }"
          :result="result"
          :error="status === 'error' ? 'The search service timed out after 10 s' : undefined"
        />
        <MToolCallCard name="read_file" title="Read README.md" :duration="240" :args="{ path: 'README.md' }" :result="'# m3ui-vue\nMaterial Design 3 for Vue…'" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MToolCallCard" />
  </div>
</template>
