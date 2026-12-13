<script setup lang="ts">
import { ref } from 'vue'
import { MCharacterStats, MButton, type CharacterStat, type CharacterEquipment } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Level up ──
const level = ref(6)
const xp = ref(320)
const points = ref(3)
const stats = ref<CharacterStat[]>([
  { id: 'str', label: 'Strength', value: 14, max: 30, icon: 'fitness_center', bonus: 3, color: 'error' },
  { id: 'dex', label: 'Dexterity', value: 18, max: 30, icon: 'sprint', bonus: 2, color: 'success' },
  { id: 'int', label: 'Intellect', value: 9, max: 30, icon: 'psychology', color: 'info' },
  { id: 'vit', label: 'Vitality', value: 12, max: 30, icon: 'favorite', bonus: 5, color: 'tertiary' },
  { id: 'luck', label: 'Luck', value: 7, max: 30, icon: 'clover', color: 'warning' },
])
const gear: CharacterEquipment[] = [
  { slot: 'Weapon', name: 'Thornwood Bow', icon: 'architecture', rarity: 'rare' },
  { slot: 'Chest', name: 'Ranger\'s Jerkin', icon: 'apparel', rarity: 'uncommon' },
  { slot: 'Ring', name: 'Band of the Fox', icon: 'diamond', rarity: 'epic' },
  { slot: 'Boots', name: 'Softstep Boots', icon: 'steps', rarity: 'common' },
]
function onLevelUp() {
  points.value += 2
}

// ── Compare ──
const knight: CharacterStat[] = [
  { id: 'atk', label: 'Attack', value: 72 }, { id: 'def', label: 'Defense', value: 90 }, { id: 'spd', label: 'Speed', value: 35 },
  { id: 'mag', label: 'Magic', value: 20 }, { id: 'hp', label: 'Health', value: 85 }, { id: 'rng', label: 'Range', value: 15 },
]
const sorceress: CharacterStat[] = [
  { id: 'atk', label: 'Attack', value: 40 }, { id: 'def', label: 'Defense', value: 30 }, { id: 'spd', label: 'Speed', value: 55 },
  { id: 'mag', label: 'Magic', value: 95 }, { id: 'hp', label: 'Health', value: 45 }, { id: 'rng', label: 'Range', value: 80 },
]

// ── Training ──
const athlete = ref<CharacterStat[]>([
  { id: 'end', label: 'Endurance', value: 62, icon: 'directions_run' },
  { id: 'pow', label: 'Power', value: 48, icon: 'bolt' },
  { id: 'mob', label: 'Mobility', value: 35, icon: 'self_improvement' },
])
function train() {
  athlete.value = athlete.value.map((s) => ({ ...s, value: Math.min(100, s.value + Math.round(Math.random() * 12)) }))
}

