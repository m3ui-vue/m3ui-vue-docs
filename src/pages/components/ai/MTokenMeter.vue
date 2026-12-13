<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MSegmentedButton, MSlider, MTokenMeter, MPromptInput } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// ── A conversation filling up ──
const limit = ref(32_000)
const limits = [
  { value: 8_000, label: '8K' },
  { value: 32_000, label: '32K' },
  { value: 200_000, label: '200K' },
]
const turns = ref(6)
const files = ref(1)
const segments = computed(() => [
  { key: 'system', tokens: 1_400 },
  { key: 'history', tokens: turns.value * 1_850 },
  { key: 'attachments', tokens: files.value * 3_200 },
  { key: 'output', tokens: 4_096 },
])

// ── Simple usage ──
const used = ref(142_000)

// ── In the composer ──
const text = ref('')
const composerSegments = computed(() => [
  { key: 'system', tokens: 900 },
  { key: 'history', tokens: 5_200 + Math.ceil(text.value.length / 4) },
  { key: 'output', tokens: 2_048 },
])

const props: PropDef[] = [
  { name: 'limit', type: 'number', description: 'The context window, in tokens' },
  { name: 'segments', type: 'TokenSegment[]', description: 'What fills it, part by part' },
  { name: 'used', type: 'number', description: 'Tokens used, when there are no segments' },
  { name: 'variant', type: "'bar' | 'ring'", default: "'bar'", description: 'An MMeterGroup with a legend, or a compact MCircleProgressBar that opens the breakdown in a rich tooltip' },
  { name: 'warnAt', type: 'number', default: '0.8', description: 'The share (0–1) from which it warns in the error color' },
  { name: 'label', type: 'string', description: 'A title above the bar; the ring\'s accessible name and tooltip title' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'sm'", description: 'The bar\'s thickness' },
  { name: 'legend', type: 'boolean', default: 'true', description: 'The bar\'s legend (with segments)' },
  { name: 'ringSize', type: 'number', default: '24', description: 'Ring diameter in px' },
  { name: 'locale', type: 'string', default: 'app locale', description: 'BCP-47 language for the compact numbers' },
]
const slots: SlotDef[] = [
  { name: 'summary', scope: '{ used, limit, ratio, state }', description: 'Replaces the bar\'s "used of limit" text (state: ok, warn, over)' },
]
const types: TypeDef[] = [
  {
    name: 'TokenSegment',
    fields: [
      { name: 'tokens', type: 'number', required: true, description: 'Tokens it takes' },
      { name: 'key', type: "'system' | 'history' | 'attachments' | 'output' | string", description: 'The built-in keys bring their own label and color (secondary, primary, tertiary, outline)' },
      { name: 'label', type: 'string', description: 'The name shown (needed for your own keys)' },
      { name: 'color', type: 'string', description: 'An M3 color role or any CSS color' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTokenMeter</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        How full a model's context window is: the system prompt, the conversation so far, attachments and the room kept
        for the reply, each in its own color. Past 80% (<code>warnAt</code>) it turns to the error color and warns; past
        the limit it says by how much. Numbers are compact and localized. The bar is an
        <router-link to="/components/data-display/mmetergroup">MMeterGroup</router-link>; the ring, for a composer's
        toolbar, opens the breakdown on hover, focus or tap. Not an M3 component; built from M3 parts.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A conversation filling up"
      description="Add turns and files, or pick a smaller model: the meter turns to the error color near the limit and counts the overflow past it. Hover or tap the ring for its breakdown."
      :code="`<MTokenMeter :limit=&quot;limit&quot; :segments=&quot;segments&quot; label=&quot;Context window&quot; />
<MTokenMeter :limit=&quot;limit&quot; :segments=&quot;segments&quot; variant=&quot;ring&quot; label=&quot;Context window&quot; />`"
      :script="`const segments = computed(() => [
  { key: 'system', tokens: 1_400 },
  { key: 'history', tokens: turns.value * 1_850 },
  { key: 'attachments', tokens: files.value * 3_200 },
  { key: 'output', tokens: 4_096 }, // room kept for the reply
])`"
    >
      <div class="flex w-full max-w-xl flex-col gap-5">
        <div class="flex flex-wrap items-center gap-3">
          <MSegmentedButton v-model="limit" :options="limits" density="compact" />
          <span class="flex-1" />
          <MTokenMeter :limit="limit" :segments="segments" variant="ring" label="Context window" />
        </div>
        <MTokenMeter :limit="limit" :segments="segments" label="Context window" />
        <div class="flex flex-wrap items-center gap-2">
          <MButton variant="tonal" icon="add_comment" @click="turns++">Add a turn</MButton>
          <MButton variant="tonal" icon="attach_file" @click="files++">Attach a file</MButton>
          <MButton variant="text" icon="cleaning_services" @click="turns = 1; files = 0">Clear</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Just a number"
      description="Without segments, pass used: one bar and the same warning."
      :code="`<MTokenMeter :limit=&quot;200_000&quot; :used=&quot;used&quot; size=&quot;md&quot; label=&quot;Project memory&quot; />`"
    >
      <div class="flex w-full max-w-xl flex-col gap-4">
        <MTokenMeter :limit="200_000" :used="used" size="md" label="Project memory" />
        <MSlider v-model="used" :min="0" :max="240_000" :step="1000" label="Tokens used" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="In the composer"
      description="The ring in MPromptInput's #actions slot; it grows as you type."
      :code="`<MPromptInput v-model=&quot;text&quot;>
  <template #actions>
    <MTokenMeter :limit=&quot;8_000&quot; :segments=&quot;segments&quot; variant=&quot;ring&quot; label=&quot;Context window&quot; />
  </template>
</MPromptInput>`"
    >
      <div class="w-full max-w-2xl">
        <MPromptInput v-model="text" placeholder="Type something long…" :clear-on-send="false">
          <template #actions>
            <MTokenMeter :limit="8_000" :segments="composerSegments" variant="ring" label="Context window" />
          </template>
        </MPromptInput>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MTokenMeter" />
  </div>
</template>
