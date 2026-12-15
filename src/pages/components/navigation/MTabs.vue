<script setup lang="ts">
import { ref } from 'vue'
import { MTabs, type TabItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'
import EventsTable from '@/components/EventsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const tabsProps: PropDef[] = [
  { name: 'modelValue', type: 'string | number', description: 'Active tab value (v-model)' },
  { name: 'tabs', type: 'TabItem[]', description: 'Tab definitions: { value, label?, ariaLabel?, icon?, disabled?, badge?, badgeMax?, badgeDot?, id?, panelId? }. An icon-only tab has no label and requires ariaLabel (its accessible name, also shown as a tooltip). badge puts a number on the label (on the icon of an icon-only tab), shown as N+ past badgeMax (default: the max of MBadge, 99), badgeDot a dot. A label too long for its tab wraps to two lines, then ends in an ellipsis, instead of spilling out (fixed tabs on a phone). id is the tab element\'s id (generated otherwise), for a panel\'s aria-labelledby; panelId is set as aria-controls.' },
  { name: 'variant', type: "'primary' | 'secondary'", default: "'primary'", description: "Primary (Compose's PrimaryTabRow): a short indicator as wide as the tab's content (at least 24px), centered, with a stretch animation. Secondary (SecondaryTabRow): an indicator as wide as the whole tab." },
  { name: 'iconPosition', type: "'top' | 'leading'", default: "'top' (primary), 'leading' (secondary)", description: "Where a tab's icon goes: top, stacked above the label in a 64px tab (Compose's Tab), or leading, beside the label in a 48px tab (Compose's LeadingIconTab)" },
  { name: 'scrollable', type: 'boolean', default: 'false', description: "M3's Fixed vs Scrollable TabRow: false (default) evenly distributes tabs with no scroll (use for 2-5 tabs), true keeps each tab at its natural width (at least 90px) and scrolls horizontally on overflow, keeping the active tab in view (centered on mount and smoothly on every change; use for many tabs)" },
  { name: 'edgePadding', type: 'number', default: '52', description: "Space in px before the first and after the last tab of a scrollable row (Compose's ScrollableTabRow edgePadding, 52dp)" },
  { name: 'minTabWidth', type: 'number', default: '90', description: "Narrowest a tab of a scrollable row gets, whatever its content, in px (Compose's minTabWidth, ScrollableTabRowMinTabWidth = 90dp). Fixed rows ignore it" },
  { name: 'divider', type: 'boolean', default: 'true', description: "The 1px outline-variant divider under the row (Compose's divider)" },
  { name: 'reorderable', type: 'boolean', default: 'false', description: "Lets the user drag tabs into a new order (after a long press on touch) or move the focused tab with Ctrl+Shift (Cmd+Shift on a Mac) and the arrow keys, Home or End. Bind v-model:tabs to keep the new order. The selected tab stays selected and the indicator rides along with it; a scrollable row scrolls by itself when a dragged tab nears its edges. Disabled tabs can't be picked up. Not part of M3: a plus" },
]

const tabsEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | number', description: 'The value of the tab you picked' },
  { name: 'update:tabs', payload: 'TabItem[]', description: 'With reorderable: the tabs in their new order (v-model:tabs)' },
  { name: 'reorder', payload: '{ from: number, to: number, tabs: TabItem[] }', description: 'With reorderable: emitted alongside update:tabs with the source and destination indices, e.g. to save the order' },
]

const activeTab = ref<string | number>('home')
const fancyTab = ref<string | number>('all')

