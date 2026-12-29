<script setup lang="ts">
/*
 * Two-level navigation, the way M3 Expressive apps split a big tree: a wide navigation rail with the site's seven
 * destinations, and a panel with the pages of one destination (Components alone holds ~200, one category open at
 * a time). The panel is docked beside the rail on large windows and a modal drawer otherwise; on phones there is
 * no rail and the modal drawer leads with a grid of the destinations as MaterialShapes.
 */
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MNavigationDrawer, MNavigationRail, MIcon, MIconButton, MMenu, MMenuGroup, MMenuItem, MShape, vFocusRing, vStateLayer } from '@m3ui-vue/m3ui-vue'
import type { DrawerSection, DrawerItem, NavRailItem } from '@m3ui-vue/m3ui-vue'
import { sections, navGroups, type NavGroup } from '@/nav/sections'
import { tr } from '@/i18n'
import { logoClicked } from '@/composables/useBambo'

const props = defineProps<{
  /** compact: no rail (phones); rail: rail + modal panel; docked: rail + panel beside it */
  layout: 'compact' | 'rail' | 'docked'
  /** Docked layout: whether the panel is shown */
  panelOpen: boolean
  /** The modal panel (every layout but a docked panel) */
  modalOpen: boolean
}>()
const emit = defineEmits<{ 'update:panelOpen': [boolean]; 'update:modalOpen': [boolean] }>()

const route = useRoute()
const router = useRouter()

// ── Groups ───────────────────────────────────────────────────────────────────────────────────────
// Every page path → its group, computed once (the tree doesn't change at runtime)
const groupOfPath = new Map<string, string>()
const groupSections = new Map<string, DrawerSection[]>()
const groupCount = new Map<string, number>()
for (const g of navGroups) {
  const own = sections.filter((s) => s.title && g.titles.includes(s.title))
  // A single-section group shows no section title: the panel header already names it
  groupSections.set(g.id, own.map((s) => ({ title: own.length > 1 ? tr(s.title ?? '') : undefined, items: s.items })))
  let count = 0
  const visit = (items: DrawerItem[]) => {
    for (const item of items) {
      count++
      groupOfPath.set(String(item.to ?? item.value), g.id)
      if (item.children) visit(item.children)
    }
  }
  for (const s of own) visit(s.items)
  groupCount.set(g.id, count)
}
function groupOf(path: string): NavGroup {
  let id = groupOfPath.get(path)
  if (!id) {
    // Not a listed page (a redirect, a 404): the group of the longest listed path it starts with
    let best = ''
    for (const [p, g] of groupOfPath) if (p !== '/' && path.startsWith(p + '/') && p.length > best.length) { best = p; id = g }
  }
  return navGroups.find((g) => g.id === id) ?? navGroups[0]!
}

const routeGroup = computed(() => groupOf(route.path))
// The group the modal panel shows: the one picked on the rail or in the phone grid, else the current page's
const peekId = ref<string | null>(null)
const modalGroup = computed(() => navGroups.find((g) => g.id === peekId.value) ?? routeGroup.value)
const railValue = computed(() => (props.modalOpen ? modalGroup.value.id : routeGroup.value.id))

const railItems: NavRailItem[] = navGroups.map((g) => ({ value: g.id, label: g.label, icon: g.icon }))

watch(() => route.path, () => emit('update:modalOpen', false))
// Forget the pick once the drawer has slid away (not at once, or its content would swap while it leaves)
watch(() => props.modalOpen, (open) => {
  if (!open) setTimeout(() => { if (!props.modalOpen) peekId.value = null }, 500)
})

function onRailSelect(id: string | number) {
  const g = navGroups.find((n) => n.id === id)!
  if (props.layout === 'docked' && props.panelOpen) {
    router.push(g.landing)
  } else {
    peekId.value = g.id
    emit('update:modalOpen', true)
  }
}

// ── Logo (also Bambo's door: nine clicks) ────────────────────────────────────────────────────────
const logoHover = ref(false)
function onLogo() {
  logoClicked()
  if (route.path !== '/') router.push('/')
}
// In the modal drawer going home closes it (any route change does), which cut the nine clicks short: there it goes
// home once the clicks stop, and if they wake Bambo the drawer closes so he can be seen
let drawerHome: ReturnType<typeof setTimeout> | undefined
function onDrawerLogo() {
  clearTimeout(drawerHome)
  if (logoClicked()) return emit('update:modalOpen', false)
  drawerHome = setTimeout(() => {
    if (route.path !== '/') router.push('/')
    else emit('update:modalOpen', false)
  }, 450)
}
</script>

