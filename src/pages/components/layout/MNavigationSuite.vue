<script setup lang="ts">
import { ref } from 'vue'
import { MNavigationSuite, MFab, MCard, MIcon, MSegmentedButton, MChip, MAvatar, MListItem, MIconButton, MButton, MTopAppBar } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem, NavigationSuiteLayout, SegmentedOption } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import AdaptiveFrame from '@/components/demos/AdaptiveFrame.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const suiteProps: PropDef[] = [
  { name: 'modelValue', type: 'string | number', description: 'Selected destination (v-model)' },
  { name: 'items', type: 'NavigationSuiteItem[]', description: 'Destinations, the same shape MNavigationRail and MShortNavigationBar take' },
  { name: 'layout', type: "'auto' | 'bar' | 'bar-medium' | 'rail' | 'rail-expanded' | 'bar-classic' | 'rail-classic' | 'drawer' | 'none'", default: "'auto'", description: "'auto' picks by the component's own size: compact width → short bar, compact height (a phone in landscape) → short bar with icons beside labels, anything else → rail. Any other value forces that navigation; 'none' removes it at once. bar-classic (the 80px MNavigationBar), rail-classic (the 80px rail) and drawer (a permanent MNavigationDrawer) are the older types Compose's NavigationSuiteScaffold still offers; 'auto' never picks them" },
  { name: 'visible', type: 'boolean', default: 'true', description: "Shows or hides the navigation: the rail slides out past its edge, the bar slides down, on M3's DefaultSpatial spring, and the content takes the space (Compose's NavigationSuiteScaffoldState hide()/show()). For full-screen content or hiding on scroll" },
  { name: 'fabAlign', type: "'start' | 'center' | 'end'", default: "'end'", description: "Where #fab floats above the bar (Compose's primaryActionContentHorizontalAlignment)" },
  { name: 'railAlignment', type: "'top' | 'center' | 'bottom'", default: "'top'", description: "Vertical alignment of the rail's items without a section of their own (Compose's navigationItemVerticalArrangement)" },
  { name: 'fillSelected', type: 'boolean', default: 'false', description: "Draws the selected item's icon filled (the Material Symbols FILL axis, eased in over 200ms) instead of naming a second selectedIcon, in whichever navigation is shown. A plus, not in Compose. An item's selectedIcon wins; an item's own fillSelected overrides this" },
  { name: 'containerColor', type: 'string', default: "'surface'", description: "Background of the scaffold behind the content (NavigationSuiteScaffold's containerColor): an M3 role or any CSS color" },
  { name: 'contentColor', type: 'string', description: "Content color of the scaffold (contentColor). Defaults to the role that goes on containerColor" },
  { name: 'colors', type: 'NavigationSuiteColors', description: "The navigations' colors (Compose's NavigationSuiteColors): shortNavigationBar/navigationBar/navigationRail/navigationDrawer + ContainerColor/ContentColor, each passed to that component's containerColor/contentColor" },
  { name: 'expanded', type: 'boolean', default: 'false', description: "Expands the rail (v-model:expanded), e.g. from a menu button in #menu: labels beside the icons. In the layout by default (the content gives way); over the content with modal" },
  { name: 'modal', type: 'boolean', default: 'false', description: "The expanded rail opens as a panel over the content, with a scrim, instead of pushing it (MNavigationRail's modal): the collapsed rail stays put, so nothing reflows. An extension: Compose's NavigationSuiteScaffold has no modal rail" },
  { name: 'contentShape', type: "'flat' | 'panel'", default: "'flat'", description: "How the content sits next to a rail or drawer. 'panel': the rail, the #top-bar and what's around the content are one frame (containerColor, default surface-container) and the content is a surface panel with its corner by the rail rounded (28dp), as Google's web apps do. With the bar at the bottom (phones) it stays flat. Not in Compose" },
  { name: 'railDivider', type: 'boolean', default: "true (false with contentShape panel)", description: "The line between the rail and the content (MNavigationRail's divider). M3 draws none. Off by default with contentShape panel, where the panel is the edge" },
]

const suiteEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | number', description: 'Emitted when a destination is picked (v-model)' },
  { name: 'update:expanded', payload: 'boolean', description: 'The rail expanding or collapsing (v-model:expanded): the modal panel closing on the scrim, Escape or a pick, or the rail giving way to the bar' },
]

const suiteSlots: SlotDef[] = [
  { name: 'default', scope: '{ layout, topBar }', description: "The app content. It scrolls on its own and keeps its state when the navigation swaps. layout is the navigation in use; topBar the selector of the #top-bar area, for a page's own bar: <Teleport defer :to=\"topBar\">" },
  { name: 'top-bar', description: "A top app bar above the content, outside its scroll. An MTopAppBar there (or teleported there) follows the content's scroll with no scrollTarget, collapsing without a sticky overlap, and with contentShape panel wears the frame's color" },
  { name: 'menu', scope: '{ expanded }', description: 'A menu button over the FAB in the rail\'s header (the rail only; the bar has none). expanded: whether this copy is in an expanded rail (a modal rail renders it in the collapsed rail and in its panel)' },
  { name: 'fab', scope: '{ expanded }', description: 'Primary action, e.g. an MFab: in the rail\'s (or drawer\'s) header, or floating above the bar (fabAlign). expanded as in menu (false above the bar): bind it to an extended MFab\'s expanded' },
]

const suiteTypes: TypeDef[] = [
  {
    name: 'NavigationSuiteItem',
    fields: [
      { name: 'value', type: 'string | number', required: true, description: 'Unique identifier, used in modelValue' },
      { name: 'label', type: 'string', required: true, description: 'Destination name' },
      { name: 'icon', type: 'string', required: true, description: 'Material Symbol' },
      { name: 'selectedIcon', type: 'string', description: "Icon while selected, e.g. a filled glyph (Compose's samples swap to a filled icon)" },
      { name: 'fillSelected', type: 'boolean', description: "Overrides the suite's fillSelected for this item (a plus, not in Compose)" },
      { name: 'section', type: "'top' | 'center' | 'bottom'", description: "Where the item sits in a rail: top, center or bottom, all at once (MNavigationRail's section). The bars ignore it" },
      { name: 'badge', type: 'number', description: 'Count badge on the icon' },
      { name: 'badgeDot', type: 'boolean', description: 'Small dot badge on the icon' },
      { name: 'disabled', type: 'boolean', description: 'Disables the destination' },
      { name: 'to', type: 'string | RouteLocationRaw', description: 'Makes the item a real link (middle-click, open in a new tab): a RouterLink when vue-router is installed, a plain <a href> otherwise. Clicking still updates v-model' },
    ],
  },
]

const items: NavigationSuiteItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'saved', label: 'Saved', icon: 'bookmark', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]
const current = ref<string | number>('home')
const cards = Array.from({ length: 8 }, (_, i) => ({
  title: ['Weekend in Lisbon', 'Mountain cabins', 'City food tour', 'Coastal road trip', 'Museum pass', 'Night market', 'Lake kayaking', 'Rooftop concerts'][i]!,
  icon: ['flight', 'cabin', 'restaurant', 'directions_car', 'museum', 'storefront', 'kayaking', 'music_note'][i]!,
}))

const exploreTags = ['Beaches', 'Hiking', 'Food', 'Museums', 'Nightlife', 'Family']
const exploreTag = ref('Hiking')
const saved = ref([
  { title: 'Weekend in Lisbon', subtitle: '3 nights · from $420', icon: 'flight' },
  { title: 'Lake kayaking', subtitle: 'Half day · $65', icon: 'kayaking' },
  { title: 'Night market', subtitle: 'Fridays · free', icon: 'storefront' },
])

