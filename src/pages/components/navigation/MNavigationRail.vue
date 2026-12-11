<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationRail, MFab, MIconButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const railSlots: SlotDef[] = [
  { name: 'menu', scope: '{ expanded }', description: 'A menu button (an MIconButton that toggles expanded) at the very top, centered above the FAB as M3 draws the rail\'s header. expanded: whether this copy is in an expanded rail (with modal the slot renders twice: in the collapsed rail and in the panel)' },
  { name: 'fab', scope: '{ expanded }', description: 'A FAB (or MFabMenu) under the menu button, above the items. Bind expanded to an extended MFab\'s expanded so it shows its label only where the rail is wide' },
]

const railProps: PropDef[] = [
  { name: 'modelValue', type: 'string | number', description: 'Active item value, v-model' },
  { name: 'items', type: 'NavRailItem[]', description: 'Array of rail items (see the type below)' },
  { name: 'alignment', type: "'top' | 'center' | 'bottom'", default: "'top'", description: "Vertical alignment of the items without a section of their own (an item's section puts it at the top, center or bottom, all at once)" },
  { name: 'variant', type: "'wide' | 'classic'", default: "'wide'", description: "wide is M3's current WideNavigationRail: 96px collapsed, items 44px from the top and 40px under the header. classic keeps the older 80px NavigationRail look (the rail's look before 2.0)" },
  { name: 'expanded', type: 'boolean', default: 'false', description: "M3 WideNavigationRail's expanded state — items switch from icon-over-label in a narrow centered pill to icon-beside-label in a full-width pill (220 to 360px, fitting the longest label)" },
  { name: 'modal', type: 'boolean', default: 'false', description: "M3 ModalWideNavigationRail: the inline rail stays collapsed at all times and expanded instead opens a Teleported, scrim-backed panel flush against the screen edge above the app, closable via scrim click, Escape, or selecting an item. Emits update:expanded on close." },
  { name: 'hideOnCollapse', type: 'boolean', default: 'false', description: "With modal: no collapsed rail on screen. The expanded rail slides in from off-screen and can be swiped away (past half its width, or with a quick flick). Open it from your own menu button." },
  { name: 'divider', type: 'boolean', default: 'true', description: "The outline-variant line on the rail's end edge, between it and the content. M3 (Compose's WideNavigationRail) draws none: set it to false for the spec's look, or when the content has its own edge." },
  { name: 'fillSelected', type: 'boolean', default: 'false', description: "Draws the selected item's icon filled (the Material Symbols FILL axis, eased in over 200ms) instead of naming a second selectedIcon. A plus, not in Compose. An item's selectedIcon wins; an item's own fillSelected overrides this" },
  { name: 'containerColor', type: 'string', default: "'surface'", description: "Container color of the rail, as Compose's containerColor: an M3 role ('surface-container-high') or any CSS color ('transparent' for none)" },
  { name: 'contentColor', type: 'string', description: "Content color (Compose's contentColor): text color and --m3-content-color. Defaults to the role that goes on containerColor (contentColorFor); items keep their own colors" },
  { name: 'modalContainerColor', type: 'string', default: "'surface-container'", description: "Container color of the modal panel (Compose's modalContainerColor), a role or any CSS color" },
  { name: 'modalContentColor', type: 'string', description: "Content color of the modal panel (modalContentColor). Defaults to the role that goes on modalContainerColor" },
]

const railEvents = [
  { name: 'update:modelValue', payload: 'string | number', description: 'Emitted when an item is clicked — powers v-model' },
  { name: 'update:expanded', payload: 'boolean', description: 'Emitted when the modal panel closes (modal mode only) — pair with :expanded for v-model:expanded' },
]

