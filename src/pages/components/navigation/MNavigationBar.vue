<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationBar } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const navBarProps: PropDef[] = [
  { name: 'modelValue', type: 'string | number', description: 'Active item value, v-model' },
  { name: 'items', type: 'NavBarItem[]', description: 'Array of nav bar items (see the type below)' },
  { name: 'alwaysShowLabel', type: 'boolean', default: 'true', description: "Show every item's label. When false only the selected item shows its label, and the icon slides up to make room for it (Compose's alwaysShowLabel); unselected items stay labelled for assistive technology" },
  { name: 'safeArea', type: 'boolean', default: 'true', description: "Pads the bar by the bottom and side safe areas (gesture bar, notch) when the page draws under them. Turn it off for a bar that doesn't sit at the bottom of the screen" },
  { name: 'fillSelected', type: 'boolean', default: 'false', description: "Draws the selected item's icon filled (the Material Symbols FILL axis, eased in over 200ms) instead of naming a second selectedIcon. A plus, not in Compose. An item's selectedIcon wins; an item's own fillSelected overrides this" },
  { name: 'containerColor', type: 'string', default: "'surface-container'", description: "Container color, as Compose's containerColor: an M3 role ('surface-container-high') or any CSS color ('transparent' for none)" },
  { name: 'contentColor', type: 'string', description: "Content color (Compose's contentColor): text color and --m3-content-color. Defaults to the role that goes on containerColor (contentColorFor); items keep their own colors" },
]

const navBarEvents = [
  { name: 'update:modelValue', payload: 'string | number', description: 'Emitted when an item is clicked — powers v-model' },
]

const navBarTypes: TypeDef[] = [
  {
    name: 'NavBarItem',
    fields: [
      { name: 'value', type: 'string | number', required: true, description: 'Unique item identifier' },
      { name: 'label', type: 'string', required: true, description: 'Item label' },
      { name: 'icon', type: 'string', required: true, description: 'Material Symbol icon name' },
      { name: 'selectedIcon', type: 'string', description: 'Icon shown while the item is selected (Compose swaps to a filled icon); defaults to icon' },
      { name: 'fillSelected', type: 'boolean', description: "Overrides the bar's fillSelected for this item (a plus, not in Compose)" },
      { name: 'badge', type: 'number', description: 'Numeric badge count shown on the icon' },
      { name: 'badgeDot', type: 'boolean', description: 'Shows a small dot badge instead of a count' },
      { name: 'disabled', type: 'boolean', description: 'Not selectable: icon and label dimmed to 38%, no hover' },
      { name: 'to', type: 'string | RouteLocationRaw', description: 'Makes the item a real link (middle-click, open in a new tab): a RouterLink when vue-router is installed, a plain <a href> otherwise. Clicking still updates v-model' },
    ],
  },
]

const navBarVal = ref<string | number>('home')
const navBarItems = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'notifications', label: 'Alerts', icon: 'notifications', selectedIcon: 'notifications_active', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]

const fillVal = ref<string | number>('home')
const fillItems = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'favorites', label: 'Favorites', icon: 'favorite' },
  { value: 'starred', label: 'Starred', icon: 'star' },
  { value: 'settings', label: 'Settings', icon: 'settings', fillSelected: false },
]

const labelVal = ref<string | number>('home')
const labelItems = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'wallet', label: 'Wallet', icon: 'account_balance_wallet', disabled: true },
  { value: 'profile', label: 'Profile', icon: 'person' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MNavigationBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        M3's classic 80dp bottom navigation bar: 3 to 5 destinations, each an icon in a pill indicator over its
        label, with badges, links and disabled items. The selected item's indicator grows and fades in on a spring.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Bottom Navigation"
      description="Mobile bottom navigation bar with pill indicator and badges. selectedIcon swaps the icon while the item is selected (Alerts)."
      :code="`<div class=&quot;w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div class=&quot;flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
  <MNavigationBar v-model=&quot;active&quot; :items=&quot;items&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationBar } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'notifications', label: 'Alerts', icon: 'notifications', selectedIcon: 'notifications_active', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]`"
    >
      <div class="w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant">
        <div class="flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
          {{ navBarVal }} view
        </div>
        <MNavigationBar v-model="navBarVal" :items="navBarItems" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Filled when selected"
      description="fill-selected draws the selected item's own icon filled through the Material Symbols FILL axis, so there's no second selectedIcon to name; the fill eases in as the selection moves. An item can opt out with its own fillSelected: false (Settings). A plus, not in Compose."
      :code="`<div class=&quot;w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div class=&quot;flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
  <MNavigationBar v-model=&quot;active&quot; :items=&quot;items&quot; fill-selected />
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationBar } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'favorites', label: 'Favorites', icon: 'favorite' },
  { value: 'starred', label: 'Starred', icon: 'star' },
  { value: 'settings', label: 'Settings', icon: 'settings', fillSelected: false },
]`"
    >
      <div class="w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant">
        <div class="flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
          {{ fillVal }} view
        </div>
        <MNavigationBar v-model="fillVal" :items="fillItems" fill-selected />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Selected label only"
      description=":always-show-label=&quot;false&quot; shows only the selected item's label: the icons sit centered and slide up as their label fades in. disabled dims an item to 38% and makes it unselectable (Wallet)."
      :code="`<div class=&quot;w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div class=&quot;flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
  <MNavigationBar v-model=&quot;active&quot; :items=&quot;items&quot; :always-show-label=&quot;false&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationBar } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'library', label: 'Library', icon: 'video_library' },
  { value: 'wallet', label: 'Wallet', icon: 'account_balance_wallet', disabled: true },
  { value: 'profile', label: 'Profile', icon: 'person' },
]`"
    >
      <div class="w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant">
        <div class="flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
          {{ labelVal }} view
        </div>
        <MNavigationBar v-model="labelVal" :items="labelItems" :always-show-label="false" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="navBarProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="navBarEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="navBarTypes" />

    <ComponentPager current="MNavigationBar" />
  </div>
</template>