const forced = ref<NavigationSuiteLayout>('rail-expanded')
const forcedOptions: SegmentedOption<NavigationSuiteLayout>[] = [
  { value: 'bar', label: 'bar' },
  { value: 'bar-medium', label: 'bar-medium' },
  { value: 'rail', label: 'rail' },
  { value: 'rail-expanded', label: 'rail-expanded' },
  { value: 'bar-classic', label: 'bar-classic' },
  { value: 'rail-classic', label: 'rail-classic' },
  { value: 'drawer', label: 'drawer' },
]
const navVisible = ref(true)
const fabAlign = ref<'start' | 'center' | 'end'>('end')
const fabAlignOptions: SegmentedOption<'start' | 'center' | 'end'>[] = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
]
const visibleLayout = ref<NavigationSuiteLayout>('rail')
const visibleLayoutOptions: SegmentedOption<NavigationSuiteLayout>[] = [
  { value: 'rail', label: 'rail' },
  { value: 'bar', label: 'bar' },
]
const current6 = ref<string | number>('home')
const panelShape = ref<'flat' | 'panel'>('panel')
const panelShapeOptions: SegmentedOption<'flat' | 'panel'>[] = [
  { value: 'flat', label: 'Flat' },
  { value: 'panel', label: 'Panel' },
]
const current5 = ref<string | number>('home')
const current2 = ref<string | number>('explore')

// Links: real docs routes, so clicking one navigates
const linkItems: NavigationSuiteItem[] = [
  { value: 'suite', label: 'Suite', icon: 'responsive_layout', to: '/components/layout/mnavigationsuite' },
  { value: 'list', label: 'List-detail', icon: 'view_list', to: '/components/layout/mlistdetail' },
  { value: 'pane', label: 'Supporting', icon: 'view_column_2', to: '/components/layout/msupportingpane' },
  { value: 'sizes', label: 'Sizes', icon: 'devices', to: '/components/layout/usewindowsizeclass' },
]
const current3 = ref<string | number>('suite')

