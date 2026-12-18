<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { MRouteTransition, MChip, MIconButton, MIcon, MButton, MSwitch, useRouteTransition } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// A tiny travel app: a grid of places and a page per place
const places = [
  { id: 'kyoto', name: 'Kyoto', country: 'Japan', icon: 'temple_buddhist', color: '#B4432F', text: 'Wooden temples, moss gardens and lanterns along the Kamo river.' },
  { id: 'reykjavik', name: 'Reykjavík', country: 'Iceland', icon: 'landscape', color: '#2F6E8F', text: 'Hot springs, black beaches and the northern lights from October to March.' },
  { id: 'marrakesh', name: 'Marrakesh', country: 'Morocco', icon: 'mosque', color: '#C27A2C', text: 'The souks of the medina, riads with courtyards and the Atlas on the horizon.' },
  { id: 'patagonia', name: 'Patagonia', country: 'Argentina', icon: 'hiking', color: '#3F7D4E', text: 'Glaciers, granite towers and wind that never quite stops.' },
  { id: 'lisbon', name: 'Lisbon', country: 'Portugal', icon: 'tram', color: '#7B4FA0', text: 'Yellow trams up the hills, tiles on every wall and custard tarts.' },
  { id: 'hanoi', name: 'Hanoi', country: 'Vietnam', icon: 'ramen_dining', color: '#A23A5B', text: 'Scooters, lakes and a bowl of phở on a tiny stool at dawn.' },
]

const { preset } = useRouteTransition()
preset.value = 'bloom'
const stack = ref<string[]>(['home'])
const direction = ref<'forward' | 'back'>('forward')
const page = computed(() => stack.value[stack.value.length - 1]!)
const place = computed(() => places.find((p) => p.id === page.value))

function open(id: string) {
  direction.value = 'forward'
  stack.value = [...stack.value, id]
}
function goBack() {
  if (stack.value.length < 2) return
  direction.value = 'back'
  stack.value = stack.value.slice(0, -1)
}

// A settings app many levels deep: long lists, breadcrumbs that jump back several levels at once
interface SettingsNode { id: string; title: string; icon: string; color: string; children?: SettingsNode[] }
const sectionsOf: [string, string, string][] = [
  ['Network', 'wifi', '#2F6E8F'], ['Display', 'brightness_6', '#C27A2C'], ['Sound', 'volume_up', '#7B4FA0'],
  ['Notifications', 'notifications', '#B4432F'], ['Apps', 'apps', '#3F7D4E'], ['Storage', 'storage', '#5B6B7F'],
  ['Privacy', 'privacy_tip', '#A23A5B'], ['Security', 'lock', '#2E7D7A'], ['Accessibility', 'accessibility_new', '#4D5FB0'],
  ['Battery', 'battery_full', '#6E8B2F'], ['Location', 'location_on', '#B0562E'], ['System', 'settings', '#6B5B95'],
]
const itemsOf: [string, string][] = [
  ['General', 'tune'], ['Advanced', 'construction'], ['Shortcuts', 'keyboard'], ['Defaults', 'restart_alt'],
  ['History', 'history'], ['Permissions', 'admin_panel_settings'], ['Backups', 'backup'], ['Sync', 'sync'],
  ['Usage', 'data_usage'], ['Limits', 'speed'], ['Schedule', 'schedule'], ['Profiles', 'person'],
  ['Language', 'translate'], ['Updates', 'system_update'],
]
function branch(id: string, depth: number, color: string): SettingsNode[] {
  return itemsOf.map(([title, icon], i) => ({
    id: `${id}/${title.toLowerCase()}`,
    title,
    icon,
    color,
    // The first five rows open another level, four levels in all; the last level is switches
    children: depth < 4 && i < 5 ? branch(`${id}/${title.toLowerCase()}`, depth + 1, color) : undefined,
  }))
}
const settingsRoot: SettingsNode = {
  id: 'settings',
  title: 'Settings',
  icon: 'settings',
  color: '#6750A4',
  children: sectionsOf.map(([title, icon, color]) => ({ id: `settings/${title.toLowerCase()}`, title, icon, color, children: branch(`settings/${title.toLowerCase()}`, 2, color) })),
}
const switches = reactive<Record<string, boolean>>({})
const trail = ref<SettingsNode[]>([settingsRoot])
const deepDirection = ref<'forward' | 'back'>('forward')
const deepPage = computed(() => trail.value[trail.value.length - 1]!)
function deepOpen(node: SettingsNode) {
  if (!node.children) return
  deepDirection.value = 'forward'
  trail.value = [...trail.value, node]
}
function deepBack(to = trail.value.length - 2) {
  if (to < 0 || to >= trail.value.length - 1) return
  deepDirection.value = 'back'
  trail.value = trail.value.slice(0, to + 1)
}

