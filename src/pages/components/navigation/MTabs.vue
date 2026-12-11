<script setup lang="ts">
import { ref } from 'vue'
import { MTabs } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const tabsProps: PropDef[] = [
  { name: 'modelValue', type: 'string | number', description: 'Active tab value (v-model)' },
  { name: 'tabs', type: 'TabItem[]', description: 'Tab definitions: { value, label?, ariaLabel?, icon?, disabled?, badge?, badgeDot?, id?, panelId? }. An icon-only tab has no label and requires ariaLabel (its accessible name, also shown as a tooltip). badge puts a number on the label (on the icon of an icon-only tab), badgeDot a dot. id is the tab element\'s id (generated otherwise), for a panel\'s aria-labelledby; panelId is set as aria-controls.' },
  { name: 'variant', type: "'primary' | 'secondary'", default: "'primary'", description: "Primary (Compose's PrimaryTabRow): a short indicator as wide as the tab's content (at least 24px), centered, with a stretch animation. Secondary (SecondaryTabRow): an indicator as wide as the whole tab." },
  { name: 'iconPosition', type: "'top' | 'leading'", default: "'top' (primary), 'leading' (secondary)", description: "Where a tab's icon goes: top, stacked above the label in a 64px tab (Compose's Tab), or leading, beside the label in a 48px tab (Compose's LeadingIconTab)" },
  { name: 'scrollable', type: 'boolean', default: 'false', description: "M3's Fixed vs Scrollable TabRow: false (default) evenly distributes tabs with no scroll (use for 2-5 tabs), true keeps each tab at its natural width (at least 90px) and scrolls horizontally on overflow, keeping the active tab in view (centered on mount and smoothly on every change; use for many tabs)" },
  { name: 'edgePadding', type: 'number', default: '52', description: "Space in px before the first and after the last tab of a scrollable row (Compose's ScrollableTabRow edgePadding, 52dp)" },
  { name: 'minTabWidth', type: 'number', default: '90', description: "Narrowest a tab of a scrollable row gets, whatever its content, in px (Compose's minTabWidth, ScrollableTabRowMinTabWidth = 90dp). Fixed rows ignore it" },
  { name: 'divider', type: 'boolean', default: 'true', description: "The 1px outline-variant divider under the row (Compose's divider)" },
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
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">MTabs</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      Switches between different views or content sections. The indicator animates via two independent
      springs (offset and width), not a CSS transition — see the component source for details.
    </p>

    <ComponentDemo
      title="Primary Tabs"
      description="An indicator as wide as the tab's content, with a stretch animation when switching. Tabs with an icon and a label are 64px tall, the label lifted toward the indicator. The row is a WAI-ARIA tablist: Tab focuses the active tab, the arrow keys, Home and End move between tabs, Enter or Space picks one."
      :code="`<MTabs
  v-model=&quot;active&quot;
  :tabs=&quot;[
    { value: 'home', label: 'Home', icon: 'home' },
    { value: 'explore', label: 'Explore', icon: 'explore' },
    { value: 'settings', label: 'Settings', icon: 'settings' },
  ]&quot;
/>`"
      :script="`const active = ref('home')`"
    >
      <div class="w-full">
        <MTabs v-model="activeTab" :tabs="primaryTabsDemo" />
        <div class="p-4 text-body-medium text-on-surface-variant">Active: {{ activeTab }}</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Leading Icon Tabs"
      description="iconPosition=&quot;leading&quot; puts the icon beside the label in a 48px tab, M3's LeadingIconTab: a shorter row when space is tight."
      :code="`<MTabs
  v-model=&quot;active&quot;
  icon-position=&quot;leading&quot;
  :tabs=&quot;[
    { value: 'flights', label: 'Flights', icon: 'flight' },
    { value: 'hotels', label: 'Hotels', icon: 'hotel' },
    { value: 'cars', label: 'Cars', icon: 'directions_car' },
  ]&quot;
/>`"
      :script="`const active = ref('flights')`"
    >
      <div class="w-full">
        <MTabs v-model="leadingTab" icon-position="leading" :tabs="leadingTabsDemo" />
        <div class="p-4 text-body-medium text-on-surface-variant">Active: {{ leadingTab }}</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Secondary Tabs"
      description="Full-width underline indicator spanning the entire tab, for secondary navigation inside a content area. A disabled tab (Archived) can't be picked or focused."
      :code="`<MTabs
  v-model=&quot;active&quot;
  variant=&quot;secondary&quot;
  :tabs=&quot;[
    { value: 'all', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'done', label: 'Done' },
  ]&quot;
/>`"
    >
      <div class="w-full">
        <MTabs v-model="secondaryTab" variant="secondary" :tabs="secondaryTabsDemo" />
        <div class="p-4 text-body-medium text-on-surface-variant">Active: {{ secondaryTab }}</div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Secondary Tabs with Icons"
      description="Secondary tabs put icons beside the label by default (LeadingIconTab: 48px tall, 16px side padding, 8px between icon and label). Scrollable here, so each tab takes only its own width. Pass icon-position=&quot;top&quot; to stack them instead."
      :code="`<MTabs
  v-model=&quot;active&quot;
  variant=&quot;secondary&quot;
  scrollable
  :tabs=&quot;[
    { value: 'inbox', label: 'Inbox', icon: 'inbox' },
    { value: 'starred', label: 'Starred', icon: 'star' },
    { value: 'sent', label: 'Sent', icon: 'send' },
    { value: 'drafts', label: 'Drafts', icon: 'draft' },
    { value: 'spam', label: 'Spam', icon: 'report' },
    { value: 'trash', label: 'Trash', icon: 'delete' },
  ]&quot;
/>`"
      :script="`const active = ref('inbox')`"
    >
      <div class="flex w-full max-w-md flex-col gap-6">
        <MTabs v-model="secondaryIconTab" variant="secondary" scrollable :tabs="secondaryIconTabsDemo" />
        <MTabs v-model="secondaryIconTab" variant="secondary" scrollable icon-position="top" :tabs="secondaryIconTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Fixed Tabs (default)"
      description="With 2-5 tabs the default (M3's Fixed TabRow) evenly distributes them across the available width and never scrolls."
      :code="`<MTabs v-model=&quot;active&quot; :tabs=&quot;fewTabs&quot; />`"
    >
      <div class="w-full max-w-md">
        <MTabs v-model="activeTab" :tabs="fewTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Many Tabs (Scrollable)"
      description="Pass scrollable to opt into M3's ScrollableTabRow instead: tabs keep their natural width (at least 90px) and scroll horizontally when there are too many to fit, with 52px before the first tab and after the last (edgePadding). minTabWidth changes the 90px floor (the second row: 140px)."
      :code="`<MTabs v-model=&quot;active&quot; :tabs=&quot;manyTabs&quot; scrollable />
<MTabs v-model=&quot;active&quot; :tabs=&quot;manyTabs&quot; scrollable :min-tab-width=&quot;140&quot; />`"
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
      :code="`<MTabs
  v-model=&quot;active&quot;
  :tabs=&quot;[
    { value: 'favorites', icon: 'favorite', ariaLabel: 'Favorites' },
    { value: 'history', icon: 'history', ariaLabel: 'History' },
    { value: 'downloads', icon: 'download', ariaLabel: 'Downloads', badgeDot: true },
  ]&quot;
/>`"
      :script="`const active = ref('favorites')`"
    >
      <div class="flex w-full max-w-md flex-col gap-6">
        <MTabs v-model="iconTab" :tabs="iconTabsDemo" />
        <MTabs v-model="iconTab" variant="secondary" :tabs="iconTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Badges"
      description="badge shows a number on a tab's label (as Compose's sample, a BadgedBox around the text), badgeDot a small dot; on an icon-only tab the badge sits on the icon."
      :code="`<MTabs
  v-model=&quot;active&quot;
  :tabs=&quot;[
    { value: 'chats', label: 'Chats', badge: 3 },
    { value: 'calls', label: 'Calls', badgeDot: true },
    { value: 'status', label: 'Status' },
  ]&quot;
/>`"
      :script="`const active = ref('chats')`"
    >
      <div class="w-full max-w-md">
        <MTabs v-model="badgeTab" :tabs="badgeTabsDemo" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tabs with panels"
      description="Give each tab an id and a panelId: the tab gets aria-controls, and each panel role=&quot;tabpanel&quot; with aria-labelledby pointing back at its tab."
      :code="`<MTabs v-model=&quot;tab&quot; :tabs=&quot;[
  { value: 'tab1', label: 'Overview', id: 'tab-overview', panelId: 'panel-overview' },
  { value: 'tab2', label: 'Features', id: 'tab-features', panelId: 'panel-features' },
]&quot; />
<div id=&quot;panel-overview&quot; role=&quot;tabpanel&quot; aria-labelledby=&quot;tab-overview&quot; v-show=&quot;tab === 'tab1'&quot;>…</div>
<div id=&quot;panel-features&quot; role=&quot;tabpanel&quot; aria-labelledby=&quot;tab-features&quot; v-show=&quot;tab === 'tab2'&quot;>…</div>`"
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
      :code="`<MTabs v-model=&quot;tab&quot; :tabs=&quot;tabs&quot;>
  <template #tab=&quot;{ tab, selected }&quot;>
    <span class=&quot;size-2.5&quot; :class=&quot;selected ? 'bg-primary' : 'bg-on-surface-variant'&quot; />
    <span>{{ tab.label }}</span>
  </template>
</MTabs>`"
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

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="tabsProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="tabsSlots" />

    <ComponentPager current="MTabs" />
  </div>
</template>