const tabsSlots: SlotDef[] = [
  { name: 'indicator', scope: '{ index: number, tab: TabItem }', description: "A custom indicator instead of the bar, as Compose TabRow's indicator with tabIndicatorOffset: drawn over the row in a box covering the selected tab's full width and height, moving on the same springs" },
  { name: 'tab', scope: '{ tab: TabItem, index: number, selected: boolean }', description: "Custom content for each tab instead of its icon and label (Compose's FancyTab sample). The tab keeps its click, keys, state layer and ripple." },
]
const iconTab = ref<string | number>('favorites')
const badgeTab = ref<string | number>('chats')
const customTab = ref<string | number>('tab1')
const iconTabsDemo = [
  { value: 'favorites', icon: 'favorite', ariaLabel: 'Favorites' },
  { value: 'history', icon: 'history', ariaLabel: 'History' },
  { value: 'downloads', icon: 'download', ariaLabel: 'Downloads', badgeDot: true },
]
const badgeTabsDemo = [
  { value: 'chats', label: 'Chats', badge: 3 },
  { value: 'calls', label: 'Calls', badgeDot: true },
  { value: 'status', label: 'Status' },
]
const panelTabsDemo = [
  { value: 'tab1', label: 'Overview', id: 'demo-tab-overview', panelId: 'demo-panel-overview' },
  { value: 'tab2', label: 'Features', id: 'demo-tab-features', panelId: 'demo-panel-features' },
  { value: 'tab3', label: 'Pricing', id: 'demo-tab-pricing', panelId: 'demo-panel-pricing' },
]
const secondaryTab = ref<string | number>('all')
const leadingTab = ref<string | number>('flights')
const secondaryIconTab = ref<string | number>('inbox')

// Hoisted rather than inline `:tabs="[...]"` — passing a fresh array literal
// straight in a template recreates it (a new reference) on every unrelated
// re-render of this page, which is exactly what surfaced MTabs' animation
// race in the first place (see CLAUDE.md).
const primaryTabsDemo = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]
const secondaryTabsDemo = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
  { value: 'archived', label: 'Archived', disabled: true },
]
const leadingTabsDemo = [
  { value: 'flights', label: 'Flights', icon: 'flight' },
  { value: 'hotels', label: 'Hotels', icon: 'hotel' },
  { value: 'cars', label: 'Cars', icon: 'directions_car' },
]
const secondaryIconTabsDemo = [
  { value: 'inbox', label: 'Inbox', icon: 'inbox' },
  { value: 'starred', label: 'Starred', icon: 'star' },
  { value: 'sent', label: 'Sent', icon: 'send' },
  { value: 'drafts', label: 'Drafts', icon: 'draft' },
  { value: 'spam', label: 'Spam', icon: 'report' },
  { value: 'trash', label: 'Trash', icon: 'delete' },
]
const fewTabsDemo = [
  { value: 'tab1', label: 'Overview' },
  { value: 'tab2', label: 'Features' },
  { value: 'tab3', label: 'Pricing' },
]
const manyTabsDemo = [
  { value: 'tab1', label: 'Overview' },
  { value: 'tab2', label: 'Features' },
  { value: 'tab3', label: 'Pricing' },
  { value: 'tab4', label: 'Reviews' },
  { value: 'tab5', label: 'Support' },
  { value: 'tab6', label: 'Changelog' },
  { value: 'tab7', label: 'Docs' },
]

// ── Reordering (reorderable) ─────────────────────────────────────────────────────────────────────────
const board = ref<string | number>('roadmap')
const boards = ref<TabItem[]>([
  { value: 'roadmap', label: 'Roadmap' },
  { value: 'sprint', label: 'Sprint 42', badge: 7 },
  { value: 'bugs', label: 'Bugs', badgeDot: true },
  { value: 'design', label: 'Design review' },
])
const reorderCode = `<MTabs v-model="board" v-model:tabs="boards" reorderable variant="secondary" />
<p class="mt-4 text-body-medium text-on-surface-variant">
  Order: {{ boards.map((b) => b.label).join(' · ') }}
</p>`
const reorderScript = `import { ref } from 'vue'
import { MTabs, type TabItem } from '@m3ui-vue/m3ui-vue'

const board = ref<string | number>('roadmap')
// v-model:tabs keeps the new order
const boards = ref<TabItem[]>([
  { value: 'roadmap', label: 'Roadmap' },
  { value: 'sprint', label: 'Sprint 42', badge: 7 },
  { value: 'bugs', label: 'Bugs', badgeDot: true },
  { value: 'design', label: 'Design review' },
])`