const groups = [
  { label: 'Material 3', names: ['fade', 'fade-through', 'shared-axis-x', 'shared-axis-y', 'shared-axis-z', 'container-transform'] },
  { label: 'Showier', names: ['ink', 'bloom', 'stack', 'cube', 'doors', 'page-turn', 'portal', 'blinds'] },
  { label: 'Expressive', names: ['spring', 'swing', 'flip', 'morph', 'liquid', 'shatter', 'fold', 'curtain', 'slash'] },
]

const routerCode = `// main.ts (or where the router is created)
import { useRouteTransition } from '@m3ui-vue/m3ui-vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    // This route always comes in with a cube (and goes back with it, reversed)
    { path: '/settings', component: Settings, meta: { transition: 'cube' } },
  ],
})
// Tells forward from back and reads meta.transition
const { preset } = useRouteTransition(router)
preset.value = 'ink' // the app-wide choice; switch it any time`

const appCode = `<!-- App.vue -->
<RouterView v-slot="{ Component, route }">
  <MRouteTransition>
    <component :is="Component" :key="route.path" />
  </MRouteTransition>
</RouterView>`

const switchCode = `<script setup lang="ts">
import { useRouteTransition } from '@m3ui-vue/m3ui-vue'

// A settings screen: the choice applies to the next navigation
const { preset, presets } = useRouteTransition()
<\/script>

<template>
  <MSelect v-model="preset" :options="presets.map((p) => ({ label: p, value: p }))" label="Page transition" />
</template>`

const customCode = `import { defineTransitionPreset } from '@m3ui-vue/m3ui-vue'

// Web Animations on the two views; return them so the transition knows when it's over
defineTransitionPreset('drop', {
  top: 'enter',
  enter: (el, { direction }) => el.animate(
    [{ transform: \`translateY(\${direction === 'back' ? 40 : -40}px)\`, opacity: 0 }, { transform: 'none', opacity: 1 }],
    { duration: 400, easing: 'cubic-bezier(0.05, 0.7, 0.1, 1)' },
  ),
  leave: (el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }),
})`

