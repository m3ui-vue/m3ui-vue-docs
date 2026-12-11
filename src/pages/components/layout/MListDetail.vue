<script setup lang="ts">
import { computed, ref } from 'vue'
import { MListDetail, MListItem, MIconButton, MIcon, MAvatar, MSwitch, MChip, MDivider, MCheckbox } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import AdaptiveFrame from '@/components/demos/AdaptiveFrame.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const ldProps: PropDef[] = [
  { name: 'showDetail', type: 'boolean', default: 'false', description: 'Whether the detail is the current destination (v-model:showDetail). With one pane it decides which pane shows; with two, both always show' },
  { name: 'listWidth', type: 'string', description: "List pane width with two panes. Defaults to M3's 360px, 412px from the large width class (1200px). With resizable, the width before the first resize" },
  { name: 'showExtra', type: 'boolean', default: 'false', description: "Whether the extra pane (#extra) is open (v-model:showExtra). From 1200px it's always shown beside the list and detail, open or not (Compose expands it whenever a partition is free); at 840px, open, it takes the list's place; on one pane it takes the whole space (ListDetailPaneScaffold's extra pane)" },
  { name: 'extraWidth', type: 'string', description: "Extra pane width beside the others. Defaults to M3's 360px, 412px from 1200px" },
  { name: 'resizable', type: 'boolean', default: 'false', description: "With exactly two panes shown, a drag handle between them resizes the first one: the list, or the detail when the extra pane took the list's place (M3's pane expansion). No handle with three panes. On release a fling coasts on, then settles to the anchor closest to where it would stop (Compose's PaneExpansionState); without a fling, the closest anchor. The handle's touch target is 48px wide. A tap or Enter on the handle goes to the next anchor along the layout (Compose's nextAnchor), after the last one back to the first; arrow keys step through the anchors, Home/End jump to the ends. The handle is announced as Compose's: 'Pane expansion drag handle', with the anchor it settled to ('Current pane split, 50 percent') and where a tap takes it ('Change pane split to …')" },
  { name: 'anchors', type: "PaneAnchor[]", default: "[0, 360, 412, '50%', '100%']", description: "Where a resize settles. Numbers and 'NN%' are list widths, in px or as a percentage of the space: 0 hides the list and '100%' the detail (the handle stays, to bring them back). Objects are Compose's PaneExpansionAnchor kinds, positions of the handle from the start edge (where the list ends): { proportion: 0.3 } of the width, { fromStart: 240 } or { fromEnd: 240 } px" },
  { name: 'resizeKey', type: 'string', description: 'Remembers the resized width in localStorage under this key. Without it, a resize lasts until the page reloads, as M3 suggests for supporting panes' },
  { name: 'detailAdapt', type: "'hide' | 'levitate'", default: "'hide'", description: "One pane, detail open: 'hide' shows the detail instead of the list; 'levitate' floats it over the list (M3's levitate adapt strategy), fading in. With two panes it sits beside the list as usual" },
  { name: 'extraAdapt', type: "'hide' | 'levitate'", default: "'hide'", description: "One pane, extra pane open: 'hide' shows it instead of the others; 'levitate' floats it over them" },
  { name: 'levitateAlign', type: "'center' | 'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'", default: "'center'", description: 'Where a levitated pane sits in the layout. start/end follow the text direction' },
  { name: 'levitateScrim', type: 'boolean', default: 'true', description: 'A scrim behind a levitated pane: blocks the panes under it, keeps focus in the levitated one and dismisses it on click. Escape dismisses it either way' },
  { name: 'levitateWidth', type: 'string', default: "'360px'", description: "Levitated pane width, capped to the layout (M3's default preferred pane width)" },
  { name: 'levitateHeight', type: 'string', default: "'420px'", description: "Levitated pane height, capped to the layout (M3's default preferred pane height). '50%' with levitateAlign='bottom' and a '100%' width makes it a sheet" },
  { name: 'detailLevitateWhen', type: "'single-pane' | 'always'", default: "'single-pane'", description: "With detailAdapt='levitate', when the detail floats: only with one pane (Compose's onlyIfSinglePane), or with two panes too ('always'): then it stays hidden until it's opened, the extra pane takes the partition it leaves and the list fills the rest" },
  { name: 'extraLevitateWhen', type: "'single-pane' | 'always'", default: "'single-pane'", description: "With extraAdapt='levitate', when the extra pane floats: only with one pane, or with two panes too ('always')" },
  { name: 'levitateResize', type: "'top' | 'bottom' | 'start' | 'end'", description: "Lets the user resize a levitated pane by dragging (M3's drag to resize): the edge that stays put. top/bottom resize its height, start/end its width, from 48px up to the layout. A click on the handle (or Enter) goes expanded, collapsed, then back to its size" },
  { name: 'levitateMinSize', type: 'number', default: '48', description: 'Smallest size of a resized levitated pane, in px' },
  { name: 'levitateMaxSize', type: 'number', description: 'Largest size of a resized levitated pane, in px. Never more than the layout' },
  { name: 'levitateHandle', type: 'boolean', default: 'true', description: 'With levitateResize, a drag handle row at the top of the pane. false makes the whole pane drag (outside its controls) and a click on it resize' },
  { name: 'levitateLabel', type: 'string', description: "Accessible name of the levitated pane (a region). Defaults to M3's pane titles: 'Primary pane' for the detail, 'Tertiary pane' for the extra pane" },
]
const ldEvents: EventDef[] = [
  { name: 'update:showDetail', payload: 'boolean', description: 'Emitted with false when the detail slot calls back(), or a levitated detail is dismissed (scrim, Escape)' },
  { name: 'update:showExtra', payload: 'boolean', description: 'Emitted with false when the extra slot calls close(), or a levitated extra pane is dismissed (scrim, Escape)' },
  { name: 'resize', payload: 'PaneAnchor', description: 'Emitted with the anchor a resize settled to' },
]
const ldSlots: SlotDef[] = [
  { name: 'list', scope: '{ twoPane }', description: 'The list pane. Scrolls on its own and keeps its scroll position while the detail is open' },
  { name: 'detail', scope: '{ twoPane, back, levitated }', description: 'The detail pane. back() returns to the list; show a back button only when !twoPane. levitated is true while it floats over the list' },
  { name: 'extra', scope: '{ twoPane, close, levitated }', description: 'Optional third pane with supplementary content (tasks, a mini calendar…): always shown from 1200px, otherwise while showExtra is true. close() hides it' },
  { name: 'levitate-handle', scope: '{ state }', description: "The look of a resizable levitated pane's drag handle (default: a 32×4px pill); the row around it still drags and clicks. state is 'default', 'dragged', 'expanded' or 'collapsed'" },
]