const current4 = ref<string | number>('home')
const menuExpanded = ref(false)
const menuMode = ref<'layout' | 'modal'>('modal')
const menuModeOptions: SegmentedOption<'layout' | 'modal'>[] = [
  { value: 'layout', label: 'In the layout' },
  { value: 'modal', label: 'Modal' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MNavigationSuite</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        One navigation that adapts to the space, after Material 3's <code>NavigationSuiteScaffold</code>: a short
        navigation bar at the bottom on phones, the same bar with icons beside labels on a phone in landscape,
        and a navigation rail on the side from tablets up. Give it your destinations and your content; it picks
        MShortNavigationBar or MNavigationRail by its own size (see useWindowSizeClass) and swaps them without
        remounting the content. It has no default size, so give it the app's height, e.g. <code>class="h-dvh"</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Adaptive navigation"
      description="A travel app with four screens. Switch the frame between Phone, Tablet and Desktop (or drag its corner): the bottom bar becomes a rail, the FAB moves into the rail's header, and the screen you're on (its selected chip, removed items) stays as it was."
      :code="`<MNavigationSuite v-model=&quot;current&quot; :items=&quot;items&quot; class=&quot;h-full&quot;>
  <template #default=&quot;{ layout }&quot;>
    <div class=&quot;p-4&quot;>
      <div class=&quot;mb-4 flex items-center gap-2&quot;>
        <p class=&quot;flex-1 text-headline-small capitalize text-on-surface&quot;>{{ current }}</p>
        <MChip icon=&quot;devices&quot;>{{ layout }}</MChip>
      </div>

      <div v-if=&quot;current === 'home'&quot; class=&quot;grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3&quot;>
        <MCard v-for=&quot;c in cards&quot; :key=&quot;c.title&quot; variant=&quot;filled&quot; class=&quot;flex flex-col gap-3 p-4&quot;>
          <MIcon :name=&quot;c.icon&quot; class=&quot;text-primary&quot; />
          <span class=&quot;text-title-small text-on-surface&quot;>{{ c.title }}</span>
        </MCard>
      </div>

      <div v-else-if=&quot;current === 'explore'&quot;>
        <div class=&quot;mb-4 flex flex-wrap gap-2&quot;>
          <MChip clickable v-for=&quot;t in exploreTags&quot; :key=&quot;t&quot; :selected=&quot;t === exploreTag&quot; @click=&quot;exploreTag = t&quot;>{{ t }}</MChip>
        </div>
        <div class=&quot;grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3&quot;>
          <div v-for=&quot;n in 4&quot; :key=&quot;n&quot; class=&quot;overflow-hidden rounded-2xl bg-surface-container&quot;>
            <div class=&quot;flex h-24 items-center justify-center bg-gradient-to-br from-tertiary-container to-primary-container&quot;>
              <MIcon name=&quot;landscape&quot; :size=&quot;36&quot; class=&quot;text-on-tertiary-container&quot; />
            </div>
            <div class=&quot;p-3&quot;>
              <p class=&quot;text-title-small text-on-surface&quot;>{{ exploreTag }} spot #{{ n }}</p>
              <p class=&quot;text-body-small text-on-surface-variant&quot;>{{ 2 + n }} km away · 4.{{ 9 - n }} ★</p>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if=&quot;current === 'saved'&quot; class=&quot;rounded-2xl bg-surface-container-low py-1&quot;>
        <MListItem v-for=&quot;item in saved&quot; :key=&quot;item.title&quot; :title=&quot;item.title&quot; :subtitle=&quot;item.subtitle&quot; :icon=&quot;item.icon&quot;>
          <template #trailing>
            <MIconButton icon=&quot;close&quot; label=&quot;Remove&quot; @click=&quot;saved.splice(saved.indexOf(item), 1)&quot; />
          </template>
        </MListItem>
        <p v-if=&quot;!saved.length&quot; class=&quot;p-6 text-center text-body-medium text-on-surface-variant&quot;>Nothing saved yet</p>
      </div>

      <div v-else class=&quot;flex flex-col items-center gap-3 py-6 text-center&quot;>
        <MAvatar name=&quot;Alex Rivera&quot; :size=&quot;80&quot; />
        <p class=&quot;text-title-large text-on-surface&quot;>Alex Rivera</p>
        <p class=&quot;text-body-medium text-on-surface-variant&quot;>12 trips · 48 reviews</p>
      </div>
    </div>
  </template>
  <template #fab>
    <MFab icon=&quot;edit&quot; size=&quot;small&quot; color=&quot;tertiary&quot; />
  </template>
</MNavigationSuite>`"
      :script="`import { ref } from 'vue'
import { MNavigationSuite, MFab, MCard, MIcon, MChip, MAvatar, MListItem, MIconButton } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem } from '@m3ui-vue/m3ui-vue'

const items: NavigationSuiteItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'saved', label: 'Saved', icon: 'bookmark', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]
const current = ref<string | number>('home')
const cards = Array.from({ length: 8 }, (_, i) => ({
  title: ['Weekend in Lisbon', 'Mountain cabins', 'City food tour', 'Coastal road trip', 'Museum pass', 'Night market', 'Lake kayaking', 'Rooftop concerts'][i]!,
  icon: ['flight', 'cabin', 'restaurant', 'directions_car', 'museum', 'storefront', 'kayaking', 'music_note'][i]!,
}))