const railTypes: TypeDef[] = [
  {
    name: 'NavRailItem',
    fields: [
      { name: 'value', type: 'string | number', required: true, description: 'Unique item identifier' },
      { name: 'label', type: 'string', required: true, description: 'Item label' },
      { name: 'icon', type: 'string', required: true, description: 'Material Symbol icon name' },
      { name: 'selectedIcon', type: 'string', description: "Icon while the item is selected, e.g. a filled glyph (Compose's samples swap an outlined icon for a filled one)" },
      { name: 'fillSelected', type: 'boolean', description: "Overrides the rail's fillSelected for this item (a plus, not in Compose)" },
      { name: 'section', type: "'top' | 'center' | 'bottom'", description: "Where the item sits: with the items at the top, centered in the free space, or at the bottom. Items of different sections show at the same time (e.g. settings at the bottom). Defaults to the rail's alignment" },
      { name: 'badge', type: 'number', description: 'Numeric badge count shown on the icon' },
      { name: 'badgeDot', type: 'boolean', description: 'Shows a small dot badge instead of a count' },
      { name: 'disabled', type: 'boolean', description: 'Disables the item' },
      { name: 'to', type: 'string | RouteLocationRaw', description: 'Makes the item a real link (middle-click, open in a new tab): a RouterLink when vue-router is installed, a plain <a href> otherwise. Clicking still updates v-model' },
    ],
  },
]

const railVal = ref<string | number>('home')
const railNoDividerVal = ref<string | number>('home')
const railDrawerVal = ref<string | number>('inbox')
const railExpandedVal = ref<string | number>('home')
const railExpanded = ref(false)
const railModalVal = ref<string | number>('home')
const railModalExpanded = ref(false)
const railHiddenVal = ref<string | number>('home')
const railHiddenExpanded = ref(false)
const railSectionsVal = ref<string | number>('home')
const railSectionsExpanded = ref(false)
const railClassicVal = ref<string | number>('home')
const railSectionItems = [
  { value: 'home', label: 'Home', icon: 'home', selectedIcon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'new', label: 'New project', icon: 'add_circle', section: 'center' as const },
  { value: 'help', label: 'Help', icon: 'help', section: 'bottom' as const },
  { value: 'settings', label: 'Settings', icon: 'settings', section: 'bottom' as const },
]
const railItems = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MNavigationRail</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Vertical navigation for desktop/tablet layouts after M3's WideNavigationRail: icons over labels in a 96px rail,
        an optional expanded state (labels beside the icons, on a spring) and an optional modal (flyout) variant.
        <code>variant="classic"</code> keeps the older 80px rail.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Navigation Rail"
      description="Compact vertical navigation for desktop layouts with pill indicator."
      :code="`<div class=&quot;flex h-[26rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationRail v-model=&quot;active&quot; :items=&quot;items&quot;>
    <template #fab>
      <MFab icon=&quot;edit&quot; size=&quot;small&quot; />
    </template>
  </MNavigationRail>
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationRail, MFab } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]`"
    >
      <div class="flex h-[26rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationRail v-model="railVal" :items="railItems">
          <template #fab>
            <MFab icon="edit" size="small" />
          </template>
        </MNavigationRail>
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ railVal }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Top, Center and Bottom"
      description="An item's section places it at the top, centered in the free space, or at the bottom, all at once (a plus: Compose's rails take one arrangement for every item). Works collapsed, expanded and in the modal panels, and Tab goes top → center → bottom. selectedIcon swaps the icon while the item is selected."
      :code="`<div class=&quot;flex h-[32rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationRail v-model=&quot;active&quot; :items=&quot;items&quot; :expanded=&quot;expanded&quot; :divider=&quot;false&quot;>
    <template #menu>
      <MIconButton :icon=&quot;expanded ? 'menu_open' : 'menu'&quot; label=&quot;Menu&quot; @click=&quot;expanded = !expanded&quot; />
    </template>
  </MNavigationRail>
  <div class=&quot;m-2 ms-0 flex flex-1 items-center justify-center rounded-xl bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationRail, MIconButton } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const expanded = ref(false)
