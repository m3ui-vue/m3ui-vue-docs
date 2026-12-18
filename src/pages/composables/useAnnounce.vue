<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MButton, MCard, MDialog, MIcon, MSlider, useAnnounce } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const { announce } = useAnnounce()

// What a screen reader would hear: the shared regions, watched
const heard = ref<{ id: number; text: string; politeness: string; where: string }[]>([])
let seq = 0
let observer: MutationObserver | undefined
onMounted(() => {
  observer = new MutationObserver((records) => {
    for (const r of records) {
      const el = (r.target.nodeType === 1 ? r.target : r.target.parentElement) as HTMLElement | null
      const region = el?.closest<HTMLElement>('[data-m3-announcer]')
      const text = region?.textContent?.trim()
      if (!region || !text || r.type !== 'childList') continue
      heard.value = [
        { id: ++seq, text, politeness: region.dataset.m3Announcer!, where: region.closest('[aria-modal="true"]') ? 'inside the dialog' : 'page' },
        ...heard.value,
      ].slice(0, 6)
    }
  })
  observer.observe(document.body, { childList: true, subtree: true, characterData: true })
})
onBeforeUnmount(() => observer?.disconnect())

const volume = ref(40)
const copies = ref(0)
const dialog = ref(false)

function copy() {
  copies.value++
  announce('Link copied')
}

const code = `<script setup lang="ts">
import { useAnnounce } from '@m3ui-vue/m3ui-vue'

const { announce } = useAnnounce()

function save() {
  // …
  announce('Draft saved')
}
function lostConnection() {
  announce('Offline. Changes will sync when you reconnect', { politeness: 'assertive' })
}
function search(results: number) {
  // Cleared after 5 s, so it isn't found again when reading the page
  announce(\`\${results} results\`, { clearAfter: 5000 })
}
<\/script>`

const outsideCode = `import { announce } from '@m3ui-vue/m3ui-vue'

// Outside components too: a store, a fetch wrapper. On the server it does nothing
export async function upload(file: File) {
  await send(file)
  announce(\`\${file.name} uploaded\`)
}`

const types: TypeDef[] = [
  {
    name: 'useAnnounce() / announce(message, options?)',
    description: 'Has screen readers read message, through two live regions the whole app shares (one polite, one assertive), created on first use so they\'re already in the page when the text arrives. While a dialog is open they move into it: VoiceOver ignores everything outside an aria-modal one. The same message twice is read twice; messages closer together than 100 ms: only the last one. useAnnounce() returns { announce }',
    fields: [
      { name: 'politeness', type: "'polite' | 'assertive'", description: 'polite (default) waits for the screen reader to finish; assertive interrupts it, for errors and lost connections' },
      { name: 'clearAfter', type: 'number', description: 'Empty the region after this many ms, so the message isn\'t found again when reading the page' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useAnnounce</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Tell screen reader users what changed when nothing on the page takes their focus: a draft saved, a filter that
        left 3 results, a lost connection. One shared pair of live regions for the whole app instead of one per
        component, created ahead so the first message is read, moved into an open dialog so VoiceOver hears it there,
        and calm with fast changes: dragging a slider reads where it stopped, not every step. The library's own
        components announce through it.
      </p>
    </PageHeader>

    <ComponentDemo
      title="What a screen reader hears"
      description="Each control announces something; the log on the right shows what the shared regions said (turn on a screen reader to hear it). Drag the slider: only where it stops is read. Copy twice: read twice. The dialog's message is read from inside the dialog."
      :code="`<MSlider v-model=&quot;volume&quot; @update:model-value=&quot;(v) => announce(\`Volume \${v}%\`)&quot; />
<MButton @click=&quot;announce('Link copied')&quot;>Copy link</MButton>
<MButton @click=&quot;announce('Connection lost', { politeness: 'assertive' })&quot;>Lose connection</MButton>`"
      :script="`import { useAnnounce } from '@m3ui-vue/m3ui-vue'

const { announce } = useAnnounce()`"
    >
      <div class="flex w-full flex-col gap-4 lg:flex-row">
        <MCard variant="outlined" class="flex flex-1 flex-col gap-4 p-4">
          <div>
            <MSlider v-model="volume" :min="0" :max="100" label="Volume" @update:model-value="(v: number) => announce(`Volume ${v}%`)" />
          </div>
          <div class="flex flex-wrap gap-2">
            <MButton variant="tonal" icon="link" @click="copy">Copy link</MButton>
            <MButton variant="tonal" icon="filter_list" @click="announce('3 results', { clearAfter: 3000 })">Filter</MButton>
            <MButton variant="outlined" icon="wifi_off" @click="announce('Connection lost. Changes will sync when you reconnect', { politeness: 'assertive' })">Lose connection</MButton>
            <MButton variant="text" icon="open_in_new" @click="dialog = true">Open dialog</MButton>
          </div>
        </MCard>
        <MCard variant="filled" class="flex flex-1 flex-col gap-2 p-4">
          <p class="flex items-center gap-2 text-label-large text-on-surface-variant"><MIcon name="hearing" :size="20" /> Heard</p>
          <p v-if="!heard.length" class="text-body-medium text-on-surface-variant">Nothing yet</p>
          <TransitionGroup name="heard" tag="ul" class="flex flex-col gap-1.5">
            <li v-for="h in heard" :key="h.id" class="flex items-baseline gap-2 rounded-xl bg-surface-container-highest px-3 py-2">
              <span class="flex-1 text-body-medium text-on-surface">“{{ h.text }}”</span>
              <span class="text-label-small" :class="h.politeness === 'assertive' ? 'text-error' : 'text-on-surface-variant'">{{ h.politeness }} · {{ h.where }}</span>
            </li>
          </TransitionGroup>
        </MCard>
      </div>
      <MDialog v-model="dialog" title="Share">
        <p class="mb-4 text-body-medium text-on-surface-variant">With the dialog open, announcements are read from inside it.</p>
        <MButton variant="tonal" icon="link" @click="announce('Link copied, from the dialog')">Copy link</MButton>
        <template #actions>
          <MButton variant="text" @click="dialog = false">Close</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">In your code</h3>
    <div class="flex flex-col gap-4">
      <GuideCode label="Editor.vue" icon="code" :code="code" language="vue" />
      <GuideCode label="uploads.ts" icon="javascript" :code="outsideCode" language="typescript" />
    </div>

    <h3 class="mb-3 mt-8 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <ComponentPager current="useAnnounce" />
  </div>
</template>

<style scoped>
.heard-enter-active { transition: opacity 0.25s, transform 0.25s cubic-bezier(0.05, 0.7, 0.1, 1); }
.heard-enter-from { opacity: 0; transform: translateY(-6px); }
</style>