const exploreTags = ['Beaches', 'Hiking', 'Food', 'Museums', 'Nightlife', 'Family']
const exploreTag = ref('Hiking')
const saved = ref([
  { title: 'Weekend in Lisbon', subtitle: '3 nights · from $420', icon: 'flight' },
  { title: 'Lake kayaking', subtitle: 'Half day · $65', icon: 'kayaking' },
  { title: 'Night market', subtitle: 'Fridays · free', icon: 'storefront' },
])`"
    >
      <AdaptiveFrame height="520px" initial="phone">
        <MNavigationSuite v-model="current" :items="items" class="h-full">
          <template #default="{ layout }">
            <div class="p-4">
              <div class="mb-4 flex items-center gap-2">
                <p class="flex-1 text-headline-small capitalize text-on-surface">{{ current }}</p>
                <MChip icon="devices">{{ layout }}</MChip>
              </div>

              <div v-if="current === 'home'" class="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3">
                <MCard v-for="c in cards" :key="c.title" variant="filled" class="flex flex-col gap-3 p-4">
                  <MIcon :name="c.icon" class="text-primary" />
                  <span class="text-title-small text-on-surface">{{ c.title }}</span>
                </MCard>
              </div>

              <div v-else-if="current === 'explore'">
                <div class="mb-4 flex flex-wrap gap-2">
                  <MChip clickable v-for="t in exploreTags" :key="t" :selected="t === exploreTag" @click="exploreTag = t">{{ t }}</MChip>
                </div>
                <div class="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-3">
                  <div v-for="n in 4" :key="n" class="overflow-hidden rounded-2xl bg-surface-container">
                    <div class="flex h-24 items-center justify-center bg-gradient-to-br from-tertiary-container to-primary-container">
                      <MIcon name="landscape" :size="36" class="text-on-tertiary-container" />
                    </div>
                    <div class="p-3">
                      <p class="text-title-small text-on-surface">{{ exploreTag }} spot #{{ n }}</p>
                      <p class="text-body-small text-on-surface-variant">{{ 2 + n }} km away · 4.{{ 9 - n }} ★</p>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else-if="current === 'saved'" class="rounded-2xl bg-surface-container-low py-1">
                <MListItem v-for="item in saved" :key="item.title" :title="item.title" :subtitle="item.subtitle" :icon="item.icon">
                  <template #trailing>
                    <MIconButton icon="close" label="Remove" @click="saved.splice(saved.indexOf(item), 1)" />
                  </template>
                </MListItem>
                <p v-if="!saved.length" class="p-6 text-center text-body-medium text-on-surface-variant">Nothing saved yet</p>
              </div>

              <div v-else class="flex flex-col items-center gap-3 py-6 text-center">
                <MAvatar name="Alex Rivera" :size="80" />
                <p class="text-title-large text-on-surface">Alex Rivera</p>
                <p class="text-body-medium text-on-surface-variant">12 trips · 48 reviews</p>
              </div>
            </div>
          </template>
          <template #fab>
            <MFab icon="edit" size="small" color="tertiary" />
          </template>
        </MNavigationSuite>
      </AdaptiveFrame>
    </ComponentDemo>

    <ComponentDemo
      title="Forcing a navigation"
      description="layout overrides the automatic choice, for example an expanded rail with labels on large screens, or the landscape bar. bar-classic, rail-classic and drawer are the older navigation types Compose still offers, for apps that want the old look; the automatic choice never picks them."
      :code="`<div class=&quot;flex w-full min-w-0 flex-col gap-3&quot;>
  <MSegmentedButton v-model=&quot;forced&quot; :options=&quot;forcedOptions&quot; />
  <div class=&quot;h-80 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
    <MNavigationSuite v-model=&quot;current2&quot; :items=&quot;items&quot; :layout=&quot;forced&quot; class=&quot;h-full&quot;>
      <div class=&quot;flex h-full items-center justify-center p-4&quot;>
        <p class=&quot;text-title-medium capitalize text-on-surface-variant&quot;>{{ current2 }}</p>
      </div>
    </MNavigationSuite>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationSuite, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem, NavigationSuiteLayout, SegmentedOption } from '@m3ui-vue/m3ui-vue'

const items: NavigationSuiteItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'saved', label: 'Saved', icon: 'bookmark', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]

const forced = ref<NavigationSuiteLayout>('rail-expanded')
const forcedOptions: SegmentedOption<NavigationSuiteLayout>[] = [
  { value: 'bar', label: 'bar' },
  { value: 'bar-medium', label: 'bar-medium' },
  { value: 'rail', label: 'rail' },
  { value: 'rail-expanded', label: 'rail-expanded' },
  { value: 'bar-classic', label: 'bar-classic' },
  { value: 'rail-classic', label: 'rail-classic' },
  { value: 'drawer', label: 'drawer' },
]

