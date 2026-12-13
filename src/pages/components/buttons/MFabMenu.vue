<script setup lang="ts">
import { computed, ref } from 'vue'
import { MFabMenu, MCard, MChip, MIconButton, MListItem, MTopAppBar, useToast } from '@m3ui-vue/m3ui-vue'
import type { FabMenuItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const fabMenuProps: PropDef[] = [
  { name: 'v-model', type: 'boolean', description: "Whether the menu is open (Compose's expanded); it can also be left to the menu itself" },
  { name: 'icon', type: 'string', description: "Trigger FAB's Material Symbol icon; it swaps to checkedIcon halfway through the morph" },
  { name: 'checkedIcon', type: 'string', default: "'close'", description: "The trigger's icon while the menu is open" },
  { name: 'label', type: 'string', description: "Shows the trigger as an extended FAB (icon + text) instead of icon-only; it folds into the close button while open (not in Compose, whose menu button is always the square toggle FAB)" },
  { name: 'ariaLabel', type: 'string', description: "Accessible name of the trigger; defaults to the label, or the locale's \"Toggle menu\"" },
  { name: 'items', type: 'FabMenuItem[]', description: 'Listed top to bottom in this order, like Compose: opening up, the last one sits next to the FAB; opening down, the first. See the type below — an item\'s own color overrides the menu\'s color for just that row' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'surface'", default: "'primary'", description: 'Color scheme applied to both the trigger FAB and every menu item row' },
  { name: 'size', type: "'small' | 'regular' | 'medium' | 'large'", default: "'regular'", description: 'Trigger FAB size (56/80/96px; small, 40px, is not in M3). It morphs to the 56px close button either way. Independent from itemSize' },
  { name: 'itemSize', type: "'small' | 'regular' | 'large'", default: "'large'", description: 'Menu item row size (padding, icon, and text scale) — independent from the trigger FAB\'s size. \'large\' matches the real M3 FabMenuItem spec (56dp row height, 24dp icon, titleMedium text)' },
  { name: 'direction', type: "'up' | 'down'", default: "'up'", description: 'Which side of the FAB the menu list opens toward' },
  { name: 'align', type: "'start' | 'end'", default: "'end'", description: "Which edge the (usually wider-than-the-FAB) menu list anchors to — 'end' keeps it from running off-screen when the FAB sits in a bottom-end corner. Start and end follow the text direction (end is the left edge in RTL)" },
  { name: 'modal', type: 'boolean', default: 'false', description: "Modal menu: a scrim behind it, and a click outside or a scroll closes it. The default, like Compose, is non-modal: the page stays usable and scrollable, and the menu follows the FAB until it's closed (the FAB, Escape, an item, or the screen-reader \"Close menu\" button)" },
  { name: 'scrim', type: 'boolean', default: 'modal', description: 'Dim the rest of the screen while the menu is open' },
  { name: 'persistent', type: 'boolean', default: 'false', description: 'Keep the menu open after clicking an item or clicking outside' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the trigger FAB' },
  { name: 'motionScheme', type: "'expressive' | 'standard' | 'app'", default: "'expressive'", description: "Motion scheme of the reveal and the toggle FAB's morph. The FAB menu is an M3 Expressive component, so it uses the Expressive springs by default: each item's width overshoots and bounces back at the end of its reveal. 'app' follows createM3UI's motionScheme; 'standard' settles without the bounce" },
]

const fabMenuTypes: TypeDef[] = [
  {
    name: 'FabMenuItem',
    fields: [
      { name: 'icon', type: 'string', required: true, description: 'Material Symbol name' },
      { name: 'label', type: 'string', required: true, description: 'Row text' },
      { name: 'to', type: 'string | Record<string, any>', description: 'Vue Router destination' },
      { name: 'onClick', type: '() => void', description: 'Click handler' },
      { name: 'disabled', type: 'boolean', description: 'Disables the row' },
      { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'surface'", description: "Overrides the menu's own color for just this row" },
    ],
  },
]

const fabMenuItems = [
  { icon: 'edit', label: 'Edit', onClick: () => {} },
  { icon: 'share', label: 'Share', onClick: () => {} },
  { icon: 'delete', label: 'Delete', onClick: () => {} },
]

const toast = useToast()
const modalOpen = ref(false)

const colorOverrideItems: FabMenuItem[] = [
  { icon: 'star', label: 'Favorite', onClick: () => toast.success('Marked as favorite') },
  { icon: 'archive', label: 'Archive', onClick: () => toast.info('Archived') },
  { icon: 'delete', label: 'Delete', color: 'tertiary', onClick: () => toast.error('Deleted') },
]

// Practical example: a small notes app whose FAB menu creates each kind of entry
type Kind = 'note' | 'list' | 'memo' | 'photo'
const kinds: Record<Kind, { icon: string; label: string; color: 'primary' | 'secondary' | 'tertiary' | 'success' }> = {
  note: { icon: 'description', label: 'Note', color: 'primary' },
  list: { icon: 'checklist', label: 'Checklist', color: 'secondary' },
  memo: { icon: 'mic', label: 'Voice memo', color: 'tertiary' },
  photo: { icon: 'photo_camera', label: 'Photo', color: 'success' },
}
interface Entry { id: number; kind: Kind; title: string; detail: string; time: string }
let nextEntryId = 6
const entries = ref<Entry[]>([
  { id: 1, kind: 'list', title: 'Groceries', detail: '3 of 7 done · milk, eggs, coffee', time: '9:41' },
  { id: 2, kind: 'note', title: 'Trip ideas', detail: 'Bariloche in March, then the lakes route', time: '8:15' },
  { id: 3, kind: 'memo', title: 'Standup recap', detail: '1:24 · design review moved to Friday', time: 'Yesterday' },
  { id: 4, kind: 'photo', title: 'Whiteboard', detail: 'Sprint plan, column two', time: 'Mon' },
  { id: 5, kind: 'note', title: 'Book list', detail: 'Piranesi, The Dispossessed, Hyperion', time: 'Sun' },
])
const filter = ref<Kind | 'all'>('all')
const filters: { id: Kind | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'note', label: 'Notes' },
  { id: 'list', label: 'Lists' },
  { id: 'memo', label: 'Memos' },
]
const shownEntries = computed(() => entries.value.filter((e) => filter.value === 'all' || e.kind === filter.value))
const newTitles: Record<Kind, string> = { note: 'Untitled note', list: 'New checklist', memo: 'New recording', photo: 'New photo' }
const newDetails: Record<Kind, string> = { note: 'Tap to start writing', list: '0 of 0 done', memo: '0:00', photo: 'Camera roll' }
// Top to bottom: the last one sits next to the FAB
const createItems: FabMenuItem[] = (['note', 'list', 'memo', 'photo'] as Kind[]).map((kind) => ({
  icon: kinds[kind].icon,
  label: kinds[kind].label,
  onClick: () => {
    entries.value.unshift({ id: nextEntryId++, kind, title: newTitles[kind], detail: newDetails[kind], time: 'Now' })
    filter.value = 'all'
    toast.success(`${kinds[kind].label} created`)
  },
}))
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFabMenu</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The M3 FAB menu, ported from Compose's <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">FloatingActionButtonMenu</code>:
        the FAB is a toggle FAB (<code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">MFab toggle</code>) that morphs into a 56dp close
        circle in the strong color, swapping its icon halfway, and the items are icon + label pills listed top to bottom in the
        order you give them, as in Compose (opening up, the last item sits next to the FAB), revealed one after another from
        the one nearest the FAB (each pill's width on a spatial spring, its opacity on an effects spring), hidden farthest first on
        close. Not modal by default, like Compose; <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">modal</code> adds a scrim and
        closes it on a click outside. Tab or Down from the FAB moves to the top item, the arrows move the way they point (Down past the last
        item returns to the FAB), Escape closes it.
        It's an M3 Expressive component, so its springs are the Expressive ones by default: each item's pill overshoots its
        width and bounces back as it lands. <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">motion-scheme="app"</code> follows
        <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">createM3UI({ motionScheme })</code> instead.
      </p>
    </PageHeader>

    <ComponentDemo
      title="FAB Menu"
      description="A FAB that expands into a labeled action list."
      :code="`<div class=&quot;flex h-64 w-full items-end justify-end&quot;>
  <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; />
</div>`"
      :script="`import { MFabMenu } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'edit', label: 'Edit', onClick: () => {} },
  { icon: 'share', label: 'Share', onClick: () => {} },
  { icon: 'delete', label: 'Delete', onClick: () => {} },
]`"
    >
      <div class="flex h-64 w-full items-end justify-end">
        <MFabMenu icon="add" :items="fabMenuItems" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Colors"
      description="color applies the same role/container pairing to both the trigger and every menu item row (matching the real M3 FloatingActionButtonMenuItem, whose rows use the color role's *Container tone, not a neutral surface)."
      :code="`<div class=&quot;grid w-full grid-cols-2 gap-4 sm:grid-cols-4&quot;>
  <MCard v-for=&quot;c in (['primary', 'secondary', 'tertiary', 'surface'] as const)&quot; :key=&quot;c&quot; class=&quot;flex flex-col items-center overflow-visible p-0&quot;>
    <p class=&quot;w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant&quot;>
      {{ c }}
    </p>
    <div class=&quot;flex h-52 items-end justify-end p-4&quot;>
      <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; :color=&quot;c&quot; size=&quot;small&quot; />
    </div>
  </MCard>
</div>`"
      :script="`import { MCard, MFabMenu } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'edit', label: 'Edit', onClick: () => {} },
  { icon: 'share', label: 'Share', onClick: () => {} },
  { icon: 'delete', label: 'Delete', onClick: () => {} },
]`"
    >
      <div class="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
        <MCard v-for="c in (['primary', 'secondary', 'tertiary', 'surface'] as const)" :key="c" class="flex flex-col items-center overflow-visible p-0">
          <p class="w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant">
            {{ c }}
          </p>
          <div class="flex h-52 items-end justify-end p-4">
            <MFabMenu icon="add" :items="fabMenuItems" :color="c" size="small" />
          </div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="size (trigger FAB) and itemSize (menu rows) are independent props — mix and match, e.g. a small trigger with large, easier-to-tap rows."
      :code="`<div class=&quot;mb-6 flex w-full items-end justify-around&quot;>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; size=&quot;small&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>size=&quot;small&quot;</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; size=&quot;regular&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>size=&quot;regular&quot; (default)</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; size=&quot;medium&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>size=&quot;medium&quot;</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; size=&quot;large&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>size=&quot;large&quot;</span>
  </div>
</div>
<div class=&quot;flex w-full items-end justify-around&quot;>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; item-size=&quot;small&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>itemSize=&quot;small&quot;</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; size=&quot;small&quot; item-size=&quot;large&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>size=&quot;small&quot;, itemSize=&quot;large&quot;</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; item-size=&quot;large&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>itemSize=&quot;large&quot; (default)</span>
  </div>
</div>`"
      :script="`import { MFabMenu } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'edit', label: 'Edit', onClick: () => {} },
  { icon: 'share', label: 'Share', onClick: () => {} },
  { icon: 'delete', label: 'Delete', onClick: () => {} },
]`"
    >
      <div class="mb-6 flex w-full items-end justify-around">
        <div class="flex flex-col items-center gap-2">
          <MFabMenu icon="add" :items="fabMenuItems" size="small" />
          <span class="text-label-small text-on-surface-variant">size="small"</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MFabMenu icon="add" :items="fabMenuItems" size="regular" />
          <span class="text-label-small text-on-surface-variant">size="regular" (default)</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MFabMenu icon="add" :items="fabMenuItems" size="medium" />
          <span class="text-label-small text-on-surface-variant">size="medium"</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MFabMenu icon="add" :items="fabMenuItems" size="large" />
          <span class="text-label-small text-on-surface-variant">size="large"</span>
        </div>
      </div>
      <div class="flex w-full items-end justify-around">
        <div class="flex flex-col items-center gap-2">
          <MFabMenu icon="add" :items="fabMenuItems" item-size="small" />
          <span class="text-label-small text-on-surface-variant">itemSize="small"</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MFabMenu icon="add" :items="fabMenuItems" size="small" item-size="large" />
          <span class="text-label-small text-on-surface-variant">size="small", itemSize="large"</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MFabMenu icon="add" :items="fabMenuItems" item-size="large" />
          <span class="text-label-small text-on-surface-variant">itemSize="large" (default)</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Per-item color override"
      description="An item's own color overrides the menu's color for just that row — handy for calling out a destructive action like Delete while the rest stay on the menu's default color."
      :code="`<div class=&quot;flex h-64 w-full items-end justify-end&quot;>
  <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; />
