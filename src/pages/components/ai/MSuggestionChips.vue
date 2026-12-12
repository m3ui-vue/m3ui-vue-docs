<script setup lang="ts">
import { ref } from 'vue'
import { MSuggestionChips } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const suggestions = [
  { label: 'Plan a trip', value: 'Plan a three-day trip to Porto', icon: 'flight' },
  { label: 'Write a cover letter', value: 'Help me write a cover letter for a design role', icon: 'edit' },
  { label: 'Explain a concept', value: 'Explain closures in JavaScript simply', icon: 'school' },
  { label: 'Debug my code', value: 'Why does my Vue watcher fire twice?', icon: 'bug_report' },
  { label: 'Brainstorm names', value: 'Brainstorm names for a coffee shop', icon: 'lightbulb' },
  { label: 'Summarize an article', value: 'Summarize this article in five bullet points', icon: 'summarize' },
]
const chosen = ref('')

const props: PropDef[] = [
  { name: 'suggestions', type: 'PromptSuggestion[]', description: 'Strings, or { label, value?, icon? } where value is the prompt sent (default: the label)' },
  { name: 'layout', type: "'scroll' | 'wrap'", default: "'scroll'", description: 'One line that scrolls sideways, or wrapped lines' },
  { name: 'elevated', type: 'boolean', default: 'false', description: 'Elevated chips instead of outlined, for busy backgrounds' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables every chip' },
  { name: 'label', type: 'string', description: "The group's accessible name (default: the locale's 'Suggestions')" },
]
const events: EventDef[] = [{ name: 'select', payload: '(value: string, suggestion: PromptSuggestion)', description: 'A suggestion was chosen' }]
const slots: SlotDef[] = [{ name: 'chip', scope: '{ suggestion, label, index }', description: "Replaces a chip's content" }]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSuggestionChips</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Prompt suggestions as M3 suggestion chips: one line that scrolls sideways (under a composer) or wrapped onto as
        many lines as needed (on an empty chat). Choosing one emits its prompt, which can differ from the short label.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Scrolling and wrapped"
      description="Swipe or scroll the first row sideways; the second wraps. The chosen prompt shows below."
      :code="`<MSuggestionChips :suggestions=&quot;suggestions&quot; @select=&quot;(prompt) => (chosen = prompt)&quot; />
<MSuggestionChips :suggestions=&quot;suggestions&quot; layout=&quot;wrap&quot; elevated @select=&quot;(prompt) => (chosen = prompt)&quot; />`"
      :script="`import { ref } from 'vue'
import { MSuggestionChips } from '@m3ui-vue/m3ui-vue'

const chosen = ref('')
const suggestions = [
  { label: 'Plan a trip', value: 'Plan a three-day trip to Porto', icon: 'flight' },
  { label: 'Write a cover letter', value: 'Help me write a cover letter for a design role', icon: 'edit' },
  { label: 'Explain a concept', value: 'Explain closures in JavaScript simply', icon: 'school' },
  { label: 'Debug my code', value: 'Why does my Vue watcher fire twice?', icon: 'bug_report' },
  { label: 'Brainstorm names', value: 'Brainstorm names for a coffee shop', icon: 'lightbulb' },
  { label: 'Summarize an article', value: 'Summarize this article in five bullet points', icon: 'summarize' },
]`"
    >
      <div class="flex w-full max-w-xl flex-col gap-4 overflow-hidden">
        <MSuggestionChips :suggestions="suggestions" @select="(prompt) => (chosen = prompt)" />
        <MSuggestionChips :suggestions="suggestions" layout="wrap" elevated @select="(prompt) => (chosen = prompt)" />
        <p class="text-body-medium text-on-surface-variant">Prompt: {{ chosen || '—' }}</p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MSuggestionChips" />
  </div>
</template>
