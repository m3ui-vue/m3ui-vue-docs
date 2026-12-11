<script setup lang="ts">
import { computed, ref } from 'vue'
import { MNavigationDrawer, MButton, MIconButton, MIcon, MAvatar, MAlert, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { DrawerSection } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const drawerProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Open/closed state (v-model)' },
  { name: 'selected', type: 'string | number', description: 'Currently selected item value' },
  { name: 'sections', type: 'DrawerSection[]', description: 'Array of sections (see the types below)' },
  { name: 'title', type: 'string', description: 'Drawer header title (ignored if the #header slot is used)' },
  { name: 'modal', type: 'boolean', default: 'true', description: 'Modal with a Teleported scrim overlay, or an inline sidebar that participates in normal layout flow. The inline sheet is a plain rectangle on surface with no border, like Compose\'s DismissibleDrawerSheet/PermanentDrawerSheet (RectangleShape); add class="border-e border-outline-variant" (or rounded-e-lg) for a divider or corners. The inline <nav> carries data-side="left" or "right", the edge it sits on' },
  { name: 'collapsed', type: 'boolean', default: 'false', description: 'Compact mode (72px) showing only icons — inline variant only. Badges sit on the icon there (a number as a count, text as a dot)' },
  { name: 'collapsedLabels', type: 'boolean', default: 'false', description: 'In collapsed mode, shows each item\'s label under its icon, with the selection on a pill around the icon, like MNavigationRail — nested items included' },
  { name: 'width', type: 'string', description: 'Custom drawer width (e.g. "320px", "25rem"). Defaults to 22.5rem (360px)' },
  { name: 'side', type: "'start' | 'end' | 'left' | 'right' | 'top' | 'bottom'", default: "'start'", description: 'Which side the drawer opens from. start is the left edge, or the right one in a right-to-left page, and end the other; left/right are always that edge. Top/bottom are only available for the modal variant — the inline variant always renders on one side.' },
  { name: 'expandSelected', type: 'boolean', default: 'true', description: "Opens the groups that hold the selected item (and the selected item, if it's a group) whenever selected changes" },
  { name: 'accordion', type: 'boolean', default: 'false', description: 'Keeps one group open per level: opening a group, by hand or through expandSelected, closes its siblings' },
  { name: 'swipeEnabled', type: 'boolean', default: 'true', description: 'Lets the modal drawer be swiped closed toward its edge; with false it only closes through v-model or the scrim' },
  { name: 'safeArea', type: 'boolean', default: 'true', description: 'Modal only: pads the panel by the safe areas on the screen edges it touches (notch, status and gesture bars) when the page draws under them (viewport-fit=cover, Capacitor). See Setup → Edge to edge' },
  { name: 'headerBleed', type: 'boolean', default: 'false', description: "Modal only: the #header reaches the panel's top edge, under the status bar, instead of starting below it, for a cover image. The slot's insetTop keeps its own text clear of the bar" },
  { name: 'fillSelected', type: 'boolean', default: 'false', description: "Draws the selected item's icon filled (the Material Symbols FILL axis, eased in over 200ms) instead of naming a second selectedIcon, nested items included. A plus, not in Compose. An item's selectedIcon wins; an item's own fillSelected overrides this" },
  { name: 'containerColor', type: 'string', description: "Container color, as the drawer sheets' drawerContainerColor: an M3 role or any CSS color ('transparent' for none). Defaults to surface-container-low (modal) or surface (inline)" },
  { name: 'contentColor', type: 'string', description: "Content color (drawerContentColor): text color and --m3-content-color for the slots. Defaults to the role that goes on containerColor; items keep their own colors" },
]

const drawerSlots: SlotDef[] = [
  { name: '#toggle', description: 'Collapse/expand toggle button area (inline variant only). Renders inside a 72px centered container with a bottom border that aligns with MTopAppBar (64px height). The icon stays anchored in the same position during collapse/expand transitions.' },
  { name: '#header', description: 'Custom header content (e.g. profile card, logo). Fully generic, no positioning constraints applied — overrides the title prop. Scope: { insetTop }, the status bar height to keep clear of with headerBleed (else 0px)' },
  { name: '#default', description: 'Free content rendered at the end of the scrollable area, after all sections. Use for footers, logout buttons, or any custom content.' },
  { name: '#footer', description: "Content pinned under the scrollable area (it doesn't scroll with the items): a sign-out button, an account row, a version line" },
]

const drawerEvents = [
  { name: 'select', payload: 'string | number', description: 'Fires when an item is clicked — use to track the selected item' },
  { name: 'update:selected', payload: 'string | number', description: "The clicked item's value, for v-model:selected" },
  { name: 'update:modelValue', payload: 'boolean', description: 'Open/closed state for v-model' },
]

