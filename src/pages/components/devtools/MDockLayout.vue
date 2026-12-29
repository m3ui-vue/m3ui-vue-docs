<script setup lang="ts">
import { ref } from 'vue'
import { MDockLayout, MCard } from '@m3ui-vue/m3ui-vue'
import type { DockNode } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import DockWorkspaceDemo from '@/components/demos/DockWorkspaceDemo.vue'

// Demo 2: the same model, narrow
const small = ref<DockNode | null>({
  type: 'split',
  direction: 'horizontal',
  children: [
    { type: 'group', id: 'a', panels: ['inbox', 'drafts'] },
    { type: 'group', id: 'b', panels: ['reader'] },
  ],
})
const smallPanels = [
  { id: 'inbox', title: 'Inbox', icon: 'inbox' },
  { id: 'drafts', title: 'Drafts', icon: 'draft' },
  { id: 'reader', title: 'Reader', icon: 'chrome_reader_mode' },
]

const props: PropDef[] = [
  { name: 'modelValue (v-model)', type: 'DockNode | null', description: 'The layout: a tree of splits { type: split, direction: horizontal | vertical, ratio?, children: [a, b] } and groups { type: group, id, panels: string[], active? }. Plain JSON: save it, give it back to restore' },
  { name: 'panels', type: 'DockPanel[]', description: '{ id, title, icon?, iconColor?, dirty?, closable? }: what each panel\'s tab shows' },
  { name: 'reorderable', type: 'boolean', default: 'true', description: 'Tabs reorder within a row and dock elsewhere when dragged out' },
  { name: 'beforeClose', type: '(panel) => boolean | Promise<boolean>', description: 'Return false to keep a panel open (ask to save first)' },
  { name: 'maximized (v-model)', type: 'string | null', default: 'null', description: 'The maximized group\'s id' },
  { name: 'compactWidth', type: 'number', default: '600', description: 'Narrower than this (px), every panel goes into one tab row' },
  { name: 'minRatio', type: 'number', default: '10', description: 'Smallest share of a split, in percent' },
]
const slots: SlotDef[] = [
  { name: '<panel id>', description: 'A panel\'s content, by its id', scope: '{ panel }' },
  { name: 'default', description: 'Any panel without a slot of its own', scope: '{ panel }' },
  { name: 'empty', description: 'Shown when no panel is open' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'DockNode | null', description: 'The layout changed: a drop, a divider, a tab reordered, opened or closed' },
  { name: 'update:maximized', payload: 'string | null', description: 'A group was maximized or restored' },
  { name: 'close', payload: 'string', description: 'A panel was closed (after beforeClose agreed)' },
  { name: 'dock', payload: '{ panel, target, zone }', description: 'A panel was docked by dragging or a menu (target null: the layout\'s edge)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDockLayout</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An IDE-style workspace: the area splits side by side or one above the other, to any depth (each divider is an
        MSplitter), and each part is a group of tabbed panels (MEditorTabs). Drag a tab out of its row to dock it: on
        another group's left, right, top or bottom half to split it, on its middle to join its tabs, or along an edge of
        the whole layout, with a preview that springs to where it will land. The layout is a plain JSON tree in
        <code>v-model</code>, so a workspace can be saved and restored, and the exported <code>dockMovePanel()</code>,
        <code>dockRemovePanel()</code> and friends change it from code. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A workspace"
      description="Drag a tab (Terminal, say) out of its row onto the editors' right half, or onto the very edge of the workspace. Drag the dividers. Double-click an empty part of a tab row, or use its ⤢ button, to maximize a group (Escape restores). Right-click a tab for Split right / Split down without dragging. The Layout JSON panel shows the v-model as it changes; Save layout and Restore keep it in localStorage. Escape cancels a drag."
      flush
      :code="`<MDockLayout v-model=&quot;layout&quot; v-model:maximized=&quot;maximized&quot; :panels=&quot;panels&quot; class=&quot;h-[600px]&quot;>
  <template #explorer><MTree :nodes=&quot;tree&quot; /></template>
  <template #app><pre>{{ appCode }}</pre></template>
  <template #terminal><pre>{{ terminal }}</pre></template>
  <template #layout><MJsonViewer :data=&quot;layout&quot; /></template>
  <!-- … one slot per panel id, or a default slot with { panel } -->
</MDockLayout>`"
      :script="`import { ref } from 'vue'
import { MDockLayout } from '@m3ui-vue/m3ui-vue'
import type { DockNode, DockPanel } from '@m3ui-vue/m3ui-vue'

const panels: DockPanel[] = [
  { id: 'explorer', title: 'Explorer', icon: 'folder_open', closable: false },
  { id: 'app', title: 'App.vue', icon: 'code' },
  { id: 'terminal', title: 'Terminal', icon: 'terminal' },
  { id: 'layout', title: 'Layout JSON', icon: 'data_object' },
]
const layout = ref<DockNode | null>(JSON.parse(localStorage.getItem('layout') ?? 'null') ?? {
  type: 'split', direction: 'horizontal', ratio: 22,
  children: [
    { type: 'group', id: 'side', panels: ['explorer'] },
    { type: 'split', direction: 'vertical', ratio: 68, children: [
      { type: 'group', id: 'editors', panels: ['app', 'layout'] },
      { type: 'group', id: 'bottom', panels: ['terminal'] },
    ] },
  ],
})
const save = () => localStorage.setItem('layout', JSON.stringify(layout.value))`"
    >
      <DockWorkspaceDemo />
    </ComponentDemo>

    <ComponentDemo
      title="Narrow: one tab row"
      description="Below compactWidth (600px by default) the splits give way to a single row with every panel, so the workspace still works on a phone. The layout itself is kept for when there's room again."
      :code="`<MDockLayout v-model=&quot;layout&quot; :panels=&quot;panels&quot; class=&quot;h-72&quot;>
  <template #default=&quot;{ panel }&quot;>
    <p class=&quot;p-4&quot;>{{ panel.title }}</p>
  </template>
</MDockLayout>`"
    >
      <MCard variant="outlined" class="w-full max-w-lg overflow-hidden">
        <MDockLayout v-model="small" :panels="smallPanels" class="h-72">
          <template #default="{ panel }">
            <p class="p-4 text-body-medium text-on-surface-variant">The {{ panel.title.toLowerCase() }} panel.</p>
          </template>
        </MDockLayout>
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Layout functions</h3>
    <p class="mb-6 text-body-medium text-on-surface-variant">
      Pure functions on the tree, each returning a new one: <code>dockMovePanel(layout, panel, targetGroup | null, zone)</code>,
      <code>dockRemovePanel(layout, panel)</code>, <code>dockAddPanel(layout, panel, group?)</code>,
      <code>dockSetActive(layout, group, panel)</code>, <code>dockSetPanels(layout, group, panels)</code>,
      <code>dockSetRatio(layout, path, ratio)</code>, plus <code>dockGroups()</code>, <code>dockPanelIds()</code> and
      <code>dockFindPanel()</code> to read it. Panels moved to another group are mounted again there; switching tabs
      within a group keeps their state.
    </p>

    <ComponentPager current="MDockLayout" />
  </div>
</template>