const openDoc = ref<string | number>('q3')
const docs = ref<TabItem[]>([
  { value: 'readme', label: 'README.md', icon: 'description' },
  { value: 'q3', label: 'Q3 forecast.xlsx', icon: 'table_chart' },
  { value: 'brand', label: 'Brand guidelines.pdf', icon: 'picture_as_pdf' },
  { value: 'pitch', label: 'Pitch deck', icon: 'slideshow' },
  { value: 'notes', label: 'Meeting notes', icon: 'sticky_note_2' },
  { value: 'hiring', label: 'Hiring plan', icon: 'group_add' },
  { value: 'okr', label: 'OKRs 2027', icon: 'flag' },
  { value: 'budget', label: 'Budget', icon: 'savings' },
])
const docsCode = `<MTabs
  v-model="open"
  v-model:tabs="docs"
  reorderable
  scrollable
  variant="secondary"
  icon-position="leading"
  :edge-padding="16"
/>`
const docsScript = `import { ref } from 'vue'
import { MTabs, type TabItem } from '@m3ui-vue/m3ui-vue'

const open = ref<string | number>('q3')
const docs = ref<TabItem[]>([
  { value: 'readme', label: 'README.md', icon: 'description' },
  { value: 'q3', label: 'Q3 forecast.xlsx', icon: 'table_chart' },
  { value: 'brand', label: 'Brand guidelines.pdf', icon: 'picture_as_pdf' },
  { value: 'pitch', label: 'Pitch deck', icon: 'slideshow' },
  { value: 'notes', label: 'Meeting notes', icon: 'sticky_note_2' },
  { value: 'hiring', label: 'Hiring plan', icon: 'group_add' },
  { value: 'okr', label: 'OKRs 2027', icon: 'flag' },
  { value: 'budget', label: 'Budget', icon: 'savings' },
])`

const FEED_KEY = 'm3ui-docs-feed-order'
const allFeeds: TabItem[] = [
  { value: 'for-you', label: 'For you', icon: 'auto_awesome' },
  { value: 'following', label: 'Following', icon: 'group' },
  { value: 'local', label: 'Nearby', icon: 'near_me' },
  { value: 'saved', label: 'Saved', icon: 'bookmark' },
]
function storedFeeds(): TabItem[] {
  try {
    const order: (string | number)[] = JSON.parse(localStorage.getItem(FEED_KEY) ?? '[]')
    const tabs = order.map((v) => allFeeds.find((t) => t.value === v)).filter((t): t is TabItem => !!t)
    return tabs.length === allFeeds.length ? tabs : allFeeds
  } catch {
    return allFeeds
  }
}
const feeds = ref<TabItem[]>(storedFeeds())
const feed = ref<string | number>(feeds.value[0]!.value)
const feedStatus = ref('Drag a tab to reorder your feeds.')
function saveFeeds({ from, to, tabs }: { from: number; to: number; tabs: TabItem[] }) {
  localStorage.setItem(FEED_KEY, JSON.stringify(tabs.map((t) => t.value)))
  feedStatus.value = `Moved “${tabs[to]!.label}” from position ${from + 1} to ${to + 1}. Saved.`
}
const feedsCode = `<MTabs v-model="feed" v-model:tabs="feeds" reorderable @reorder="save" />
<p class="mt-4 text-body-small text-on-surface-variant">{{ status }}</p>`
const feedsScript = `import { ref } from 'vue'
import { MTabs, type TabItem } from '@m3ui-vue/m3ui-vue'

const KEY = 'feed-order'
const all: TabItem[] = [
  { value: 'for-you', label: 'For you', icon: 'auto_awesome' },
  { value: 'following', label: 'Following', icon: 'group' },
  { value: 'local', label: 'Nearby', icon: 'near_me' },
  { value: 'saved', label: 'Saved', icon: 'bookmark' },
]
const order: (string | number)[] = JSON.parse(localStorage.getItem(KEY) ?? '[]')
const restored = order.map((v) => all.find((t) => t.value === v)).filter((t): t is TabItem => !!t)
const feeds = ref<TabItem[]>(restored.length === all.length ? restored : all)
const feed = ref<string | number>(feeds.value[0]!.value)
const status = ref('Drag a tab to reorder your feeds.')

// reorder: which tab went where, to persist the order or send it to a backend
function save({ from, to, tabs }: { from: number; to: number; tabs: TabItem[] }) {
  localStorage.setItem(KEY, JSON.stringify(tabs.map((t) => t.value)))
  status.value = \`Moved “\${tabs[to]!.label}” from position \${from + 1} to \${to + 1}. Saved.\`
}`

