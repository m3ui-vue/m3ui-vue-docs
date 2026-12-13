<script setup lang="ts">
import { computed, ref } from 'vue'
import { MInventoryGrid, MIcon, MContextMenu, MMenuItem, INVENTORY_RARITY_COLORS, type InventoryItem, type InventoryDropKind } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const bag = ref<InventoryItem[]>([
  { id: 'sword', name: 'Iron Sword', icon: 'swords', slot: 0, h: 2, rarity: 'common' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 1, quantity: 12, rarity: 'uncommon' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 2, quantity: 7, rarity: 'uncommon' },
  { id: 'mana', name: 'Mana Potion', icon: 'water_drop', slot: 3, quantity: 4, rarity: 'rare' },
  { id: 'gold', name: 'Gold Coins', icon: 'paid', slot: 5, quantity: 250, maxStack: 9999, rarity: 'legendary' },
  { id: 'aegis', name: 'Aegis', icon: 'shield', slot: 8, w: 2, h: 2, rarity: 'epic' },
  { id: 'sunstone', name: 'Sunstone', icon: 'diamond', slot: 11, quantity: 3, rarity: 'legendary' },
  { id: 'key', name: 'Crypt Key', icon: 'key', slot: 18, maxStack: 1, rarity: 'rare' },
  { id: 'bread', name: 'Bread', icon: 'bakery_dining', slot: 20, quantity: 5 },
  { id: 'scroll', name: 'Scroll of Return', icon: 'history_edu', slot: 23, quantity: 2, rarity: 'uncommon' },
])
const bagNote = ref('Drag something')

function onBagMove(e: { item: InventoryItem; kind: InventoryDropKind; other?: InventoryItem }) {
  bagNote.value = e.kind === 'stack' ? `Stacked ${e.item.name}`
    : e.kind === 'swap' ? `Swapped ${e.item.name} with ${e.other?.name}`
    : `Moved ${e.item.name}`
}

type Gear = InventoryItem & { kind: 'head' | 'body' | 'weapon' | 'ring' | 'feet'; atk?: number; def?: number }

const equipSlots = [
  { kind: 'head', label: 'Head', icon: 'crown' },
  { kind: 'body', label: 'Body', icon: 'apparel' },
  { kind: 'weapon', label: 'Weapon', icon: 'swords' },
  { kind: 'ring', label: 'Ring', icon: 'diamond' },
  { kind: 'feet', label: 'Feet', icon: 'hiking' },
]
// Slots 0 to 4 are the gear row: each takes one kind. The rest is a bag
const fits = (item: Gear, slot: number) => slot >= 5 || item.kind === equipSlots[slot]!.kind

const gear = ref<Gear[]>([
  { id: 'circlet', name: 'Iron Circlet', icon: 'crown', slot: 0, kind: 'head', def: 6, rarity: 'rare' },
  { id: 'plate', name: 'Plate Armor', icon: 'apparel', slot: 1, kind: 'body', def: 24, rarity: 'rare' },
  { id: 'sword', name: 'Rusty Sword', icon: 'swords', slot: 2, kind: 'weapon', atk: 8 },
  { id: 'wand', name: 'Starfall Wand', icon: 'wand_stars', slot: 6, kind: 'weapon', atk: 21, rarity: 'epic' },
  { id: 'robe', name: 'Silk Robe', icon: 'checkroom', slot: 7, kind: 'body', def: 9, rarity: 'uncommon' },
  { id: 'ring', name: 'Ring of Ember', icon: 'diamond', slot: 9, kind: 'ring', atk: 6, rarity: 'legendary' },
  { id: 'boots', name: 'Swift Boots', icon: 'hiking', slot: 12, kind: 'feet', def: 4, rarity: 'uncommon' },
  { id: 'crown', name: 'Crown of Ash', icon: 'crown', slot: 16, kind: 'head', def: 12, atk: 4, rarity: 'legendary' },
])
const stats = computed(() => gear.value
  .filter((g) => g.slot < 5)
  .reduce((s, g) => ({ atk: s.atk + (g.atk ?? 0), def: s.def + (g.def ?? 0) }), { atk: 0, def: 0 }))