const current2 = ref<string | number>('explore')`"
    >
      <div class="flex w-full min-w-0 flex-col gap-3">
        <MSegmentedButton v-model="forced" :options="forcedOptions" />
        <div class="h-80 w-full overflow-hidden rounded-xl border border-outline-variant">
          <MNavigationSuite v-model="current2" :items="items" :layout="forced" class="h-full">
            <div class="flex h-full items-center justify-center p-4">
              <p class="text-title-medium capitalize text-on-surface-variant">{{ current2 }}</p>
            </div>
          </MNavigationSuite>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Hiding the navigation"
      description="visible=false slides the navigation away (the rail toward its edge, the bar down) on M3's DefaultSpatial spring while the content takes its space, as Compose's NavigationSuiteScaffoldState does; true brings it back. fabAlign places the FAB above the bar at the start, center or end."
      :code="`<div class=&quot;flex w-full min-w-0 flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-3&quot;>
    <MButton variant=&quot;tonal&quot; @click=&quot;navVisible = !navVisible&quot;>{{ navVisible ? 'Hide' : 'Show' }} navigation</MButton>
    <MSegmentedButton v-model=&quot;visibleLayout&quot; :options=&quot;visibleLayoutOptions&quot; />
    <MSegmentedButton v-model=&quot;fabAlign&quot; :options=&quot;fabAlignOptions&quot; />
  </div>
  <div class=&quot;h-80 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
    <MNavigationSuite v-model=&quot;current5&quot; :items=&quot;items&quot; :layout=&quot;visibleLayout&quot; :visible=&quot;navVisible&quot; :fab-align=&quot;fabAlign&quot; class=&quot;h-full&quot;>
      <template #fab><MFab icon=&quot;add&quot; size=&quot;small&quot; /></template>
      <div class=&quot;flex h-full items-center justify-center bg-surface-container p-4&quot;>
        <p class=&quot;text-title-medium capitalize text-on-surface-variant&quot;>{{ current5 }}</p>
      </div>
    </MNavigationSuite>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationSuite, MFab, MSegmentedButton, MButton } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem, NavigationSuiteLayout, SegmentedOption } from '@m3ui-vue/m3ui-vue'

const items: NavigationSuiteItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'saved', label: 'Saved', icon: 'bookmark', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]

const navVisible = ref(true)
const fabAlign = ref<'start' | 'center' | 'end'>('end')
const fabAlignOptions: SegmentedOption<'start' | 'center' | 'end'>[] = [
  { value: 'start', label: 'start' },
  { value: 'center', label: 'center' },
  { value: 'end', label: 'end' },
]
const visibleLayout = ref<NavigationSuiteLayout>('rail')
const visibleLayoutOptions: SegmentedOption<NavigationSuiteLayout>[] = [
  { value: 'rail', label: 'rail' },
  { value: 'bar', label: 'bar' },
]
const current5 = ref<string | number>('home')`"
    >
      <div class="flex w-full min-w-0 flex-col gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <MButton variant="tonal" @click="navVisible = !navVisible">{{ navVisible ? 'Hide' : 'Show' }} navigation</MButton>
          <MSegmentedButton v-model="visibleLayout" :options="visibleLayoutOptions" />
          <MSegmentedButton v-model="fabAlign" :options="fabAlignOptions" />
        </div>
        <div class="h-80 w-full overflow-hidden rounded-xl border border-outline-variant">
          <MNavigationSuite v-model="current5" :items="items" :layout="visibleLayout" :visible="navVisible" :fab-align="fabAlign" class="h-full">
            <template #fab><MFab icon="add" size="small" /></template>
            <div class="flex h-full items-center justify-center bg-surface-container p-4">
              <p class="text-title-medium capitalize text-on-surface-variant">{{ current5 }}</p>
            </div>
          </MNavigationSuite>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Menu button and modal rail"
      description="A menu button in #menu expands the rail through v-model:expanded. By default the content gives way to it; with modal the expanded rail opens over the content with a scrim (closing on the scrim, Escape or a pick), so nothing reflows. Narrow the frame to Phone with it open and it closes as the bar takes over."
      :code="`<div class=&quot;flex w-full min-w-0 flex-col gap-3&quot;>
  <MSegmentedButton v-model=&quot;menuMode&quot; :options=&quot;menuModeOptions&quot; />
  <MNavigationSuite
    v-model=&quot;current4&quot;
    v-model:expanded=&quot;menuExpanded&quot;
    :items=&quot;items&quot;
    :modal=&quot;menuMode === 'modal'&quot;
    class=&quot;h-full&quot;
  >
    <div class=&quot;grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 p-4&quot;>
      <MCard v-for=&quot;c in cards&quot; :key=&quot;c.title&quot; variant=&quot;filled&quot; class=&quot;flex flex-col gap-3 p-4&quot;>
        <MIcon :name=&quot;c.icon&quot; class=&quot;text-primary&quot; />
        <span class=&quot;text-title-small text-on-surface&quot;>{{ c.title }}</span>
      </MCard>
    </div>
    <template #menu=&quot;{ expanded: wide }&quot;>
      <MIconButton :icon=&quot;wide ? 'menu_open' : 'menu'&quot; label=&quot;Menu&quot; @click=&quot;menuExpanded = !menuExpanded&quot; />
    </template>
    <template #fab=&quot;{ expanded: wide }&quot;>
      <MFab icon=&quot;edit&quot; label=&quot;New trip&quot; :expanded=&quot;wide&quot; />
    </template>
  </MNavigationSuite>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationSuite, MFab, MCard, MIcon, MSegmentedButton, MIconButton } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem, SegmentedOption } from '@m3ui-vue/m3ui-vue'

