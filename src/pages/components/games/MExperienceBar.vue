<script setup lang="ts">
import { ref } from 'vue'
import { MExperienceBar, MButton, MIconButton, MIcon, MAvatar, type ShapeName } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// Kept in sync by the bar: XP past a level rolls into the next one
const questLevel = ref(1)
const questXp = ref(60)
const xpCurve = (level: number) => 100 + (level - 1) * 75
const rewards: Record<number, string> = { 2: 'Sprint', 3: 'The forge', 5: 'A mount', 8: 'Second talent row', 10: 'Raids' }
const unlocked = ref<{ level: number; reward: string }[]>([])

function onLevelUp(level: number) {
  unlocked.value = [{ level, reward: rewards[level] ?? '+1 talent point' }, ...unlocked.value].slice(0, 3)
}
function newCharacter() {
  questLevel.value = 1
  questXp.value = 0
  unlocked.value = []
}

const player = ref({ level: 7, xp: 820 })

// What the server answers after a play session elsewhere
function syncPlayer() {
  player.value = { level: player.value.level + 1 + Math.floor(Math.random() * 2), xp: Math.floor(Math.random() * 900) }
}

const skillCurve = (level: number) => 60 * level
const skills = ref<{ name: string; icon: string; color: string; shape: ShapeName; xp: number }[]>([
  { name: 'Mining', icon: 'hardware', color: '#8d6e63', shape: 'Gem', xp: 140 },
  { name: 'Fishing', icon: 'set_meal', color: 'info', shape: 'Clover8Leaf', xp: 40 },
  { name: 'Cooking', icon: 'skillet', color: 'error', shape: 'Sunny', xp: 300 },
  { name: 'Magic', icon: 'wand_stars', color: 'tertiary', shape: 'Flower', xp: 610 },
])

const rankXp = ref(1320)