const gearNote = ref('')
let gearNoteTimer: ReturnType<typeof setTimeout> | undefined
function onReject(e: { item: Gear; slot: number }) {
  gearNote.value = `${e.item.name} doesn't go there`
  clearTimeout(gearNoteTimer)
  gearNoteTimer = setTimeout(() => (gearNote.value = ''), 2500)
}

type Loot = InventoryItem & { glyph: string; lore: string; durability?: number }

const loot = ref<Loot[]>([
  { id: 'bow', name: 'Elven Bow', glyph: '🏹', slot: 0, rarity: 'rare', durability: 72, lore: 'Strung with moonlit silk.' },
  { id: 'apple', name: 'Golden Apple', glyph: '🍎', slot: 1, quantity: 5, rarity: 'legendary', lore: 'Restores all health.' },
  { id: 'pick', name: 'Miner\'s Pick', glyph: '⛏️', slot: 3, durability: 24, lore: 'Seen better days.' },
  { id: 'map', name: 'Treasure Map', glyph: '🗺️', slot: 6, rarity: 'epic', lore: 'X marks a spot in the Ashen Dunes.' },
  { id: 'gem', name: 'Moonstone', glyph: '💎', slot: 8, quantity: 2, rarity: 'uncommon', lore: 'Cold to the touch, even in summer.' },
])

const pack = ref<InventoryItem[]>([
  { id: 'bread', name: 'Bread', icon: 'bakery_dining', slot: 0, quantity: 6 },
  { id: 'torch', name: 'Torch', icon: 'local_fire_department', slot: 1, quantity: 3, rarity: 'uncommon' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 2, quantity: 4, rarity: 'rare' },
  { id: 'rope', name: 'Rope', icon: 'cable', slot: 5 },
  { id: 'lockpick', name: 'Lockpick', icon: 'key', slot: 6, quantity: 10 },
])
const itemMenu = ref<InstanceType<typeof MContextMenu>>()
const menuTarget = ref<InventoryItem>()
const packNote = ref('Right click an item')
const qty = (i: InventoryItem) => i.quantity ?? 1

function openItemMenu({ item, event, rect }: { item: InventoryItem; event: MouseEvent; rect: DOMRect }) {
  event.preventDefault()
  menuTarget.value = item
  // From the keyboard there's no pointer position: open it at the item's box
  const fromKeyboard = event.clientX === 0 && event.clientY === 0
  itemMenu.value?.showAt(fromKeyboard ? rect.left + rect.width / 2 : event.clientX, fromKeyboard ? rect.bottom : event.clientY)
}
function useItem() {
  const it = menuTarget.value!
  pack.value = pack.value.flatMap((i) => (i !== it ? [i] : qty(i) > 1 ? [{ ...i, quantity: qty(i) - 1 }] : []))
  packNote.value = `Used ${it.name}`
}
function splitItem() {
  const it = menuTarget.value!
  const taken = new Set(pack.value.map((i) => i.slot))
  const free = Array.from({ length: 10 }, (_, s) => s).find((s) => !taken.has(s))
  if (qty(it) < 2 || free == null) return (packNote.value = `Can't split ${it.name}`)
  const half = Math.floor(qty(it) / 2)
  pack.value = [...pack.value.map((i) => (i === it ? { ...i, quantity: qty(i) - half } : i)), { ...it, slot: free, quantity: half }]
  packNote.value = `Split ${it.name}`
}
function dropItem() {
  const it = menuTarget.value!
  pack.value = pack.value.filter((i) => i !== it)
  packNote.value = `Dropped ${it.name}`
}