<template>
  <!-- Rail, plus the docked panel on large windows -->
  <div v-if="layout !== 'compact'" class="flex h-full shrink-0">
    <MNavigationRail
      :model-value="railValue"
      :items="railItems"
      :divider="false"
      container-color="transparent"
      @update:model-value="onRailSelect"
    >
      <template #fab>
        <button
          type="button"
          aria-label="M3UI Vue home"
          class="relative flex size-14 cursor-pointer select-none items-center justify-center rounded-2xl text-primary focus-visible:outline-none"
          v-focus-ring
          @click="onLogo"
          @pointerenter="logoHover = true"
          @pointerleave="logoHover = false"
        >
          <span class="absolute inset-0" aria-hidden="true">
            <MShape :shape="logoHover ? 'SoftBurst' : 'Cookie9Sided'" class="size-full" />
          </span>
          <MIcon name="widgets" :size="26" class="relative text-on-primary" />
        </button>
      </template>
    </MNavigationRail>

    <MNavigationDrawer
      v-if="layout === 'docked'"
      :model-value="panelOpen"
      :modal="false"
      :sections="groupSections.get(routeGroup.id)!"
      :selected="route.path"
      accordion
      width="19rem"
      container-color="transparent"
    >
      <template #header>
        <div class="flex items-center gap-4 pb-3 pe-2 ps-4 pt-6">
          <span class="relative flex size-14 shrink-0 items-center justify-center" aria-hidden="true">
            <span class="absolute inset-0">
              <MShape :shape="routeGroup.shape" class="size-full text-tertiary-container" />
            </span>
            <MIcon :name="routeGroup.icon" :size="26" class="relative text-on-tertiary-container" />
          </span>
          <div class="min-w-0 flex-1 whitespace-nowrap">
            <p class="text-label-large font-medium text-primary">M3UI Vue</p>
            <h2 class="truncate text-headline-small font-medium tracking-tight text-on-surface">{{ routeGroup.label }}</h2>
            <p class="text-label-medium text-on-surface-variant">{{ groupCount.get(routeGroup.id) }} pages</p>
          </div>
          <MIconButton icon="menu_open" label="Hide navigation panel" @click="emit('update:panelOpen', false)" />
        </div>
      </template>
    </MNavigationDrawer>
  </div>

  <!-- Modal panel: phones (all groups through the shape grid), the rail layout and a hidden docked panel -->
  <MNavigationDrawer
    :model-value="modalOpen"
    :sections="groupSections.get(modalGroup.id)!"
    :selected="route.path"
    accordion
    width="20rem"
    @update:model-value="emit('update:modalOpen', $event)"
  >
    <template #header>
      <div class="px-4 pb-2 pt-5">
        <!-- Phones have no rail: the destinations as a grid of shapes, the panel below follows the pick -->
        <div v-if="layout === 'compact'">
          <div class="mb-4 flex items-center gap-3">
            <button
              type="button"
              aria-label="M3UI Vue home"
              class="relative flex size-12 shrink-0 cursor-pointer select-none items-center justify-center text-primary focus-visible:outline-none"
              v-focus-ring
              @click="onDrawerLogo"
              @pointerenter="logoHover = true"
              @pointerleave="logoHover = false"
            >
              <span class="absolute inset-0" aria-hidden="true">
                <MShape :shape="logoHover ? 'SoftBurst' : 'Cookie9Sided'" class="size-full" />
              </span>
              <MIcon name="widgets" :size="24" class="relative text-on-primary" />
            </button>
            <div class="min-w-0 flex-1">
              <p class="truncate text-title-large font-medium tracking-tight text-on-surface">M3UI Vue</p>
              <p class="truncate text-label-medium text-on-surface-variant">Material 3 for Vue + Tailwind</p>
            </div>
            <MIconButton icon="close" label="Close menu" @click="emit('update:modalOpen', false)" />
          </div>
          <!-- The destinations behind one selector (a row of 7 was too tight, and a sideways scroll fights the
               drawer's swipe to close): the current one, big, opening an expressive menu with all of them -->
          <!-- MMenu wraps its trigger in an inline box: stretch it so the selector spans the drawer -->
          <div class="[&>*]:flex [&>*]:w-full [&_*:has(>button[aria-label='Choose a section'])]:w-full">
          <MMenu variant="expressive">
            <template #trigger="{ open }">
              <button
                type="button"
                class="flex w-full cursor-pointer items-center gap-3 rounded-[28px] bg-secondary-container py-2 pe-4 ps-2 text-start text-on-secondary-container focus-visible:outline-none"
                v-state-layer
                v-focus-ring
                aria-label="Choose a section"
              >
                <span class="relative flex size-11 shrink-0 items-center justify-center" aria-hidden="true">
                  <span class="absolute inset-0"><MShape :shape="modalGroup.shape" class="size-full text-tertiary-container" /></span>
                  <MIcon :name="modalGroup.icon" :size="22" class="relative text-on-tertiary-container" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-title-medium font-medium">{{ modalGroup.label }}</span>
                  <span class="block text-label-medium opacity-80">{{ groupCount.get(modalGroup.id) }} pages</span>
                </span>
                <MIcon :name="open ? 'expand_less' : 'expand_more'" :size="24" class="shrink-0" />
              </button>
            </template>
            <MMenuGroup :model-value="modalGroup.id" @update:model-value="(v: unknown) => (peekId = v as string)">
              <MMenuItem v-for="g in navGroups" :key="g.id" :value="g.id" :icon="g.icon">{{ g.label }}</MMenuItem>
            </MMenuGroup>
          </MMenu>
          </div>
        </div>

        <div v-if="layout !== 'compact'" class="flex items-center gap-4">
          <span class="relative flex size-14 shrink-0 items-center justify-center" aria-hidden="true">
            <span class="absolute inset-0">
              <MShape :shape="modalGroup.shape" class="size-full text-tertiary-container" />
            </span>
            <MIcon :name="modalGroup.icon" :size="26" class="relative text-on-tertiary-container" />
          </span>
          <div class="min-w-0 flex-1">
            <h2 class="truncate text-headline-small font-medium tracking-tight text-on-surface">{{ modalGroup.label }}</h2>
            <p class="text-label-medium text-on-surface-variant">{{ groupCount.get(modalGroup.id) }} pages</p>
          </div>
          <MIconButton
            v-if="layout !== 'compact'"
            icon="close"
            label="Close navigation panel"
            @click="emit('update:modalOpen', false)"
          />
        </div>
      </div>
    </template>
  </MNavigationDrawer>
</template>