// Inbox
const mails = [
  { id: 1, from: 'Ana Torres', subject: 'Design review moved to Thursday', preview: 'Hi team, the design review for the checkout flow is moving to Thursday at 10:00…', time: '9:41', unread: true, label: 'Work',
    body: 'Hi team,\n\nThe design review for the checkout flow is moving to Thursday at 10:00, since half of us are at the offsite on Wednesday.\n\nPlease bring the latest prototypes and any open questions about the payment step. I\'ll send the agenda tomorrow.\n\nThanks,\nAna' },
  { id: 2, from: 'Luis Gómez', subject: 'Release notes draft', preview: 'Here is the draft for 2.4. Can you check the part about the new filters?', time: '8:15', unread: true, label: 'Work',
    body: 'Here is the draft for 2.4. Can you check the part about the new filters? I\'m not sure the wording about saved searches is clear enough for people who never used them.\n\nLuis' },
  { id: 3, from: 'Airline', subject: 'Your boarding pass for MAD → LIS', preview: 'Check-in is open. Your seat is 14C, boarding starts at 07:20.', time: 'Yesterday', unread: false, label: 'Travel',
    body: 'Check-in is open for your flight from Madrid to Lisbon.\n\nSeat: 14C\nBoarding: 07:20, gate K42\n\nHave a good trip!' },
  { id: 4, from: 'Marta Ruiz', subject: 'Dinner on Saturday?', preview: 'We were thinking of trying the new place near the park. Are you in?', time: 'Mon', unread: false, label: 'Personal',
    body: 'We were thinking of trying the new place near the park on Saturday around 21:00. Are you in? Bring Pablo if he\'s around.' },
  { id: 5, from: 'Bank', subject: 'Your monthly statement is ready', preview: 'Your statement for September is now available in the app.', time: 'Oct 1', unread: false, label: 'Finance',
    body: 'Your statement for September is now available in the app and online banking.' },
  { id: 6, from: 'Sofía Lima', subject: 'Roadmap Q4', preview: 'I put together a first version of the roadmap, feedback welcome before Friday.', time: 'Sep 29', unread: false, label: 'Work',
    body: 'I put together a first version of the Q4 roadmap. Feedback welcome before Friday, especially on the mobile items.' },
]
const selectedMail = ref<number | null>(1)
const mailOpen = ref(false)
const tasksOpen = ref(false)
const tasks = ref([
  { id: 1, text: 'Send the checkout prototypes', done: false },
  { id: 2, text: 'Review the 2.4 release notes', done: true },
  { id: 3, text: 'Book the airport taxi', done: false },
  { id: 4, text: 'Reply about Saturday dinner', done: false },
])
const readIds = ref(new Set<number>())
const mail = computed(() => mails.find((m) => m.id === selectedMail.value))
function openMail(id: number) {
  selectedMail.value = id
  mailOpen.value = true
  readIds.value = new Set(readIds.value).add(id)
}

