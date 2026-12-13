<script setup lang="ts">
import { computed, ref } from 'vue'
import { MLeaderboard, MButton, MIcon, type LeaderboardEntry } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Weekly arena ──
const NAMES = ['Nova', 'Kestrel', 'Juniper', 'Rook', 'Sable', 'Vesper', 'Orrin', 'Tamsin', 'Lumen', 'Quill', 'Brindle', 'Wren', 'Calder', 'Mirelle']
const make = (seed: number): LeaderboardEntry[] => [
  ...NAMES.map((name, i) => ({ id: name, name, score: Math.round(4200 - i * 230 + ((seed * (i + 3) * 97) % 400)) })),
  { id: 'me', name: 'You (Ash)', score: Math.round(2100 + seed * 60) },
]
const boards: Record<string, LeaderboardEntry[]> = { week: make(1), month: make(5), all: make(9).map((e) => ({ ...e, score: e.score * 12 })) }
const period = ref('week')
const arena = ref<LeaderboardEntry[]>(boards.week!)
function setPeriod(p: string | number) {
  period.value = String(p)
  arena.value = boards[period.value]!
}
function simulate() {
  arena.value = arena.value.map((e) => ({ ...e, score: Math.max(0, e.score + Math.round((Math.random() - 0.4) * 500)) }))
}
function winMatch() {
  arena.value = arena.value.map((e) => (e.id === 'me' ? { ...e, score: e.score + 650 } : e))
}

// ── Podium ──
const guild = ref<LeaderboardEntry[]>([
  { id: 1, name: 'Ysolde', score: 18450, subtitle: 'Ironbark Guild', icon: 'shield' },
  { id: 2, name: 'Teodor', score: 17120, subtitle: 'Saltmarsh', icon: 'auto_awesome' },
  { id: 3, name: 'Imke', score: 16990, subtitle: 'Ironbark Guild', icon: 'swords' },
  { id: 4, name: 'Bashir', score: 15020, subtitle: 'Northwatch', icon: 'swords' },
  { id: 5, name: 'Odile', score: 14400, subtitle: 'Saltmarsh', icon: 'healing' },
  { id: 6, name: 'Pim', score: 12250, subtitle: 'Northwatch', icon: 'shield' },
])

// ── Fitness challenge ──
const steps = ref<LeaderboardEntry[]>([
  { id: 'a', name: 'Lena Park', score: 1284000, subtitle: 'Design' },
  { id: 'b', name: 'Marco Ruiz', score: 1190500, subtitle: 'Sales' },
  { id: 'c', name: 'Ada Chen', score: 1032800, subtitle: 'Engineering' },
  { id: 'd', name: 'Sam Okafor', score: 998200, subtitle: 'Support' },
  { id: 'e', name: 'Noor Haddad', score: 876400, subtitle: 'Engineering' },
])
const picked = ref<{ entry: LeaderboardEntry; rank: number } | null>(null)
const daily = computed(() => (picked.value ? Math.round(picked.value.entry.score / 30) : 0))

