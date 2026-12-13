<script setup lang="ts">
import { ref } from 'vue'
import { MQuestTracker, MButton, MChip, type Quest } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Quest log ──
const startQuests = (): Quest[] => [
  {
    id: 'mill', title: 'The Silent Mill', category: 'Main story', icon: 'castle', color: 'primary',
    description: 'The miller has not been seen for three days. Find out why the wheel stopped turning.',
    objectives: [
      { id: 'talk', label: 'Talk to the miller\'s daughter', done: true },
      { id: 'rats', label: 'Clear the cellar of rats', current: 4, target: 6 },
      { id: 'gear', label: 'Recover the brass gear', done: false },
      { id: 'note', label: 'Read the torn journal', optional: true, done: false },
    ],
    rewards: [{ label: '450 XP', icon: 'star' }, { label: '120 gold', icon: 'paid', color: 'warning' }, { label: 'Miller\'s Key', icon: 'key', color: 'secondary' }],
  },
  {
    id: 'herbs', title: 'Bitterroot Remedy', category: 'Side quest', icon: 'eco', color: 'success',
    objectives: [
      { id: 'root', label: 'Gather bitterroot', current: 7, target: 10 },
      { id: 'moss', label: 'Gather glowmoss', current: 2, target: 3 },
    ],
    rewards: [{ label: '150 XP', icon: 'star' }, { label: 'Healing Draught ×3', icon: 'local_drink', color: 'success' }],
  },
  {
    id: 'daily', title: 'Arena Warmup', category: 'Daily', icon: 'sports_martial_arts', color: 'tertiary',
    objectives: [{ id: 'win', label: 'Win arena matches', current: 0, target: 3 }],
    rewards: [{ label: '1 arena token', icon: 'toll' }],
  },
]
const quests = ref<Quest[]>(startQuests())
const open = ref(['mill', 'herbs'])
const xp = ref(0)
const log = ref<string[]>([])
function onComplete(q: Quest) {
  const reward = q.rewards?.find((r) => r.label.endsWith('XP'))
  xp.value += reward ? parseInt(reward.label) : 0
  log.value.unshift(`${q.title} complete`)
}
function reset() {
  quests.value = startQuests()
  xp.value = 0
  log.value = []
}

// ── Onboarding ──
const setup = ref<Quest[]>([
  {
    id: 'account', title: 'Set up your workspace', icon: 'rocket_launch', color: 'secondary',
    objectives: [
      { id: 'profile', label: 'Add a profile photo', done: true },
      { id: 'invite', label: 'Invite two teammates', current: 1, target: 2 },
      { id: 'project', label: 'Create your first project', done: false },
    ],
    rewards: [{ label: '+5 GB storage', icon: 'cloud' }],
  },
])

