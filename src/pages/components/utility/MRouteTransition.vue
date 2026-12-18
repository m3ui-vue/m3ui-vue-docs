<script setup lang="ts">
import { computed, ref } from 'vue'
import { MRouteTransition, MChip, MIconButton, MIcon, MButton, useRouteTransition } from '@m3ui-vue/m3ui-vue'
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