const items: NavigationSuiteItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'explore', label: 'Explore', icon: 'explore' },
  { value: 'saved', label: 'Saved', icon: 'bookmark', badge: 3 },
  { value: 'profile', label: 'Profile', icon: 'person' },
]

const cards = Array.from({ length: 8 }, (_, i) => ({
  title: ['Weekend in Lisbon', 'Mountain cabins', 'City food tour', 'Coastal road trip', 'Museum pass', 'Night market', 'Lake kayaking', 'Rooftop concerts'][i]!,
  icon: ['flight', 'cabin', 'restaurant', 'directions_car', 'museum', 'storefront', 'kayaking', 'music_note'][i]!,
}))

const current4 = ref<string | number>('home')
const menuExpanded = ref(false)
const menuMode = ref<'layout' | 'modal'>('modal')
const menuModeOptions: SegmentedOption<'layout' | 'modal'>[] = [
  { value: 'layout', label: 'In the layout' },
  { value: 'modal', label: 'Modal' },
]`"
    >
      <div class="flex w-full min-w-0 flex-col gap-3">
        <MSegmentedButton v-model="menuMode" :options="menuModeOptions" />
        <AdaptiveFrame height="560px" initial="tablet">
          <MNavigationSuite
            v-model="current4"
            v-model:expanded="menuExpanded"
            :items="items"
            :modal="menuMode === 'modal'"
            class="h-full"
          >
            <div class="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 p-4">
              <MCard v-for="c in cards" :key="c.title" variant="filled" class="flex flex-col gap-3 p-4">
                <MIcon :name="c.icon" class="text-primary" />
                <span class="text-title-small text-on-surface">{{ c.title }}</span>
              </MCard>
            </div>
            <template #menu="{ expanded: wide }">
              <MIconButton :icon="wide ? 'menu_open' : 'menu'" label="Menu" @click="menuExpanded = !menuExpanded" />
            </template>
            <template #fab="{ expanded: wide }">
              <MFab icon="edit" label="New trip" :expanded="wide" />
            </template>
          </MNavigationSuite>
        </AdaptiveFrame>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Content in a Panel"
      description="contentShape panel: the rail and the top bar make one frame and the content is a surface panel, its corner by the rail rounded. Each page brings its own bar and teleports it to the suite's #top-bar (the topBar slot prop); there it follows the content's scroll on its own and collapses without covering it. Narrow the frame to Phone and the panel flattens under a bottom bar."
      :code="`<MNavigationSuite v-model=&quot;current6&quot; :items=&quot;items&quot; :content-shape=&quot;panelShape&quot; :rail-divider=&quot;false&quot; class=&quot;h-full&quot;>
  <template #default=&quot;{ topBar }&quot;>
    <Teleport defer :to=&quot;topBar&quot;>
      <MTopAppBar title=&quot;Trips&quot; subtitle=&quot;12 saved&quot; variant=&quot;medium&quot; flexible scroll-behavior=&quot;exit-until-collapsed&quot;>
        <template #actions>
          <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
        </template>
      </MTopAppBar>
    </Teleport>
    <div class=&quot;grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 p-4&quot;>
      <MCard v-for=&quot;(c, i) in [...cards, ...cards, ...cards]&quot; :key=&quot;i&quot; variant=&quot;filled&quot; class=&quot;flex flex-col gap-3 p-4&quot;>
        <MIcon :name=&quot;c.icon&quot; class=&quot;text-primary&quot; />
        <span class=&quot;text-title-small text-on-surface&quot;>{{ c.title }}</span>
      </MCard>
    </div>
  </template>