const pinnedTab = ref<string | number>('overview')
const pinnedTabs = ref<TabItem[]>([
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity', badge: 12 },
  { value: 'files', label: 'Files' },
  { value: 'members', label: 'Members' },
])
function onPinnedTabs(next: TabItem[]) {
  const pinned = next.find((t) => t.value === 'overview')!
  pinnedTabs.value = [pinned, ...next.filter((t) => t !== pinned)]
}
const pinnedCode = `<MTabs v-model="tab" :tabs="tabs" reorderable variant="secondary" @update:tabs="onTabs" />`
const pinnedScript = `import { ref } from 'vue'
import { MTabs, type TabItem } from '@m3ui-vue/m3ui-vue'

const tab = ref<string | number>('overview')
const tabs = ref<TabItem[]>([
  { value: 'overview', label: 'Overview' },
  { value: 'activity', label: 'Activity', badge: 12 },
  { value: 'files', label: 'Files' },
  { value: 'members', label: 'Members' },
])

// Keep "Overview" pinned first whatever the user drops in front of it
function onTabs(next: TabItem[]) {
  const pinned = next.find((t) => t.value === 'overview')!
  tabs.value = [pinned, ...next.filter((t) => t !== pinned)]
}`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTabs</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Switches between different views or content sections. The indicator animates via two independent
        springs (offset and width), not a CSS transition — see the component source for details.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Primary Tabs"
      description="An indicator as wide as the tab's content, with a stretch animation when switching. Tabs with an icon and a label are 64px tall, the label lifted toward the indicator. The row is a WAI-ARIA tablist: Tab focuses the active tab, the arrow keys, Home and End move between tabs, Enter or Space picks one."
      :code="`<div class=&quot;w-full&quot;>
  <MTabs v-model=&quot;active&quot; :tabs=&quot;primaryTabsDemo&quot; />
  <div class=&quot;p-4 text-body-medium text-on-surface-variant&quot;>Active: {{ active }}</div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const primaryTabsDemo = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'settings', label: 'Settings', icon: 'settings' },
]`"
    >
      <div class="w-full">
        <MTabs v-model="activeTab" :tabs="primaryTabsDemo" />
        <div class="p-4 text-body-medium text-on-surface-variant">Active: {{ activeTab }}</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Leading Icon Tabs"
      description="iconPosition=&quot;leading&quot; puts the icon beside the label in a 48px tab, M3's LeadingIconTab: a shorter row when space is tight."
      :code="`<div class=&quot;w-full&quot;>
  <MTabs v-model=&quot;active&quot; icon-position=&quot;leading&quot; :tabs=&quot;leadingTabsDemo&quot; />
  <div class=&quot;p-4 text-body-medium text-on-surface-variant&quot;>Active: {{ active }}</div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('flights')
