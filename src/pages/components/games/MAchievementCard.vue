<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAchievementCard, MButton, MChip, type AchievementRarity } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Unlock one ──
const kills = ref(7)
const slayer = computed(() => kills.value >= 10)

// ── Trophy case ──
interface Trophy { id: string; title: string; description: string; icon: string; rarity: AchievementRarity; unlocked: boolean; points: number; percent: number; secret?: boolean; unlockedAt?: string }
const trophies = ref<Trophy[]>([
  { id: 'first', title: 'First Steps', description: 'Finish the tutorial.', icon: 'footprint', rarity: 'common', unlocked: true, points: 5, percent: 92.4, unlockedAt: '2026-11-02' },
  { id: 'angler', title: 'Angler', description: 'Catch 50 fish.', icon: 'set_meal', rarity: 'uncommon', unlocked: true, points: 10, percent: 41.2, unlockedAt: '2026-11-19' },
  { id: 'cartographer', title: 'Cartographer', description: 'Reveal every region of the map.', icon: 'map', rarity: 'rare', unlocked: false, points: 25, percent: 12.8 },
  { id: 'untouchable', title: 'Untouchable', description: 'Beat a boss without taking damage.', icon: 'shield', rarity: 'epic', unlocked: false, points: 50, percent: 3.1 },
  { id: 'secret', title: 'The Thirteenth Bell', description: 'Ring the bell no one knows about.', icon: 'notifications_active', rarity: 'legendary', unlocked: false, points: 100, percent: 0.4, secret: true },
  { id: 'chef', title: 'Head Chef', description: 'Cook every recipe once.', icon: 'skillet', rarity: 'rare', unlocked: false, points: 25, percent: 8.6 },
])
const score = computed(() => trophies.value.filter((t) => t.unlocked).reduce((s, t) => s + t.points, 0))
function unlockNext() {
  const next = trophies.value.find((t) => !t.unlocked)
  if (next) next.unlocked = true
  if (next) next.unlockedAt = new Date().toISOString()
}
function lockAll() {
  trophies.value.forEach((t, i) => { if (i > 1) t.unlocked = false })
}

// ── Streaks ──
const streak = ref(4)

