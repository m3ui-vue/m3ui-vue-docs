<script setup lang="ts">
import { ref } from 'vue'
import { MShortNavigationBar } from '@m3ui-vue/m3ui-vue'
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
  { name: 'items', type: 'ShortNavBarItem[]', description: 'Array of nav bar items (see the type below)' },
  { name: 'arrangement', type: "'equal' | 'centered'", default: "'equal'", description: "'equal' fills the bar edge to edge (small screens); 'centered' groups items toward the middle instead, recommended for medium/landscape screens" },
  { name: 'iconPosition', type: "'top' | 'start'", default: "'top'", description: "'top' stacks the icon above the label; 'start' places it beside the label in one wider pill — typically paired with arrangement='centered'" },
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
    name: 'ShortNavBarItem',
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

const smallVal = ref<string | number>('home')
const smallItems = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'notifications', label: 'Alerts', icon: 'notifications', selectedIcon: 'notifications_active', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]

const mediumVal = ref<string | number>('home')
const mediumItems = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'profile', label: 'Profile', icon: 'person' },
]

const disabledVal = ref<string | number>('home')
const disabledItems = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'orders', label: 'Orders', icon: 'receipt_long' },
  { value: 'wallet', label: 'Wallet', icon: 'account_balance_wallet', disabled: true },
  { value: 'profile', label: 'Profile', icon: 'person' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MShortNavigationBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        M3 Expressive's shorter navigation bar (64dp, vs. MNavigationBar's classic 80dp) — a genuinely
        separate component, not just a size variant.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Equal Weight — Small Screens"
      description="The default: items fill the bar edge to edge with a top icon position, exactly like a phone in portrait mode. selectedIcon swaps the icon while the item is selected (Alerts)."
      :code="`<div class=&quot;w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div class=&quot;flex h-28 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
  <MShortNavigationBar v-model=&quot;active&quot; :items=&quot;items&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MShortNavigationBar } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'notifications', label: 'Alerts', icon: 'notifications', selectedIcon: 'notifications_active', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]`"
    >
      <div class="w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant">
        <div class="flex h-28 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
          {{ smallVal }} view
        </div>
        <MShortNavigationBar v-model="smallVal" :items="smallItems" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Centered + Start Icon — Medium Screens"
      description="arrangement='centered' groups items toward the middle instead of stretching them, and iconPosition='start' puts the icon beside the label in one pill — recommended together for a phone in landscape mode or a foldable/tablet."
      :code="`<div class=&quot;w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div class=&quot;flex h-28 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
  <MShortNavigationBar v-model=&quot;active&quot; :items=&quot;items&quot; arrangement=&quot;centered&quot; icon-position=&quot;start&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MShortNavigationBar } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'search', label: 'Search', icon: 'search' },
  { value: 'profile', label: 'Profile', icon: 'person' },
]`"
    >
      <div class="w-full overflow-hidden rounded-xl border border-outline-variant">
        <div class="flex h-28 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
          {{ mediumVal }} view
        </div>
        <MShortNavigationBar v-model="mediumVal" :items="mediumItems" arrangement="centered" icon-position="start" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Disabled item"
      description="disabled on an item makes it unselectable: its icon and label are dimmed to 38% and it gets no hover, for example a section not available yet for this account."
      :code="`<div class=&quot;w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div class=&quot;flex h-28 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
    {{ active }} view
  </div>
  <MShortNavigationBar v-model=&quot;active&quot; :items=&quot;items&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MShortNavigationBar } from '@m3ui-vue/m3ui-vue'

const active = ref<string | number>('home')
const items = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'orders', label: 'Orders', icon: 'receipt_long' },
  { value: 'wallet', label: 'Wallet', icon: 'account_balance_wallet', disabled: true },
  { value: 'profile', label: 'Profile', icon: 'person' },
]`"
    >
      <div class="w-full max-w-sm overflow-hidden rounded-xl border border-outline-variant">
        <div class="flex h-28 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
          {{ disabledVal }} view
        </div>
        <MShortNavigationBar v-model="disabledVal" :items="disabledItems" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="navBarProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="navBarEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="navBarTypes" />

    <ComponentPager current="MShortNavigationBar" />
  </div>
</template>
