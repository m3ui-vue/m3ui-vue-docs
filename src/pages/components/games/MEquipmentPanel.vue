<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MEquipmentPanel, MInventoryGrid, MCharacterStats, MChip,
  type EquipmentSlot, type EquipmentItem, type InventoryItem, type CharacterStat,
} from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Paper doll + inventory ──
const slots: EquipmentSlot[] = [
  { id: 'head', label: 'Head', icon: 'face', accept: ['head'], side: 'start' },
  { id: 'neck', label: 'Neck', icon: 'circle', accept: ['neck'], side: 'start' },
  { id: 'chest', label: 'Chest', icon: 'apparel', accept: ['chest'], side: 'start' },
  { id: 'hands', label: 'Hands', icon: 'back_hand', accept: ['hands'], side: 'start' },
  { id: 'cloak', label: 'Cloak', icon: 'checkroom', accept: ['cloak'], side: 'end' },
  { id: 'legs', label: 'Legs', icon: 'airline_seat_legroom_normal', accept: ['legs'], side: 'end' },
  { id: 'feet', label: 'Feet', icon: 'steps', accept: ['feet'], side: 'end' },
  { id: 'ring', label: 'Ring', icon: 'diamond', accept: ['ring'], side: 'end' },
  { id: 'main', label: 'Main hand', icon: 'swords', accept: ['weapon'], side: 'bottom' },
  { id: 'off', label: 'Off hand', icon: 'shield', accept: ['shield', 'weapon'], side: 'bottom' },
]
const equipped = ref<Record<string, EquipmentItem | null | undefined>>({
  chest: { id: 'jerkin', name: 'Leather Jerkin', icon: 'apparel', type: 'chest', rarity: 'common', def: 4 },
  main: { id: 'shortsword', name: 'Shortsword', icon: 'swords', type: 'weapon', rarity: 'common', atk: 6 },
})
const bag = ref<InventoryItem[]>([
  { id: 'helm', name: 'Owl Helm', icon: 'shield_person', type: 'head', rarity: 'rare', def: 5, slot: 0 },
  { id: 'blade', name: 'Moonblade', icon: 'swords', type: 'weapon', rarity: 'epic', atk: 14, slot: 1 },
  { id: 'buckler', name: 'Buckler', icon: 'shield', type: 'shield', rarity: 'uncommon', def: 6, slot: 2 },
  { id: 'boots', name: 'Wanderer Boots', icon: 'steps', type: 'feet', rarity: 'uncommon', def: 2, slot: 3 },
  { id: 'amulet', name: 'Ember Amulet', icon: 'brightness_7', type: 'neck', rarity: 'legendary', atk: 8, slot: 6 },
  { id: 'ring', name: 'Signet', icon: 'diamond', type: 'ring', rarity: 'rare', atk: 3, def: 3, slot: 7 },
  { id: 'cloak', name: 'Dusk Cloak', icon: 'checkroom', type: 'cloak', rarity: 'epic', def: 7, slot: 8 },
  { id: 'apple', name: 'Apple', icon: 'nutrition', type: 'food', slot: 11, quantity: 4 },
])
const log = ref<string[]>([])
const gearStat = (key: 'atk' | 'def') => Object.values(equipped.value).reduce((s, it) => s + (Number(it?.[key]) || 0), 0)
const stats = computed<CharacterStat[]>(() => [
  { id: 'atk', label: 'Attack', value: 10, bonus: gearStat('atk'), max: 60, icon: 'swords', color: 'error' },
  { id: 'def', label: 'Defense', value: 8, bonus: gearStat('def'), max: 60, icon: 'shield', color: 'info' },
])

// ── Loadout ──
const loadoutSlots: EquipmentSlot[] = [
  { id: 'engine', label: 'Engine', icon: 'settings', side: 'start' },
  { id: 'turbo', label: 'Turbo', icon: 'air', side: 'start' },
  { id: 'tires', label: 'Tires', icon: 'tire_repair', side: 'end' },
  { id: 'paint', label: 'Paint', icon: 'format_paint', side: 'end' },
]
const loadout = ref<Record<string, EquipmentItem | null | undefined>>({
  engine: { id: 'v6', name: 'V6 Twin Cam', icon: 'settings', rarity: 'rare' },
  tires: { id: 'slicks', name: 'Race Slicks', icon: 'tire_repair', rarity: 'epic' },
  paint: { id: 'teal', name: 'Lagoon Teal', icon: 'format_paint', rarity: '#00897b' },
})
const removed = ref<string[]>([])