const inboxCode = `<MListDetail v-model:show-detail="mailOpen" v-model:show-extra="tasksOpen" resizable resize-key="docs-inbox" class="h-full bg-surface-container">
  <template #list="{ twoPane }">
    <div class="flex h-full flex-col bg-surface-container">
      <div class="flex items-center gap-2 px-4 pt-4 pb-2">
        <span class="flex-1 text-title-large text-on-surface">Inbox</span>
        <MIconButton icon="search" label="Search" />
      </div>
      <div class="flex-1 px-2 pb-2">
        <div
          v-for="m in mails"
          :key="m.id"
          class="mb-1 cursor-pointer rounded-xl px-3 py-3 transition-colors"
          :class="twoPane && m.id === selectedMail ? 'bg-secondary-container' : 'bg-surface-container-lowest hover:bg-surface-container-high'"
          @click="openMail(m.id)"
        >
          <div class="flex items-start gap-3">
            <MAvatar :name="m.from" :size="40" />
            <div class="min-w-0 flex-1">
              <div class="flex items-baseline gap-2">
                <span
                  class="flex-1 truncate text-body-large"
                  :class="m.unread && !readIds.has(m.id) ? 'font-semibold text-on-surface' : 'text-on-surface-variant'"
                >{{ m.from }}</span>
                <span class="shrink-0 text-label-small text-on-surface-variant">{{ m.time }}</span>
              </div>
              <p class="truncate text-body-medium text-on-surface">{{ m.subject }}</p>
              <p class="truncate text-body-small text-on-surface-variant">{{ m.preview }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  <template #detail="{ twoPane, back }">
    <div v-if="mail" class="@container flex flex-col bg-surface-container-lowest" :class="twoPane ? 'my-2 me-2 min-h-[calc(100%-1rem)] rounded-2xl' : 'min-h-full'">
      <div class="flex h-16 shrink-0 items-center gap-1 px-1">
        <MIconButton v-if="!twoPane" icon="arrow_back" label="Back" @click="back" />
        <span class="flex-1" />
        <MIconButton v-model:checked="tasksOpen" icon="task_alt" label="Tasks" />
        <MIconButton icon="archive" label="Archive" />
        <MIconButton icon="delete" label="Delete" />
        <MIconButton icon="more_vert" label="More" />
      </div>
      <div class="px-4 pt-2 pb-8 @lg:px-6">
        <h2 class="mb-4 text-headline-small text-on-surface">{{ mail.subject }}</h2>
        <MChip class="mb-6">{{ mail.label }}</MChip>
        <div class="mb-8 flex items-center gap-3">
          <MAvatar :name="mail.from" :size="40" />
          <div class="min-w-0 flex-1">
            <p class="text-title-small text-on-surface">{{ mail.from }}</p>
            <p class="text-body-small text-on-surface-variant">to me · {{ mail.time }}</p>
          </div>
          <MIconButton icon="reply" label="Reply" variant="tonal" />
        </div>
        <p class="whitespace-pre-line text-body-large text-on-surface">{{ mail.body }}</p>
      </div>
    </div>
  </template>
  <template #extra="{ twoPane, close }">
    <div class="flex flex-col bg-surface-container-lowest" :class="twoPane ? 'my-2 me-2 min-h-[calc(100%-1rem)] rounded-2xl' : 'min-h-full'">
      <div class="flex h-16 shrink-0 items-center gap-1 ps-4 pe-1">
        <span class="flex-1 text-title-large text-on-surface">Tasks</span>
        <MIconButton icon="close" label="Close" @click="close" />
      </div>
      <div class="px-2 pb-4">
        <MCheckbox v-for="t in tasks" :key="t.id" v-model="t.done" :label="t.text" class="px-2 py-1" />
      </div>
    </div>
  </template>
</MListDetail>`