</MNavigationSuite>`"
      :script="`import { ref } from 'vue'
import { MNavigationSuite, MTopAppBar, MCard, MIcon, MIconButton } from '@m3ui-vue/m3ui-vue'

const current6 = ref<string | number>('home')
const panelShape = ref<'flat' | 'panel'>('panel')
// items and cards as in the demos above`"
    >
      <div class="flex w-full min-w-0 flex-col gap-3">
        <MSegmentedButton v-model="panelShape" :options="panelShapeOptions" />
        <AdaptiveFrame height="560px" initial="tablet">
          <MNavigationSuite v-model="current6" :items="items" :content-shape="panelShape" :rail-divider="false" class="h-full">
            <template #default="{ topBar }">
              <Teleport defer :to="topBar">
                <MTopAppBar title="Trips" subtitle="12 saved" variant="medium" flexible scroll-behavior="exit-until-collapsed">
                  <template #actions>
                    <MIconButton icon="search" label="Search" />
                  </template>
                </MTopAppBar>
              </Teleport>
              <div class="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-3 p-4">
                <MCard v-for="(c, i) in [...cards, ...cards, ...cards]" :key="i" variant="filled" class="flex flex-col gap-3 p-4">
                  <MIcon :name="c.icon" class="text-primary" />
                  <span class="text-title-small text-on-surface">{{ c.title }}</span>
                </MCard>
              </div>
            </template>
          </MNavigationSuite>
        </AdaptiveFrame>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Links and vue-router"
      description="Give items a to and they become real links: RouterLink with vue-router (as here: these go to the other adaptive layout pages), a plain <a href> without it. Middle-click opens them in a new tab. Bind :model-value to the current route (with item values matching route names) so the right item stays selected on reloads and back/forward."
      :code="`<div class=&quot;h-64 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MNavigationSuite v-model=&quot;current3&quot; :items=&quot;linkItems&quot; layout=&quot;rail&quot; class=&quot;h-full&quot;>
    <div class=&quot;flex h-full items-center justify-center p-4 text-center&quot;>
      <p class=&quot;text-body-medium text-on-surface-variant&quot;>Each destination is a link to another docs page.</p>
    </div>
  </MNavigationSuite>
</div>`"
      :script="`import { ref } from 'vue'
import { MNavigationSuite } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem } from '@m3ui-vue/m3ui-vue'

// Links: real docs routes, so clicking one navigates
const linkItems: NavigationSuiteItem[] = [
  { value: 'suite', label: 'Suite', icon: 'responsive_layout', to: '/components/layout/mnavigationsuite' },
  { value: 'list', label: 'List-detail', icon: 'view_list', to: '/components/layout/mlistdetail' },
  { value: 'pane', label: 'Supporting', icon: 'view_column_2', to: '/components/layout/msupportingpane' },
  { value: 'sizes', label: 'Sizes', icon: 'devices', to: '/components/layout/usewindowsizeclass' },
]
const current3 = ref<string | number>('suite')`"
    >
      <div class="h-64 w-full overflow-hidden rounded-xl border border-outline-variant">
        <MNavigationSuite v-model="current3" :items="linkItems" layout="rail" class="h-full">
          <div class="flex h-full items-center justify-center p-4 text-center">
            <p class="text-body-medium text-on-surface-variant">Each destination is a link to another docs page.</p>
          </div>
        </MNavigationSuite>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="suiteProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="suiteEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="suiteSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="suiteTypes" />

    <ComponentPager current="MNavigationSuite" />
  </div>
</template>