const drawerTypes: TypeDef[] = [
  {
    name: 'DrawerItem',
    fields: [
      { name: 'value', type: 'string | number', required: true, description: 'Unique item identifier' },
      { name: 'label', type: 'string', required: true, description: 'Item label' },
      { name: 'icon', type: 'string', description: 'Material Symbol icon name' },
      { name: 'selectedIcon', type: 'string', description: "Icon shown instead of icon while the item is selected (Compose's samples swap to a filled icon)" },
      { name: 'fillSelected', type: 'boolean', description: "Overrides the drawer's fillSelected for this item (a plus, not in Compose)" },
      { name: 'badge', type: 'string | number', description: "Badge text/count shown at the end, in the label's color" },
      { name: 'disabled', type: 'boolean', description: 'Disables the item' },
      { name: 'to', type: 'string | Record<string, any>', description: 'Destination: a RouterLink when the app uses vue-router, else a plain link for a string URL (instead of a button). The selected item gets aria-current="page"' },
      { name: 'children', type: 'DrawerItem[]', description: 'Nested sub-items (recursive, unlimited depth)' },
      { name: 'iconSize', type: 'number', description: 'Override icon size (px) for this item' },
      { name: 'labelClass', type: 'string', description: "Override label CSS class (e.g. 'text-label-large')" },
      { name: 'py', type: 'string', description: "Override vertical padding class (e.g. 'py-2.5')" },
      { name: 'click', type: '() => void', description: 'Per-item callback, fires before the select event' },
    ],
  },
  {
    name: 'DrawerSection',
    fields: [
      { name: 'title', type: 'string', description: 'Section header text' },
      { name: 'icon', type: 'string', description: 'Icon for a collapsible section header' },
      { name: 'items', type: 'DrawerItem[]', required: true, description: 'Items in this section' },
      { name: 'collapsible', type: 'boolean', description: 'Section can be expanded/collapsed by clicking its header' },
    ],
  },
]

const S = { iconSize: 24, labelClass: 'text-label-large', py: 'py-2.5' } as const

const drawerOpen = ref(false)
const drawerSelected = ref<string | number>('inbox')
const noSwipeOpen = ref(false)
const drawerSections: DrawerSection[] = [
  {
    title: 'Mail',
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', selectedIcon: 'move_to_inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
      { value: 'trash', label: 'Trash', icon: 'delete' },
    ],
  },
]

const collapsibleSections: DrawerSection[] = [
  {
    title: 'Mail',
    icon: 'mail',
    collapsible: true,
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    icon: 'label',
    collapsible: true,
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
    ],
  },
]
const collapsibleSelected = ref<string | number>('inbox')

const fullCloseOpen = ref(true)
const fullCloseSelected = ref<string | number>('inbox')
const borderSelected = ref<string | number>('inbox')

const collapsedVal = ref(false)