const props: PropDef[] = [
  { name: 'modelValue', type: 'InventoryItem[]', description: 'The items (v-model): { id, slot, quantity?, name?, icon?, image?, rarity?, w?, h?, maxStack? } plus any fields of yours' },
  { name: 'rows', type: 'number', default: '4', description: 'Rows of slots' },
  { name: 'cols', type: 'number', default: '6', description: 'Columns of slots' },
  { name: 'cellSize', type: "number | 'fit'", default: '56', description: "Edge of a slot in px, or 'fit' to fill the container's width (the grid is then as wide as its container)" },
  { name: 'gap', type: 'number', default: '4', description: 'Space between slots in px' },
  { name: 'maxStack', type: 'number', default: '99', description: "Largest stack, for items without their own maxStack (1 never stacks)" },
  { name: 'accept', type: '(item, slot) => boolean', description: 'Whether an item may go on a slot (its top-start cell): for equipment slots' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No moving items; slots stay focusable' },
  { name: 'label', type: 'string', description: "Name of the grid for screen readers; unset, the locale's 'Inventory'" },
  { name: 'dragGroup', type: 'string', description: 'Items can be dragged to and from other components with the same group: an MEquipmentPanel (see its page) or another grid. Dropped outside the grid, an item goes to the component under the pointer if it takes it' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'items: InventoryItem[]', description: 'The items after a move, swap or stack' },
  { name: 'move', payload: "{ item, from, to, kind: 'move' | 'swap' | 'stack', other? }", description: 'An item was dropped; other is the item it swapped or stacked with' },
  { name: 'reject', payload: '{ item, slot }', description: "An item was dropped where it can't go (accept, outside the grid, over several items)" },
  { name: 'item-click', payload: '{ item, event }', description: 'An item was clicked or tapped (not after a drag)' },
  { name: 'transfer', payload: "{ item, direction: 'in' | 'out', slot, displaced? }", description: 'An item left for, or arrived from, another component of the same dragGroup; displaced is what came back in a swap (an equipped item replaced)' },
  { name: 'item-contextmenu', payload: '{ item, event, rect }', description: "Right click, the context menu key or Shift+F10 on an item; rect is the item's box on screen, to place a menu opened from the keyboard. Call event.preventDefault() to open your own menu" },
]
const slots: SlotDef[] = [
  { name: 'item', scope: '{ item, quantity, dragging }', description: "An item's content, instead of its icon or image and quantity" },
  { name: 'cell', scope: '{ slot, row, col, empty }', description: 'Content of every slot, drawn under the items: labels or placeholder icons for equipment slots' },
  { name: 'tooltip', scope: '{ item }', description: "Details in a rich tooltip on hover, keyboard focus or a tap; without it, the item's name shows as a plain tooltip" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MInventoryGrid</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An RPG inventory: <code>rows</code> × <code>cols</code> slots holding items (<code>v-model</code>), each with an icon or
        image, a quantity, a rarity color and a size in cells. Drag an item to another slot to move it, onto another item to
        swap them, or onto a stack of the same item to merge into it, up to <code>maxStack</code>. A mouse drags right away, a
        finger after a long press (so swipes still scroll), and the keyboard works too: arrows move between slots, Space picks
        the item up, arrows choose where, Space drops it and Escape puts it back, with screen reader announcements.
        <code>accept</code> keeps items out of slots they don't belong in. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Backpack" description="Rarities, big items and stacks: drop a potion on a potion to stack them (20 per stack). Hover or focus an item for its name. cellSize fit sizes the slots to the container, so it fits a phone too." :code="`<div class=&quot;flex w-full max-w-sm flex-col items-center gap-3&quot;>
  <MInventoryGrid v-model=&quot;bag&quot; :rows=&quot;4&quot; :cols=&quot;6&quot; cell-size=&quot;fit&quot; :max-stack=&quot;20&quot; @move=&quot;onBagMove&quot; />
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ bagNote }}</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MInventoryGrid, type InventoryItem, type InventoryDropKind } from '@m3ui-vue/m3ui-vue'