const props: PropDef[] = [
  { name: 'xp', type: 'number', description: 'XP within the current level (v-model:xp); more than the level needs carries over into the next ones' },
  { name: 'level', type: 'number', default: '1', description: 'Current level (v-model:level)' },
  { name: 'xpForLevel', type: 'number | ((level: number) => number)', default: '100', description: 'XP a level needs to reach the next one: the same for every level, or a curve' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Bar and badge color: an M3 role or any CSS color' },
  { name: 'badgeShape', type: 'ShapeName', default: "'Cookie9Sided'", description: "Badge shape, one of M3's expressive shapes (see MShape)" },
  { name: 'showLabel', type: 'boolean', default: 'true', description: 'Show the level and xp / max XP above the bar' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Bar thickness (6, 12 or 20 px) and badge size' },
  { name: 'maxAnimatedLevels', type: 'number', default: '3', description: 'Levels played one by one when several are gained at once; the rest are passed at once' },
]
const events: EventDef[] = [
  { name: 'level-up', payload: 'level: number', description: 'The bar passed a level (once per level gained, also the skipped ones)' },
  { name: 'update:level', payload: 'level: number', description: 'XP rolled over: the level after carrying the surplus (v-model:level)' },
  { name: 'update:xp', payload: 'xp: number', description: 'XP rolled over: the XP left within that level (v-model:xp)' },
]
const slots: SlotDef[] = [
  { name: 'badge', scope: '{ level, levelingUp }', description: 'Replaces the shape badge; levelingUp is true while the bar runs through levels' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MExperienceBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The level in an M3 expressive-shape badge, and the progress toward the next one in a bar. When the XP crosses a level
        (the parent raises <code>level</code>, or passes more <code>xp</code> than the level needs: the surplus carries over),
        the bar fills up, the badge bursts, and the bar starts again from empty, once per level gained, emitting
        <code>level-up</code> each time and announcing it to screen readers. Past <code>maxAnimatedLevels</code> the extra
        levels are passed at once. <code>xpForLevel</code> is a number or a curve. Under reduced motion it jumps, still
        emitting. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Quest Rewards" description="XP on a rising curve, bound with v-model:level and v-model:xp: when XP rolls over, the parent gets the new level and the XP left. Clearing the keep crosses several levels at once: the first are passed instantly, the last three play out." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-4&quot;>
  <MExperienceBar v-model:level=&quot;questLevel&quot; v-model:xp=&quot;questXp&quot; :xp-for-level=&quot;xpCurve&quot; size=&quot;lg&quot; @level-up=&quot;onLevelUp&quot; />
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;pets&quot; @click=&quot;questXp += 40&quot;>Slay a wolf +40</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;assignment_turned_in&quot; @click=&quot;questXp += 350&quot;>Finish a quest +350</MButton>
    <MButton icon=&quot;castle&quot; @click=&quot;questXp += 2500&quot;>Clear the keep +2500</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;replay&quot; @click=&quot;newCharacter&quot;>New character</MButton>
  </div>
  <code class=&quot;text-body-small text-on-surface-variant&quot;>save → { level: {{ questLevel }}, xp: {{ questXp }} }</code>
  <ul class=&quot;min-h-20 space-y-1 text-body-medium&quot;>
    <li v-for=&quot;u in unlocked&quot; :key=&quot;u.level&quot; class=&quot;flex items-center gap-2&quot;>
      <MIcon name=&quot;lock_open&quot; :size=&quot;18&quot; class=&quot;text-primary&quot; />
      Level {{ u.level }}: {{ u.reward }}
    </li>
  </ul>
</div>`"
      :script="`import { ref } from 'vue'
import { MExperienceBar, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

// Kept in sync by the bar: XP past a level rolls into the next one
const questLevel = ref(1)
const questXp = ref(60)
const xpCurve = (level: number) => 100 + (level - 1) * 75
const rewards: Record<number, string> = { 2: 'Sprint', 3: 'The forge', 5: 'A mount', 8: 'Second talent row', 10: 'Raids' }
const unlocked = ref<{ level: number; reward: string }[]>([])

function onLevelUp(level: number) {
  unlocked.value = [{ level, reward: rewards[level] ?? '+1 talent point' }, ...unlocked.value].slice(0, 3)
}
function newCharacter() {
  questLevel.value = 1
  questXp.value = 0
  unlocked.value = []
}`">
      <div class="flex w-full max-w-md flex-col gap-4">
        <MExperienceBar v-model:level="questLevel" v-model:xp="questXp" :xp-for-level="xpCurve" size="lg" @level-up="onLevelUp" />
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="pets" @click="questXp += 40">Slay a wolf +40</MButton>
          <MButton variant="tonal" icon="assignment_turned_in" @click="questXp += 350">Finish a quest +350</MButton>
          <MButton icon="castle" @click="questXp += 2500">Clear the keep +2500</MButton>
          <MButton variant="text" icon="replay" @click="newCharacter">New character</MButton>
        </div>
        <code class="text-body-small text-on-surface-variant">save → { level: {{ questLevel }}, xp: {{ questXp }} }</code>
        <ul class="min-h-20 space-y-1 text-body-medium">
          <li v-for="u in unlocked" :key="u.level" class="flex items-center gap-2">
            <MIcon name="lock_open" :size="18" class="text-primary" />
            Level {{ u.level }}: {{ u.reward }}
          </li>
        </ul>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Synced From the Server" description="The server owns the level and the XP: pass both and the bar plays the gap. A bonus past 1000 XP rolls into the next level, and v-model writes the carried values back." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-4&quot;>
  <MExperienceBar v-model:xp=&quot;player.xp&quot; v-model:level=&quot;player.level&quot; :xp-for-level=&quot;1000&quot; color=&quot;tertiary&quot; badge-shape=&quot;SoftBurst&quot; />
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; color=&quot;tertiary&quot; icon=&quot;sync&quot; @click=&quot;syncPlayer&quot;>Sync from server</MButton>
    <MButton variant=&quot;text&quot; color=&quot;tertiary&quot; icon=&quot;redeem&quot; @click=&quot;player.xp += 400&quot;>Daily bonus +400</MButton>
  </div>
  <code class=&quot;text-body-small text-on-surface-variant&quot;>GET /api/me → {{ JSON.stringify(player) }}</code>
</div>`"
      :script="`import { ref } from 'vue'
import { MExperienceBar, MButton } from '@m3ui-vue/m3ui-vue'

const player = ref({ level: 7, xp: 820 })

// What the server answers after a play session elsewhere
function syncPlayer() {
  player.value = { level: player.value.level + 1 + Math.floor(Math.random() * 2), xp: Math.floor(Math.random() * 900) }
}`">
      <div class="flex w-full max-w-md flex-col gap-4">
        <MExperienceBar v-model:xp="player.xp" v-model:level="player.level" :xp-for-level="1000" color="tertiary" badge-shape="SoftBurst" />
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" color="tertiary" icon="sync" @click="syncPlayer">Sync from server</MButton>
          <MButton variant="text" color="tertiary" icon="redeem" @click="player.xp += 400">Daily bonus +400</MButton>
        </div>
        <code class="text-body-small text-on-surface-variant">GET /api/me → {{ JSON.stringify(player) }}</code>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Skills" description="One bar per skill, each in its own color and badge shape. Train them." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <div v-for=&quot;s in skills&quot; :key=&quot;s.name&quot; class=&quot;flex items-center gap-2&quot;>
    <span class=&quot;w-16 shrink-0 text-label-large&quot;>{{ s.name }}</span>
    <MExperienceBar class=&quot;min-w-0 flex-1&quot; :xp=&quot;s.xp&quot; :xp-for-level=&quot;skillCurve&quot; :color=&quot;s.color&quot; :badge-shape=&quot;s.shape&quot; size=&quot;sm&quot; />
    <MIconButton :icon=&quot;s.icon&quot; :label=&quot;\`Train \${s.name}\`&quot; variant=&quot;tonal&quot; @click=&quot;s.xp += 35&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MExperienceBar, MIconButton, type ShapeName } from '@m3ui-vue/m3ui-vue'

const skillCurve = (level: number) => 60 * level
const skills = ref<{ name: string; icon: string; color: string; shape: ShapeName; xp: number }[]>([
  { name: 'Mining', icon: 'hardware', color: '#8d6e63', shape: 'Gem', xp: 140 },
  { name: 'Fishing', icon: 'set_meal', color: 'info', shape: 'Clover8Leaf', xp: 40 },
  { name: 'Cooking', icon: 'skillet', color: 'error', shape: 'Sunny', xp: 300 },
  { name: 'Magic', icon: 'wand_stars', color: 'tertiary', shape: 'Flower', xp: 610 },
])`">
      <div class="flex w-full max-w-md flex-col gap-3">
        <div v-for="s in skills" :key="s.name" class="flex items-center gap-2">
          <span class="w-16 shrink-0 text-label-large">{{ s.name }}</span>
          <MExperienceBar class="min-w-0 flex-1" :xp="s.xp" :xp-for-level="skillCurve" :color="s.color" :badge-shape="s.shape" size="sm" />
          <MIconButton :icon="s.icon" :label="`Train ${s.name}`" variant="tonal" @click="s.xp += 35" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Custom Badge" description="The badge slot replaces the shape; levelingUp is true while the bar runs through levels." :code="`<div class=&quot;flex w-full max-w-md flex-col items-start gap-3&quot;>
  <MExperienceBar class=&quot;w-full&quot; :xp=&quot;rankXp&quot; :xp-for-level=&quot;500&quot; color=&quot;secondary&quot; size=&quot;sm&quot;>
    <template #badge=&quot;{ level, levelingUp }&quot;>
      <span class=&quot;relative grid size-12 place-items-center rounded-xl bg-secondary-container text-on-secondary-container transition-transform duration-300&quot; :class=&quot;levelingUp && 'scale-110 ring-2 ring-secondary'&quot;>
        <MIcon name=&quot;military_tech&quot; :size=&quot;24&quot; />
        <span class=&quot;absolute -bottom-2 rounded-full bg-secondary px-1.5 text-label-small font-bold text-on-secondary&quot;>{{ level }}</span>
      </span>
    </template>
  </MExperienceBar>
  <MButton variant=&quot;tonal&quot; color=&quot;secondary&quot; icon=&quot;trophy&quot; @click=&quot;rankXp += 180&quot;>Win a match +180</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MExperienceBar, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const rankXp = ref(1320)`">
      <div class="flex w-full max-w-md flex-col items-start gap-3">
        <MExperienceBar class="w-full" :xp="rankXp" :xp-for-level="500" color="secondary" size="sm">
          <template #badge="{ level, levelingUp }">
            <span class="relative grid size-12 place-items-center rounded-xl bg-secondary-container text-on-secondary-container transition-transform duration-300" :class="levelingUp && 'scale-110 ring-2 ring-secondary'">
              <MIcon name="military_tech" :size="24" />
              <span class="absolute -bottom-2 rounded-full bg-secondary px-1.5 text-label-small font-bold text-on-secondary">{{ level }}</span>
            </span>
          </template>
        </MExperienceBar>
        <MButton variant="tonal" color="secondary" icon="trophy" @click="rankXp += 180">Win a match +180</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Profile Card" description="Without the texts (showLabel false): just the badge and the bar." :code="`<div class=&quot;flex w-full max-w-xs items-center gap-3 rounded-2xl bg-surface-container-high p-4&quot;>
  <MAvatar name=&quot;Mara Quill&quot; />
  <div class=&quot;flex min-w-0 flex-1 flex-col gap-1&quot;>
    <p class=&quot;truncate text-title-small&quot;>Mara Quill</p>
    <MExperienceBar :xp=&quot;2340&quot; :level=&quot;18&quot; :xp-for-level=&quot;4000&quot; size=&quot;sm&quot; :show-label=&quot;false&quot; badge-shape=&quot;Gem&quot; />
  </div>
</div>`"
      :script="`import { MExperienceBar, MAvatar } from '@m3ui-vue/m3ui-vue'`">
      <div class="flex w-full max-w-xs items-center gap-3 rounded-2xl bg-surface-container-high p-4">
        <MAvatar name="Mara Quill" />
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <p class="truncate text-title-small">Mara Quill</p>
          <MExperienceBar :xp="2340" :level="18" :xp-for-level="4000" size="sm" :show-label="false" badge-shape="Gem" />
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MExperienceBar" />
  </div>
</template>