const props: PropDef[] = [
  { name: 'slots', type: 'EquipmentSlot[]', description: '{ id, label, icon? (placeholder), accept? (item types or a test), side?: start | end | bottom }' },
  { name: 'modelValue', type: 'Record<string, EquipmentItem | null>', default: '{}', description: 'Equipped items by slot id (v-model); items are inventory items, their type decides where they go' },
  { name: 'dragGroup', type: 'string', description: 'Trade items with an MInventoryGrid (or another panel) of the same dragGroup' },
  { name: 'slotSize', type: 'number', default: '56', description: 'Slot size in px' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No changes' },
  { name: 'label', type: 'string', description: 'Accessible name (default: the locale\'s "Equipment")' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'Record<string, EquipmentItem | null>', description: 'The equipment after a change' },
  { name: 'equip', payload: '{ slot, item, previous? }', description: 'An item landed on a slot (previous: what was there)' },
  { name: 'unequip', payload: '{ slot, item }', description: 'An item left the panel (to the inventory, or Delete / Backspace)' },
  { name: 'reject', payload: '{ slot, item }', description: 'Dropped on a slot that doesn\'t take it' },
  { name: 'item-click', payload: '{ slot, item }', description: 'An equipped item was clicked' },
]
const slotDefs: SlotDef[] = [
  { name: 'silhouette', description: 'The figure in the middle' },
  { name: 'item', scope: '{ item, slot }', description: 'An equipped item\'s content' },
  { name: 'tooltip', scope: '{ item, slot }', description: 'Rich tooltip for an equipped item' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MEquipmentPanel</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A paper doll: equipment slots around a figure. Drag equipped items between slots that take them (onto an equipped
        one to swap). Give it the same <code>dragGroup</code> as an MInventoryGrid and items travel both ways: from the bag
        onto a slot to equip (what was there goes back where the new one came from), from a slot into the bag to unequip.
        While something is carried, the slots that take it glow and the one under it shows whether it fits. It uses the
        library's drag pattern (a long press on touch, so the page still scrolls); Delete or Backspace unequips from the
        keyboard. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Gear Up" description="Bag and paper doll share dragGroup=&quot;hero&quot;. Equip the Moonblade over the Shortsword and the sword lands in the blade's old cell; the stats follow the gear." :code="`<div class=&quot;flex w-full flex-col gap-4 lg:flex-row lg:items-start&quot;>
  <MEquipmentPanel v-model=&quot;equipped&quot; :slots=&quot;slots&quot; drag-group=&quot;hero&quot; class=&quot;lg:max-w-md&quot;
    @equip=&quot;log.unshift(\`Equipped \${$event.item.name}\`)&quot; @unequip=&quot;log.unshift(\`Unequipped \${$event.item.name}\`)&quot; />
  <div class=&quot;flex min-w-0 flex-1 flex-col gap-3&quot;>
    <MInventoryGrid v-model=&quot;bag&quot; :rows=&quot;3&quot; :cols=&quot;6&quot; cell-size=&quot;fit&quot; drag-group=&quot;hero&quot; />
    <MCharacterStats :stats=&quot;stats&quot; />
    <div class=&quot;flex flex-wrap gap-1.5&quot;>
      <MChip v-for=&quot;(l, i) in log.slice(0, 3)&quot; :key=&quot;i&quot;>{{ l }}</MChip>
    </div>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MEquipmentPanel, MInventoryGrid, MCharacterStats, MChip, type EquipmentSlot, type EquipmentItem, type InventoryItem, type CharacterStat } from '@m3ui-vue/m3ui-vue'

const slots: EquipmentSlot[] = [
  { id: 'head', label: 'Head', icon: 'face', accept: ['head'], side: 'start' },
  { id: 'neck', label: 'Neck', icon: 'circle', accept: ['neck'], side: 'start' },
  { id: 'chest', label: 'Chest', icon: 'apparel', accept: ['chest'], side: 'start' },
  { id: 'hands', label: 'Hands', icon: 'back_hand', accept: ['hands'], side: 'start' },
  { id: 'cloak', label: 'Cloak', icon: 'checkroom', accept: ['cloak'], side: 'end' },
  { id: 'legs', label: 'Legs', icon: 'airline_seat_legroom_normal', accept: ['legs'], side: 'end' },
  { id: 'feet', label: 'Feet', icon: 'steps', accept: ['feet'], side: 'end' },
  { id: 'ring', label: 'Ring', icon: 'diamond', accept: ['ring'], side: 'end' },
  { id: 'main', label: 'Main hand', icon: 'swords', accept: ['weapon'], side: 'bottom' },
  { id: 'off', label: 'Off hand', icon: 'shield', accept: ['shield', 'weapon'], side: 'bottom' },
]
const equipped = ref<Record<string, EquipmentItem | null | undefined>>({
  chest: { id: 'jerkin', name: 'Leather Jerkin', icon: 'apparel', type: 'chest', rarity: 'common', def: 4 },
  main: { id: 'shortsword', name: 'Shortsword', icon: 'swords', type: 'weapon', rarity: 'common', atk: 6 },
})
const bag = ref<InventoryItem[]>([
  { id: 'helm', name: 'Owl Helm', icon: 'shield_person', type: 'head', rarity: 'rare', def: 5, slot: 0 },
  { id: 'blade', name: 'Moonblade', icon: 'swords', type: 'weapon', rarity: 'epic', atk: 14, slot: 1 },
  // … buckler, boots, amulet, ring, cloak, apples …
])
const log = ref<string[]>([])
const gearStat = (key: 'atk' | 'def') => Object.values(equipped.value).reduce((s, it) => s + (Number(it?.[key]) || 0), 0)
const stats = computed<CharacterStat[]>(() => [
  { id: 'atk', label: 'Attack', value: 10, bonus: gearStat('atk'), max: 60, icon: 'swords', color: 'error' },
  { id: 'def', label: 'Defense', value: 8, bonus: gearStat('def'), max: 60, icon: 'shield', color: 'info' },
])`">
      <div class="flex w-full flex-col gap-4 lg:flex-row lg:items-start">
        <MEquipmentPanel
          v-model="equipped"
          :slots="slots"
          drag-group="hero"
          class="lg:max-w-md"
          @equip="log.unshift(`Equipped ${$event.item.name}`)"
          @unequip="log.unshift(`Unequipped ${$event.item.name}`)"
        />
        <div class="flex min-w-0 flex-1 flex-col gap-3">
          <MInventoryGrid v-model="bag" :rows="3" :cols="6" cell-size="fit" drag-group="hero" />
          <MCharacterStats :stats="stats" />
          <div class="flex flex-wrap gap-1.5">
            <MChip v-for="(l, i) in log.slice(0, 3)" :key="i">{{ l }}</MChip>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Car Loadout" description="Any figure works: a car drawn in the silhouette slot, slots without accept rules, a rarity given as a CSS color. Focus a slot and press Delete to remove a part." :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-3&quot;>
  <MEquipmentPanel v-model=&quot;loadout&quot; :slots=&quot;loadoutSlots&quot; :slot-size=&quot;64&quot; @unequip=&quot;removed.push($event.item.name)&quot;>
    <template #silhouette>
      <svg viewBox=&quot;0 0 120 60&quot; class=&quot;w-full max-w-48 text-surface-container-highest&quot; fill=&quot;currentColor&quot;>
        <path d=&quot;M8 40 L14 26 Q18 20 28 20 L44 12 Q50 9 60 9 L80 9 Q90 9 96 16 L104 24 Q114 26 114 36 L114 42 L8 42 Z&quot; />
        <circle cx=&quot;30&quot; cy=&quot;44&quot; r=&quot;9&quot; class=&quot;text-on-surface-variant&quot; />
        <circle cx=&quot;92&quot; cy=&quot;44&quot; r=&quot;9&quot; class=&quot;text-on-surface-variant&quot; />
      </svg>
    </template>
  </MEquipmentPanel>
  <p class=&quot;text-body-small text-on-surface-variant&quot;>Removed: {{ removed.join(', ') || 'nothing yet' }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MEquipmentPanel, type EquipmentSlot, type EquipmentItem } from '@m3ui-vue/m3ui-vue'

const loadoutSlots: EquipmentSlot[] = [
  { id: 'engine', label: 'Engine', icon: 'settings', side: 'start' },
  { id: 'turbo', label: 'Turbo', icon: 'air', side: 'start' },
  { id: 'tires', label: 'Tires', icon: 'tire_repair', side: 'end' },
  { id: 'paint', label: 'Paint', icon: 'format_paint', side: 'end' },
]
const loadout = ref<Record<string, EquipmentItem | null | undefined>>({
  engine: { id: 'v6', name: 'V6 Twin Cam', icon: 'settings', rarity: 'rare' },
  tires: { id: 'slicks', name: 'Race Slicks', icon: 'tire_repair', rarity: 'epic' },
  paint: { id: 'teal', name: 'Lagoon Teal', icon: 'format_paint', rarity: '#00897b' },
})
const removed = ref<string[]>([])`">
      <div class="flex w-full max-w-lg flex-col gap-3">
        <MEquipmentPanel v-model="loadout" :slots="loadoutSlots" :slot-size="64" @unequip="removed.push($event.item.name ?? '')">
          <template #silhouette>
            <svg viewBox="0 0 120 60" class="w-full max-w-48 text-surface-container-highest" fill="currentColor">
              <path d="M8 40 L14 26 Q18 20 28 20 L44 12 Q50 9 60 9 L80 9 Q90 9 96 16 L104 24 Q114 26 114 36 L114 42 L8 42 Z" />
              <circle cx="30" cy="44" r="9" class="text-on-surface-variant" />
              <circle cx="92" cy="44" r="9" class="text-on-surface-variant" />
            </svg>
          </template>
        </MEquipmentPanel>
        <p class="text-body-small text-on-surface-variant">Removed: {{ removed.join(', ') || 'nothing yet' }}</p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slotDefs" />

    <ComponentPager current="MEquipmentPanel" />
  </div>
</template>