const leadingTabsDemo = [
  { value: 'flights', label: 'Flights', icon: 'flight' },
  { value: 'hotels', label: 'Hotels', icon: 'hotel' },
  { value: 'cars', label: 'Cars', icon: 'directions_car' },
]`"
    >
      <div class="w-full">
        <MTabs v-model="leadingTab" icon-position="leading" :tabs="leadingTabsDemo" />
        <div class="p-4 text-body-medium text-on-surface-variant">Active: {{ leadingTab }}</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Secondary Tabs"
      description="Full-width underline indicator spanning the entire tab, for secondary navigation inside a content area. A disabled tab (Archived) can't be picked or focused."
      :code="`<div class=&quot;w-full&quot;>
  <MTabs v-model=&quot;active&quot; variant=&quot;secondary&quot; :tabs=&quot;secondaryTabsDemo&quot; />
  <div class=&quot;p-4 text-body-medium text-on-surface-variant&quot;>Active: {{ active }}</div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('all')
const secondaryTabsDemo = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
  { value: 'archived', label: 'Archived', disabled: true },
]`"
    >
      <div class="w-full">
        <MTabs v-model="secondaryTab" variant="secondary" :tabs="secondaryTabsDemo" />
        <div class="p-4 text-body-medium text-on-surface-variant">Active: {{ secondaryTab }}</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Secondary Tabs with Icons"
      description="Secondary tabs put icons beside the label by default (LeadingIconTab: 48px tall, 16px side padding, 8px between icon and label). Scrollable here, so each tab takes only its own width. Pass icon-position=&quot;top&quot; to stack them instead."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-6&quot;>
  <MTabs v-model=&quot;active&quot; variant=&quot;secondary&quot; scrollable :tabs=&quot;secondaryIconTabsDemo&quot; />
  <MTabs v-model=&quot;active&quot; variant=&quot;secondary&quot; scrollable icon-position=&quot;top&quot; :tabs=&quot;secondaryIconTabsDemo&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('inbox')
const secondaryIconTabsDemo = [
  { value: 'inbox', label: 'Inbox', icon: 'inbox' },
  { value: 'starred', label: 'Starred', icon: 'star' },
  { value: 'sent', label: 'Sent', icon: 'send' },
  { value: 'drafts', label: 'Drafts', icon: 'draft' },
  { value: 'spam', label: 'Spam', icon: 'report' },
  { value: 'trash', label: 'Trash', icon: 'delete' },
]`"
    >
      <div class="flex w-full max-w-md flex-col gap-6">
        <MTabs v-model="secondaryIconTab" variant="secondary" scrollable :tabs="secondaryIconTabsDemo" />
        <MTabs v-model="secondaryIconTab" variant="secondary" scrollable icon-position="top" :tabs="secondaryIconTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Fixed Tabs (default)"
      description="With 2-5 tabs the default (M3's Fixed TabRow) evenly distributes them across the available width and never scrolls."
      :code="`<div class=&quot;w-full max-w-md&quot;>
  <MTabs v-model=&quot;active&quot; :tabs=&quot;fewTabs&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const fewTabs = [
  { value: 'tab1', label: 'Overview' },
  { value: 'tab2', label: 'Features' },
  { value: 'tab3', label: 'Pricing' },
]`"
    >
      <div class="w-full max-w-md">
        <MTabs v-model="activeTab" :tabs="fewTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Many Tabs (Scrollable)"
      description="Pass scrollable to opt into M3's ScrollableTabRow instead: tabs keep their natural width (at least 90px) and scroll horizontally when there are too many to fit, with 52px before the first tab and after the last (edgePadding). minTabWidth changes the 90px floor (the second row: 140px)."
      :code="`<div class=&quot;w-full max-w-md space-y-4&quot;>
  <MTabs v-model=&quot;active&quot; scrollable :tabs=&quot;manyTabs&quot; />
  <MTabs v-model=&quot;active&quot; scrollable :min-tab-width=&quot;140&quot; :tabs=&quot;manyTabs&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const manyTabs = [
  { value: 'tab1', label: 'Overview' },
  { value: 'tab2', label: 'Features' },
  { value: 'tab3', label: 'Pricing' },
  { value: 'tab4', label: 'Reviews' },
  { value: 'tab5', label: 'Support' },
  { value: 'tab6', label: 'Changelog' },
  { value: 'tab7', label: 'Docs' },
]`"
    >
      <div class="w-full max-w-md space-y-4">
        <MTabs v-model="activeTab" scrollable :tabs="manyTabsDemo" />
        <MTabs v-model="activeTab" scrollable :min-tab-width="140" :tabs="manyTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom indicator"
      description="The #indicator slot replaces the bar with any content, drawn in a box that covers the selected tab and moves on the indicator's springs, as Compose's FancyIndicator sample (a rounded border inset 5dp)."
      :code="`<MTabs v-model=&quot;tab&quot; :tabs=&quot;tabs&quot; variant=&quot;secondary&quot;>
  <template #indicator>
    <div class=&quot;m-[5px] h-[calc(100%-10px)] rounded-[5px] border-2 border-primary&quot; />
  </template>