const props: PropDef[] = [
  { name: 'stats', type: 'CharacterStat[]', description: '{ id, label, value, max?, bonus?, icon?, color? } (v-model:stats with allocatable)' },
  { name: 'name', type: 'string', description: 'Character name' },
  { name: 'subtitle', type: 'string', description: 'Class, title or role' },
  { name: 'avatar', type: 'string', description: 'Portrait URL (initials without one)' },
  { name: 'level', type: 'number', description: 'Level, as a chip (or the experience bar\'s level with xp)' },
  { name: 'xp', type: 'number', description: 'XP within the level: shows an MExperienceBar (v-model:xp, v-model:level forwarded)' },
  { name: 'xpForLevel', type: 'number | ((level) => number)', description: 'XP a level needs (MExperienceBar)' },
  { name: 'max', type: 'number', default: '100', description: 'Top of the scale for stats without their own' },
  { name: 'display', type: "'bars' | 'radar' | 'both'", default: "'bars'", description: 'Bars, a radar (3+ stats), or both side by side when wide enough' },
  { name: 'points', type: 'number', description: 'Points to spend (v-model:points)' },
  { name: 'allocatable', type: 'boolean', default: 'false', description: '+ spends a point on a stat, − takes back one spent here' },
  { name: 'equipment', type: 'CharacterEquipment[]', description: '{ slot, name, icon?, rarity? } summary under the stats' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Bars and radar color for stats without their own' },
]
const events: EventDef[] = [
  { name: 'update:stats', payload: 'CharacterStat[]', description: 'A point was spent or taken back' },
  { name: 'update:points', payload: 'number', description: 'Points left' },
  { name: 'update:xp / update:level / level-up', payload: 'number', description: 'Forwarded from the experience bar' },
]
const slots: SlotDef[] = [
  { name: 'header', description: 'Replaces the portrait, name and level' },
  { name: 'stat', scope: '{ stat }', description: 'After a stat\'s bar' },
  { name: 'equipment', description: 'Replaces the equipment summary' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCharacterStats</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A character sheet: portrait, name, class and level (with an MExperienceBar when you pass <code>xp</code>), the
        attributes as bars, a radar, or both side by side once the container is wide enough, and a summary of the
        equipment. Gear bonuses draw as a lighter end on each bar and a dashed outline on the radar. With
        <code>allocatable</code>, + spends a point and − takes back the ones spent in this session. Values spring to their
        new size. The radar is plain SVG, no chart dependency. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Level Up" description="Gain XP to level up (two points per level), then spend them. Bars and radar together, bonuses from the gear in a lighter tone." :code="`<div class=&quot;flex w-full max-w-3xl flex-col gap-3&quot;>
  <MCharacterStats
    v-model:stats=&quot;stats&quot;
    v-model:points=&quot;points&quot;
    v-model:level=&quot;level&quot;
    v-model:xp=&quot;xp&quot;
    name=&quot;Wren Ashdown&quot;
    subtitle=&quot;Ranger · Thornwood&quot;
    :xp-for-level=&quot;500&quot;
    display=&quot;both&quot;
    allocatable
    :equipment=&quot;gear&quot;
    class=&quot;rounded-xl bg-surface-container-low p-4&quot;
    @level-up=&quot;onLevelUp&quot;
  />
  <MButton variant=&quot;tonal&quot; icon=&quot;star&quot; class=&quot;self-start&quot; @click=&quot;xp += 260&quot;>Finish a quest +260 XP</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MCharacterStats, MButton, type CharacterStat, type CharacterEquipment } from '@m3ui-vue/m3ui-vue'

const level = ref(6)
const xp = ref(320)
const points = ref(3)
const stats = ref<CharacterStat[]>([
  { id: 'str', label: 'Strength', value: 14, max: 30, icon: 'fitness_center', bonus: 3, color: 'error' },
  { id: 'dex', label: 'Dexterity', value: 18, max: 30, icon: 'sprint', bonus: 2, color: 'success' },
  { id: 'int', label: 'Intellect', value: 9, max: 30, icon: 'psychology', color: 'info' },
  { id: 'vit', label: 'Vitality', value: 12, max: 30, icon: 'favorite', bonus: 5, color: 'tertiary' },
  { id: 'luck', label: 'Luck', value: 7, max: 30, icon: 'clover', color: 'warning' },
])
const gear: CharacterEquipment[] = [
  { slot: 'Weapon', name: 'Thornwood Bow', icon: 'architecture', rarity: 'rare' },
  { slot: 'Chest', name: 'Ranger\\'s Jerkin', icon: 'apparel', rarity: 'uncommon' },
  { slot: 'Ring', name: 'Band of the Fox', icon: 'diamond', rarity: 'epic' },
  { slot: 'Boots', name: 'Softstep Boots', icon: 'steps', rarity: 'common' },
]
function onLevelUp() {
  points.value += 2
}`">
      <div class="flex w-full max-w-3xl flex-col gap-3">
        <MCharacterStats
          v-model:stats="stats"
          v-model:points="points"
          v-model:level="level"
          v-model:xp="xp"
          name="Wren Ashdown"
          subtitle="Ranger · Thornwood"
          :xp-for-level="500"
          display="both"
          allocatable
          :equipment="gear"
          class="rounded-xl bg-surface-container-low p-4"
          @level-up="onLevelUp"
        />
        <MButton variant="tonal" icon="star" class="self-start" @click="xp += 260">Finish a quest +260 XP</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Class Select" description="Radar only, one color per class, for a character-creation screen." :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MCharacterStats :stats=&quot;knight&quot; name=&quot;Knight&quot; subtitle=&quot;Holds the line&quot; display=&quot;radar&quot; color=&quot;primary&quot; class=&quot;rounded-xl bg-surface-container-low p-4&quot; />
  <MCharacterStats :stats=&quot;sorceress&quot; name=&quot;Sorceress&quot; subtitle=&quot;Strikes from afar&quot; display=&quot;radar&quot; color=&quot;tertiary&quot; class=&quot;rounded-xl bg-surface-container-low p-4&quot; />
</div>`"
      :script="`import { MCharacterStats, type CharacterStat } from '@m3ui-vue/m3ui-vue'

const knight: CharacterStat[] = [
  { id: 'atk', label: 'Attack', value: 72 }, { id: 'def', label: 'Defense', value: 90 }, { id: 'spd', label: 'Speed', value: 35 },
  { id: 'mag', label: 'Magic', value: 20 }, { id: 'hp', label: 'Health', value: 85 }, { id: 'rng', label: 'Range', value: 15 },
]
const sorceress: CharacterStat[] = [
  { id: 'atk', label: 'Attack', value: 40 }, { id: 'def', label: 'Defense', value: 30 }, { id: 'spd', label: 'Speed', value: 55 },
  { id: 'mag', label: 'Magic', value: 95 }, { id: 'hp', label: 'Health', value: 45 }, { id: 'rng', label: 'Range', value: 80 },
]`">
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MCharacterStats :stats="knight" name="Knight" subtitle="Holds the line" display="radar" color="primary" class="rounded-xl bg-surface-container-low p-4" />
        <MCharacterStats :stats="sorceress" name="Sorceress" subtitle="Strikes from afar" display="radar" color="tertiary" class="rounded-xl bg-surface-container-low p-4" />
      </div>
    </ComponentDemo>

    <ComponentDemo title="Training Profile" description="A fitness app: bars only, no header, values that spring when they change." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <MCharacterStats :stats=&quot;athlete&quot; color=&quot;secondary&quot; />
  <MButton variant=&quot;tonal&quot; color=&quot;secondary&quot; icon=&quot;exercise&quot; class=&quot;self-start&quot; @click=&quot;train&quot;>Log a workout</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MCharacterStats, MButton, type CharacterStat } from '@m3ui-vue/m3ui-vue'

const athlete = ref<CharacterStat[]>([
  { id: 'end', label: 'Endurance', value: 62, icon: 'directions_run' },
  { id: 'pow', label: 'Power', value: 48, icon: 'bolt' },
  { id: 'mob', label: 'Mobility', value: 35, icon: 'self_improvement' },
])
function train() {
  athlete.value = athlete.value.map((s) => ({ ...s, value: Math.min(100, s.value + Math.round(Math.random() * 12)) }))
}`">
      <div class="flex w-full max-w-md flex-col gap-3">
        <MCharacterStats :stats="athlete" color="secondary" />
        <MButton variant="tonal" color="secondary" icon="exercise" class="self-start" @click="train">Log a workout</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MCharacterStats" />
  </div>
</template>