// Settings
const sections = [
  { id: 'notifications', label: 'Notifications', icon: 'notifications', desc: 'Push, email, sounds' },
  { id: 'privacy', label: 'Privacy', icon: 'lock', desc: 'Profile visibility, data' },
  { id: 'display', label: 'Display', icon: 'brightness_6', desc: 'Theme, text size' },
  { id: 'storage', label: 'Storage', icon: 'storage', desc: '12.4 GB of 64 GB used' },
]
const section = ref('notifications')
const settingsOpen = ref(false)
const prefs = ref<Record<string, boolean>>({
  push: true, email: false, sounds: true, digest: true,
  publicProfile: false, activity: true, analytics: false,
  dark: false, largeText: false, reduceMotion: false,
  autoClean: true, offline: false,
})
const sectionPrefs: Record<string, { key: string; label: string; hint: string }[]> = {
  notifications: [
    { key: 'push', label: 'Push notifications', hint: 'Messages and mentions' },
    { key: 'email', label: 'Email notifications', hint: 'A copy of every notification' },
    { key: 'sounds', label: 'Sounds', hint: 'Play a sound for new messages' },
    { key: 'digest', label: 'Weekly digest', hint: 'A summary every Monday' },
  ],
  privacy: [
    { key: 'publicProfile', label: 'Public profile', hint: 'Anyone can see your profile' },
    { key: 'activity', label: 'Show activity status', hint: 'Others see when you\'re online' },
    { key: 'analytics', label: 'Share usage data', hint: 'Helps improve the app' },
  ],
  display: [
    { key: 'dark', label: 'Dark theme', hint: 'Easier on the eyes at night' },
    { key: 'largeText', label: 'Large text', hint: 'Bigger body text everywhere' },
    { key: 'reduceMotion', label: 'Reduce motion', hint: 'Fewer animations' },
  ],
  storage: [
    { key: 'autoClean', label: 'Clean up automatically', hint: 'Remove cached files after 30 days' },
    { key: 'offline', label: 'Offline mode', hint: 'Keep recent items on this device' },
  ],
}
const currentSection = computed(() => sections.find((s) => s.id === section.value)!)

// Contacts (levitate)
const contacts = [
  { id: 1, name: 'Ana Torres', role: 'Product designer', phone: '+34 612 345 678', email: 'ana@example.com' },
  { id: 2, name: 'Luis Gómez', role: 'Engineering manager', phone: '+34 622 111 222', email: 'luis@example.com' },
  { id: 3, name: 'Marta Ruiz', role: 'Photographer', phone: '+351 912 000 111', email: 'marta@example.com' },
  { id: 4, name: 'Sofía Lima', role: 'Product owner', phone: '+34 633 444 555', email: 'sofia@example.com' },
  { id: 5, name: 'Pablo Ortega', role: 'Data analyst', phone: '+34 644 777 888', email: 'pablo@example.com' },
]
const contactId = ref(1)
const contactOpen = ref(false)
const contactAlign = ref<'center' | 'bottom'>('center')
const contactAlways = ref(false)
const contactResize = ref(false)
const contact = computed(() => contacts.find((c) => c.id === contactId.value)!)
const levitateCode = `<div class="mb-3 flex gap-2">
  <MChip clickable :selected="contactAlign === 'center'" @click="contactAlign = 'center'">Centered</MChip>
  <MChip clickable :selected="contactAlign === 'bottom'" @click="contactAlign = 'bottom'">Bottom sheet</MChip>
  <MChip clickable :selected="contactAlways" @click="contactAlways = !contactAlways">Two panes too</MChip>
  <MChip clickable :selected="contactResize" @click="contactResize = !contactResize">Resizable</MChip>
</div>
<MListDetail
  v-model:show-detail="contactOpen"
  detail-adapt="levitate"
  :levitate-align="contactAlign"
  :levitate-width="contactAlign === 'bottom' ? '100%' : undefined"
  :levitate-height="contactAlign === 'bottom' ? '50%' : '320px'"
  :detail-levitate-when="contactAlways ? 'always' : 'single-pane'"
  :levitate-resize="contactResize ? 'bottom' : undefined"
  class="h-full bg-surface"
>
  <template #list="{ twoPane }">
    <div class="py-2">
      <p class="px-4 pt-2 pb-3 text-title-large text-on-surface">Contacts</p>
      <MListItem
        v-for="c in contacts"
        :key="c.id"
        :title="c.name"
        :subtitle="c.role"
        :avatar-name="c.name"
        :active="twoPane && c.id === contactId"
        clickable
        @click="contactId = c.id; contactOpen = true"
      />
    </div>
  </template>
  <template #detail="{ twoPane, levitated, back }">
    <div class="flex h-full flex-col p-4" :class="twoPane && !levitated ? 'border-s border-outline-variant' : ''">
      <div class="mb-4 flex items-center gap-3">
        <MAvatar :name="contact.name" :size="56" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-title-large text-on-surface">{{ contact.name }}</p>
          <p class="text-body-medium text-on-surface-variant">{{ contact.role }}</p>
        </div>
        <MIconButton v-if="levitated" icon="close" label="Close" @click="back" />
      </div>
      <MListItem :title="contact.phone" subtitle="Mobile" icon="call" />
      <MListItem :title="contact.email" subtitle="Email" icon="mail" />
    </div>
  </template>
</MListDetail>`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MListDetail</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3's list-detail layout: a list of items and the details of the selected one. When there's room
        (840px and up, the expanded width class) both panes sit side by side; on smaller screens only one shows,
        the detail sliding in over the list when you open an item and back out on <code>back()</code>. It measures
        its own width, so it adapts inside a column or a dialog too. Both panes stay mounted, so the list keeps its
        scroll position. It has no default size: give it a height so each pane scrolls on its own.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Inbox"
      description="A mail client. On Phone the message opens over the list with a back arrow; on Desktop the list stays on the left and the open message is highlighted. Unread mails turn read when opened. With resizable, drag the handle between the panes (or tap it, or focus it and use the arrow keys): it settles to 360px, 412px, half, or hides a pane. The Tasks button opens an extra pane on Tablet and Phone; on Desktop it's always beside the other two (no resize handle with three panes)."
      :code="inboxCode"
      :script="`import { computed, ref } from 'vue'
