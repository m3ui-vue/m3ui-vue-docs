<script setup lang="ts">
import { ref } from 'vue'
import { MSwipeActions, MList, MListItem, MIcon, MButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { SwipeAction, SwipeActionsSide } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Mail list: archive / delete, full swipe ────────────────────────────────────────────────────
interface Mail { id: number; from: string; subject: string }
const allMail: Mail[] = [
  { id: 1, from: 'Ana Ruiz', subject: 'Slides for Thursday' },
  { id: 2, from: 'Build bot', subject: 'Pipeline #4821 passed' },
  { id: 3, from: 'Leo Park', subject: 'Lunch next week?' },
  { id: 4, from: 'Calendar', subject: 'Design review moved to 3 PM' },
  { id: 5, from: 'Mia Chen', subject: 'Re: travel plans' },
]
const mail = ref<Mail[]>([...allMail])
const mailLog = ref<string[]>([])

function mailActions(item: Mail): SwipeAction[] {
  return [
    { label: 'Archive', icon: 'archive', color: 'tertiary', side: 'start', onClick: () => remove(item, 'Archived') },
    { label: 'Delete', icon: 'delete', color: 'error', onClick: () => remove(item, 'Deleted') },
  ]
}
function remove(item: Mail, verb: string) {
  mailLog.value.unshift(`${verb} “${item.subject}”`)
  mail.value = mail.value.filter((m) => m.id !== item.id)
}
function resetMail() {
  mail.value = [...allMail]
  mailLog.value = []
}

const mailCode = `<template>
  <div class="grid w-full gap-4 md:grid-cols-[1fr_16rem]">
    <div class="overflow-hidden rounded-xl border border-outline-variant">
      <MList class="py-0!">
        <MSwipeActions v-for="item in mail" :key="item.id" :actions="mailActions(item)" full-swipe>
          <MListItem :title="item.from" :subtitle="item.subject" :avatar-name="item.from" />
        </MSwipeActions>
      </MList>
      <div v-if="!mail.length" class="flex flex-col items-center gap-3 p-8 text-body-medium text-on-surface-variant">
        Inbox zero.
        <MButton variant="tonal" @click="resetMail">Bring them back</MButton>
      </div>
    </div>
    <div class="rounded-xl bg-surface-container p-3 font-mono text-body-small text-on-surface-variant">
      <p v-if="!log.length">Swipe a message…</p>
      <p v-for="(line, i) in log" :key="i">{{ line }}</p>
    </div>
  </div>
</template>`

const mailScript = `import { ref } from 'vue'
import { MSwipeActions, MList, MListItem, MButton } from '@m3ui-vue/m3ui-vue'
import type { SwipeAction } from '@m3ui-vue/m3ui-vue'

interface Mail { id: number; from: string; subject: string }
const mail = ref<Mail[]>([...allMail])
const log = ref<string[]>([])

function mailActions(item: Mail): SwipeAction[] {
  return [
    { label: 'Archive', icon: 'archive', color: 'tertiary', side: 'start', onClick: () => remove(item, 'Archived') },
    { label: 'Delete', icon: 'delete', color: 'error', onClick: () => remove(item, 'Deleted') },
  ]
}
function remove(item: Mail, verb: string) {
  log.value.unshift(\`\${verb} “\${item.subject}”\`)
  mail.value = mail.value.filter((m) => m.id !== item.id)
}
function resetMail() {
  mail.value = [...allMail]
  log.value = []
}`

// ── Several actions on both sides, v-model:open ────────────────────────────────────────────────
interface Thread { id: number; from: string; subject: string; unread: boolean; flagged: boolean }
const threads = ref<Thread[]>([
  { id: 1, from: 'Nora Diaz', subject: 'Contract draft v3', unread: true, flagged: false },
  { id: 2, from: 'Ops', subject: 'Maintenance window tonight', unread: false, flagged: true },
  { id: 3, from: 'Sam Lee', subject: 'Photos from the trip', unread: true, flagged: false },
])
const openRow = ref<SwipeActionsSide | null>(null)
const threadLog = ref('')

function threadActions(t: Thread): SwipeAction[] {
  return [
    { label: t.unread ? 'Read' : 'Unread', icon: t.unread ? 'drafts' : 'mark_email_unread', color: 'primary', side: 'start', onClick: () => { t.unread = !t.unread } },
    { label: 'Trash', icon: 'delete', color: 'error', onClick: () => { threadLog.value = `Trash “${t.subject}”` } },
    { label: t.flagged ? 'Unflag' : 'Flag', icon: 'flag', color: 'warning', onClick: () => { t.flagged = !t.flagged } },
    { label: 'More', icon: 'more_horiz', color: 'surface-container-highest', onClick: () => { threadLog.value = `More on “${t.subject}”` } },
  ]
}

const bothCode = `<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <div class="overflow-hidden rounded-xl border border-outline-variant">
      <MList class="py-0!">
        <MSwipeActions
          v-for="(t, i) in threads"
          :key="t.id"
          :actions="threadActions(t)"
          v-bind="i === 0 ? { open: openRow, 'onUpdate:open': (v) => (openRow = v) } : {}"
        >
          <MListItem
            :title="t.from"
            :subtitle="t.subject"
            :avatar-name="t.from"
            :class="t.unread ? 'font-semibold' : ''"
          >
            <template #trailing>
              <MIcon v-if="t.flagged" name="flag" class="text-warning" />
            </template>
          </MListItem>
        </MSwipeActions>
      </MList>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-body-medium text-on-surface-variant">First row (v-model:open = {{ openRow ?? 'null' }}):</span>
      <MButton variant="tonal" @click="openRow = 'start'">Open start</MButton>
      <MButton variant="tonal" @click="openRow = 'end'">Open end</MButton>
      <MButton variant="text" @click="openRow = null">Close</MButton>
    </div>
    <p class="text-body-small text-on-surface-variant">{{ log }}</p>
  </div>
</template>`

const bothScript = `import { ref } from 'vue'
import { MSwipeActions, MList, MListItem, MIcon, MButton } from '@m3ui-vue/m3ui-vue'
import type { SwipeAction, SwipeActionsSide } from '@m3ui-vue/m3ui-vue'

interface Thread { id: number; from: string; subject: string; unread: boolean; flagged: boolean }
const threads = ref<Thread[]>([/* … */])
const openRow = ref<SwipeActionsSide | null>(null)
const log = ref('')

// Listed from the outer edge inward: Trash sits at the row's end edge
function threadActions(t: Thread): SwipeAction[] {
  return [
    { label: t.unread ? 'Read' : 'Unread', icon: t.unread ? 'drafts' : 'mark_email_unread', color: 'primary', side: 'start', onClick: () => { t.unread = !t.unread } },
    { label: 'Trash', icon: 'delete', color: 'error', onClick: () => { log.value = \`Trash “\${t.subject}”\` } },
    { label: t.flagged ? 'Unflag' : 'Flag', icon: 'flag', color: 'warning', onClick: () => { t.flagged = !t.flagged } },
    { label: 'More', icon: 'more_horiz', color: 'surface-container-highest', onClick: () => { log.value = \`More on “\${t.subject}”\` } },
  ]
}`

// ── Custom slot content ────────────────────────────────────────────────────────────────────────
interface Song { id: number; title: string; artist: string; liked: boolean }
const songs = ref<Song[]>([
  { id: 1, title: 'Northern Lights', artist: 'Aurora Hall', liked: false },
  { id: 2, title: 'Paper Boats', artist: 'The Linens', liked: true },
  { id: 3, title: 'Slow Orbit', artist: 'Kei Mori', liked: false },
])
const queued = ref<string[]>([])

const customCode = `<template>
  <div class="flex w-full max-w-md flex-col gap-3">
    <div class="overflow-hidden rounded-xl border border-outline-variant">
      <MSwipeActions v-for="s in songs" :key="s.id" full-swipe="start" @full-swipe="queued.unshift(s.title)">
        <template #start-actions="{ progress, armed }">
          <div
            class="flex items-center gap-2 px-5 text-label-large transition-colors"
            :class="armed ? 'bg-primary text-on-primary' : 'bg-primary-container text-on-primary-container'"
          >
            <MIcon name="queue_music" :style="{ transform: \`scale(\${0.6 + Math.min(progress, 1) * 0.4})\` }" />
            {{ armed ? 'Release to queue' : 'Queue' }}
          </div>
        </template>
        <template #end-actions="{ close }">
          <div class="flex items-center gap-1 bg-surface-container-highest px-2">
            <MButton variant="text" :icon="s.liked ? 'favorite' : 'favorite_border'" @click="s.liked = !s.liked; close()">
              {{ s.liked ? 'Liked' : 'Like' }}
            </MButton>
          </div>
        </template>
        <div class="flex items-center gap-4 px-4 py-3">
          <div class="grid size-10 place-items-center rounded-md bg-tertiary-container text-on-tertiary-container">
            <MIcon name="music_note" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-body-large">{{ s.title }}</p>
            <p class="truncate text-body-medium text-on-surface-variant">{{ s.artist }}</p>
          </div>
          <MIcon v-if="s.liked" name="favorite" filled class="text-error" />
        </div>
      </MSwipeActions>
    </div>
    <p class="text-body-small text-on-surface-variant">Queue: {{ queued.join(', ') || 'empty' }}</p>
  </div>
</template>`

const customScript = `import { ref } from 'vue'
import { MSwipeActions, MIcon, MButton } from '@m3ui-vue/m3ui-vue'

interface Song { id: number; title: string; artist: string; liked: boolean }
const songs = ref<Song[]>([/* … */])
const queued = ref<string[]>([])`

// ── Options: group, disabled ───────────────────────────────────────────────────────────────────
const grouped = ref(true)
const disabled = ref(false)
const notes = ['Grocery list', 'Ideas for the talk', 'Book recommendations']
const noteActions: SwipeAction[] = [
  { label: 'Pin', icon: 'push_pin', color: 'secondary', side: 'start' },
  { label: 'Share', icon: 'share', color: 'primary' },
]

const optionsCode = `<template>
  <div class="flex w-full max-w-md flex-col gap-4">
    <div class="flex flex-wrap gap-6">
      <MSwitch v-model="grouped" label="One open at a time" />
      <MSwitch v-model="disabled" label="Disabled" />
    </div>
    <div class="overflow-hidden rounded-xl border border-outline-variant" style="--m3-swipe-actions-content-bg: var(--color-surface-container-low)">
      <MList class="bg-surface-container-low py-0!">
        <MSwipeActions v-for="n in notes" :key="n" :actions="noteActions" :group="grouped ? 'notes' : false" :disabled="disabled">
          <MListItem :title="n" icon="description" />
        </MSwipeActions>
      </MList>
    </div>
  </div>
</template>`

const optionsScript = `import { ref } from 'vue'
import { MSwipeActions, MList, MListItem, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { SwipeAction } from '@m3ui-vue/m3ui-vue'

const grouped = ref(true)
const disabled = ref(false)
const notes = ['Grocery list', 'Ideas for the talk', 'Book recommendations']
const noteActions: SwipeAction[] = [
  { label: 'Pin', icon: 'push_pin', color: 'secondary', side: 'start' },
  { label: 'Share', icon: 'share', color: 'primary' },
]`

// ── API tables ─────────────────────────────────────────────────────────────────────────────────
const swipeProps: PropDef[] = [
  { name: 'open', type: "'start' | 'end' | null", default: 'null', description: 'The open side (v-model:open). Set it to animate open or closed' },
  { name: 'actions', type: 'SwipeAction[]', default: '[]', description: 'Actions drawn as buttons filling the row height: { label, icon?, color?, contentColor?, side?, onClick?, disabled? }. side defaults to end; listed from the outer edge inward. color is an M3 role (a key role like error uses its container pair) or any CSS color' },
  { name: 'fullSwipe', type: "boolean | 'start' | 'end'", default: 'false', description: 'Swiping past fullSwipeThreshold commits the first action of that side: it stretches to fill the row, the content slides out, then the action runs' },
  { name: 'fullSwipeThreshold', type: 'number', default: '0.5', description: "How far a full swipe has to go, as a fraction of the row's width (never less than the actions' width plus 48px)" },
  { name: 'group', type: 'string | false', default: "'default'", description: 'Rows of the same group close when another one opens. false lets this row stay open on its own' },
  { name: 'closeOnAction', type: 'boolean', default: 'true', description: 'Close the row after one of the actions is clicked' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Turns the swipe and the actions off; the content stays usable' },
]

const swipeEvents: EventDef[] = [
  { name: 'update:open', payload: "'start' | 'end' | null", description: 'Emitted when the row opens on a side or closes' },
  { name: 'action', payload: "(action: SwipeAction, side: 'start' | 'end')", description: 'Emitted when an actions button is clicked or committed by a full swipe' },
  { name: 'full-swipe', payload: "'start' | 'end'", description: 'Emitted when a full swipe commits, with slot actions too' },
]

const swipeSlots: SlotDef[] = [
  { name: 'default', scope: '{ open, close }', description: 'The content that moves. It gets a surface background (override with the --m3-swipe-actions-content-bg CSS variable) so it covers the actions' },
  { name: '#start-actions', scope: '{ close, progress, armed }', description: "Custom actions on the start side (left in left-to-right languages), instead of the actions with side: 'start'. progress is how far the side is revealed (0 to 1, more when stretched); armed is true when letting go would commit a full swipe" },
  { name: '#end-actions', scope: '{ close, progress, armed }', description: 'Custom actions on the end side' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSwipeActions</h1>
      <p class="mb-4 text-body-large text-on-surface-variant">
        A row that reveals actions when you swipe it sideways, like the archive and delete buttons behind a message.
        It snaps open on springs that carry your finger's speed, and with <code>full-swipe</code> a long swipe runs
        the first action right away. Only one row is open at a time; tapping elsewhere or scrolling closes it.
        Mouse drags work too.
      </p>
      <p class="mb-8 text-body-medium text-on-surface-variant">
        Not part of Material 3 (M3 lists don't define swipe actions): a plus built from M3 color roles, type and
        motion. Keyboard and screen reader users don't need to swipe: the actions are real buttons after the row,
        and tabbing to one opens its side (Escape closes it).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Mail list"
      description="Swipe right to archive, left to delete. Swipe all the way to do it without tapping the button."
      :code="mailCode"
      :script="mailScript"
    >
      <div class="grid w-full gap-4 md:grid-cols-[1fr_16rem]">
        <div class="overflow-hidden rounded-xl border border-outline-variant">
          <MList class="py-0!">
            <MSwipeActions v-for="item in mail" :key="item.id" :actions="mailActions(item)" full-swipe>
              <MListItem :title="item.from" :subtitle="item.subject" :avatar-name="item.from" />
            </MSwipeActions>
          </MList>
          <div v-if="!mail.length" class="flex flex-col items-center gap-3 p-8 text-body-medium text-on-surface-variant">
            Inbox zero.
            <MButton variant="tonal" @click="resetMail">Bring them back</MButton>
          </div>
        </div>
        <div class="rounded-xl bg-surface-container p-3 font-mono text-body-small text-on-surface-variant">
          <p v-if="!mailLog.length">Swipe a message…</p>
          <p v-for="(line, i) in mailLog" :key="i">{{ line }}</p>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Both sides, several actions"
      description="Each side can hold several actions; they stretch as you pull past them. The first row is bound with v-model:open."
      :code="bothCode"
      :script="bothScript"
    >
      <div class="flex w-full max-w-md flex-col gap-3">
        <div class="overflow-hidden rounded-xl border border-outline-variant">
          <MList class="py-0!">
            <MSwipeActions
              v-for="(t, i) in threads"
              :key="t.id"
              :actions="threadActions(t)"
              v-bind="i === 0 ? { open: openRow, 'onUpdate:open': (v: SwipeActionsSide | null) => (openRow = v) } : {}"
            >
              <MListItem
                :title="t.from"
                :subtitle="t.subject"
                :avatar-name="t.from"
                :class="t.unread ? 'font-semibold' : ''"
              >
                <template #trailing>
                  <MIcon v-if="t.flagged" name="flag" class="text-warning" />
                </template>
              </MListItem>
            </MSwipeActions>
          </MList>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-body-medium text-on-surface-variant">First row (v-model:open = {{ openRow ?? 'null' }}):</span>
          <MButton variant="tonal" @click="openRow = 'start'">Open start</MButton>
          <MButton variant="tonal" @click="openRow = 'end'">Open end</MButton>
          <MButton variant="text" @click="openRow = null">Close</MButton>
        </div>
        <p class="text-body-small text-on-surface-variant">{{ threadLog }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom slot content"
      description="The start-actions and end-actions slots draw anything. Here the icon grows with progress and the full swipe changes its label once armed."
      :code="customCode"
      :script="customScript"
    >
      <div class="flex w-full max-w-md flex-col gap-3">
        <div class="overflow-hidden rounded-xl border border-outline-variant">
          <MSwipeActions v-for="s in songs" :key="s.id" full-swipe="start" @full-swipe="queued.unshift(s.title)">
            <template #start-actions="{ progress, armed }">
              <div
                class="flex items-center gap-2 px-5 text-label-large transition-colors"
                :class="armed ? 'bg-primary text-on-primary' : 'bg-primary-container text-on-primary-container'"
              >
                <MIcon name="queue_music" :style="{ transform: `scale(${0.6 + Math.min(progress, 1) * 0.4})` }" />
                {{ armed ? 'Release to queue' : 'Queue' }}
              </div>
            </template>
            <template #end-actions="{ close }">
              <div class="flex items-center gap-1 bg-surface-container-highest px-2">
                <MButton variant="text" :icon="s.liked ? 'favorite' : 'favorite_border'" @click="s.liked = !s.liked; close()">
                  {{ s.liked ? 'Liked' : 'Like' }}
                </MButton>
              </div>
            </template>
            <div class="flex items-center gap-4 px-4 py-3">
              <div class="grid size-10 place-items-center rounded-md bg-tertiary-container text-on-tertiary-container">
                <MIcon name="music_note" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-body-large">{{ s.title }}</p>
                <p class="truncate text-body-medium text-on-surface-variant">{{ s.artist }}</p>
              </div>
              <MIcon v-if="s.liked" name="favorite" filled class="text-error" />
            </div>
          </MSwipeActions>
        </div>
        <p class="text-body-small text-on-surface-variant">Queue: {{ queued.join(', ') || 'empty' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Group and disabled"
      description="By default opening a row closes the others; group false lets several stay open. The content background follows the list through --m3-swipe-actions-content-bg."
      :code="optionsCode"
      :script="optionsScript"
    >
      <div class="flex w-full max-w-md flex-col gap-4">
        <div class="flex flex-wrap gap-6">
          <MSwitch v-model="grouped" label="One open at a time" />
          <MSwitch v-model="disabled" label="Disabled" />
        </div>
        <div class="overflow-hidden rounded-xl border border-outline-variant" style="--m3-swipe-actions-content-bg: var(--color-surface-container-low)">
          <MList class="bg-surface-container-low py-0!">
            <MSwipeActions v-for="n in notes" :key="n" :actions="noteActions" :group="grouped ? 'notes' : false" :disabled="disabled">
              <MListItem :title="n" icon="description" />
            </MSwipeActions>
          </MList>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="swipeProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="swipeEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="swipeSlots" />

    <ComponentPager current="MSwipeActions" />
  </div>
</template>