const props: PropDef[] = [
  { name: 'preset', type: 'string', default: 'useRouteTransition().preset', description: 'The preset to play: a built-in name or one added with defineTransitionPreset. A route\'s meta.transition wins over it' },
  { name: 'direction', type: "'forward' | 'back'", default: 'the router\'s', description: 'Play it forward or in reverse. Defaults to the last navigation\'s direction when the router was passed to useRouteTransition(router)' },
  { name: 'appear', type: 'boolean', default: 'false', description: 'Animate the first view too' },
  { name: 'restoreScroll', type: 'boolean', default: 'true', description: 'Going back, scroll the view (and anything scrollable in it) to where it was left, as the browser\'s back button does, also when going back before the transition ends. Views going forward start at the top' },
]
const slots: SlotDef[] = [
  { name: 'default', description: 'The current view, with a key that changes with it (a RouterView slot\'s component keyed by route.path). Both views share the container while they animate' },
]
const events = [
  { name: 'start', payload: 'preset: string', description: 'A transition started' },
  { name: 'end', payload: 'preset: string', description: 'It ended (both views settled)' },
]
const types: TypeDef[] = [
  {
    name: 'useRouteTransition(router?)',
    description: 'The choice shared by every MRouteTransition. Pass vue-router once to tell forward from back (by the history position) and to honor a route\'s meta.transition: entering that route, and going back from it in reverse',
    fields: [
      { name: 'preset', type: 'Ref<string>', required: true, description: 'The app-wide preset (shared-axis-x by default); change it at runtime' },
      { name: 'direction', type: "Ref<'forward' | 'back'>", required: true, description: 'The last navigation\'s direction' },
      { name: 'presets', type: 'ComputedRef<string[]>', required: true, description: 'Every registered preset\'s name, for a picker' },
    ],
  },
  {
    name: 'PageTransitionPreset',
    description: 'What defineTransitionPreset(name, preset) takes',
    fields: [
      { name: 'enter', type: '(el, ctx) => Animation | Animation[] | void', description: 'Animates the view coming in (el.animate). The transition ends when the returned animations do' },
      { name: 'leave', type: '(el, ctx) => Animation | Animation[] | void', description: 'Animates the view going away; it\'s removed once its animations end' },
      { name: 'top', type: "'enter' | 'leave' | (ctx) => 'enter' | 'leave'", description: 'Which view is drawn on top (enter)' },
      { name: 'perspective', type: 'number', description: 'A CSS perspective for the container while it plays, in px, for 3D presets' },
    ],
  },
  {
    name: 'PageTransitionContext',
    fields: [
      { name: 'direction', type: "'forward' | 'back'", required: true, description: 'Back: play the preset in reverse' },
      { name: 'origin', type: '{ x, y } | null', required: true, description: 'Where the navigation started (the last press), in the container\'s coordinates; null from the keyboard' },
      { name: 'originRect', type: '{ x, y, width, height } | null', required: true, description: 'The box of the link or button pressed (or any element with data-m3-transition-origin), in the container\'s coordinates' },
      { name: 'width / height', type: 'number', required: true, description: 'The container\'s size' },
      { name: 'container', type: 'HTMLElement', required: true, description: 'The container both views sit in' },
      { name: 'rtl', type: 'boolean', required: true, description: 'A right-to-left page: mirror horizontal motion' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MRouteTransition</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Page transitions between routes, with presets you can switch while the app runs: Material 3's own (fade, fade
        through, shared axis on x, y and z, container transform) and showier ones, like a circle of ink or a blooming
        flower from where you tapped, a cube, doors, a turning page, a portal or blinds, and expressive ones: springs
        that overshoot, a page that swings down on a hinge, M3 shapes morphing into each other, a liquid blob, a page
        that shatters or folds away, color curtains and a diagonal slash. Going back before a transition ends sends it
        back from where it is. Going back plays the same
        transition in reverse. A route can pick its own with <code>meta.transition</code>, you can add your own
        presets, and with reduced motion every one becomes a short fade. The showier ones are our plus: M3 has only
        the first group.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Presets"
      description="Pick a preset and open a place, then go back: the same preset plays in reverse. Ink, bloom and container transform grow out of the card you tapped."
      :code="`<MRouteTransition :preset=&quot;preset&quot; :direction=&quot;direction&quot; class=&quot;h-[440px]&quot;>
  <section v-if=&quot;page === 'home'&quot; key=&quot;home&quot;>
    <button v-for=&quot;p in places&quot; :key=&quot;p.id&quot; @click=&quot;open(p.id)&quot;>{{ p.name }}</button>
  </section>
  <section v-else :key=&quot;page&quot;>
    <MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; @click=&quot;goBack&quot; />
    …
  </section>
</MRouteTransition>`"
      :script="`import { computed, ref } from 'vue'
import { MRouteTransition, MIconButton, useRouteTransition } from '@m3ui-vue/m3ui-vue'

const { preset, presets } = useRouteTransition()
preset.value = 'bloom'

// Without a router: the direction by hand
const stack = ref(['home'])
const direction = ref<'forward' | 'back'>('forward')
const page = computed(() => stack.value.at(-1))
function open(id: string) { direction.value = 'forward'; stack.value = [...stack.value, id] }
function goBack() { direction.value = 'back'; stack.value = stack.value.slice(0, -1) }`"
    >
      <div class="flex w-full flex-col gap-4">
        <div v-for="g in groups" :key="g.label" class="flex flex-wrap items-center gap-2">
          <span class="me-1 w-24 text-label-large text-on-surface-variant">{{ g.label }}</span>
          <MChip
            v-for="name in g.names"
            :key="name"
            type="filter"
            :selected="preset === name"
            @click="preset = name"
          >{{ name }}</MChip>
        </div>

        <div class="mx-auto w-full max-w-[380px] overflow-hidden rounded-[32px] border border-outline-variant bg-surface shadow-elevation-2">
          <MRouteTransition :preset="preset" :direction="direction" class="h-[520px]">
            <section v-if="page === 'home'" key="home" class="flex h-full flex-col overflow-y-auto bg-surface p-4">
              <p class="text-label-large text-primary">Wander</p>
              <h3 class="mb-4 text-headline-small font-medium text-on-surface">Where to next?</h3>
              <div class="grid grid-cols-2 gap-3">
                <button
                  v-for="p in places"
                  :key="p.id"
                  type="button"
                  class="flex aspect-[4/5] cursor-pointer flex-col justify-end rounded-3xl p-3 text-start text-white transition-transform active:scale-95"
                  :style="{ background: `linear-gradient(160deg, ${p.color}cc, ${p.color})` }"
                  @click="open(p.id)"
                >
                  <MIcon :name="p.icon" :size="32" class="mb-auto opacity-80" />
                  <span class="text-title-medium font-medium">{{ p.name }}</span>
                  <span class="text-body-small opacity-80">{{ p.country }}</span>
                </button>
              </div>
            </section>
            <section v-else-if="place" :key="page" class="flex h-full flex-col overflow-y-auto bg-surface">
              <div class="flex h-56 shrink-0 flex-col justify-between p-3 text-white" :style="{ background: `linear-gradient(160deg, ${place.color}bb, ${place.color})` }">
                <MIconButton icon="arrow_back" label="Back" class="!text-white" @click="goBack" />
                <div class="px-2 pb-2">
                  <MIcon :name="place.icon" :size="40" class="opacity-80" />
                  <p class="text-headline-medium font-medium">{{ place.name }}</p>
                  <p class="text-body-medium opacity-85">{{ place.country }}</p>
                </div>
              </div>
              <div class="flex flex-col gap-4 p-5">
                <p class="text-body-large text-on-surface">{{ place.text }}</p>
                <div class="grid grid-cols-3 gap-2">
                  <div v-for="n in 6" :key="n" class="aspect-square rounded-2xl" :style="{ background: place.color, opacity: 0.25 + n * 0.1 }" />
                </div>
                <MButton variant="tonal" icon="arrow_back" @click="goBack">All places</MButton>
              </div>
            </section>
          </MRouteTransition>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Many levels deep"
      description="A settings app four levels deep, each level with its own look, and long lists. Scroll, go in, go back: each list is where you left it, also going back before the transition ends, or several levels at once from the breadcrumbs. It plays the preset picked above."
      :code="`<MRouteTransition :preset=&quot;preset&quot; :direction=&quot;direction&quot; class=&quot;h-[520px]&quot;>
  <section :key=&quot;page.id&quot; class=&quot;h-full overflow-y-auto&quot;>
    <nav>
      <button v-for=&quot;(n, i) in trail&quot; :key=&quot;n.id&quot; @click=&quot;back(i)&quot;>{{ n.title }}</button>
    </nav>
    <button v-for=&quot;item in page.children&quot; :key=&quot;item.id&quot; @click=&quot;open(item)&quot;>{{ item.title }}</button>
  </section>
</MRouteTransition>`"
      :script="`const trail = ref([root])
const direction = ref<'forward' | 'back'>('forward')
const page = computed(() => trail.value.at(-1))
function open(node) { direction.value = 'forward'; trail.value = [...trail.value, node] }
// From a breadcrumb: back several levels in one go
function back(to = trail.value.length - 2) { direction.value = 'back'; trail.value = trail.value.slice(0, to + 1) }`"
    >
      <div class="mx-auto w-full max-w-[380px] overflow-hidden rounded-[32px] border border-outline-variant bg-surface shadow-elevation-2">
        <MRouteTransition :preset="preset" :direction="deepDirection" class="h-[520px]">
          <section :key="deepPage.id" class="flex h-full flex-col overflow-y-auto bg-surface">
            <div v-if="trail.length === 1" class="px-5 pb-4 pt-8">
              <h3 class="text-display-small text-on-surface">Settings</h3>
              <div class="mt-4 flex h-12 items-center gap-3 rounded-full bg-surface-container-high px-4 text-on-surface-variant">
                <MIcon name="search" />
                <span class="text-body-large">Search settings</span>
              </div>
            </div>
            <div
              v-else-if="trail.length === 2"
              class="flex h-48 shrink-0 flex-col justify-between p-3 text-white"
              :style="{ background: `linear-gradient(160deg, ${deepPage.color}bb, ${deepPage.color})` }"
            >
              <MIconButton icon="arrow_back" label="Back" class="!text-white" @click="deepBack()" />
              <div class="flex items-end gap-3 px-2 pb-1">
                <MIcon :name="deepPage.icon" :size="44" class="opacity-85" />
                <p class="text-headline-medium font-medium">{{ deepPage.title }}</p>
              </div>
            </div>
            <div
              v-else
              class="sticky top-0 z-10 px-2 pb-2 pt-3"
              :style="{ background: trail.length === 3 ? `color-mix(in srgb, ${deepPage.color} 18%, var(--color-surface))` : 'var(--color-surface-container)' }"
            >
              <div class="flex items-center gap-1">
                <MIconButton icon="arrow_back" label="Back" @click="deepBack()" />
                <h3 class="px-2 text-title-large font-medium text-on-surface">{{ deepPage.title }}</h3>
              </div>
            </div>
            <nav v-if="trail.length > 1" class="flex flex-wrap items-center gap-0.5 px-4 py-2 text-label-medium text-on-surface-variant">
              <template v-for="(n, i) in trail" :key="n.id">
                <MIcon v-if="i" name="chevron_right" :size="16" />
                <button
                  type="button"
                  class="cursor-pointer rounded-full px-1.5 py-0.5 hover:bg-on-surface/8 disabled:cursor-default disabled:font-medium disabled:text-primary disabled:hover:bg-transparent"
                  :disabled="i === trail.length - 1"
                  @click="deepBack(i)"
                >{{ n.title }}</button>
              </template>
            </nav>

            <div v-if="trail.length === 1" class="flex flex-col px-2 pb-3">
              <button
                v-for="item in deepPage.children"
                :key="item.id"
                type="button"
                class="flex min-h-16 cursor-pointer items-center gap-4 rounded-2xl px-3 text-start text-on-surface hover:bg-on-surface/8"
                @click="deepOpen(item)"
              >
                <span class="flex size-10 items-center justify-center rounded-full text-white" :style="{ background: item.color }">
                  <MIcon :name="item.icon" :size="22" />
                </span>
                <span class="flex-1 text-body-large">{{ item.title }}</span>
              </button>
            </div>
            <div v-else-if="trail.length === 2" class="flex flex-col px-2 pb-3">
              <button
                v-for="item in deepPage.children"
                :key="item.id"
                type="button"
                class="flex min-h-14 items-center gap-4 rounded-2xl px-4 text-start text-on-surface enabled:cursor-pointer enabled:hover:bg-on-surface/8"
                :disabled="!item.children"
                @click="deepOpen(item)"
              >
                <MIcon :name="item.icon" class="text-on-surface-variant" />
                <span class="flex-1 text-body-large">{{ item.title }}</span>
                <MIcon v-if="item.children" name="chevron_right" class="text-on-surface-variant" />
              </button>
            </div>
            <div v-else-if="trail.length === 3" class="grid grid-cols-2 gap-3 px-4 pb-4">
              <button
                v-for="item in deepPage.children"
                :key="item.id"
                type="button"
                class="flex aspect-[4/3] flex-col justify-between rounded-3xl p-3 text-start text-on-surface enabled:cursor-pointer"
                :style="{ background: item.children ? `color-mix(in srgb, ${item.color} 22%, var(--color-surface-container))` : 'var(--color-surface-container)' }"
                :disabled="!item.children"
                @click="deepOpen(item)"
              >
                <MIcon :name="item.icon" :size="28" :style="{ color: item.color }" />
                <span class="text-title-small font-medium">{{ item.title }}</span>
              </button>
            </div>
            <div v-else class="mx-4 mb-4 overflow-hidden rounded-3xl bg-surface-container-low">
              <label
                v-for="item in deepPage.children"
                :key="item.id"
                class="flex min-h-16 cursor-pointer items-center gap-4 border-b border-outline-variant/40 px-4 last:border-0"
              >
                <MIcon :name="item.icon" class="text-on-surface-variant" />
                <span class="flex-1">
                  <span class="block text-body-large text-on-surface">{{ item.title }}</span>
                  <span class="block text-body-small text-on-surface-variant">{{ switches[item.id] ? 'On' : 'Off' }}</span>
                </span>
                <MSwitch v-model="switches[item.id]" />
              </label>
            </div>
          </section>
        </MRouteTransition>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">With vue-router</h3>
    <p class="mb-4 text-body-medium text-on-surface-variant">
      Pass the router to <code>useRouteTransition</code> once: it tells forward from back by the history position (the
      browser's back button included) and reads each route's <code>meta.transition</code>. Then wrap the RouterView's
      component, keyed by the route.
    </p>
    <div class="flex flex-col gap-4">
      <GuideCode label="main.ts" icon="javascript" :code="routerCode" language="typescript" />
      <GuideCode label="App.vue" icon="code" :code="appCode" language="vue" />
      <GuideCode label="Settings.vue" icon="code" :code="switchCode" language="vue" />
    </div>

    <h3 class="mb-3 mt-8 text-title-large font-medium">Your own preset</h3>
    <GuideCode label="transitions.ts" icon="javascript" :code="customCode" language="typescript" />

    <h3 class="mb-3 mt-8 text-title-large font-medium">API</h3>
    <PropsTable :props="props" />
    <SlotsTable :slots="slots" />
    <EventsTable :events="events" />
    <TypesTable :types="types" />

    <ComponentPager current="MRouteTransition" />
  </div>
</template>