const props: PropDef[] = [
  { name: 'entries', type: 'LeaderboardEntry[]', description: '{ id, name, score, avatar?, subtitle?, icon? }; sorted by score, ties share a rank (1, 2, 2, 4)' },
  { name: 'currentId', type: 'string | number', description: 'The player looking at it: highlighted, and pinned to the edge while their row is scrolled away' },
  { name: 'periods', type: 'LeaderboardPeriod[]', description: '{ value, label } tabs above the list' },
  { name: 'period', type: 'string | number', description: 'The picked period (v-model:period)' },
  { name: 'medals', type: 'boolean', default: 'true', description: 'Gold, silver and bronze medals for the top three' },
  { name: 'podium', type: 'boolean', default: 'false', description: 'The top three on a podium above the list instead' },
  { name: 'maxHeight', type: 'number', description: 'Max list height in px before it scrolls (needed for the pinned row)' },
  { name: 'scoreFormat', type: 'Intl.NumberFormatOptions', description: "Number format of the scores, e.g. { notation: 'compact' }" },
  { name: 'scoreSuffix', type: 'string', description: "Unit after the score ('XP', 'pts')" },
  { name: 'selectable', type: 'boolean', default: 'false', description: 'Rows are buttons emitting select' },
  { name: 'showChange', type: 'boolean', default: 'true', description: 'Climbed / fell arrows for 4 seconds after a reorder' },
  { name: 'label', type: 'string', description: 'Accessible name (default: the locale\'s "Leaderboard")' },
]
const events: EventDef[] = [
  { name: 'update:period', payload: 'string | number', description: 'A period tab was picked' },
  { name: 'select', payload: '{ entry, rank }', description: 'A row was clicked (selectable)' },
]
const slots: SlotDef[] = [
  { name: 'row', scope: '{ entry, rank, current }', description: 'Content after the avatar, instead of the name and subtitle' },
  { name: 'score', scope: '{ entry, rank, formatted }', description: 'The score of a row' },
  { name: 'empty', description: 'Shown without entries' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MLeaderboard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Ranked players: rank, avatar, name and score, sorted by score with ties sharing a rank. The top three get medals in
        an M3 expressive shape, or stand on a podium with <code>podium</code>. The current player is highlighted, and while
        their row is scrolled out of the list a copy stays pinned to the top or bottom edge (tap it to scroll there). When
        scores change, rows glide to their new places (FLIP on the Standard DefaultSpatial spring), scores roll
        (MAnimatedNumber) and players who moved show how many places. <code>periods</code> adds tabs. Sizes to its
        container. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Weekly Arena" description="Fifteen players in a 360px list: you sit near the bottom, pinned while scrolled away. Simulate a round to watch rows glide and the arrows appear." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <MLeaderboard
    :entries=&quot;arena&quot;
    current-id=&quot;me&quot;
    :periods=&quot;[{ value: 'week', label: 'This week' }, { value: 'month', label: 'Month' }, { value: 'all', label: 'All time' }]&quot;
    :period=&quot;period&quot;
    :max-height=&quot;360&quot;
    score-suffix=&quot;pts&quot;
    @update:period=&quot;setPeriod&quot;
  />
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;casino&quot; @click=&quot;simulate&quot;>Simulate a round</MButton>
    <MButton icon=&quot;emoji_events&quot; @click=&quot;winMatch&quot;>Win a match +650</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MLeaderboard, MButton, type LeaderboardEntry } from '@m3ui-vue/m3ui-vue'

const NAMES = ['Nova', 'Kestrel', 'Juniper', 'Rook', 'Sable', 'Vesper', 'Orrin', 'Tamsin', 'Lumen', 'Quill', 'Brindle', 'Wren', 'Calder', 'Mirelle']
const make = (seed: number): LeaderboardEntry[] => [
  ...NAMES.map((name, i) => ({ id: name, name, score: Math.round(4200 - i * 230 + ((seed * (i + 3) * 97) % 400)) })),
  { id: 'me', name: 'You (Ash)', score: Math.round(2100 + seed * 60) },
]
const boards: Record<string, LeaderboardEntry[]> = { week: make(1), month: make(5), all: make(9).map((e) => ({ ...e, score: e.score * 12 })) }
const period = ref('week')
const arena = ref<LeaderboardEntry[]>(boards.week!)

function setPeriod(p: string | number) {
  period.value = String(p)
  arena.value = boards[period.value]!
}
function simulate() {
  arena.value = arena.value.map((e) => ({ ...e, score: Math.max(0, e.score + Math.round((Math.random() - 0.4) * 500)) }))
}
function winMatch() {
  arena.value = arena.value.map((e) => (e.id === 'me' ? { ...e, score: e.score + 650 } : e))
}`">
      <div class="flex w-full max-w-md flex-col gap-3">
        <MLeaderboard
          :entries="arena"
          current-id="me"
          :periods="[{ value: 'week', label: 'This week' }, { value: 'month', label: 'Month' }, { value: 'all', label: 'All time' }]"
          :period="period"
          :max-height="360"
          score-suffix="pts"
          @update:period="setPeriod"
        />
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="casino" @click="simulate">Simulate a round</MButton>
          <MButton icon="emoji_events" @click="winMatch">Win a match +650</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Guild Podium" description="podium puts the top three on M3-shaped pedestals; the list continues from fourth. Subtitles and class icons per player." :code="`<MLeaderboard :entries=&quot;guild&quot; podium score-suffix=&quot;XP&quot; class=&quot;max-w-md&quot; />`"
      :script="`import { ref } from 'vue'
import { MLeaderboard, type LeaderboardEntry } from '@m3ui-vue/m3ui-vue'

const guild = ref<LeaderboardEntry[]>([
  { id: 1, name: 'Ysolde', score: 18450, subtitle: 'Ironbark Guild', icon: 'shield' },
  { id: 2, name: 'Teodor', score: 17120, subtitle: 'Saltmarsh', icon: 'auto_awesome' },
  { id: 3, name: 'Imke', score: 16990, subtitle: 'Ironbark Guild', icon: 'swords' },
  { id: 4, name: 'Bashir', score: 15020, subtitle: 'Northwatch', icon: 'swords' },
  { id: 5, name: 'Odile', score: 14400, subtitle: 'Saltmarsh', icon: 'healing' },
  { id: 6, name: 'Pim', score: 12250, subtitle: 'Northwatch', icon: 'shield' },
])`">
      <MLeaderboard :entries="guild" podium score-suffix="XP" class="max-w-md" />
    </ComponentDemo>

    <ComponentDemo title="Step Challenge" description="Outside games: an office step challenge with compact numbers, no medals, and selectable rows." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <MLeaderboard :entries=&quot;steps&quot; :medals=&quot;false&quot; :score-format=&quot;{ notation: 'compact', maximumFractionDigits: 1 }&quot; score-suffix=&quot;steps&quot; selectable @select=&quot;picked = $event&quot; />
  <p v-if=&quot;picked&quot; class=&quot;flex items-center gap-2 text-body-medium&quot;>
    <MIcon name=&quot;directions_walk&quot; :size=&quot;18&quot; class=&quot;text-primary&quot; />
    {{ picked.entry.name }} is #{{ picked.rank }}, about {{ daily.toLocaleString() }} steps a day.
  </p>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MLeaderboard, MIcon, type LeaderboardEntry } from '@m3ui-vue/m3ui-vue'

const steps = ref<LeaderboardEntry[]>([
  { id: 'a', name: 'Lena Park', score: 1284000, subtitle: 'Design' },
  { id: 'b', name: 'Marco Ruiz', score: 1190500, subtitle: 'Sales' },
  { id: 'c', name: 'Ada Chen', score: 1032800, subtitle: 'Engineering' },
  { id: 'd', name: 'Sam Okafor', score: 998200, subtitle: 'Support' },
  { id: 'e', name: 'Noor Haddad', score: 876400, subtitle: 'Engineering' },
])
const picked = ref<{ entry: LeaderboardEntry; rank: number } | null>(null)
const daily = computed(() => (picked.value ? Math.round(picked.value.entry.score / 30) : 0))`">
      <div class="flex w-full max-w-md flex-col gap-3">
        <MLeaderboard :entries="steps" :medals="false" :score-format="{ notation: 'compact', maximumFractionDigits: 1 }" score-suffix="steps" selectable @select="picked = $event" />
        <p v-if="picked" class="flex items-center gap-2 text-body-medium">
          <MIcon name="directions_walk" :size="18" class="text-primary" />
          {{ picked.entry.name }} is #{{ picked.rank }}, about {{ daily.toLocaleString() }} steps a day.
        </p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MLeaderboard" />
  </div>
</template>