</MTabs>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const tab = ref<string | number>('all')
const tabs = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
  { value: 'archived', label: 'Archived', disabled: true },
]`"
    >
      <MTabs v-model="fancyTab" :tabs="secondaryTabsDemo" variant="secondary">
        <template #indicator>
          <div class="m-[5px] h-[calc(100%-10px)] rounded-[5px] border-2 border-primary" />
        </template>
      </MTabs>
    </ComponentDemo>

    <ComponentDemo
      title="Icon-only Tabs"
      description="Compose's PrimaryIconTabs / SecondaryIconTabs: leave out the label and give each tab an ariaLabel, its accessible name, also shown as a tooltip on hover or focus. Icon-only tabs are 48px tall."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-6&quot;>
  <MTabs v-model=&quot;active&quot; :tabs=&quot;iconTabsDemo&quot; />
  <MTabs v-model=&quot;active&quot; variant=&quot;secondary&quot; :tabs=&quot;iconTabsDemo&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('favorites')
const iconTabsDemo = [
  { value: 'favorites', icon: 'favorite', ariaLabel: 'Favorites' },
  { value: 'history', icon: 'history', ariaLabel: 'History' },
  { value: 'downloads', icon: 'download', ariaLabel: 'Downloads', badgeDot: true },
]`"
    >
      <div class="flex w-full max-w-md flex-col gap-6">
        <MTabs v-model="iconTab" :tabs="iconTabsDemo" />
        <MTabs v-model="iconTab" variant="secondary" :tabs="iconTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Badges"
      description="badge shows a number on a tab's label (as Compose's sample, a BadgedBox around the text), badgeDot a small dot; on an icon-only tab the badge sits on the icon."
      :code="`<div class=&quot;w-full max-w-md&quot;>
  <MTabs v-model=&quot;active&quot; :tabs=&quot;badgeTabsDemo&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('chats')
const badgeTabsDemo = [
  { value: 'chats', label: 'Chats', badge: 3 },
  { value: 'calls', label: 'Calls', badgeDot: true },
  { value: 'status', label: 'Status' },
]`"
    >
      <div class="w-full max-w-md">
        <MTabs v-model="badgeTab" :tabs="badgeTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tabs with panels"
      description="Give each tab an id and a panelId: the tab gets aria-controls, and each panel role=&quot;tabpanel&quot; with aria-labelledby pointing back at its tab."
      :code="`<div class=&quot;w-full max-w-md&quot;>
  <MTabs v-model=&quot;tab&quot; :tabs=&quot;panelTabsDemo&quot; />
  <div
    v-for=&quot;t in panelTabsDemo&quot;
    v-show=&quot;tab === t.value&quot;
    :id=&quot;t.panelId&quot;
    :key=&quot;t.value&quot;
    role=&quot;tabpanel&quot;
    :aria-labelledby=&quot;t.id&quot;
    tabindex=&quot;0&quot;
    class=&quot;p-4 text-body-medium text-on-surface-variant&quot;
  >
    {{ t.label }} panel
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const tab = ref<string | number>('tab1')
const panelTabsDemo = [
  { value: 'tab1', label: 'Overview', id: 'demo-tab-overview', panelId: 'demo-panel-overview' },
  { value: 'tab2', label: 'Features', id: 'demo-tab-features', panelId: 'demo-panel-features' },
  { value: 'tab3', label: 'Pricing', id: 'demo-tab-pricing', panelId: 'demo-panel-pricing' },
]`"
    >
      <div class="w-full max-w-md">
        <MTabs v-model="customTab" :tabs="panelTabsDemo" />
        <div
          v-for="t in panelTabsDemo"
          v-show="customTab === t.value"
          :id="t.panelId"
          :key="t.value"
          role="tabpanel"
          :aria-labelledby="t.id"
          tabindex="0"
          class="p-4 text-body-medium text-on-surface-variant"
        >
          {{ t.label }} panel
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom tab content"
      description="The #tab slot replaces each tab's icon and label, as Compose's FancyTab sample (a 10px square above the label, primary when selected)."
      :code="`<div class=&quot;w-full max-w-md&quot;>
  <MTabs v-model=&quot;fancyTab&quot; :tabs=&quot;tabs&quot;>
    <template #tab=&quot;{ tab, selected }&quot;>
      <span class=&quot;size-2.5&quot; :class=&quot;selected ? 'bg-primary' : 'bg-on-surface-variant'&quot; />
      <span>{{ tab.label }}</span>
    </template>
  </MTabs>