const nestedSelected = ref<string | number>('dashboard')
const nestedCollapsed = ref(false)
const labelsCollapsed = ref(true)
const labelsSelected = ref<string | number>('security')
// The nested tree plus two badged items (a count and a text badge, shown as a dot when collapsed)
const labelsSections = computed<DrawerSection[]>(() => [{
  items: [
    { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: '12' },
    { value: 'updates', label: 'Updates', icon: 'campaign', badge: 'New' },
    ...nestedSections[0]!.items,
  ],
}])
const followSelected = ref<string | number>('dashboard')
const followAccordion = ref(true)
const nestedSections: DrawerSection[] = [
  {
    items: [
      { value: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
      {
        value: 'settings', label: 'Settings', icon: 'settings',
        children: [
          { value: 'profile', label: 'Profile', icon: 'person', ...S },
          { value: 'security', label: 'Security', icon: 'lock', ...S },
          {
            value: 'notifications', label: 'Notifications', icon: 'notifications', ...S,
            children: [
              { value: 'email-notif', label: 'Email', icon: 'mail', ...S },
              { value: 'push-notif', label: 'Push', icon: 'phone_android', ...S },
              { value: 'sms-notif', label: 'SMS', icon: 'sms', ...S },
            ],
          },
        ],
      },
      {
        value: 'content', label: 'Content', icon: 'article',
        children: [
          { value: 'posts', label: 'Posts', icon: 'edit_note', ...S },
          { value: 'media', label: 'Media', icon: 'image', ...S },
          { value: 'comments', label: 'Comments', icon: 'comment', ...S },
        ],
      },
    ],
  },
]

const profileModalOpen = ref(false)
const profileSelected = ref<string | number>('p-home')
const profileSections: DrawerSection[] = [
  {
    items: [
      { value: 'p-home', label: 'Home', icon: 'home' },
      { value: 'p-inbox', label: 'Inbox', icon: 'inbox', badge: '24' },
      { value: 'p-starred', label: 'Starred', icon: 'star' },
      { value: 'p-sent', label: 'Sent Mail', icon: 'send' },
    ],
  },
  {
    title: 'Labels',
    items: [
      { value: 'p-important', label: 'Important', icon: 'label_important' },
      { value: 'p-spam', label: 'Spam', icon: 'report' },
      { value: 'p-trash', label: 'Trash', icon: 'delete' },
    ],
  },
]

const sideModalLeft = ref(false)
const sideModalRight = ref(false)
const sideModalTop = ref(false)
const sideModalBottom = ref(false)
const sideSelected = ref<string | number>('w-home')
const widthSections: DrawerSection[] = [
  {
    title: 'Navigation',
    icon: 'explore',
    collapsible: true,
    items: [
      { value: 'w-home', label: 'Home', icon: 'home' },
      { value: 'w-discover', label: 'Discover', icon: 'travel_explore' },
      {
        value: 'w-projects', label: 'Projects', icon: 'folder',
        children: [
          { value: 'w-active', label: 'Active', icon: 'play_circle', ...S },
          { value: 'w-archived', label: 'Archived', icon: 'archive', ...S },
        ],
      },
    ],
  },
  {
    title: 'Account',
    icon: 'person',
    collapsible: true,
    items: [
      { value: 'w-profile', label: 'Profile', icon: 'badge' },
      { value: 'w-billing', label: 'Billing', icon: 'credit_card' },
    ],
  },
]

const customWidthSelected = ref<string | number>('w-home')
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MNavigationDrawer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A slide-out or inline drawer of grouped, badge-able, optionally-nested navigation items — modal
        (Teleported, scrim-backed, swiped closed toward its edge) or inline (participates in layout, supports a collapsed icon-only mode).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Modal Drawer"
      description="Slide-out drawer with grouped items and badges. Swipe it toward its edge to close it (past half its width, or with a quick flick), as in Compose's ModalNavigationDrawer. An item's selectedIcon replaces its icon while it's selected (Inbox here), and the #footer slot stays pinned under the scrolling list."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton icon=&quot;menu&quot; @click=&quot;open = true&quot;>Open Drawer</MButton>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>Selected: {{ selected }}</span>
</div>
<MNavigationDrawer
  v-model=&quot;open&quot;
  v-model:selected=&quot;selected&quot;
  :sections=&quot;sections&quot;
  title=&quot;My App&quot;
>
  <template #footer>
    <MButton variant=&quot;text&quot; icon=&quot;logout&quot; class=&quot;m-3&quot;>Sign out</MButton>
  </template>
</MNavigationDrawer>`"
      :script="`import { ref } from 'vue'
import { MButton, MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const selected = ref<string | number>('inbox')
const sections: DrawerSection[] = [
  {
    title: 'Mail',
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', selectedIcon: 'move_to_inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
      { value: 'trash', label: 'Trash', icon: 'delete' },
    ],
  },
]`"
    >
      <div class="flex items-center gap-4">
        <MButton icon="menu" @click="drawerOpen = true">Open Drawer</MButton>
        <span class="text-body-medium text-on-surface-variant">Selected: {{ drawerSelected }}</span>
      </div>
      <MNavigationDrawer
        v-model="drawerOpen"
        v-model:selected="drawerSelected"
        :sections="drawerSections"
        title="My App"
      >
        <template #footer>
          <MButton variant="text" icon="logout" class="m-3">Sign out</MButton>
        </template>
      </MNavigationDrawer>
    </ComponentDemo>

    <ComponentDemo
      title="Swipe Disabled"
      description="With :swipe-enabled=&quot;false&quot; the drawer ignores drags and only closes through v-model, the scrim, or selecting an item. Useful when its content has horizontal gestures of its own (sliders, carousels)."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton icon=&quot;menu&quot; @click=&quot;open = true&quot;>Open Drawer</MButton>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>Selected: {{ selected }}</span>
</div>
<MNavigationDrawer
  v-model=&quot;open&quot;
  :sections=&quot;sections&quot;
  :selected=&quot;selected&quot;
  :swipe-enabled=&quot;false&quot;
  title=&quot;No swipe&quot;
  @select=&quot;selected = $event&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MButton, MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const selected = ref<string | number>('inbox')
const open = ref(false)
const sections: DrawerSection[] = [
  {
    title: 'Mail',
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', selectedIcon: 'move_to_inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
      { value: 'trash', label: 'Trash', icon: 'delete' },
    ],
  },
]`"
    >
      <div class="flex items-center gap-4">
        <MButton icon="menu" @click="noSwipeOpen = true">Open Drawer</MButton>
        <span class="text-body-medium text-on-surface-variant">Selected: {{ drawerSelected }}</span>
      </div>
      <MNavigationDrawer
        v-model="noSwipeOpen"
        :sections="drawerSections"
        :selected="drawerSelected"
        :swipe-enabled="false"
        title="No swipe"
        @select="drawerSelected = $event"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Collapsible Sections"
      description="Sections with collapsible: true can be expanded and collapsed. Add an icon to the section for the toggle header."
      :code="`<div class=&quot;flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;true&quot;
    :modal=&quot;false&quot;
    :sections=&quot;sections&quot;
    :selected=&quot;selected&quot;
    @select=&quot;selected = $event&quot;
  />
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ selected }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const sections: DrawerSection[] = [
  {
    title: 'Mail',
    icon: 'mail',
    collapsible: true,
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    icon: 'label',
    collapsible: true,
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
    ],
  },
]
const selected = ref<string | number>('inbox')`"
    >
      <div class="flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="true"
          :modal="false"
          :sections="collapsibleSections"
          :selected="collapsibleSelected"
          @select="collapsibleSelected = $event"
        />
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ collapsibleSelected }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Full Close (inline)"
      description="Toggle modelValue to fully show/hide the inline drawer with a smooth curtain animation."
      :code="`<div class=&quot;flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;open&quot;
    :modal=&quot;false&quot;
    :sections=&quot;sections&quot;
    :selected=&quot;selected&quot;
    @select=&quot;selected = $event&quot;
  />
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container&quot;>
    <MButton @click=&quot;open = !open&quot;>
      {{ open ? 'Close' : 'Open' }} Drawer
    </MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationDrawer, MButton, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const sections: DrawerSection[] = [
  {
    title: 'Mail',
    icon: 'mail',
    collapsible: true,
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    icon: 'label',
    collapsible: true,
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
    ],
  },
]
const open = ref(true)
const selected = ref<string | number>('inbox')`"
    >
      <div class="flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="fullCloseOpen"
          :modal="false"
          :sections="collapsibleSections"
          :selected="fullCloseSelected"
          @select="fullCloseSelected = $event"
        />
        <div class="flex flex-1 items-center justify-center bg-surface-container">
          <MButton @click="fullCloseOpen = !fullCloseOpen">
            {{ fullCloseOpen ? 'Close' : 'Open' }} Drawer
          </MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Border and Corners (inline)"
      description="The inline drawer is a plain rectangle with no border, as in Compose (DismissibleDrawerSheet / PermanentDrawerSheet). To separate it from the content, put the classes on the component: they land on its <nav>. border-e draws the edge toward the content (it follows the side and RTL), rounded-e-lg rounds that edge's corners."
      :code="`<div class=&quot;flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;true&quot;
    :modal=&quot;false&quot;
    :sections=&quot;sections&quot;
    :selected=&quot;borderSelected&quot;
    class=&quot;border-e border-outline-variant rounded-e-lg&quot;
    @select=&quot;borderSelected = $event&quot;
  />
  <div class=&quot;flex flex-1 items-center justify-center text-sm text-on-surface-variant&quot;>Content</div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const sections: DrawerSection[] = [
  {
    title: 'Mail',
    icon: 'mail',
    collapsible: true,
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    icon: 'label',
    collapsible: true,
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
    ],
  },
]
const borderSelected = ref<string | number>('inbox')`"
    >
      <div class="flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="true"
          :modal="false"
          :sections="collapsibleSections"
          :selected="borderSelected"
          class="border-e border-outline-variant rounded-e-lg"
          @select="borderSelected = $event"
        />
        <div class="flex flex-1 items-center justify-center text-sm text-on-surface-variant">Content</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Collapsed Mode"
      description="Use the collapsed prop for a compact icon-only sidebar (72px). Items show an M3 plain tooltip with their label on hover, beside the item toward the content. The #toggle slot keeps the icon anchored during transitions and adds a bottom border aligned with MTopAppBar."
      :code="`<div class=&quot;flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;true&quot;
    :modal=&quot;false&quot;
    :collapsed=&quot;collapsed&quot;
    :sections=&quot;sections&quot;
    :selected=&quot;selected&quot;
    @select=&quot;selected = $event&quot;
  >
    <template #toggle>
      <MIconButton
        :icon=&quot;collapsed ? 'menu' : 'menu_open'&quot;
        :label=&quot;collapsed ? 'Expand' : 'Collapse'&quot;
        @click=&quot;collapsed = !collapsed&quot;
      />
    </template>
  </MNavigationDrawer>
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ selected }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationDrawer, MIconButton, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const sections: DrawerSection[] = [
  {
    title: 'Mail',
    icon: 'mail',
    collapsible: true,
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    icon: 'label',
    collapsible: true,
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
    ],
  },
]
const selected = ref<string | number>('inbox')
const collapsed = ref(false)`"
    >
      <div class="flex h-64 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="true"
          :modal="false"
          :collapsed="collapsedVal"
          :sections="collapsibleSections"
          :selected="collapsibleSelected"
          @select="collapsibleSelected = $event"
        >
          <template #toggle>
            <MIconButton
              :icon="collapsedVal ? 'menu' : 'menu_open'"
              :label="collapsedVal ? 'Expand' : 'Collapse'"
              @click="collapsedVal = !collapsedVal"
            />
          </template>
        </MNavigationDrawer>
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ collapsibleSelected }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Nested Children + Collapsed"
      description="Items can have children (recursive). Each level indents further and animates on expand/collapse. In collapsed mode, children icons slide to center with a smooth transition. Supports unlimited nesting depth."
      :code="`<div class=&quot;flex h-96 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;true&quot;
    :modal=&quot;false&quot;
    :collapsed=&quot;collapsed&quot;
    :sections=&quot;sections&quot;
    :selected=&quot;selected&quot;
    @select=&quot;selected = $event&quot;
  >
    <template #toggle>
      <MIconButton
        :icon=&quot;collapsed ? 'menu' : 'menu_open'&quot;
        :label=&quot;collapsed ? 'Expand' : 'Collapse'&quot;
        @click=&quot;collapsed = !collapsed&quot;
      />
    </template>
  </MNavigationDrawer>
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ selected }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationDrawer, MIconButton, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const S = { iconSize: 24, labelClass: 'text-label-large', py: 'py-2.5' } as const
const selected = ref<string | number>('dashboard')
const collapsed = ref(false)
const sections: DrawerSection[] = [
  {
    items: [
      { value: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
      {
        value: 'settings', label: 'Settings', icon: 'settings',
        children: [
          { value: 'profile', label: 'Profile', icon: 'person', ...S },
          { value: 'security', label: 'Security', icon: 'lock', ...S },
          {
            value: 'notifications', label: 'Notifications', icon: 'notifications', ...S,
            children: [
              { value: 'email-notif', label: 'Email', icon: 'mail', ...S },
              { value: 'push-notif', label: 'Push', icon: 'phone_android', ...S },
              { value: 'sms-notif', label: 'SMS', icon: 'sms', ...S },
            ],
          },
        ],
      },
      {
        value: 'content', label: 'Content', icon: 'article',
        children: [
          { value: 'posts', label: 'Posts', icon: 'edit_note', ...S },
          { value: 'media', label: 'Media', icon: 'image', ...S },
          { value: 'comments', label: 'Comments', icon: 'comment', ...S },
        ],
      },
    ],
  },
]`"
    >
      <div class="flex h-96 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="true"
          :modal="false"
          :collapsed="nestedCollapsed"
          :sections="nestedSections"
          :selected="nestedSelected"
          @select="nestedSelected = $event"
        >
          <template #toggle>
            <MIconButton
              :icon="nestedCollapsed ? 'menu' : 'menu_open'"
              :label="nestedCollapsed ? 'Expand' : 'Collapse'"
              @click="nestedCollapsed = !nestedCollapsed"
            />
          </template>
        </MNavigationDrawer>
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ nestedSelected }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Collapsed With Labels"
      description="collapsedLabels shows each item's label under its icon in collapsed mode, like a navigation rail: the selection moves to a pill around the icon, nested items get the same look, and badges sit on the icon."
      :code="`<div class=&quot;flex h-[30rem] w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;true&quot;
    :modal=&quot;false&quot;
    :collapsed=&quot;collapsed&quot;
    collapsed-labels
    :sections=&quot;sections&quot;
    :selected=&quot;selected&quot;
    @select=&quot;selected = $event&quot;
  >
    <template #toggle>
      <MIconButton
        :icon=&quot;collapsed ? 'menu' : 'menu_open'&quot;
        :label=&quot;collapsed ? 'Expand' : 'Collapse'&quot;
        @click=&quot;collapsed = !collapsed&quot;
      />
    </template>
  </MNavigationDrawer>
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ selected }} view
  </div>