</div>`"
      :script="`import { MFabMenu, type FabMenuItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const items: FabMenuItem[] = [
  { icon: 'star', label: 'Favorite', onClick: () => toast.success('Marked as favorite') },
  { icon: 'archive', label: 'Archive', onClick: () => toast.info('Archived') },
  { icon: 'delete', label: 'Delete', color: 'tertiary', onClick: () => toast.error('Deleted') },
]`"
    >
      <div class="flex h-64 w-full items-end justify-end">
        <MFabMenu icon="add" :items="colorOverrideItems" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal"
      description="modal dims the rest of the screen and closes the menu on a click outside or a scroll. Without it (the default) the menu stays open while you use the page, like Compose's."
      :code="`<div class=&quot;flex h-64 w-full items-end justify-between&quot;>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>open: {{ open }}</span>
  <MFabMenu v-model=&quot;open&quot; icon=&quot;add&quot; :items=&quot;items&quot; modal />
</div>`"
      :script="`import { ref } from 'vue'
import { MFabMenu } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'edit', label: 'Edit', onClick: () => {} },
  { icon: 'share', label: 'Share', onClick: () => {} },
  { icon: 'delete', label: 'Delete', onClick: () => {} },
]
const open = ref(false)`"
    >
      <div class="flex h-64 w-full items-end justify-between">
        <span class="text-body-medium text-on-surface-variant">open: {{ modalOpen }}</span>
        <MFabMenu v-model="modalOpen" icon="add" :items="fabMenuItems" modal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Direction and alignment"
      description="direction controls whether the list opens above or below the FAB; align picks which edge a menu wider than the FAB anchors to (use 'start' when the FAB sits closer to the left edge of its container, so the list doesn't run off-screen the other way)."
      :code="`<div class=&quot;grid w-full grid-cols-1 gap-6 sm:grid-cols-2&quot;>
  <MCard class=&quot;flex flex-col items-center overflow-visible p-0&quot;>
    <p class=&quot;w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant&quot;>
      direction=&quot;up&quot; · align=&quot;end&quot; (default)
    </p>
    <div class=&quot;flex h-64 w-full items-end justify-end p-4&quot;>
      <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; />
    </div>
  </MCard>
  <MCard class=&quot;flex flex-col items-center overflow-visible p-0&quot;>
    <p class=&quot;w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant&quot;>
      direction=&quot;down&quot; · align=&quot;start&quot;
    </p>
    <div class=&quot;flex h-64 w-full items-start justify-start p-4&quot;>
      <MFabMenu icon=&quot;add&quot; :items=&quot;items&quot; direction=&quot;down&quot; align=&quot;start&quot; />
    </div>
  </MCard>
