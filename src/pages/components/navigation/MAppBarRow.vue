<script setup lang="ts">
import { ref, computed } from 'vue'
import { MAppBarRow, MTopAppBar, MToolbar, MIconButton, MMenuItem, MAvatar, useToast } from '@m3ui-vue/m3ui-vue'
import type { AppBarRowItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const toast = useToast()
const starred = ref(false)
const pinned = ref(true)

const actions = computed<AppBarRowItem[]>(() => [
  { icon: 'attach_file', label: 'Attach', onClick: () => toast.show('Attach') },
  { icon: 'star', label: 'Star', checked: starred.value, onCheckedChange: (v) => (starred.value = v) },
  { icon: 'push_pin', label: 'Pin', checked: pinned.value, onCheckedChange: (v) => (pinned.value = v) },
  { icon: 'archive', label: 'Archive', onClick: () => toast.show('Archive') },
  { icon: 'mark_email_unread', label: 'Mark as unread', onClick: () => toast.show('Mark as unread') },
  { icon: 'delete', label: 'Delete', onClick: () => toast.show('Delete') },
])

const toolbarItems: AppBarRowItem[] = [
  { icon: 'format_bold', label: 'Bold' },
  { icon: 'format_italic', label: 'Italic' },
  { icon: 'format_underlined', label: 'Underline' },
  { icon: 'format_list_bulleted', label: 'Bulleted list' },
  { icon: 'link', label: 'Insert link' },
  { icon: 'image', label: 'Insert image' },
]

const customItems: AppBarRowItem[] = [
  { icon: 'search', label: 'Search' },
  { icon: 'notifications', label: 'Notifications' },
  { key: 'account', label: 'Account', custom: true },
]

const rowProps: PropDef[] = [
  { name: 'items', type: 'AppBarRowItem[]', default: '—', description: 'The actions, most important first. Each one: `label` (tooltip, accessible name and menu text), `icon`, `onClick`, `checked` + `onCheckedChange` for a toggle, `disabled`, `key`, `custom` (drawn by the slots)' },
  { name: 'maxItemCount', type: 'number', default: 'Infinity', description: 'Most items in the bar before the rest go into the menu. With more items than this, at most maxItemCount − 1 show: the last place is the ⋮ button' },
  { name: 'vertical', type: 'boolean', default: 'false', description: 'Stacks them top to bottom and fits the height (what MAppBarColumn does)' },
  { name: 'overflowLabel', type: 'string', default: "locale 'moreOptions'", description: 'Accessible name and tooltip of the ⋮ button' },
]
const rowSlots: SlotDef[] = [
  { name: '#item', description: 'Draws a `custom` item in the bar. Props: `{ item }`' },
  { name: '#menu-item', description: 'Draws a `custom` item in the overflow menu. Props: `{ item, close }`' },
]
const rowEvents: EventDef[] = [
  { name: 'click', payload: 'item', description: 'An item was clicked, in the bar or in the menu (after its own onClick)' },
  { name: 'toggle', payload: 'item, checked', description: 'A toggle item was flipped (after its own onCheckedChange)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAppBarRow</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A row of app bar actions that collapses what doesn't fit into a ⋮ overflow menu (M3 Expressive
        <code>AppBarRow</code>). Put it in the actions of an
        <RouterLink to="/components/navigation/mtopappbar" class="text-primary underline">MTopAppBar</RouterLink>,
        <RouterLink to="/components/navigation/mbottomappbar" class="text-primary underline">MBottomAppBar</RouterLink> or
        <RouterLink to="/components/navigation/mtoolbar" class="text-primary underline">MToolbar</RouterLink>: items stay
        as icon buttons with a tooltip while they fit, in order, and the rest show in the menu by their label. For a
        vertical toolbar use <RouterLink to="/components/navigation/mappbarcolumn" class="text-primary underline">MAppBarColumn</RouterLink>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Adaptive actions"
      description="Drag the frame's corner: the actions that don't fit move into the ⋮ menu. Toggles keep their state in both places."
      :code="`<div class=&quot;w-full&quot;>
  <div class=&quot;overflow-hidden rounded-xl border border-outline-variant&quot; style=&quot;resize: horizontal; width: 520px; min-width: 220px; max-width: 100%&quot;>
    <MTopAppBar title=&quot;Inbox&quot;>
      <template #navigation><MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; /></template>
      <template #actions><MAppBarRow :items=&quot;actions&quot; /></template>
    </MTopAppBar>
  </div>
  <p class=&quot;mt-2 text-body-small text-on-surface-variant&quot;>Drag the frame's bottom-right corner to resize it.</p>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MTopAppBar, MIconButton, MAppBarRow, type AppBarRowItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const starred = ref(false)
const pinned = ref(true)
const actions = computed<AppBarRowItem[]>(() => [
  { icon: 'attach_file', label: 'Attach', onClick: () => toast.show('Attach') },
  { icon: 'star', label: 'Star', checked: starred.value, onCheckedChange: (v) => (starred.value = v) },
  { icon: 'push_pin', label: 'Pin', checked: pinned.value, onCheckedChange: (v) => (pinned.value = v) },
  { icon: 'archive', label: 'Archive', onClick: () => toast.show('Archive') },
  { icon: 'mark_email_unread', label: 'Mark as unread', onClick: () => toast.show('Mark as unread') },
  { icon: 'delete', label: 'Delete', onClick: () => toast.show('Delete') },
])`"
    >
      <div class="w-full">
        <div class="overflow-hidden rounded-xl border border-outline-variant" style="resize: horizontal; width: 520px; min-width: 220px; max-width: 100%">
          <MTopAppBar title="Inbox">
            <template #navigation><MIconButton icon="arrow_back" label="Back" /></template>
            <template #actions><MAppBarRow :items="actions" /></template>
          </MTopAppBar>
        </div>
        <p class="mt-2 text-body-small text-on-surface-variant">Drag the frame's bottom-right corner to resize it.</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Max item count"
      description="maxItemCount caps the actions in the bar whatever the room: with 3, two show and the third place goes to the ⋮ button."
      :code="`<div class=&quot;w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MTopAppBar title=&quot;Inbox&quot;>
    <template #actions><MAppBarRow :items=&quot;actions&quot; :max-item-count=&quot;3&quot; /></template>
  </MTopAppBar>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MTopAppBar, MAppBarRow, type AppBarRowItem, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const starred = ref(false)
const pinned = ref(true)
const actions = computed<AppBarRowItem[]>(() => [
  { icon: 'attach_file', label: 'Attach', onClick: () => toast.show('Attach') },
  { icon: 'star', label: 'Star', checked: starred.value, onCheckedChange: (v) => (starred.value = v) },
  { icon: 'push_pin', label: 'Pin', checked: pinned.value, onCheckedChange: (v) => (pinned.value = v) },
  { icon: 'archive', label: 'Archive', onClick: () => toast.show('Archive') },
  { icon: 'mark_email_unread', label: 'Mark as unread', onClick: () => toast.show('Mark as unread') },
  { icon: 'delete', label: 'Delete', onClick: () => toast.show('Delete') },
])`"
    >
      <div class="w-full overflow-hidden rounded-xl border border-outline-variant">
        <MTopAppBar title="Inbox">
          <template #actions><MAppBarRow :items="actions" :max-item-count="3" /></template>
        </MTopAppBar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="In a floating toolbar"
      description="A floating toolbar sizes to its content, so give the row a max-width: what doesn't fit it collapses."
      :code="`<MToolbar variant=&quot;floating&quot;>
  <MAppBarRow :items=&quot;formatting&quot; style=&quot;max-width: 200px&quot; />
</MToolbar>`"
      :script="`import { MToolbar, MAppBarRow, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const formatting: AppBarRowItem[] = [
  { icon: 'format_bold', label: 'Bold' },
  { icon: 'format_italic', label: 'Italic' },
  { icon: 'format_underlined', label: 'Underline' },
  { icon: 'format_list_bulleted', label: 'Bulleted list' },
  { icon: 'link', label: 'Insert link' },
  { icon: 'image', label: 'Insert image' },
]`"
    >
      <MToolbar variant="floating">
        <MAppBarRow :items="toolbarItems" style="max-width: 200px" />
      </MToolbar>
    </ComponentDemo>

    <ComponentDemo
      title="Custom items"
      description="An item with custom: true is drawn by the #item slot in the bar and by #menu-item in the menu (Compose's customItem)."
      :code="`<div class=&quot;w-full&quot;>
  <div class=&quot;overflow-hidden rounded-xl border border-outline-variant&quot; style=&quot;resize: horizontal; width: 420px; min-width: 200px; max-width: 100%&quot;>
    <MTopAppBar title=&quot;Home&quot;>
      <template #actions>
        <MAppBarRow :items=&quot;items&quot;>
          <template #item><MAvatar name=&quot;Ada Lovelace&quot; :size=&quot;32&quot; class=&quot;mx-2&quot; /></template>
          <template #menu-item=&quot;{ close }&quot;>
            <MMenuItem icon=&quot;account_circle&quot; @click=&quot;close()&quot;>Ada Lovelace</MMenuItem>
          </template>
        </MAppBarRow>
      </template>
    </MTopAppBar>
  </div>
</div>`"
      :script="`import { MTopAppBar, MAppBarRow, MAvatar, MMenuItem, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const items: AppBarRowItem[] = [
  { icon: 'search', label: 'Search' },
  { icon: 'notifications', label: 'Notifications' },
  { key: 'account', label: 'Account', custom: true },
]`"
    >
      <div class="w-full">
        <div class="overflow-hidden rounded-xl border border-outline-variant" style="resize: horizontal; width: 420px; min-width: 200px; max-width: 100%">
          <MTopAppBar title="Home">
            <template #actions>
              <MAppBarRow :items="customItems">
                <template #item><MAvatar name="Ada Lovelace" :size="32" class="mx-2" /></template>
                <template #menu-item="{ close }">
                  <MMenuItem icon="account_circle" @click="close()">Ada Lovelace</MMenuItem>
                </template>
              </MAppBarRow>
            </template>
          </MTopAppBar>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="rowProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="rowSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="rowEvents" />

    <ComponentPager current="MAppBarRow" />
  </div>
</template>