const bag = ref<InventoryItem[]>([
  { id: 'sword', name: 'Iron Sword', icon: 'swords', slot: 0, h: 2, rarity: 'common' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 1, quantity: 12, rarity: 'uncommon' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 2, quantity: 7, rarity: 'uncommon' },
  { id: 'mana', name: 'Mana Potion', icon: 'water_drop', slot: 3, quantity: 4, rarity: 'rare' },
  { id: 'gold', name: 'Gold Coins', icon: 'paid', slot: 5, quantity: 250, maxStack: 9999, rarity: 'legendary' },
  { id: 'aegis', name: 'Aegis', icon: 'shield', slot: 8, w: 2, h: 2, rarity: 'epic' },
  { id: 'sunstone', name: 'Sunstone', icon: 'diamond', slot: 11, quantity: 3, rarity: 'legendary' },
  { id: 'key', name: 'Crypt Key', icon: 'key', slot: 18, maxStack: 1, rarity: 'rare' },
  { id: 'bread', name: 'Bread', icon: 'bakery_dining', slot: 20, quantity: 5 },
  { id: 'scroll', name: 'Scroll of Return', icon: 'history_edu', slot: 23, quantity: 2, rarity: 'uncommon' },
])
const bagNote = ref('Drag something')

function onBagMove(e: { item: InventoryItem; kind: InventoryDropKind; other?: InventoryItem }) {
  bagNote.value = e.kind === 'stack' ? \`Stacked \${e.item.name}\`
    : e.kind === 'swap' ? \`Swapped \${e.item.name} with \${e.other?.name}\`
    : \`Moved \${e.item.name}\`
}`">
      <div class="flex w-full max-w-sm flex-col items-center gap-3">
        <MInventoryGrid v-model="bag" :rows="4" :cols="6" cell-size="fit" :max-stack="20" @move="onBagMove" />
        <span class="text-body-medium text-on-surface-variant">{{ bagNote }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Equipment Slots" description="accept(item, slot) decides what goes where: the top row is your gear, one kind per slot, and the rest is the bag. The cell slot draws each gear slot's placeholder under the items. Stats follow what you wear." :code="`<div class=&quot;flex w-full max-w-xs flex-col items-center gap-2&quot;>
  <MInventoryGrid v-model=&quot;gear&quot; :rows=&quot;4&quot; :cols=&quot;5&quot; cell-size=&quot;fit&quot; :accept=&quot;fits&quot; label=&quot;Equipment and bag&quot; @reject=&quot;onReject&quot;>
    <template #cell=&quot;{ slot }&quot;>
      <span v-if=&quot;slot < 5&quot; class=&quot;flex size-full flex-col items-center justify-center gap-0.5 rounded-sm bg-primary/8&quot;>
        <MIcon :name=&quot;equipSlots[slot]!.icon&quot; :size=&quot;20&quot; class=&quot;opacity-60&quot; />
        <span class=&quot;text-[10px] leading-none&quot;>{{ equipSlots[slot]!.label }}</span>
      </span>
    </template>
  </MInventoryGrid>
  <div class=&quot;mt-1 flex gap-5 text-label-large&quot;>
    <span class=&quot;flex items-center gap-1&quot;><MIcon name=&quot;swords&quot; :size=&quot;18&quot; /> Attack {{ stats.atk }}</span>
    <span class=&quot;flex items-center gap-1&quot;><MIcon name=&quot;shield&quot; :size=&quot;18&quot; /> Defense {{ stats.def }}</span>
  </div>
  <span class=&quot;h-5 text-body-small text-error&quot;>{{ gearNote }}</span>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MInventoryGrid, MIcon, type InventoryItem } from '@m3ui-vue/m3ui-vue'

type Gear = InventoryItem & { kind: 'head' | 'body' | 'weapon' | 'ring' | 'feet'; atk?: number; def?: number }

const equipSlots = [
  { kind: 'head', label: 'Head', icon: 'crown' },
  { kind: 'body', label: 'Body', icon: 'apparel' },
  { kind: 'weapon', label: 'Weapon', icon: 'swords' },
  { kind: 'ring', label: 'Ring', icon: 'diamond' },
  { kind: 'feet', label: 'Feet', icon: 'hiking' },
]
// Slots 0 to 4 are the gear row: each takes one kind. The rest is a bag
const fits = (item: Gear, slot: number) => slot >= 5 || item.kind === equipSlots[slot]!.kind

const gear = ref<Gear[]>([
  { id: 'circlet', name: 'Iron Circlet', icon: 'crown', slot: 0, kind: 'head', def: 6, rarity: 'rare' },
  { id: 'plate', name: 'Plate Armor', icon: 'apparel', slot: 1, kind: 'body', def: 24, rarity: 'rare' },
  { id: 'sword', name: 'Rusty Sword', icon: 'swords', slot: 2, kind: 'weapon', atk: 8 },
  { id: 'wand', name: 'Starfall Wand', icon: 'wand_stars', slot: 6, kind: 'weapon', atk: 21, rarity: 'epic' },
  { id: 'robe', name: 'Silk Robe', icon: 'checkroom', slot: 7, kind: 'body', def: 9, rarity: 'uncommon' },
  { id: 'ring', name: 'Ring of Ember', icon: 'diamond', slot: 9, kind: 'ring', atk: 6, rarity: 'legendary' },
  { id: 'boots', name: 'Swift Boots', icon: 'hiking', slot: 12, kind: 'feet', def: 4, rarity: 'uncommon' },
  { id: 'crown', name: 'Crown of Ash', icon: 'crown', slot: 16, kind: 'head', def: 12, atk: 4, rarity: 'legendary' },
])
const stats = computed(() => gear.value
  .filter((g) => g.slot < 5)
  .reduce((s, g) => ({ atk: s.atk + (g.atk ?? 0), def: s.def + (g.def ?? 0) }), { atk: 0, def: 0 }))

const gearNote = ref('')
let gearNoteTimer: ReturnType<typeof setTimeout> | undefined
function onReject(e: { item: Gear; slot: number }) {
  gearNote.value = \`\${e.item.name} doesn't go there\`
  clearTimeout(gearNoteTimer)
  gearNoteTimer = setTimeout(() => (gearNote.value = ''), 2500)
}`">
      <div class="flex w-full max-w-xs flex-col items-center gap-2">
        <MInventoryGrid v-model="gear" :rows="4" :cols="5" cell-size="fit" :accept="fits" label="Equipment and bag" @reject="onReject">
          <template #cell="{ slot }">
            <span v-if="slot < 5" class="flex size-full flex-col items-center justify-center gap-0.5 rounded-sm bg-primary/8">
              <MIcon :name="equipSlots[slot]!.icon" :size="20" class="opacity-60" />
              <span class="text-[10px] leading-none">{{ equipSlots[slot]!.label }}</span>
            </span>
          </template>
        </MInventoryGrid>
        <div class="mt-1 flex gap-5 text-label-large">
          <span class="flex items-center gap-1"><MIcon name="swords" :size="18" /> Attack {{ stats.atk }}</span>
          <span class="flex items-center gap-1"><MIcon name="shield" :size="18" /> Defense {{ stats.def }}</span>
        </div>
        <span class="h-5 text-body-small text-error">{{ gearNote }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Custom Items and Rich Tooltips" description="#item draws each item (here a glyph with a durability bar) and #tooltip its details, on hover, keyboard focus or a tap." :code="`<MInventoryGrid v-model=&quot;loot&quot; class=&quot;max-w-xs&quot; :rows=&quot;2&quot; :cols=&quot;5&quot; cell-size=&quot;fit&quot;>
  <template #item=&quot;{ item, quantity, dragging }&quot;>
    <div class=&quot;relative flex size-full items-center justify-center transition-transform&quot; :class=&quot;dragging && 'scale-110'&quot;>
      <span class=&quot;text-[28px] leading-none&quot;>{{ item.glyph }}</span>
      <span v-if=&quot;quantity > 1&quot; class=&quot;absolute end-1 top-0.5 text-label-small font-bold&quot;>{{ quantity }}</span>
      <span v-if=&quot;item.durability != null&quot; class=&quot;absolute inset-x-2 bottom-1.5 h-1 rounded-full bg-surface-variant&quot;>
        <span class=&quot;block h-full rounded-full&quot; :class=&quot;item.durability < 35 ? 'bg-error' : 'bg-success'&quot; :style=&quot;{ width: \`\${item.durability}%\` }&quot; />
      </span>
    </div>
  </template>
  <template #tooltip=&quot;{ item }&quot;>
    <p class=&quot;text-title-small&quot; :style=&quot;{ color: INVENTORY_RARITY_COLORS[item.rarity ?? 'common'] }&quot;>{{ item.name }}</p>
    <p class=&quot;text-label-small capitalize text-on-surface-variant&quot;>{{ item.rarity ?? 'common' }}</p>
    <p class=&quot;mt-1 text-body-small&quot;>{{ item.lore }}</p>
    <p v-if=&quot;item.durability != null&quot; class=&quot;mt-1 text-label-small text-on-surface-variant&quot;>Durability {{ item.durability }}%</p>
  </template>
</MInventoryGrid>`"
      :script="`import { ref } from 'vue'
import { MInventoryGrid, INVENTORY_RARITY_COLORS, type InventoryItem } from '@m3ui-vue/m3ui-vue'

type Loot = InventoryItem & { glyph: string; lore: string; durability?: number }

const loot = ref<Loot[]>([
  { id: 'bow', name: 'Elven Bow', glyph: '🏹', slot: 0, rarity: 'rare', durability: 72, lore: 'Strung with moonlit silk.' },
  { id: 'apple', name: 'Golden Apple', glyph: '🍎', slot: 1, quantity: 5, rarity: 'legendary', lore: 'Restores all health.' },
  { id: 'pick', name: 'Miner\\'s Pick', glyph: '⛏️', slot: 3, durability: 24, lore: 'Seen better days.' },
  { id: 'map', name: 'Treasure Map', glyph: '🗺️', slot: 6, rarity: 'epic', lore: 'X marks a spot in the Ashen Dunes.' },
  { id: 'gem', name: 'Moonstone', glyph: '💎', slot: 8, quantity: 2, rarity: 'uncommon', lore: 'Cold to the touch, even in summer.' },
])`">
      <MInventoryGrid v-model="loot" class="max-w-xs" :rows="2" :cols="5" cell-size="fit">
        <template #item="{ item, quantity, dragging }">
          <div class="relative flex size-full items-center justify-center transition-transform" :class="dragging && 'scale-110'">
            <span class="text-[28px] leading-none">{{ item.glyph }}</span>
            <span v-if="quantity > 1" class="absolute end-1 top-0.5 text-label-small font-bold">{{ quantity }}</span>
            <span v-if="item.durability != null" class="absolute inset-x-2 bottom-1.5 h-1 rounded-full bg-surface-variant">
              <span class="block h-full rounded-full" :class="item.durability < 35 ? 'bg-error' : 'bg-success'" :style="{ width: `${item.durability}%` }" />
            </span>
          </div>
        </template>
        <template #tooltip="{ item }">
          <p class="text-title-small" :style="{ color: INVENTORY_RARITY_COLORS[item.rarity ?? 'common'] }">{{ item.name }}</p>
          <p class="text-label-small capitalize text-on-surface-variant">{{ item.rarity ?? 'common' }}</p>
          <p class="mt-1 text-body-small">{{ item.lore }}</p>
          <p v-if="item.durability != null" class="mt-1 text-label-small text-on-surface-variant">Durability {{ item.durability }}%</p>
        </template>
      </MInventoryGrid>
    </ComponentDemo>

    <ComponentDemo title="Context Menu" description="Right click, Shift+F10 or the context menu key on an item emits item-contextmenu: open your own MContextMenu there with Use, Split and Drop." :code="`<div class=&quot;flex w-full max-w-xs flex-col items-center gap-2&quot;>
  <MInventoryGrid v-model=&quot;pack&quot; :rows=&quot;2&quot; :cols=&quot;5&quot; cell-size=&quot;fit&quot; @item-contextmenu=&quot;openItemMenu&quot; />
  <MContextMenu ref=&quot;itemMenu&quot;>
    <MMenuItem icon=&quot;pan_tool_alt&quot; @click=&quot;useItem&quot;>Use</MMenuItem>
    <MMenuItem icon=&quot;call_split&quot; @click=&quot;splitItem&quot;>Split stack</MMenuItem>
    <MMenuItem icon=&quot;delete&quot; @click=&quot;dropItem&quot;>Drop</MMenuItem>
  </MContextMenu>
  <p class=&quot;text-body-small text-on-surface-variant&quot;>{{ packNote }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MInventoryGrid, MContextMenu, MMenuItem, type InventoryItem } from '@m3ui-vue/m3ui-vue'

const pack = ref<InventoryItem[]>([
  { id: 'bread', name: 'Bread', icon: 'bakery_dining', slot: 0, quantity: 6 },
  { id: 'torch', name: 'Torch', icon: 'local_fire_department', slot: 1, quantity: 3, rarity: 'uncommon' },
  { id: 'hp', name: 'Health Potion', icon: 'local_drink', slot: 2, quantity: 4, rarity: 'rare' },
  { id: 'rope', name: 'Rope', icon: 'cable', slot: 5 },
  { id: 'lockpick', name: 'Lockpick', icon: 'key', slot: 6, quantity: 10 },
])
const itemMenu = ref<InstanceType<typeof MContextMenu>>()
const menuTarget = ref<InventoryItem>()
const packNote = ref('Right click an item')
const qty = (i: InventoryItem) => i.quantity ?? 1

function openItemMenu({ item, event, rect }: { item: InventoryItem; event: MouseEvent; rect: DOMRect }) {
  event.preventDefault()
  menuTarget.value = item
  // From the keyboard there's no pointer position: open it at the item's box
  const fromKeyboard = event.clientX === 0 && event.clientY === 0
  itemMenu.value?.showAt(fromKeyboard ? rect.left + rect.width / 2 : event.clientX, fromKeyboard ? rect.bottom : event.clientY)
}
function useItem() {
  const it = menuTarget.value!
  pack.value = pack.value.flatMap((i) => (i !== it ? [i] : qty(i) > 1 ? [{ ...i, quantity: qty(i) - 1 }] : []))
  packNote.value = \`Used \${it.name}\`
}
function splitItem() {
  const it = menuTarget.value!
  const taken = new Set(pack.value.map((i) => i.slot))
  const free = Array.from({ length: 10 }, (_, s) => s).find((s) => !taken.has(s))
  if (qty(it) < 2 || free == null) return (packNote.value = \`Can't split \${it.name}\`)
  const half = Math.floor(qty(it) / 2)
  pack.value = [...pack.value.map((i) => (i === it ? { ...i, quantity: qty(i) - half } : i)), { ...it, slot: free, quantity: half }]
  packNote.value = \`Split \${it.name}\`
}
function dropItem() {
  const it = menuTarget.value!
  pack.value = pack.value.filter((i) => i !== it)
  packNote.value = \`Dropped \${it.name}\`
}`">
      <div class="flex w-full max-w-xs flex-col items-center gap-2">
        <MInventoryGrid v-model="pack" :rows="2" :cols="5" cell-size="fit" @item-contextmenu="openItemMenu" />
        <MContextMenu ref="itemMenu">
          <MMenuItem icon="pan_tool_alt" @click="useItem">Use</MMenuItem>
          <MMenuItem icon="call_split" @click="splitItem">Split stack</MMenuItem>
          <MMenuItem icon="delete" @click="dropItem">Drop</MMenuItem>
        </MContextMenu>
        <p class="text-body-small text-on-surface-variant">{{ packNote }}</p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Rarity</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code>rarity</code> tints the slot: <code>'common'</code> gray, <code>'uncommon'</code> green, <code>'rare'</code> blue, <code>'epic'</code> purple, <code>'legendary'</code> orange, or an M3 role or any CSS color. The named colors are exported as <code>INVENTORY_RARITY_COLORS</code></li>
    </ul>
    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li>Arrows: move between slots (mirrored in right to left); Home / End: start or end of the row, with Ctrl the grid corners</li>
      <li>Space / Enter: pick the item up, then drop it; arrows while carrying choose the slot</li>
      <li>Escape or Tab: put a carried item back</li>
    </ul>

    <ComponentPager current="MInventoryGrid" />
  </div>
</template>
