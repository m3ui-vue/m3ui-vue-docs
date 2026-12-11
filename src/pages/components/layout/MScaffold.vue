<script setup lang="ts">
import { ref } from 'vue'
import { MScaffold, MTopAppBar, MNavigationBar, MFab, MListItem, MSegmentedButton, MButton, MIconButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const props: PropDef[] = [
  { name: 'fabPosition', type: "'start' | 'center' | 'end' | 'end-overlay'", default: "'end'", description: 'Where the FAB sits: at the start, center or end, 16dp above the bottom bar, or end-overlay, over the bottom bar (16dp from the bottom)' },
  { name: 'snackbarPlacement', type: "'above-fab' | 'above-bar'", default: "'above-fab'", description: "Where snackbars show. above-fab (Compose's Scaffold): on top of the FAB, or of the bottom bar without a FAB, never covering the bar, and the FAB stays put. above-bar (Gmail): just above the bottom bar, and the FAB moves up out of their way" },
  { name: 'safeArea', type: 'boolean', default: 'true', description: "Keeps the content, the FAB and the snackbar clear of the device's safe areas (notch, gesture bar, rounded corners), as Compose's contentWindowInsets does: the content is padded on both sides, and at the top / bottom only where no top / bottom bar handles the inset itself" },
  { name: 'snackbarHostState', type: 'SnackbarHostState', description: "A snackbar queue from useSnackbarHost() (Compose's Scaffold(snackbarHost = { SnackbarHost(hostState) })): any code can call its showSnackbar() and the scaffold shows them in its place. Without it the scaffold has its own queue, reached through showSnackbar() on a template ref. See MSnackbarHost for snackbars without a scaffold" },
]
const events: EventDef[] = [
  { name: 'snackbar', payload: "'action' | 'dismissed'", description: 'A snackbar closed, and how' },
]
const slots: SlotDef[] = [
  { name: '#topBar', scope: '{ scrollTarget }', description: 'The top app bar. Pass scrollTarget to MTopAppBar\'s scroll-target so its scroll-behavior follows the content' },
  { name: '#default', scope: '{ scrollTarget }', description: 'The content. It scrolls on its own between the bars' },
  { name: '#bottomBar', description: 'A navigation bar, bottom app bar or toolbar' },
  { name: '#fab', description: 'The floating action button' },
  { name: '#snackbar', scope: '{ data, performAction, dismiss }', description: "Draws the snackbar yourself (Compose's SnackbarHost(snackbar = ...)). data is the shown one's { message, actionLabel, withDismissAction, duration, actionOnNewLine }; call performAction() or dismiss() to close it. It still shows one at a time, animated, in the same place" },
]
const types: TypeDef[] = [
  {
    name: 'Template ref',
    fields: [
      { name: 'showSnackbar(message, options?)', type: "(message: string, options?: ScaffoldSnackbarOptions) => Promise<'action' | 'dismissed'>", required: true, description: 'Shows a snackbar (after any already showing) above the FAB, or above the bottom bar with snackbar-placement="above-bar", and resolves with how it closed' },
      { name: 'dismissSnackbar()', type: '() => void', required: true, description: 'Closes the snackbar on screen' },
    ],
  },
  {
    name: 'ScaffoldSnackbarOptions',
    fields: [
      { name: 'actionLabel', type: 'string', description: 'A text button; pressing it resolves with \'action\'' },
      { name: 'withDismissAction', type: 'boolean', description: 'A close (✕) button' },
      { name: 'duration', type: "'short' | 'long' | 'indefinite' | number", description: "4s, 10s, until closed, or ms. Defaults to short, or indefinite with an action (as in Compose). The time doesn't run while the pointer is over the snackbar or focus is in it" },
      { name: 'actionOnNewLine', type: 'boolean', description: 'Puts the action (and the close button) on their own line under the message, for a long message or action label' },
    ],
  },
]

// Inbox demo
const tab = ref('inbox')
const fabPosition = ref<'start' | 'center' | 'end' | 'end-overlay'>('end')
const snackbarPlacement = ref<'above-fab' | 'above-bar'>('above-fab')
const scaffold = ref<InstanceType<typeof MScaffold>>()
const lastResult = ref('')
const mails = ref(Array.from({ length: 24 }, (_, i) => ({ id: i, from: ['Ana Torres', 'Luis Gómez', 'Marta Ruiz', 'Sofía Lima'][i % 4]!, subject: ['Design review', 'Release notes', 'Dinner on Saturday?', 'Roadmap Q4'][i % 4]! })))
async function archive(id: number) {
  const index = mails.value.findIndex((m) => m.id === id)
  const [mail] = mails.value.splice(index, 1)
  const result = await scaffold.value!.showSnackbar('Conversation archived', { actionLabel: 'Undo', duration: 'short' })
  lastResult.value = result
  if (result === 'action' && mail) mails.value.splice(index, 0, mail)
}
const navItems = [
  { value: 'inbox', label: 'Inbox', icon: 'inbox' },
  { value: 'chat', label: 'Chat', icon: 'chat_bubble', badge: 3 },
  { value: 'meet', label: 'Meet', icon: 'videocam' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MScaffold</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3's app frame, a port of Compose's <code>Scaffold</code>: a top app bar, the content scrolling
        between the bars, a bottom bar, a floating action button 16dp above it, and a snackbar host that shows
        snackbars one at a time on top of the FAB, as Compose places them (or, with
        <code>snackbar-placement="above-bar"</code>, just above the bottom bar with the FAB moving up out of their way,
        as Gmail does), and tells you whether the user pressed their action. Without a bottom bar, the FAB and the
        snackbar keep clear of the phone's gesture bar. The scrolling
        element goes to the top bar slot, so an <code>MTopAppBar</code> can hide or change color as the content scrolls.
        It has no size of its own: give it one (<code>h-dvh</code> for a whole app). <code>MAppLayout</code> is the
        other app shell, with a navigation drawer; this one follows Compose's placement and snackbars.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Inbox"
      description="Scroll the list: the top bar hides and comes back (enter-always). Press the archive button on a row: the snackbar shows on top of the FAB, which stays put (Above bar: just above the bottom bar, and the FAB moves up out of its way); Undo brings the row back. Try the FAB positions."
      :code="`<div class=&quot;flex w-full flex-col items-center gap-4&quot;>
  <MSegmentedButton
    v-model=&quot;fabPosition&quot;
    density=&quot;compact&quot;
    :options=&quot;[{ value: 'start', label: 'Start' }, { value: 'center', label: 'Center' }, { value: 'end', label: 'End' }, { value: 'end-overlay', label: 'Overlay' }]&quot;
  />
  <MSegmentedButton
    v-model=&quot;snackbarPlacement&quot;
    density=&quot;compact&quot;
    :options=&quot;[{ value: 'above-fab', label: 'Above FAB' }, { value: 'above-bar', label: 'Above bar' }]&quot;
  />
  <MScaffold ref=&quot;scaffold&quot; :fab-position=&quot;fabPosition&quot; :snackbar-placement=&quot;snackbarPlacement&quot; class=&quot;h-[600px] w-full max-w-[400px] rounded-3xl border border-outline-variant&quot;>
    <template #topBar=&quot;{ scrollTarget }&quot;>
      <MTopAppBar title=&quot;Inbox&quot; navigation-icon=&quot;menu&quot; scroll-behavior=&quot;enter-always&quot; :scroll-target=&quot;scrollTarget&quot; />
    </template>
    <div class=&quot;pb-24&quot;>
      <MListItem v-for=&quot;m in mails&quot; :key=&quot;m.id&quot; :title=&quot;m.from&quot; :subtitle=&quot;m.subject&quot; :avatar-name=&quot;m.from&quot;>
        <template #trailing>
          <MIconButton icon=&quot;archive&quot; label=&quot;Archive&quot; @click=&quot;archive(m.id)&quot; />
        </template>
      </MListItem>
    </div>
    <template #bottomBar>
      <MNavigationBar v-model=&quot;tab&quot; :items=&quot;navItems&quot; />
    </template>
    <template #fab>
      <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; />
    </template>
  </MScaffold>
  <p class=&quot;text-body-small text-on-surface-variant&quot;>Last snackbar: {{ lastResult || '—' }}</p>
  <div class=&quot;flex flex-wrap justify-center gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;notifications&quot; @click=&quot;scaffold?.showSnackbar('Sync is paused', { withDismissAction: true, duration: 'long' })&quot;>A long one with a close button</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;wrap_text&quot; @click=&quot;scaffold?.showSnackbar('Your photos could not be backed up because your storage is full', { actionLabel: 'Manage storage', withDismissAction: true, actionOnNewLine: true })&quot;>Action on a new line</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MScaffold, MTopAppBar, MNavigationBar, MFab, MListItem, MSegmentedButton, MButton, MIconButton } from '@m3ui-vue/m3ui-vue'

// Inbox demo
const tab = ref('inbox')
const fabPosition = ref<'start' | 'center' | 'end' | 'end-overlay'>('end')
const snackbarPlacement = ref<'above-fab' | 'above-bar'>('above-fab')
const scaffold = ref<InstanceType<typeof MScaffold>>()
const lastResult = ref('')
const mails = ref(Array.from({ length: 24 }, (_, i) => ({ id: i, from: ['Ana Torres', 'Luis Gómez', 'Marta Ruiz', 'Sofía Lima'][i % 4]!, subject: ['Design review', 'Release notes', 'Dinner on Saturday?', 'Roadmap Q4'][i % 4]! })))
async function archive(id: number) {
  const index = mails.value.findIndex((m) => m.id === id)
  const [mail] = mails.value.splice(index, 1)
  const result = await scaffold.value!.showSnackbar('Conversation archived', { actionLabel: 'Undo', duration: 'short' })
  lastResult.value = result
  if (result === 'action' &amp;&amp; mail) mails.value.splice(index, 0, mail)
}
const navItems = [
  { value: 'inbox', label: 'Inbox', icon: 'inbox' },
  { value: 'chat', label: 'Chat', icon: 'chat_bubble', badge: 3 },
  { value: 'meet', label: 'Meet', icon: 'videocam' },
]`"
    >
      <div class="flex w-full flex-col items-center gap-4">
        <MSegmentedButton
          v-model="fabPosition"
          density="compact"
          :options="[{ value: 'start', label: 'Start' }, { value: 'center', label: 'Center' }, { value: 'end', label: 'End' }, { value: 'end-overlay', label: 'Overlay' }]"
        />
        <MSegmentedButton
          v-model="snackbarPlacement"
          density="compact"
          :options="[{ value: 'above-fab', label: 'Above FAB' }, { value: 'above-bar', label: 'Above bar' }]"
        />
        <MScaffold ref="scaffold" :fab-position="fabPosition" :snackbar-placement="snackbarPlacement" class="h-[600px] w-full max-w-[400px] rounded-3xl border border-outline-variant">
          <template #topBar="{ scrollTarget }">
            <MTopAppBar title="Inbox" navigation-icon="menu" scroll-behavior="enter-always" :scroll-target="scrollTarget" />
          </template>
          <div class="pb-24">
            <MListItem v-for="m in mails" :key="m.id" :title="m.from" :subtitle="m.subject" :avatar-name="m.from">
              <template #trailing>
                <MIconButton icon="archive" label="Archive" @click="archive(m.id)" />
              </template>
            </MListItem>
          </div>
          <template #bottomBar>
            <MNavigationBar v-model="tab" :items="navItems" />
          </template>
          <template #fab>
            <MFab icon="edit" label="Compose" />
          </template>
        </MScaffold>
        <p class="text-body-small text-on-surface-variant">Last snackbar: {{ lastResult || '—' }}</p>
        <div class="flex flex-wrap justify-center gap-2">
          <MButton variant="tonal" icon="notifications" @click="scaffold?.showSnackbar('Sync is paused', { withDismissAction: true, duration: 'long' })">A long one with a close button</MButton>
          <MButton variant="tonal" icon="wrap_text" @click="scaffold?.showSnackbar('Your photos could not be backed up because your storage is full', { actionLabel: 'Manage storage', withDismissAction: true, actionOnNewLine: true })">Action on a new line</MButton>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MScaffold" />
  </div>
</template>