</div>`"
      :script="`import { ref, computed } from 'vue'
import { MNavigationDrawer, MIconButton, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const S = { iconSize: 24, labelClass: 'text-label-large', py: 'py-2.5' } as const
const collapsed = ref(true)
const selected = ref<string | number>('security')
// The nested tree plus two badged items (a count and a text badge, shown as a dot when collapsed)
const sections = computed<DrawerSection[]>(() => [{
  items: [
    { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: '12' },
    { value: 'updates', label: 'Updates', icon: 'campaign', badge: 'New' },
    ...nestedSections[0]!.items,
  ],
}])
const nestedSections: DrawerSection[] = [
  {
    items: [
      { value: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
      {
        value: 'settings', label: 'Settings', icon: 'settings',
        children: [
          { value: 'profile', label: 'Profile', icon: 'person', ...S },
          { value: 'security', label: 'Security', icon: 'lock', ...S },
          {
            value: 'notifications', label: 'Notifications', icon: 'notifications', ...S,
            children: [
              { value: 'email-notif', label: 'Email', icon: 'mail', ...S },
              { value: 'push-notif', label: 'Push', icon: 'phone_android', ...S },
              { value: 'sms-notif', label: 'SMS', icon: 'sms', ...S },
            ],
          },
        ],
      },
      {
        value: 'content', label: 'Content', icon: 'article',
        children: [
          { value: 'posts', label: 'Posts', icon: 'edit_note', ...S },
          { value: 'media', label: 'Media', icon: 'image', ...S },
          { value: 'comments', label: 'Comments', icon: 'comment', ...S },
        ],
      },
    ],
  },
]`"
    >
      <div class="flex h-[30rem] w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="true"
          :modal="false"
          :collapsed="labelsCollapsed"
          collapsed-labels
          :sections="labelsSections"
          :selected="labelsSelected"
          @select="labelsSelected = $event"
        >
          <template #toggle>
            <MIconButton
              :icon="labelsCollapsed ? 'menu' : 'menu_open'"
              :label="labelsCollapsed ? 'Expand' : 'Collapse'"
              @click="labelsCollapsed = !labelsCollapsed"
            />
          </template>
        </MNavigationDrawer>
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ labelsSelected }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Following the Selected Item"
      description="When selected changes from outside (a route, a link, a search result), the drawer opens the groups that hold it (expandSelected, on by default). accordion keeps one group open per level, closing the others, whether you open one by hand or by selecting. Jump around with the buttons."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-2&quot;>
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; @click=&quot;selected = 'sms-notif'&quot;>Settings › Notifications › SMS</MButton>
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; @click=&quot;selected = 'media'&quot;>Content › Media</MButton>
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; @click=&quot;selected = 'dashboard'&quot;>Dashboard</MButton>
    <MSwitch v-model=&quot;followAccordion&quot; label=&quot;accordion&quot; class=&quot;ms-2&quot; />
  </div>
  <div class=&quot;flex h-96 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
    <MNavigationDrawer
      :model-value=&quot;true&quot;
      :modal=&quot;false&quot;
      :sections=&quot;sections&quot;
      :selected=&quot;selected&quot;
      :accordion=&quot;followAccordion&quot;
      @select=&quot;selected = $event&quot;
    />
    <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
      {{ selected }} view
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MSwitch, MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const S = { iconSize: 24, labelClass: 'text-label-large', py: 'py-2.5' } as const
const selected = ref<string | number>('dashboard')
const followAccordion = ref(true)
const sections: DrawerSection[] = [
  {
    items: [
      { value: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
      {
        value: 'settings', label: 'Settings', icon: 'settings',
        children: [
          { value: 'profile', label: 'Profile', icon: 'person', ...S },
          { value: 'security', label: 'Security', icon: 'lock', ...S },
          {
            value: 'notifications', label: 'Notifications', icon: 'notifications', ...S,
            children: [
              { value: 'email-notif', label: 'Email', icon: 'mail', ...S },
              { value: 'push-notif', label: 'Push', icon: 'phone_android', ...S },
              { value: 'sms-notif', label: 'SMS', icon: 'sms', ...S },
            ],
          },
        ],
      },
      {
        value: 'content', label: 'Content', icon: 'article',
        children: [
          { value: 'posts', label: 'Posts', icon: 'edit_note', ...S },
          { value: 'media', label: 'Media', icon: 'image', ...S },
          { value: 'comments', label: 'Comments', icon: 'comment', ...S },
        ],
      },
    ],
  },
]`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <MButton variant="tonal" size="sm" @click="followSelected = 'sms-notif'">Settings › Notifications › SMS</MButton>
          <MButton variant="tonal" size="sm" @click="followSelected = 'media'">Content › Media</MButton>
          <MButton variant="tonal" size="sm" @click="followSelected = 'dashboard'">Dashboard</MButton>
          <MSwitch v-model="followAccordion" label="accordion" class="ms-2" />
        </div>
        <div class="flex h-96 w-full overflow-hidden rounded-xl border border-outline-variant">
          <MNavigationDrawer
            :model-value="true"
            :modal="false"
            :sections="nestedSections"
            :selected="followSelected"
            :accordion="followAccordion"
            @select="followSelected = $event"
          />
          <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
            {{ followSelected }} view
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Default Slot (Footer)"
      description="The default slot renders at the end of the scrollable area, after all sections. Use it for footers, logout buttons, or any custom content."
      :code="`<div class=&quot;flex h-80 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;true&quot;
    :modal=&quot;false&quot;
    :sections=&quot;sections&quot;
    :selected=&quot;selected&quot;
    @select=&quot;selected = $event&quot;
  >
    <div class=&quot;mt-auto border-t border-outline-variant px-3 py-2&quot;>
      <button type=&quot;button&quot; class=&quot;flex w-full cursor-pointer items-center gap-3 rounded-full px-3 py-2.5 text-on-surface-variant transition-colors hover:bg-on-surface/8&quot;>
        <MIcon name=&quot;logout&quot; :size=&quot;24&quot; />
        <span class=&quot;text-label-large font-medium&quot;>Log out</span>
      </button>
    </div>
  </MNavigationDrawer>
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ selected }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationDrawer, MIcon, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const selected = ref<string | number>('inbox')
const sections: DrawerSection[] = [
  {
    title: 'Mail',
    items: [
      { value: 'inbox', label: 'Inbox', icon: 'inbox', selectedIcon: 'move_to_inbox', badge: '12' },
      { value: 'sent', label: 'Sent', icon: 'send' },
      { value: 'drafts', label: 'Drafts', icon: 'drafts', badge: '3' },
    ],
  },
  {
    title: 'Labels',
    items: [
      { value: 'work', label: 'Work', icon: 'work' },
      { value: 'personal', label: 'Personal', icon: 'person' },
      { value: 'trash', label: 'Trash', icon: 'delete' },
    ],
  },
]`"
    >
      <div class="flex h-80 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="true"
          :modal="false"
          :sections="drawerSections"
          :selected="drawerSelected"
          @select="drawerSelected = $event"
        >
          <div class="mt-auto border-t border-outline-variant px-3 py-2">
            <button type="button" class="flex w-full cursor-pointer items-center gap-3 rounded-full px-3 py-2.5 text-on-surface-variant transition-colors hover:bg-on-surface/8">
              <MIcon name="logout" :size="24" />
              <span class="text-label-large font-medium">Log out</span>
            </button>
          </div>
        </MNavigationDrawer>
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ drawerSelected }} view
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Profile Header (#header slot)"
      description="Classic Material drawer with a cover image, profile avatar, name, and email in the header slot — overrides the title prop entirely. With header-bleed the cover reaches the top edge on a phone running edge to edge (under the status bar), growing by insetTop so its text stays clear of it."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MButton icon=&quot;menu&quot; @click=&quot;open = true&quot;>Open Profile Drawer</MButton>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>Selected: {{ selected }}</span>
</div>
<MNavigationDrawer
  v-model=&quot;open&quot;
  header-bleed
  :sections=&quot;sections&quot;
  :selected=&quot;selected&quot;
  @select=&quot;selected = $event&quot;
>
  <template #header=&quot;{ insetTop }&quot;>
    <div class=&quot;relative bg-gradient-to-br from-primary via-tertiary to-secondary&quot; :style=&quot;{ height: \`calc(10rem + \${insetTop})\` }&quot;>
      <div class=&quot;absolute inset-0 bg-black/20&quot; />
      <div class=&quot;absolute bottom-0 start-0 p-4&quot;>
        <MAvatar fallback=&quot;AJ&quot; :size=&quot;56&quot; class=&quot;mb-2 ring-2 ring-white/30&quot; />
        <p class=&quot;text-title-medium font-medium text-white&quot;>Alex Johnson</p>
        <p class=&quot;text-body-small text-white/80&quot;>alex.johnson@gmail.com</p>
      </div>
    </div>
  </template>
</MNavigationDrawer>`"
      :script="`import { ref } from 'vue'
import { MButton, MNavigationDrawer, MAvatar, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const selected = ref<string | number>('p-home')
const sections: DrawerSection[] = [
  {
    items: [
      { value: 'p-home', label: 'Home', icon: 'home' },
      { value: 'p-inbox', label: 'Inbox', icon: 'inbox', badge: '24' },
      { value: 'p-starred', label: 'Starred', icon: 'star' },
      { value: 'p-sent', label: 'Sent Mail', icon: 'send' },
    ],
  },
  {
    title: 'Labels',
    items: [
      { value: 'p-important', label: 'Important', icon: 'label_important' },
      { value: 'p-spam', label: 'Spam', icon: 'report' },
      { value: 'p-trash', label: 'Trash', icon: 'delete' },
    ],
  },
]`"
    >
      <div class="flex items-center gap-4">
        <MButton icon="menu" @click="profileModalOpen = true">Open Profile Drawer</MButton>
        <span class="text-body-medium text-on-surface-variant">Selected: {{ profileSelected }}</span>
      </div>
      <MNavigationDrawer
        v-model="profileModalOpen"
        header-bleed
        :sections="profileSections"
        :selected="profileSelected"
        @select="profileSelected = $event"
      >
        <template #header="{ insetTop }">
          <div class="relative bg-gradient-to-br from-primary via-tertiary to-secondary" :style="{ height: `calc(10rem + ${insetTop})` }">
            <div class="absolute inset-0 bg-black/20" />
            <div class="absolute bottom-0 start-0 p-4">
              <MAvatar fallback="AJ" :size="56" class="mb-2 ring-2 ring-white/30" />
              <p class="text-title-medium font-medium text-white">Alex Johnson</p>
              <p class="text-body-small text-white/80">alex.johnson@gmail.com</p>
            </div>
          </div>
        </template>
      </MNavigationDrawer>
    </ComponentDemo>

    <ComponentDemo
      title="Side"
      description="Use the side prop to open the modal drawer from any direction. The inline variant only supports left/right. Every side can be swiped toward its edge to close; on top and bottom the list scrolls first, and the drawer follows once the list reaches its end."
      :code="`<div class=&quot;flex flex-wrap items-center gap-3&quot;>
  <MButton variant=&quot;outlined&quot; icon=&quot;chevron_right&quot; @click=&quot;sideModalLeft = true&quot;>Left (default)</MButton>
  <MButton variant=&quot;outlined&quot; icon=&quot;chevron_left&quot; @click=&quot;sideModalRight = true&quot;>Right</MButton>
  <MButton variant=&quot;outlined&quot; icon=&quot;expand_more&quot; @click=&quot;sideModalTop = true&quot;>Top</MButton>
  <MButton variant=&quot;outlined&quot; icon=&quot;expand_less&quot; @click=&quot;sideModalBottom = true&quot;>Bottom</MButton>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>Selected: {{ sideSelected }}</span>
</div>
<MNavigationDrawer v-model=&quot;sideModalLeft&quot; side=&quot;left&quot; :sections=&quot;sections&quot; :selected=&quot;sideSelected&quot; title=&quot;Left&quot; @select=&quot;sideSelected = $event&quot; />
<MNavigationDrawer v-model=&quot;sideModalRight&quot; side=&quot;right&quot; :sections=&quot;sections&quot; :selected=&quot;sideSelected&quot; title=&quot;Right&quot; @select=&quot;sideSelected = $event&quot; />
<MNavigationDrawer v-model=&quot;sideModalTop&quot; side=&quot;top&quot; :sections=&quot;sections&quot; :selected=&quot;sideSelected&quot; title=&quot;Top&quot; @select=&quot;sideSelected = $event&quot; />
<MNavigationDrawer v-model=&quot;sideModalBottom&quot; side=&quot;bottom&quot; :sections=&quot;sections&quot; :selected=&quot;sideSelected&quot; title=&quot;Bottom&quot; @select=&quot;sideSelected = $event&quot; />`"
      :script="`import { ref } from 'vue'
import { MButton, MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const S = { iconSize: 24, labelClass: 'text-label-large', py: 'py-2.5' } as const
const sideModalLeft = ref(false)
const sideModalRight = ref(false)
const sideModalTop = ref(false)
const sideModalBottom = ref(false)
const sideSelected = ref<string | number>('w-home')
const sections: DrawerSection[] = [
  {
    title: 'Navigation',
    icon: 'explore',
    collapsible: true,
    items: [
      { value: 'w-home', label: 'Home', icon: 'home' },
      { value: 'w-discover', label: 'Discover', icon: 'travel_explore' },
      {
        value: 'w-projects', label: 'Projects', icon: 'folder',
        children: [
          { value: 'w-active', label: 'Active', icon: 'play_circle', ...S },
          { value: 'w-archived', label: 'Archived', icon: 'archive', ...S },
        ],
      },
    ],
  },
  {
    title: 'Account',
    icon: 'person',
    collapsible: true,
    items: [
      { value: 'w-profile', label: 'Profile', icon: 'badge' },
      { value: 'w-billing', label: 'Billing', icon: 'credit_card' },
    ],
  },
]`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MButton variant="outlined" icon="chevron_right" @click="sideModalLeft = true">Left (default)</MButton>
        <MButton variant="outlined" icon="chevron_left" @click="sideModalRight = true">Right</MButton>
        <MButton variant="outlined" icon="expand_more" @click="sideModalTop = true">Top</MButton>
        <MButton variant="outlined" icon="expand_less" @click="sideModalBottom = true">Bottom</MButton>
        <span class="text-body-medium text-on-surface-variant">Selected: {{ sideSelected }}</span>
      </div>
      <MNavigationDrawer v-model="sideModalLeft" side="left" :sections="widthSections" :selected="sideSelected" title="Left" @select="sideSelected = $event" />
      <MNavigationDrawer v-model="sideModalRight" side="right" :sections="widthSections" :selected="sideSelected" title="Right" @select="sideSelected = $event" />
      <MNavigationDrawer v-model="sideModalTop" side="top" :sections="widthSections" :selected="sideSelected" title="Top" @select="sideSelected = $event" />
      <MNavigationDrawer v-model="sideModalBottom" side="bottom" :sections="widthSections" :selected="sideSelected" title="Bottom" @select="sideSelected = $event" />
    </ComponentDemo>

    <ComponentDemo
      title="Custom Width"
      description="The width prop overrides the default 360px (22.5rem) on both modal and inline variants — here a narrower 280px inline sidebar."
      :code="`<div class=&quot;flex h-72 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationDrawer
    :model-value=&quot;true&quot;
    :modal=&quot;false&quot;
    width=&quot;280px&quot;
    :sections=&quot;sections&quot;
    :selected=&quot;selected&quot;
    @select=&quot;selected = $event&quot;
  />
  <div class=&quot;flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant&quot;>
    {{ selected }} view
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationDrawer, type DrawerSection } from '@m3ui-vue/m3ui-vue'

const S = { iconSize: 24, labelClass: 'text-label-large', py: 'py-2.5' } as const
const sections: DrawerSection[] = [
  {
    title: 'Navigation',
    icon: 'explore',
    collapsible: true,
    items: [
      { value: 'w-home', label: 'Home', icon: 'home' },
      { value: 'w-discover', label: 'Discover', icon: 'travel_explore' },
      {
        value: 'w-projects', label: 'Projects', icon: 'folder',
        children: [
          { value: 'w-active', label: 'Active', icon: 'play_circle', ...S },
          { value: 'w-archived', label: 'Archived', icon: 'archive', ...S },
        ],
      },
    ],
  },
  {
    title: 'Account',
    icon: 'person',
    collapsible: true,
    items: [
      { value: 'w-profile', label: 'Profile', icon: 'badge' },
      { value: 'w-billing', label: 'Billing', icon: 'credit_card' },
    ],
  },
]
const selected = ref<string | number>('w-home')`"
    >
      <div class="flex h-72 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationDrawer
          :model-value="true"
          :modal="false"
          width="280px"
          :sections="widthSections"
          :selected="customWidthSelected"
          @select="customWidthSelected = $event"
        />
        <div class="flex flex-1 items-center justify-center bg-surface-container text-body-medium text-on-surface-variant">
          {{ customWidthSelected }} view
        </div>
      </div>
    </ComponentDemo>

    <MAlert type="info" title="Tip" class="mb-6">
      Not loving the default 360px (22.5rem) width? Try <code class="rounded bg-surface-container-high px-1 py-0.5 text-body-small text-primary">width="18rem"</code> — it reads noticeably tighter without feeling cramped. It's what this very docs site uses for its own sidebar.
    </MAlert>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="drawerProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="drawerEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="drawerSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="drawerTypes" />

    <ComponentPager current="MNavigationDrawer" />
  </div>
</template>