import { MListDetail, MIconButton, MAvatar, MChip, MCheckbox } from '@m3ui-vue/m3ui-vue'

// Inbox
const mails = [
  { id: 1, from: 'Ana Torres', subject: 'Design review moved to Thursday', preview: 'Hi team, the design review for the checkout flow is moving to Thursday at 10:00…', time: '9:41', unread: true, label: 'Work',
    body: 'Hi team,\\n\\nThe design review for the checkout flow is moving to Thursday at 10:00, since half of us are at the offsite on Wednesday.\\n\\nPlease bring the latest prototypes and any open questions about the payment step. I\\'ll send the agenda tomorrow.\\n\\nThanks,\\nAna' },
  { id: 2, from: 'Luis Gómez', subject: 'Release notes draft', preview: 'Here is the draft for 2.4. Can you check the part about the new filters?', time: '8:15', unread: true, label: 'Work',
    body: 'Here is the draft for 2.4. Can you check the part about the new filters? I\\'m not sure the wording about saved searches is clear enough for people who never used them.\\n\\nLuis' },
  { id: 3, from: 'Airline', subject: 'Your boarding pass for MAD → LIS', preview: 'Check-in is open. Your seat is 14C, boarding starts at 07:20.', time: 'Yesterday', unread: false, label: 'Travel',
    body: 'Check-in is open for your flight from Madrid to Lisbon.\\n\\nSeat: 14C\\nBoarding: 07:20, gate K42\\n\\nHave a good trip!' },
  { id: 4, from: 'Marta Ruiz', subject: 'Dinner on Saturday?', preview: 'We were thinking of trying the new place near the park. Are you in?', time: 'Mon', unread: false, label: 'Personal',
    body: 'We were thinking of trying the new place near the park on Saturday around 21:00. Are you in? Bring Pablo if he\\'s around.' },
  { id: 5, from: 'Bank', subject: 'Your monthly statement is ready', preview: 'Your statement for September is now available in the app.', time: 'Oct 1', unread: false, label: 'Finance',
    body: 'Your statement for September is now available in the app and online banking.' },
  { id: 6, from: 'Sofía Lima', subject: 'Roadmap Q4', preview: 'I put together a first version of the roadmap, feedback welcome before Friday.', time: 'Sep 29', unread: false, label: 'Work',
    body: 'I put together a first version of the Q4 roadmap. Feedback welcome before Friday, especially on the mobile items.' },
]
const selectedMail = ref<number | null>(1)
const mailOpen = ref(false)
const tasksOpen = ref(false)
const tasks = ref([
  { id: 1, text: 'Send the checkout prototypes', done: false },
  { id: 2, text: 'Review the 2.4 release notes', done: true },
  { id: 3, text: 'Book the airport taxi', done: false },
  { id: 4, text: 'Reply about Saturday dinner', done: false },
])
const readIds = ref(new Set<number>())
const mail = computed(() => mails.find((m) => m.id === selectedMail.value))
function openMail(id: number) {
  selectedMail.value = id
  mailOpen.value = true
  readIds.value = new Set(readIds.value).add(id)
}`"
    >
      <AdaptiveFrame height="560px" initial="desktop">
        <MListDetail v-model:show-detail="mailOpen" v-model:show-extra="tasksOpen" resizable resize-key="docs-inbox" class="h-full bg-surface-container">
          <template #list="{ twoPane }">
            <div class="flex h-full flex-col bg-surface-container">
              <div class="flex items-center gap-2 px-4 pt-4 pb-2">
                <span class="flex-1 text-title-large text-on-surface">Inbox</span>
                <MIconButton icon="search" label="Search" />
              </div>
              <div class="flex-1 px-2 pb-2">
                <div
                  v-for="m in mails"
                  :key="m.id"
                  class="mb-1 cursor-pointer rounded-xl px-3 py-3 transition-colors"
                  :class="twoPane && m.id === selectedMail ? 'bg-secondary-container' : 'bg-surface-container-lowest hover:bg-surface-container-high'"
                  @click="openMail(m.id)"
                >
                  <div class="flex items-start gap-3">
                    <MAvatar :name="m.from" :size="40" />
                    <div class="min-w-0 flex-1">
                      <div class="flex items-baseline gap-2">
                        <span
                          class="flex-1 truncate text-body-large"
                          :class="m.unread && !readIds.has(m.id) ? 'font-semibold text-on-surface' : 'text-on-surface-variant'"
                        >{{ m.from }}</span>
                        <span class="shrink-0 text-label-small text-on-surface-variant">{{ m.time }}</span>
                      </div>
                      <p class="truncate text-body-medium text-on-surface">{{ m.subject }}</p>
                      <p class="truncate text-body-small text-on-surface-variant">{{ m.preview }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <template #detail="{ twoPane, back }">
            <div v-if="mail" class="@container flex flex-col bg-surface-container-lowest" :class="twoPane ? 'my-2 me-2 min-h-[calc(100%-1rem)] rounded-2xl' : 'min-h-full'">
              <div class="flex h-16 shrink-0 items-center gap-1 px-1">
                <MIconButton v-if="!twoPane" icon="arrow_back" label="Back" @click="back" />
                <span class="flex-1" />
                <MIconButton v-model:checked="tasksOpen" icon="task_alt" label="Tasks" />
                <MIconButton icon="archive" label="Archive" />
                <MIconButton icon="delete" label="Delete" />
                <MIconButton icon="more_vert" label="More" />
              </div>
              <div class="px-4 pt-2 pb-8 @lg:px-6">
                <h2 class="mb-4 text-headline-small text-on-surface">{{ mail.subject }}</h2>
                <MChip class="mb-6">{{ mail.label }}</MChip>
                <div class="mb-8 flex items-center gap-3">
                  <MAvatar :name="mail.from" :size="40" />
                  <div class="min-w-0 flex-1">
                    <p class="text-title-small text-on-surface">{{ mail.from }}</p>
                    <p class="text-body-small text-on-surface-variant">to me · {{ mail.time }}</p>
                  </div>
                  <MIconButton icon="reply" label="Reply" variant="tonal" />
                </div>
                <p class="whitespace-pre-line text-body-large text-on-surface">{{ mail.body }}</p>
              </div>
            </div>
          </template>
          <template #extra="{ twoPane, close }">
            <div class="flex flex-col bg-surface-container-lowest" :class="twoPane ? 'my-2 me-2 min-h-[calc(100%-1rem)] rounded-2xl' : 'min-h-full'">
              <div class="flex h-16 shrink-0 items-center gap-1 ps-4 pe-1">
                <span class="flex-1 text-title-large text-on-surface">Tasks</span>
                <MIconButton icon="close" label="Close" @click="close" />
              </div>
              <div class="px-2 pb-4">
                <MCheckbox v-for="t in tasks" :key="t.id" v-model="t.done" :label="t.text" class="px-2 py-1" />
              </div>
            </div>
          </template>
        </MListDetail>
      </AdaptiveFrame>
    </ComponentDemo>

    <ComponentDemo
      title="Settings"
      description="A settings screen: sections on the left, their options on the right. On Phone a section opens as its own page; the switches keep their values whichever layout you're in."
      :code="`<MListDetail v-model:show-detail=&quot;settingsOpen&quot; list-width=&quot;300px&quot; class=&quot;h-full&quot;>
  <template #list=&quot;{ twoPane }&quot;>
    <div class=&quot;py-2&quot;>
      <p class=&quot;px-4 pt-2 pb-3 text-title-large text-on-surface&quot;>Settings</p>
      <MListItem
        v-for=&quot;s in sections&quot;
        :key=&quot;s.id&quot;
        :title=&quot;s.label&quot;
        :subtitle=&quot;s.desc&quot;
        :icon=&quot;s.icon&quot;
        :active=&quot;twoPane &amp;&amp; s.id === section&quot;
        :trailing-icon=&quot;twoPane ? undefined : 'chevron_right'&quot;
        clickable
        @click=&quot;section = s.id; settingsOpen = true&quot;
      />
    </div>
  </template>
  <template #detail=&quot;{ twoPane, back }&quot;>
    <div class=&quot;h-full py-2&quot; :class=&quot;twoPane ? 'border-s border-outline-variant' : ''&quot;>
      <div class=&quot;flex items-center gap-2 px-2 pt-1 pb-2&quot; :class=&quot;twoPane ? 'ps-4' : ''&quot;>
        <MIconButton v-if=&quot;!twoPane&quot; icon=&quot;arrow_back&quot; label=&quot;Back&quot; @click=&quot;back&quot; />
        <MIcon :name=&quot;currentSection.icon&quot; class=&quot;text-primary&quot; />
        <span class=&quot;text-title-large text-on-surface&quot;>{{ currentSection.label }}</span>
      </div>
      <template v-for=&quot;(p, i) in sectionPrefs[section]&quot; :key=&quot;p.key&quot;>
        <MDivider v-if=&quot;i&quot; class=&quot;mx-4&quot; />
        <div class=&quot;flex items-center gap-4 px-4 py-3&quot;>
          <div class=&quot;min-w-0 flex-1&quot;>
            <p class=&quot;text-body-large text-on-surface&quot;>{{ p.label }}</p>
            <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ p.hint }}</p>
          </div>
          <MSwitch v-model=&quot;prefs[p.key]!&quot; :aria-label=&quot;p.label&quot; />
        </div>
      </template>
    </div>
  </template>
</MListDetail>`"
      :script="`import { computed, ref } from 'vue'
import { MListDetail, MListItem, MIconButton, MIcon, MSwitch, MDivider } from '@m3ui-vue/m3ui-vue'

// Settings
const sections = [
  { id: 'notifications', label: 'Notifications', icon: 'notifications', desc: 'Push, email, sounds' },
  { id: 'privacy', label: 'Privacy', icon: 'lock', desc: 'Profile visibility, data' },
  { id: 'display', label: 'Display', icon: 'brightness_6', desc: 'Theme, text size' },
  { id: 'storage', label: 'Storage', icon: 'storage', desc: '12.4 GB of 64 GB used' },
]
const section = ref('notifications')
const settingsOpen = ref(false)
const prefs = ref<Record<string, boolean>>({
  push: true, email: false, sounds: true, digest: true,
  publicProfile: false, activity: true, analytics: false,
  dark: false, largeText: false, reduceMotion: false,
  autoClean: true, offline: false,
})
const sectionPrefs: Record<string, { key: string; label: string; hint: string }[]> = {
  notifications: [
    { key: 'push', label: 'Push notifications', hint: 'Messages and mentions' },
    { key: 'email', label: 'Email notifications', hint: 'A copy of every notification' },
    { key: 'sounds', label: 'Sounds', hint: 'Play a sound for new messages' },
    { key: 'digest', label: 'Weekly digest', hint: 'A summary every Monday' },
  ],
  privacy: [
    { key: 'publicProfile', label: 'Public profile', hint: 'Anyone can see your profile' },
    { key: 'activity', label: 'Show activity status', hint: 'Others see when you\\'re online' },
    { key: 'analytics', label: 'Share usage data', hint: 'Helps improve the app' },
  ],
  display: [
    { key: 'dark', label: 'Dark theme', hint: 'Easier on the eyes at night' },
    { key: 'largeText', label: 'Large text', hint: 'Bigger body text everywhere' },
    { key: 'reduceMotion', label: 'Reduce motion', hint: 'Fewer animations' },
  ],
  storage: [
    { key: 'autoClean', label: 'Clean up automatically', hint: 'Remove cached files after 30 days' },
    { key: 'offline', label: 'Offline mode', hint: 'Keep recent items on this device' },
  ],
}
const currentSection = computed(() => sections.find((s) => s.id === section.value)!)`"
    >
      <AdaptiveFrame height="440px" initial="tablet">
        <MListDetail v-model:show-detail="settingsOpen" list-width="300px" class="h-full">
          <template #list="{ twoPane }">
            <div class="py-2">
              <p class="px-4 pt-2 pb-3 text-title-large text-on-surface">Settings</p>
              <MListItem
                v-for="s in sections"
                :key="s.id"
                :title="s.label"
                :subtitle="s.desc"
                :icon="s.icon"
                :active="twoPane && s.id === section"
                :trailing-icon="twoPane ? undefined : 'chevron_right'"
                clickable
                @click="section = s.id; settingsOpen = true"
              />
            </div>
          </template>
          <template #detail="{ twoPane, back }">
            <div class="h-full py-2" :class="twoPane ? 'border-s border-outline-variant' : ''">
              <div class="flex items-center gap-2 px-2 pt-1 pb-2" :class="twoPane ? 'ps-4' : ''">
                <MIconButton v-if="!twoPane" icon="arrow_back" label="Back" @click="back" />
                <MIcon :name="currentSection.icon" class="text-primary" />
                <span class="text-title-large text-on-surface">{{ currentSection.label }}</span>
              </div>
              <template v-for="(p, i) in sectionPrefs[section]" :key="p.key">
                <MDivider v-if="i" class="mx-4" />
                <div class="flex items-center gap-4 px-4 py-3">
                  <div class="min-w-0 flex-1">
                    <p class="text-body-large text-on-surface">{{ p.label }}</p>
                    <p class="text-body-medium text-on-surface-variant">{{ p.hint }}</p>
                  </div>
                  <MSwitch v-model="prefs[p.key]!" :aria-label="p.label" />
                </div>
              </template>
            </div>
          </template>
        </MListDetail>
      </AdaptiveFrame>
    </ComponentDemo>

    <ComponentDemo
      title="Levitated detail"
      description="With detail-adapt='levitate', a one-pane layout (Phone, Tablet) doesn't replace the list with the detail: the detail floats over it, fading in over a scrim (M3's levitate adapt strategy). Click the scrim or press Escape to dismiss it. Switch the alignment to make it a bottom sheet. On Desktop both panes sit side by side as usual, unless Two panes too is on (detail-levitate-when='always'): then the list fills the layout and the detail floats over it there as well. With Resizable (levitate-resize), drag the handle at the top of the pane to resize it, from 48px to the whole layout, or click it to go expanded, collapsed and back."
      :code="levitateCode"
      :script="`import { computed, ref } from 'vue'
import { MListDetail, MListItem, MIconButton, MAvatar, MChip } from '@m3ui-vue/m3ui-vue'

// Contacts (levitate)
const contacts = [
  { id: 1, name: 'Ana Torres', role: 'Product designer', phone: '+34 612 345 678', email: 'ana@example.com' },
  { id: 2, name: 'Luis Gómez', role: 'Engineering manager', phone: '+34 622 111 222', email: 'luis@example.com' },
  { id: 3, name: 'Marta Ruiz', role: 'Photographer', phone: '+351 912 000 111', email: 'marta@example.com' },
  { id: 4, name: 'Sofía Lima', role: 'Product owner', phone: '+34 633 444 555', email: 'sofia@example.com' },
  { id: 5, name: 'Pablo Ortega', role: 'Data analyst', phone: '+34 644 777 888', email: 'pablo@example.com' },
]
const contactId = ref(1)
const contactOpen = ref(false)
const contactAlign = ref<'center' | 'bottom'>('center')
const contactAlways = ref(false)
const contactResize = ref(false)
const contact = computed(() => contacts.find((c) => c.id === contactId.value)!)`"
    >
      <div class="mb-3 flex gap-2">
        <MChip clickable :selected="contactAlign === 'center'" @click="contactAlign = 'center'">Centered</MChip>
        <MChip clickable :selected="contactAlign === 'bottom'" @click="contactAlign = 'bottom'">Bottom sheet</MChip>
        <MChip clickable :selected="contactAlways" @click="contactAlways = !contactAlways">Two panes too</MChip>
        <MChip clickable :selected="contactResize" @click="contactResize = !contactResize">Resizable</MChip>
      </div>
      <AdaptiveFrame height="520px" initial="phone">
        <MListDetail
          v-model:show-detail="contactOpen"
          detail-adapt="levitate"
          :levitate-align="contactAlign"
          :levitate-width="contactAlign === 'bottom' ? '100%' : undefined"
          :levitate-height="contactAlign === 'bottom' ? '50%' : '320px'"
          :detail-levitate-when="contactAlways ? 'always' : 'single-pane'"
          :levitate-resize="contactResize ? 'bottom' : undefined"
          class="h-full bg-surface"
        >
          <template #list="{ twoPane }">
            <div class="py-2">
              <p class="px-4 pt-2 pb-3 text-title-large text-on-surface">Contacts</p>
              <MListItem
                v-for="c in contacts"
                :key="c.id"
                :title="c.name"
                :subtitle="c.role"
                :avatar-name="c.name"
                :active="twoPane && c.id === contactId"
                clickable
                @click="contactId = c.id; contactOpen = true"
              />
            </div>
          </template>
          <template #detail="{ twoPane, levitated, back }">
            <div class="flex h-full flex-col p-4" :class="twoPane && !levitated ? 'border-s border-outline-variant' : ''">
              <div class="mb-4 flex items-center gap-3">
                <MAvatar :name="contact.name" :size="56" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-title-large text-on-surface">{{ contact.name }}</p>
                  <p class="text-body-medium text-on-surface-variant">{{ contact.role }}</p>
                </div>
                <MIconButton v-if="levitated" icon="close" label="Close" @click="back" />
              </div>
              <MListItem :title="contact.phone" subtitle="Mobile" icon="call" />
              <MListItem :title="contact.email" subtitle="Email" icon="mail" />
            </div>
          </template>
        </MListDetail>
      </AdaptiveFrame>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="ldProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="ldEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="ldSlots" />

    <ComponentPager current="MListDetail" />
  </div>
</template>