</div>`"
      :script="`import { MCard, MFabMenu } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'edit', label: 'Edit', onClick: () => {} },
  { icon: 'share', label: 'Share', onClick: () => {} },
  { icon: 'delete', label: 'Delete', onClick: () => {} },
]`"
    >
      <div class="grid w-full grid-cols-1 gap-6 sm:grid-cols-2">
        <MCard class="flex flex-col items-center overflow-visible p-0">
          <p class="w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant">
            direction="up" · align="end" (default)
          </p>
          <div class="flex h-64 w-full items-end justify-end p-4">
            <MFabMenu icon="add" :items="fabMenuItems" />
          </div>
        </MCard>
        <MCard class="flex flex-col items-center overflow-visible p-0">
          <p class="w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant">
            direction="down" · align="start"
          </p>
          <div class="flex h-64 w-full items-start justify-start p-4">
            <MFabMenu icon="add" :items="fabMenuItems" direction="down" align="start" />
          </div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Practical example: a notes app"
      description="The FAB menu in its natural place, the bottom end corner of a screen, creating one of several kinds of entry. Each item adds a note, checklist, voice memo or photo to the list; the menu isn't modal, so the list stays usable under it."
      :code="`<div class=&quot;flex w-full justify-center&quot;>
  <div
    class=&quot;relative flex h-[560px] w-full max-w-[380px] flex-col overflow-hidden rounded-[28px] border border-outline-variant bg-surface shadow-elevation-2&quot;
  >
    <MTopAppBar title=&quot;Notes&quot; navigation-icon=&quot;menu&quot; navigation-label=&quot;Open navigation&quot;>
      <template #actions>
        <MIconButton icon=&quot;search&quot; label=&quot;Search notes&quot; />
        <MIconButton icon=&quot;account_circle&quot; label=&quot;Account&quot; />
      </template>
    </MTopAppBar>
    <div class=&quot;flex shrink-0 gap-2 overflow-x-auto px-4 pb-2&quot;>
      <MChip
        v-for=&quot;f in filters&quot;
        :key=&quot;f.id&quot;
        type=&quot;filter&quot;
        :selected=&quot;filter === f.id&quot;
        @update:selected=&quot;filter = f.id&quot;
      >
        {{ f.label }}
      </MChip>
    </div>
    <div class=&quot;flex-1 overflow-y-auto pb-24&quot;>
      <p class=&quot;px-4 pb-1 pt-3 text-label-large text-on-surface-variant&quot;>Recent</p>
      <MListItem
        v-for=&quot;e in shownEntries&quot;
        :key=&quot;e.id&quot;
        clickable
        leading=&quot;icon-container&quot;
        :icon=&quot;kinds[e.kind].icon&quot;
        :icon-container-color=&quot;kinds[e.kind].color&quot;
        :title=&quot;e.title&quot;
        :subtitle=&quot;e.detail&quot;
        :trailing-text=&quot;e.time&quot;
      />
      <p v-if=&quot;shownEntries.length === 0&quot; class=&quot;px-4 py-12 text-center text-body-medium text-on-surface-variant&quot;>
        Nothing here yet. Create one from the + button.
      </p>
    </div>
    <div class=&quot;absolute end-4 bottom-4&quot;>
      <MFabMenu icon=&quot;add&quot; aria-label=&quot;Create&quot; :items=&quot;createItems&quot; />
    </div>
  </div>