const items = [
  { value: 'home', label: 'Home', icon: 'home', selectedIcon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'new', label: 'New project', icon: 'add_circle', section: 'center' as const },
  { value: 'help', label: 'Help', icon: 'help', section: 'bottom' as const },
  { value: 'settings', label: 'Settings', icon: 'settings', section: 'bottom' as const },
]`"
    >
      <div class="flex h-[32rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationRail v-model="railSectionsVal" :items="railSectionItems" :expanded="railSectionsExpanded" :divider="false">
          <template #menu>
            <MIconButton :icon="railSectionsExpanded ? 'menu_open' : 'menu'" label="Menu" @click="railSectionsExpanded = !railSectionsExpanded" />
          </template>
        </MNavigationRail>
        <div class="m-2 ms-0 flex flex-1 items-center justify-center rounded-xl bg-surface-container text-body-medium text-on-surface-variant">
          {{ railSectionsVal }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Classic Variant"
      description="variant=&quot;classic&quot;: the older 80px NavigationRail, with its items closer together and nearer the top (the rail's look before 2.0)."
      :code="`<div class=&quot;flex h-72 w-full max-w-md overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationRail v-model=&quot;active&quot; :items=&quot;items&quot; variant=&quot;classic&quot; />
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationRail } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]`"
    >
      <div class="flex h-72 w-full max-w-md overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationRail v-model="railClassicVal" :items="railItems" variant="classic" />
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ railClassicVal }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Without Divider"
      description="M3 draws no line between the rail and the content: divider=false drops it, leaving the content's own surface as the edge."
      :code="`<div class=&quot;flex h-72 w-full max-w-md overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationRail v-model=&quot;active&quot; :items=&quot;items&quot; :divider=&quot;false&quot; />
  <div class=&quot;m-2 ms-0 flex flex-1 items-center justify-center rounded-xl bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationRail } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]`"
    >
      <div class="flex h-72 w-full max-w-md overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationRail v-model="railNoDividerVal" :items="railItems" :divider="false" />
        <div class="m-2 ms-0 flex flex-1 items-center justify-center rounded-xl bg-surface-container text-body-medium text-on-surface-variant">
          {{ railNoDividerVal }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expanded Mode"
      description="M3's wide navigation rail: the expanded prop widens the rail (220 to 360px, fitting the longest label) on M3's DefaultSpatial spring while each item's label leaves from under the icon and comes back beside it, in a pill that grows around icon and label. The menu-toggle button goes in #menu, centered above the FAB in #fab (an extended FAB that shows its label once the rail expands), as M3 draws the rail's header."
      :code="`<div class=&quot;flex h-[28rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationRail v-model=&quot;active&quot; :items=&quot;items&quot; :expanded=&quot;expanded&quot;>
    <template #menu>
      <MIconButton
        :icon=&quot;expanded ? 'menu_open' : 'menu'&quot;
        :label=&quot;expanded ? 'Collapse' : 'Expand'&quot;
        @click=&quot;expanded = !expanded&quot;
      />
    </template>
    <template #fab>
      <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; :expanded=&quot;expanded&quot; />
    </template>
  </MNavigationRail>
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationRail, MIconButton, MFab } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const expanded = ref(false)
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]`"
    >
      <div class="flex h-[28rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationRail v-model="railExpandedVal" :items="railItems" :expanded="railExpanded">
          <template #menu>
            <MIconButton
              :icon="railExpanded ? 'menu_open' : 'menu'"
              :label="railExpanded ? 'Collapse' : 'Expand'"
              @click="railExpanded = !railExpanded"
            />
          </template>
          <template #fab>
            <MFab icon="edit" label="Compose" :expanded="railExpanded" />
          </template>
        </MNavigationRail>
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ railExpandedVal }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal Mode"
      description="M3's ModalWideNavigationRail: the collapsed rail always stays put in the layout — opening it doesn't resize or reflow anything — and expanding instead opens a scrim-backed panel flush against the screen edge, on top of the app, closable via the scrim, Escape, or picking an item."
      :code="`<div class=&quot;relative flex h-[26rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationRail
    v-model=&quot;active&quot;
    :items=&quot;items&quot;
    modal
    :expanded=&quot;expanded&quot;
    @update:expanded=&quot;expanded = $event&quot;
  >
    <template #fab>
      <MIconButton icon=&quot;menu&quot; label=&quot;Menu&quot; @click=&quot;expanded = !expanded&quot; />
    </template>
  </MNavigationRail>
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationRail, MIconButton } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const expanded = ref(false)
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]`"
    >
      <div class="relative flex h-[26rem] w-full max-w-md overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationRail
          v-model="railModalVal"
          :items="railItems"
          modal
          :expanded="railModalExpanded"
          @update:expanded="railModalExpanded = $event"
        >
          <template #fab>
            <MIconButton icon="menu" label="Menu" @click="railModalExpanded = !railModalExpanded" />
          </template>
        </MNavigationRail>
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ railModalVal }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Dismissible Modal (hideOnCollapse)"
      description="No rail on screen until you open it: the expanded rail slides in from the edge over a scrim, and you can swipe it away (past half its width, or with a quick flick) as well as tap the scrim, press Escape or pick an item."
      :code="`<div class=&quot;relative flex h-[26rem] w-full max-w-md flex-col overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div class=&quot;flex h-16 shrink-0 items-center gap-2 bg-surface-container px-2&quot;>
    <MIconButton icon=&quot;menu&quot; label=&quot;Menu&quot; @click=&quot;expanded = true&quot; />
    <span class=&quot;text-title-large&quot;>{{ active }}</span>
  </div>
  <MNavigationRail
    v-model=&quot;active&quot;
    v-model:expanded=&quot;expanded&quot;
    :items=&quot;items&quot;
    modal
    hide-on-collapse
  />
  <div class=&quot;flex flex-1 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MIconButton, MNavigationRail } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const expanded = ref(false)
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]`"
    >
      <div class="relative flex h-[26rem] w-full max-w-md flex-col overflow-hidden rounded-xl border border-outline-variant">
        <div class="flex h-16 shrink-0 items-center gap-2 bg-surface-container px-2">
          <MIconButton icon="menu" label="Menu" @click="railHiddenExpanded = true" />
          <span class="text-title-large">{{ railHiddenVal }}</span>
        </div>
        <MNavigationRail
          v-model="railHiddenVal"
          v-model:expanded="railHiddenExpanded"
          :items="railItems"
          modal
          hide-on-collapse
        />
        <div class="flex flex-1 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
          {{ railHiddenVal }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With App Layout"
      description="Navigation rail with FAB, badges, and a content area. Typical sidebar pattern for tablet/desktop."
      :code="`<div class=&quot;flex h-96 w-full max-w-xl overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationRail
    v-model=&quot;active&quot;
    :items=&quot;[
      { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: 12 },
      { value: 'starred', label: 'Starred', icon: 'star' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: 3 },
      { value: 'trash', label: 'Trash', icon: 'delete' },
      { value: 'settings', label: 'Settings', icon: 'settings' },
    ]&quot;
  >
    <template #fab>
      <MFab icon=&quot;edit&quot; size=&quot;small&quot; color=&quot;tertiary&quot; />
    </template>
  </MNavigationRail>
  <div class=&quot;flex flex-1 flex-col bg-surface-container&quot;>
    <div class=&quot;flex h-14 items-center gap-3 border-b border-outline-variant px-4&quot;>
      <span class=&quot;text-title-medium font-medium text-on-surface capitalize&quot;>{{ active }}</span>
    </div>
    <div class=&quot;flex flex-1 items-center justify-center text-body-medium text-on-surface-variant&quot;>
      {{ active }} content
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationRail, MFab } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('inbox')`"
    >
      <div class="flex h-96 w-full max-w-xl overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationRail
          v-model="railDrawerVal"
          :items="[
            { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: 12 },
            { value: 'starred', label: 'Starred', icon: 'star' },
            { value: 'sent', label: 'Sent', icon: 'send' },
            { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: 3 },
            { value: 'trash', label: 'Trash', icon: 'delete' },
            { value: 'settings', label: 'Settings', icon: 'settings' },
          ]"
        >
          <template #fab>
            <MFab icon="edit" size="small" color="tertiary" />
          </template>
        </MNavigationRail>
        <div class="flex flex-1 flex-col bg-surface-container">
          <div class="flex h-14 items-center gap-3 border-b border-outline-variant px-4">
            <span class="text-title-medium font-medium text-on-surface capitalize">{{ railDrawerVal }}</span>
          </div>
          <div class="flex flex-1 items-center justify-center text-body-medium text-on-surface-variant">
            {{ railDrawerVal }} content
          </div>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="railProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="railEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="railSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="railTypes" />

    <ComponentPager current="MNavigationRail" />
  </div>
</template>