const props: PropDef[] = [
  { name: 'quests', type: 'Quest[]', description: '{ id, title, description?, icon?, category?, color?, objectives: { id, label, done? | current? + target?, optional? }[], rewards?: { label, icon?, color? }[] } (v-model:quests with editable)' },
  { name: 'expanded', type: 'string[]', description: 'Ids of the open quests (v-model:expanded). Unset: all open, managed inside' },
  { name: 'editable', type: 'boolean', default: 'false', description: 'Checkbox objectives toggle and counters get − / + buttons' },
  { name: 'celebrate', type: 'boolean', default: 'false', description: 'Confetti from a quest when it completes (useConfetti)' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Accent for quests without their own: an M3 role or any CSS color' },
  { name: 'label', type: 'string', description: 'Accessible name (default: the locale\'s "Quests")' },
]
const events: EventDef[] = [
  { name: 'update:quests', payload: 'Quest[]', description: 'An objective changed (editable)' },
  { name: 'update:expanded', payload: 'string[]', description: 'A quest opened or closed' },
  { name: 'complete', payload: 'Quest', description: 'The quest\'s required objectives all became done (once per completion)' },
]
const slots: SlotDef[] = [
  { name: 'objective', scope: '{ quest, objective, done }', description: 'Content of an objective row instead of its label' },
  { name: 'actions', scope: '{ quest, complete }', description: 'At the end of an open quest: a track, abandon or claim button' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MQuestTracker</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A list of quests, each with its objectives (checkboxes, or counters like 4 / 6 with their own bar), its overall
        progress (required objectives only, counters by their fraction), reward chips and a header that collapses it
        (MCollapse). When the last required objective is done the quest celebrates once: its badge morphs to a sun and bursts
        on the Expressive spring, the card turns to the success color, <code>complete</code> is emitted and announced, plus
        confetti with <code>celebrate</code>. With <code>editable</code> the objectives can be ticked and counted. Not an M3
        spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Quest Log" description="Editable objectives with v-model:quests, open quests with v-model:expanded, and confetti on completion. Finish the herbs (three more roots, one moss) to see it." :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-2&quot;>
    <MChip tone=&quot;primary&quot; icon=&quot;star&quot;>{{ xp }} XP earned</MChip>
    <MChip v-for=&quot;l in log.slice(0, 2)&quot; :key=&quot;l&quot; tone=&quot;success&quot; icon=&quot;check&quot;>{{ l }}</MChip>
    <MButton variant=&quot;text&quot; icon=&quot;restart_alt&quot; @click=&quot;reset&quot;>Reset</MButton>
  </div>
  <MQuestTracker v-model:quests=&quot;quests&quot; v-model:expanded=&quot;open&quot; editable celebrate @complete=&quot;onComplete&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MQuestTracker, MButton, MChip, type Quest } from '@m3ui-vue/m3ui-vue'

const startQuests = (): Quest[] => [
  {
    id: 'mill', title: 'The Silent Mill', category: 'Main story', icon: 'castle', color: 'primary',
    description: 'The miller has not been seen for three days. Find out why the wheel stopped turning.',
    objectives: [
      { id: 'talk', label: 'Talk to the miller\\'s daughter', done: true },
      { id: 'rats', label: 'Clear the cellar of rats', current: 4, target: 6 },
      { id: 'gear', label: 'Recover the brass gear', done: false },
      { id: 'note', label: 'Read the torn journal', optional: true, done: false },
    ],
    rewards: [{ label: '450 XP', icon: 'star' }, { label: '120 gold', icon: 'paid', color: 'warning' }, { label: 'Miller\\'s Key', icon: 'key', color: 'secondary' }],
  },
  {
    id: 'herbs', title: 'Bitterroot Remedy', category: 'Side quest', icon: 'eco', color: 'success',
    objectives: [
      { id: 'root', label: 'Gather bitterroot', current: 7, target: 10 },
      { id: 'moss', label: 'Gather glowmoss', current: 2, target: 3 },
    ],
    rewards: [{ label: '150 XP', icon: 'star' }, { label: 'Healing Draught ×3', icon: 'local_drink', color: 'success' }],
  },
  {
    id: 'daily', title: 'Arena Warmup', category: 'Daily', icon: 'sports_martial_arts', color: 'tertiary',
    objectives: [{ id: 'win', label: 'Win arena matches', current: 0, target: 3 }],
    rewards: [{ label: '1 arena token', icon: 'toll' }],
  },
]
const quests = ref<Quest[]>(startQuests())
const open = ref(['mill', 'herbs'])
const xp = ref(0)
const log = ref<string[]>([])

function onComplete(q: Quest) {
  const reward = q.rewards?.find((r) => r.label.endsWith('XP'))
  xp.value += reward ? parseInt(reward.label) : 0
  log.value.unshift(\`\${q.title} complete\`)
}
function reset() {
  quests.value = startQuests()
  xp.value = 0
  log.value = []
}`">
      <div class="flex w-full max-w-lg flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <MChip tone="primary" icon="star">{{ xp }} XP earned</MChip>
          <MChip v-for="l in log.slice(0, 2)" :key="l" tone="success" icon="check">{{ l }}</MChip>
          <MButton variant="text" icon="restart_alt" @click="reset">Reset</MButton>
        </div>
        <MQuestTracker v-model:quests="quests" v-model:expanded="open" editable celebrate @complete="onComplete" />
      </div>
    </ComponentDemo>

    <ComponentDemo title="Onboarding Checklist" description="The same pieces for product onboarding, with a claim button from the actions slot once everything is done." :code="`<MQuestTracker v-model:quests=&quot;setup&quot; editable class=&quot;max-w-lg&quot;>
  <template #actions=&quot;{ complete }&quot;>
    <MButton :disabled=&quot;!complete&quot; icon=&quot;redeem&quot; class=&quot;self-start&quot;>Claim 5 GB</MButton>
  </template>
</MQuestTracker>`"
      :script="`import { ref } from 'vue'
import { MQuestTracker, MButton, type Quest } from '@m3ui-vue/m3ui-vue'

const setup = ref<Quest[]>([
  {
    id: 'account', title: 'Set up your workspace', icon: 'rocket_launch', color: 'secondary',
    objectives: [
      { id: 'profile', label: 'Add a profile photo', done: true },
      { id: 'invite', label: 'Invite two teammates', current: 1, target: 2 },
      { id: 'project', label: 'Create your first project', done: false },
    ],
    rewards: [{ label: '+5 GB storage', icon: 'cloud' }],
  },
])`">
      <MQuestTracker v-model:quests="setup" editable class="max-w-lg">
        <template #actions="{ complete }">
          <MButton :disabled="!complete" icon="redeem" class="self-start">Claim 5 GB</MButton>
        </template>
      </MQuestTracker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MQuestTracker" />
  </div>
</template>