</div>`"
      :script="`import { ref, computed } from 'vue'
import { MTopAppBar, MIconButton, MChip, MListItem, MFabMenu, type FabMenuItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
// Practical example: a small notes app whose FAB menu creates each kind of entry
type Kind = 'note' | 'list' | 'memo' | 'photo'
const kinds: Record<Kind, { icon: string; label: string; color: 'primary' | 'secondary' | 'tertiary' | 'success' }> = {
  note: { icon: 'description', label: 'Note', color: 'primary' },
  list: { icon: 'checklist', label: 'Checklist', color: 'secondary' },
  memo: { icon: 'mic', label: 'Voice memo', color: 'tertiary' },
  photo: { icon: 'photo_camera', label: 'Photo', color: 'success' },
}
interface Entry { id: number; kind: Kind; title: string; detail: string; time: string }
let nextEntryId = 6
const entries = ref<Entry[]>([
  { id: 1, kind: 'list', title: 'Groceries', detail: '3 of 7 done · milk, eggs, coffee', time: '9:41' },
  { id: 2, kind: 'note', title: 'Trip ideas', detail: 'Bariloche in March, then the lakes route', time: '8:15' },
  { id: 3, kind: 'memo', title: 'Standup recap', detail: '1:24 · design review moved to Friday', time: 'Yesterday' },
  { id: 4, kind: 'photo', title: 'Whiteboard', detail: 'Sprint plan, column two', time: 'Mon' },
  { id: 5, kind: 'note', title: 'Book list', detail: 'Piranesi, The Dispossessed, Hyperion', time: 'Sun' },
])
const filter = ref<Kind | 'all'>('all')
const filters: { id: Kind | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'note', label: 'Notes' },
  { id: 'list', label: 'Lists' },
  { id: 'memo', label: 'Memos' },
]
const shownEntries = computed(() => entries.value.filter((e) => filter.value === 'all' || e.kind === filter.value))
const newTitles: Record<Kind, string> = { note: 'Untitled note', list: 'New checklist', memo: 'New recording', photo: 'New photo' }
const newDetails: Record<Kind, string> = { note: 'Tap to start writing', list: '0 of 0 done', memo: '0:00', photo: 'Camera roll' }
// Top to bottom: the last one sits next to the FAB
const createItems: FabMenuItem[] = (['note', 'list', 'memo', 'photo'] as Kind[]).map((kind) => ({
  icon: kinds[kind].icon,
  label: kinds[kind].label,
  onClick: () => {
    entries.value.unshift({ id: nextEntryId++, kind, title: newTitles[kind], detail: newDetails[kind], time: 'Now' })
    filter.value = 'all'
    toast.success(\`\${kinds[kind].label} created\`)
  },
}))`"
    >
      <div class="flex w-full justify-center">
        <div
          class="relative flex h-[560px] w-full max-w-[380px] flex-col overflow-hidden rounded-[28px] border border-outline-variant bg-surface shadow-elevation-2"
        >
          <MTopAppBar title="Notes" navigation-icon="menu" navigation-label="Open navigation">
            <template #actions>
              <MIconButton icon="search" label="Search notes" />
              <MIconButton icon="account_circle" label="Account" />
            </template>
          </MTopAppBar>
          <div class="flex shrink-0 gap-2 overflow-x-auto px-4 pb-2">
            <MChip
              v-for="f in filters"
              :key="f.id"
              type="filter"
              :selected="filter === f.id"
              @update:selected="filter = f.id"
            >
              {{ f.label }}
            </MChip>
          </div>
          <div class="flex-1 overflow-y-auto pb-24">
            <p class="px-4 pb-1 pt-3 text-label-large text-on-surface-variant">Recent</p>
            <MListItem
              v-for="e in shownEntries"
              :key="e.id"
              clickable
              leading="icon-container"
              :icon="kinds[e.kind].icon"
              :icon-container-color="kinds[e.kind].color"
              :title="e.title"
              :subtitle="e.detail"
              :trailing-text="e.time"
            />
            <p v-if="shownEntries.length === 0" class="px-4 py-12 text-center text-body-medium text-on-surface-variant">
              Nothing here yet. Create one from the + button.
            </p>
          </div>
          <!-- MFabMenu's root is relative, which beats an absolute class on it: its own positioned wrapper -->
          <div class="absolute end-4 bottom-4">
            <MFabMenu icon="add" aria-label="Create" :items="createItems" />
          </div>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="fabMenuProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="fabMenuTypes" />

    <ComponentPager current="MFabMenu" />
  </div>
</template>