const props: PropDef[] = [
  { name: 'title', type: 'string', description: 'The achievement\'s name' },
  { name: 'description', type: 'string', description: 'How to get it' },
  { name: 'icon', type: 'string', description: "Icon on the badge (default 'trophy')" },
  { name: 'rarity', type: "'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'", default: "'common'", description: 'Picks the badge color (INVENTORY_RARITY_COLORS) and the label' },
  { name: 'color', type: 'string', description: 'Badge color instead of the rarity\'s: an M3 role or any CSS color' },
  { name: 'shape', type: 'ShapeName', default: "'Cookie9Sided'", description: 'Badge shape (M3 expressive shapes)' },
  { name: 'unlocked', type: 'boolean', default: 'false', description: 'Turning it true plays the celebration once' },
  { name: 'progress', type: 'number', description: 'Progress so far, for a counted achievement (with target)' },
  { name: 'target', type: 'number', description: 'Count needed' },
  { name: 'points', type: 'number', description: 'Points it\'s worth' },
  { name: 'unlockedAt', type: 'Date | string | number', description: 'When it was unlocked (formatted in the app\'s language)' },
  { name: 'percent', type: 'number', description: 'Share of players who have it' },
  { name: 'secret', type: 'boolean', default: 'false', description: 'Hide the title and description until unlocked' },
  { name: 'celebrate', type: 'boolean', default: 'true', description: 'Confetti in the rarity color on unlock' },
  { name: 'layout', type: "'row' | 'tile'", default: "'row'", description: 'Badge beside the text, or stacked for a grid' },
]
const events: EventDef[] = [
  { name: 'unlock', payload: '—', description: 'unlocked turned true after the first render' },
]
const slots: SlotDef[] = [
  { name: 'badge', scope: '{ unlocked }', description: 'Badge content instead of the icon' },
  { name: 'default', description: 'Extra content under the description' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAchievementCard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An achievement: an M3 expressive-shape badge in its rarity's color, the title, description, points, and either the
        unlock date or the progress toward it. Locked ones are greyed out with a lock on the badge; <code>secret</code> ones
        hide their name until unlocked. When <code>unlocked</code> turns true the card celebrates once: the badge springs
        and bursts, a shine sweeps across, confetti flies in the rarity color, <code>unlock</code> is emitted and it's
        announced. <code>layout="tile"</code> stacks it for a trophy grid. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Unlock It" description="A counted achievement: progress until the target, then the celebration." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <MAchievementCard
    title=&quot;Wolfbane&quot;
    description=&quot;Defeat 10 dire wolves.&quot;
    icon=&quot;pets&quot;
    rarity=&quot;rare&quot;
    :points=&quot;25&quot;
    :progress=&quot;kills&quot;
    :target=&quot;10&quot;
    :unlocked=&quot;slayer&quot;
    unlocked-at=&quot;2026-12-12&quot;
  />
  <div class=&quot;flex gap-2&quot;>
    <MButton icon=&quot;swords&quot; :disabled=&quot;slayer&quot; @click=&quot;kills++&quot;>Slay a wolf</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;replay&quot; @click=&quot;kills = 7&quot;>Reset</MButton>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MAchievementCard, MButton } from '@m3ui-vue/m3ui-vue'

const kills = ref(7)
const slayer = computed(() => kills.value >= 10)`">
      <div class="flex w-full max-w-md flex-col gap-3">
        <MAchievementCard
          title="Wolfbane"
          description="Defeat 10 dire wolves."
          icon="pets"
          rarity="rare"
          :points="25"
          :progress="kills"
          :target="10"
          :unlocked="slayer"
          unlocked-at="2026-12-12"
        />
        <div class="flex gap-2">
          <MButton icon="swords" :disabled="slayer" @click="kills++">Slay a wolf</MButton>
          <MButton variant="text" icon="replay" @click="kills = 7">Reset</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Trophy Case" description="Tiles in a grid, every rarity, a secret one, the share of players. Unlock them one by one." :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-2&quot;>
    <MChip tone=&quot;primary&quot; icon=&quot;military_tech&quot;>{{ score }} points</MChip>
    <MButton variant=&quot;tonal&quot; icon=&quot;lock_open&quot; @click=&quot;unlockNext&quot;>Unlock next</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;lock&quot; @click=&quot;lockAll&quot;>Lock again</MButton>
  </div>
  <div class=&quot;grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3&quot;>
    <MAchievementCard v-for=&quot;t in trophies&quot; :key=&quot;t.id&quot; v-bind=&quot;t&quot; layout=&quot;tile&quot; class=&quot;h-full&quot; />
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MAchievementCard, MButton, MChip, type AchievementRarity } from '@m3ui-vue/m3ui-vue'

interface Trophy { id: string; title: string; description: string; icon: string; rarity: AchievementRarity; unlocked: boolean; points: number; percent: number; secret?: boolean; unlockedAt?: string }
const trophies = ref<Trophy[]>([
  { id: 'first', title: 'First Steps', description: 'Finish the tutorial.', icon: 'footprint', rarity: 'common', unlocked: true, points: 5, percent: 92.4, unlockedAt: '2026-11-02' },
  { id: 'angler', title: 'Angler', description: 'Catch 50 fish.', icon: 'set_meal', rarity: 'uncommon', unlocked: true, points: 10, percent: 41.2, unlockedAt: '2026-11-19' },
  { id: 'cartographer', title: 'Cartographer', description: 'Reveal every region of the map.', icon: 'map', rarity: 'rare', unlocked: false, points: 25, percent: 12.8 },
  { id: 'untouchable', title: 'Untouchable', description: 'Beat a boss without taking damage.', icon: 'shield', rarity: 'epic', unlocked: false, points: 50, percent: 3.1 },
  { id: 'secret', title: 'The Thirteenth Bell', description: 'Ring the bell no one knows about.', icon: 'notifications_active', rarity: 'legendary', unlocked: false, points: 100, percent: 0.4, secret: true },
  { id: 'chef', title: 'Head Chef', description: 'Cook every recipe once.', icon: 'skillet', rarity: 'rare', unlocked: false, points: 25, percent: 8.6 },
])
const score = computed(() => trophies.value.filter((t) => t.unlocked).reduce((s, t) => s + t.points, 0))
function unlockNext() {
  const next = trophies.value.find((t) => !t.unlocked)
  if (next) next.unlocked = true
  if (next) next.unlockedAt = new Date().toISOString()
}
function lockAll() {
  trophies.value.forEach((t, i) => { if (i > 1) t.unlocked = false })
}`">
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <MChip tone="primary" icon="military_tech">{{ score }} points</MChip>
          <MButton variant="tonal" icon="lock_open" @click="unlockNext">Unlock next</MButton>
          <MButton variant="text" icon="lock" @click="lockAll">Lock again</MButton>
        </div>
        <div class="grid grid-cols-[repeat(auto-fill,minmax(170px,1fr))] gap-3">
          <MAchievementCard v-for="t in trophies" :key="t.id" v-bind="t" layout="tile" class="h-full" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Habit Streak" description="Gamification in a habit app: a custom color and shape, the streak count drawn in the badge slot, no confetti." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <MAchievementCard title=&quot;One Week Strong&quot; description=&quot;Meditate seven days in a row.&quot; color=&quot;tertiary&quot; shape=&quot;Flower&quot; :progress=&quot;streak&quot; :target=&quot;7&quot; :unlocked=&quot;streak >= 7&quot; :celebrate=&quot;false&quot;>
    <template #badge>
      <span class=&quot;text-title-large font-bold tabular-nums&quot;>{{ Math.min(streak, 7) }}</span>
    </template>
  </MAchievementCard>
  <MButton variant=&quot;tonal&quot; color=&quot;tertiary&quot; icon=&quot;self_improvement&quot; class=&quot;self-start&quot; @click=&quot;streak = streak >= 7 ? 1 : streak + 1&quot;>Log today</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MAchievementCard, MButton } from '@m3ui-vue/m3ui-vue'

const streak = ref(4)`">
      <div class="flex w-full max-w-md flex-col gap-3">
        <MAchievementCard title="One Week Strong" description="Meditate seven days in a row." color="tertiary" shape="Flower" :progress="streak" :target="7" :unlocked="streak >= 7" :celebrate="false">
          <template #badge>
            <span class="text-title-large font-bold tabular-nums">{{ Math.min(streak, 7) }}</span>
          </template>
        </MAchievementCard>
        <MButton variant="tonal" color="tertiary" icon="self_improvement" class="self-start" @click="streak = streak >= 7 ? 1 : streak + 1">Log today</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MAchievementCard" />
  </div>
</template>