</div>`"
      :script="`import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'

const fancyTab = ref<string | number>('all')
const tabs = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'done', label: 'Done' },
  { value: 'archived', label: 'Archived', disabled: true },
]`"
    >
      <div class="w-full max-w-md">
        <MTabs v-model="fancyTab" :tabs="secondaryTabsDemo">
          <template #tab="{ tab, selected }">
            <span class="size-2.5" :class="selected ? 'bg-primary' : 'bg-on-surface-variant'" />
            <span>{{ tab.label }}</span>
          </template>
        </MTabs>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Reorderable tabs"
      description="Drag a tab sideways to change the order; on a phone, press and hold it first. With the keyboard, focus a tab and press Ctrl+Shift (Cmd+Shift on a Mac) with the arrow keys; Home and End jump to the ends. The selected tab keeps its indicator while it moves. Not part of M3: a plus."
      :code="reorderCode"
      :script="reorderScript"
    >
      <div class="w-full max-w-lg">
        <MTabs v-model="board" v-model:tabs="boards" reorderable variant="secondary" />
        <p class="mt-4 text-body-medium text-on-surface-variant">
          Order: {{ boards.map((b) => b.label).join(' · ') }}
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Browser-style scrollable tabs"
      description="A long row of open documents: scrollable plus reorderable. Drag a tab towards either end and the row scrolls on its own so the tab can travel all the way."
      :code="docsCode"
      :script="docsScript"
    >
      <div class="w-full min-w-0">
        <MTabs
          v-model="openDoc"
          v-model:tabs="docs"
          reorderable
          scrollable
          variant="secondary"
          icon-position="leading"
          :edge-padding="16"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Saving the order"
      description="reorder tells you which tab went where: handy to persist the order (here in localStorage, so it survives a reload) or send it to a backend."
      :code="feedsCode"
      :script="feedsScript"
    >
      <div class="w-full max-w-lg">
        <MTabs v-model="feed" v-model:tabs="feeds" reorderable @reorder="saveFeeds" />
        <p class="mt-4 text-body-small text-on-surface-variant">{{ feedStatus }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Pinned tab"
      description="Disabled tabs can't be picked up, but others can be dropped on either side of them. To pin a tab instead, handle update:tabs yourself and keep it first: here Overview always leads, whatever the user drops before it."
      :code="pinnedCode"
      :script="pinnedScript"
    >
      <div class="w-full max-w-lg">
        <MTabs v-model="pinnedTab" :tabs="pinnedTabs" reorderable variant="secondary" @update:tabs="onPinnedTabs" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="tabsProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="tabsEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="tabsSlots" />

    <ComponentPager current="MTabs" />
  </div>
</template>
