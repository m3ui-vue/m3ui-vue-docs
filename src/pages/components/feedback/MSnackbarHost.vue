<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSnackbarHost, useSnackbarHost } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const snackbars = useSnackbarHost()
const lastResult = ref('')
async function archive() {
  const result = await snackbars.showSnackbar('Conversation archived', { actionLabel: 'Undo' })
  lastResult.value = result
}

const props: PropDef[] = [
  { name: 'state', type: 'SnackbarHostState', description: "The queue to show (Compose's hostState), from useSnackbarHost(). Without it the host makes its own, reached through showSnackbar() on a template ref" },
]
const events: EventDef[] = [
  { name: 'close', payload: "'action' | 'dismissed'", description: 'A snackbar closed, and how' },
]
const slots: SlotDef[] = [
  { name: '#snackbar', scope: '{ data, performAction, dismiss }', description: "Draws the snackbar yourself (Compose's SnackbarHost(snackbar = ...)). data is the shown one's { message, actionLabel, withDismissAction, duration, actionOnNewLine }. It still shows one at a time, animated, in the same place" },
]
const stateProps: PropDef[] = [
  { name: 'showSnackbar(message, options?)', type: "(message: string, options?: SnackbarOptions) => Promise<'action' | 'dismissed'>", required: true, description: 'Shows a snackbar after any already showing or waiting, and resolves with how it closed: the action pressed, or dismissed (timeout, close button, dismiss())' },
  { name: 'current', type: 'SnackbarData | null', required: true, description: "The snackbar on screen (Compose's currentSnackbarData), reactive" },
  { name: 'performAction()', type: '() => void', required: true, description: "Closes the one on screen as if its action was pressed ('action')" },
  { name: 'dismiss()', type: '() => void', required: true, description: "Closes the one on screen ('dismissed'); the next in line follows" },
  { name: 'dismissAll()', type: '() => void', required: true, description: 'Closes the one on screen and drops the waiting ones' },
]
const optionProps: PropDef[] = [
  { name: 'actionLabel', type: 'string', description: "A text button; pressing it resolves with 'action'" },
  { name: 'withDismissAction', type: 'boolean', description: 'A close (✕) button' },
  { name: 'duration', type: "'short' | 'long' | 'indefinite' | number", description: "4s, 10s, until closed, or ms. Defaults to short, or indefinite with an action (as in Compose). The time doesn't run while the pointer is over the snackbar or focus is in it" },
  { name: 'actionOnNewLine', type: 'boolean', description: 'Puts the action (and the close button) on their own line, for a long message or label' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSnackbarHost</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        M3 snackbars without <code>MScaffold</code> (Compose's <code>SnackbarHost</code> and
        <code>SnackbarHostState</code>). <code>useSnackbarHost()</code> makes a queue that any code can call
        <code>showSnackbar()</code> on; it waits for the snackbar before it and resolves with how its own closed.
        <code>MSnackbarHost</code> shows them one at a time, fading and scaling in and out, and closes each after its
        duration. Like Compose's, the host places nothing: put it where snackbars go, e.g.
        <code>class="fixed inset-x-0 bottom-0 z-300"</code>. Made at module level, one queue serves the whole app;
        made in a component, what's left is dismissed when it unmounts. <code>MScaffold</code> uses this same host, and
        takes a queue too (<code>snackbar-host-state</code>). For the colored toasts (success, warning, error) see
        <code>useToast()</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Anywhere"
      description="Press the buttons: each snackbar waits for the one before it. Undo resolves the promise with 'action'."
      :code="`<div class=&quot;relative flex h-72 w-full max-w-[480px] flex-col gap-3 overflow-hidden rounded-3xl border border-outline-variant p-4&quot;>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;archive&quot; @click=&quot;archive&quot;>Archive</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;check&quot; @click=&quot;snackbars.showSnackbar('Saved')&quot;>Short</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;notifications&quot; @click=&quot;snackbars.showSnackbar('Sync is paused', { withDismissAction: true, duration: 'long' })&quot;>With close</MButton>
  </div>
  <p class=&quot;text-body-small text-on-surface-variant&quot;>Last result: {{ lastResult || '—' }}</p>
  <MSnackbarHost :state=&quot;snackbars&quot; class=&quot;absolute inset-x-0 bottom-0&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MSnackbarHost, useSnackbarHost } from '@m3ui-vue/m3ui-vue'

// In a shared module (snackbars.ts) for one queue for the whole app
const snackbars = useSnackbarHost()
const lastResult = ref('')
async function archive() {
  const result = await snackbars.showSnackbar('Conversation archived', { actionLabel: 'Undo' })
  lastResult.value = result
}`"
    >
      <div class="relative flex h-72 w-full max-w-[480px] flex-col gap-3 overflow-hidden rounded-3xl border border-outline-variant p-4">
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="archive" @click="archive">Archive</MButton>
          <MButton variant="tonal" icon="check" @click="snackbars.showSnackbar('Saved')">Short</MButton>
          <MButton variant="tonal" icon="notifications" @click="snackbars.showSnackbar('Sync is paused', { withDismissAction: true, duration: 'long' })">With close</MButton>
        </div>
        <p class="text-body-small text-on-surface-variant">Last result: {{ lastResult || '—' }}</p>
        <MSnackbarHost :state="snackbars" class="absolute inset-x-0 bottom-0" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">useSnackbarHost()</h3>
    <PropsTable :props="stateProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">SnackbarOptions</h3>
    <PropsTable :props="optionProps" />

    <ComponentPager current="MSnackbarHost" />
  </div>
</template>
