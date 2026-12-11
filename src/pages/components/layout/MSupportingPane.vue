<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSupportingPane, MIcon, MIconButton, MButton, MChip, MDivider, MProgressBar } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import AdaptiveFrame from '@/components/demos/AdaptiveFrame.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const spProps: PropDef[] = [
  { name: 'singlePane', type: "'below' | 'sheet' | 'levitate'", default: "'below'", description: "Where the supporting pane goes when only one pane fits: under the main one (M3's default reflow), in a bottom sheet, or floating over the main one (M3's levitate adapt strategy, fading in over a scrim). The last two open with v-model:open" },
  { name: 'open', type: 'boolean', default: 'false', description: "With singlePane='sheet' or 'levitate': whether the supporting pane is open (v-model:open). Closes itself once both panes fit" },
  { name: 'sheetTitle', type: 'string', description: "With singlePane='sheet': the sheet's title" },
  { name: 'supportingWidth', type: 'string', description: "Supporting pane width with two panes. Defaults to M3's 360px, 412px from the large width class (1200px). With resizable, the width before the first resize" },
  { name: 'showExtra', type: 'boolean', default: 'false', description: "Whether the extra pane (#extra) is open (v-model:showExtra). From 1200px it's always shown after the supporting pane, open or not (Compose expands it whenever a partition is free); at 840px, open, it takes the supporting pane's place; on one pane it takes the whole space (SupportingPaneScaffold's extra pane)" },
  { name: 'extraWidth', type: 'string', description: "Extra pane width beside the others. Defaults to M3's 360px, 412px from 1200px" },
  { name: 'resizable', type: 'boolean', default: 'false', description: "With exactly two panes shown, a drag handle between them resizes the one at the end: the supporting pane, or the extra pane in its place (M3's pane expansion). No handle with three panes. On release a fling coasts on, then settles to the anchor closest to where it would stop (Compose's PaneExpansionState); without a fling, the closest anchor. The handle's touch target is 48px wide. A tap or Enter on the handle goes to the next anchor along the layout (Compose's nextAnchor: toward the end, so the supporting pane narrows), after the last one back to the first; arrow keys step through the anchors, Home/End jump to the ends. The handle is announced as Compose's: 'Pane expansion drag handle', with the anchor it settled to ('Current pane split, 50 percent') and where a tap takes it ('Change pane split to …')" },
  { name: 'anchors', type: "PaneAnchor[]", default: "[0, 360, 412, '50%', '100%']", description: "Where a resize settles. Numbers and 'NN%' are supporting pane widths, in px or as a percentage of the space: 0 hides the supporting pane and '100%' the main one (the handle stays, to bring them back). Objects are Compose's PaneExpansionAnchor kinds, positions of the handle from the start edge (where the main pane ends): { proportion: 0.7 } of the width, { fromStart: 600 } or { fromEnd: 360 } px" },
  { name: 'resizeKey', type: 'string', description: "Remembers the resized width in localStorage under this key. Without it a resize lasts until the page reloads, which is M3's guidance for supporting panes" },
  { name: 'extraAdapt', type: "'hide' | 'levitate'", default: "'hide'", description: "One pane, extra pane open: 'hide' shows it instead of the others; 'levitate' floats it over them" },
  { name: 'levitateAlign', type: "'center' | 'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'", default: "'center'", description: 'Where a levitated pane sits in the layout. start/end follow the text direction' },
  { name: 'levitateScrim', type: 'boolean', default: 'true', description: "A scrim behind a levitated pane: blocks the panes under it (the column doesn't scroll), keeps focus in the levitated one and dismisses it on click. Escape dismisses it either way" },
  { name: 'levitateWidth', type: 'string', default: "'360px'", description: "Levitated pane width, capped to the layout (M3's default preferred pane width)" },
  { name: 'levitateHeight', type: 'string', default: "'420px'", description: "Levitated pane height, capped to the layout (M3's default preferred pane height)" },
  { name: 'supportingLevitateWhen', type: "'single-pane' | 'always'", default: "'single-pane'", description: "With singlePane='levitate', when the supporting pane floats: only with one pane (Compose's onlyIfSinglePane), or with two panes too ('always'): then it stays hidden until it's opened, the extra pane takes the partition it leaves and the main pane fills the rest" },
  { name: 'extraLevitateWhen', type: "'single-pane' | 'always'", default: "'single-pane'", description: "With extraAdapt='levitate', when the extra pane floats: only with one pane, or with two panes too ('always')" },
  { name: 'levitateResize', type: "'top' | 'bottom' | 'start' | 'end'", description: "Lets the user resize a levitated pane by dragging (M3's drag to resize): the edge that stays put. top/bottom resize its height, start/end its width, from 48px up to the layout. A click on the handle (or Enter) goes expanded, collapsed, then back to its size" },
  { name: 'levitateMinSize', type: 'number', default: '48', description: 'Smallest size of a resized levitated pane, in px' },
  { name: 'levitateMaxSize', type: 'number', description: 'Largest size of a resized levitated pane, in px. Never more than the layout' },
  { name: 'levitateHandle', type: 'boolean', default: 'true', description: 'With levitateResize, a drag handle row at the top of the pane. false makes the whole pane drag (outside its controls) and a click on it resize' },
  { name: 'levitateLabel', type: 'string', description: "Accessible name of the levitated pane (a region). Defaults to M3's pane titles: 'Secondary pane' for the supporting pane, 'Tertiary pane' for the extra pane" },
]
const spEvents: EventDef[] = [
  { name: 'update:open', payload: 'boolean', description: 'Emitted when the sheet or levitated pane is dismissed (scrim, Escape), or closed because both panes fit again' },
  { name: 'update:showExtra', payload: 'boolean', description: 'Emitted with false when the extra slot calls close(), or a levitated extra pane is dismissed' },
  { name: 'resize', payload: 'PaneAnchor', description: 'Emitted with the anchor a resize settled to' },
]
const spSlots: SlotDef[] = [
  { name: 'main', scope: '{ twoPane }', description: 'The main content' },
  { name: 'supporting', scope: '{ twoPane, levitated }', description: 'Content that supports the main pane: related items, a summary, details, tools. levitated is true while it floats over the main pane' },
  { name: 'extra', scope: '{ twoPane, close, levitated }', description: 'Optional third pane: always shown from 1200px, otherwise while showExtra is true. close() hides it' },
  { name: 'levitate-handle', scope: '{ state }', description: "The look of a resizable levitated pane's drag handle (default: a 32×4px pill); the row around it still drags and clicks. state is 'default', 'dragged', 'expanded' or 'collapsed'" },
]

// Course lesson
const lessons = [
  { title: 'Why adaptive layouts', min: 6, done: true },
  { title: 'Window size classes', min: 9, done: true },
  { title: 'Navigation that adapts', min: 12, done: false },
  { title: 'List-detail in practice', min: 14, done: false },
  { title: 'Supporting panes', min: 8, done: false },
  { title: 'Foldables and large screens', min: 11, done: false },
]
const lesson = ref(2)
const progress = computed(() => Math.round((lessons.filter((l) => l.done).length / lessons.length) * 100))

const lessonAnchors = [0, { fromEnd: 360 }, { proportion: 0.5 }, '100%'] as const
const lessonCode = `<MSupportingPane resizable :anchors="[...lessonAnchors]" class="h-full p-4">
  <template #main>
    <div
      class="relative mb-4 flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-tertiary"
    >
      <MIcon name="play_circle" :size="64" class="text-on-primary" />
      <span class="absolute end-3 bottom-3 rounded-md bg-scrim/60 px-2 py-0.5 text-label-medium text-on-primary">
        {{ lessons[lesson]!.min }}:00
      </span>
    </div>
    <MChip class="mb-2">Lesson {{ lesson + 1 }} of {{ lessons.length }}</MChip>
    <h2 class="mb-2 text-headline-small text-on-surface">{{ lessons[lesson]!.title }}</h2>
    <p class="text-body-large text-on-surface-variant">
      How to pick the right navigation for each screen size, and swap it without losing the user's place.
      We go from a bottom bar on phones to a rail on tablets, and look at what changes in landscape.
    </p>
  </template>
  <template #supporting>
    <div class="rounded-2xl bg-surface-container p-2">
      <div class="px-3 pt-2 pb-3">
        <p class="mb-2 text-title-medium text-on-surface">Up next</p>
        <MProgressBar :value="progress" />
        <p class="mt-1 text-label-medium text-on-surface-variant">{{ progress }}% complete</p>
      </div>
      <div
        v-for="(l, i) in lessons"
        :key="l.title"
        class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors"
        :class="i === lesson ? 'bg-secondary-container' : 'hover:bg-surface-container-high'"
        @click="lesson = i"
      >
        <MIcon
          :name="l.done ? 'check_circle' : i === lesson ? 'play_circle' : 'radio_button_unchecked'"
          :class="l.done ? 'text-primary' : 'text-on-surface-variant'"
        />
        <span class="min-w-0 flex-1 truncate text-body-medium text-on-surface">{{ l.title }}</span>
        <span class="text-label-small text-on-surface-variant">{{ l.min }} min</span>
      </div>
    </div>
  </template>
</MSupportingPane>`

// Shop with a cart sheet
const product = { name: 'Trail running shoe', price: 129, colors: ['Moss', 'Sand', 'Night'] }
const color = ref('Moss')
const cart = ref([
  { name: 'Merino running socks', qty: 2, price: 18 },
  { name: 'Water bottle 600 ml', qty: 1, price: 24 },
])
const cartOpen = ref(false)
const cartMode = ref<'sheet' | 'levitate' | 'resizable'>('sheet')
const cartCount = computed(() => cart.value.reduce((n, i) => n + i.qty, 0))
const subtotal = computed(() => cart.value.reduce((n, i) => n + i.qty * i.price, 0))
function addToCart() {
  const name = `${product.name} · ${color.value}`
  const line = cart.value.find((i) => i.name === name)
  if (line) line.qty++
  else cart.value.push({ name, qty: 1, price: product.price })
}

const shopCode = `<div class="mb-3 flex gap-2">
  <MChip clickable :selected="cartMode === 'sheet'" @click="cartMode = 'sheet'">Sheet</MChip>
  <MChip clickable :selected="cartMode === 'levitate'" @click="cartMode = 'levitate'">Levitate</MChip>
  <MChip clickable :selected="cartMode === 'resizable'" @click="cartMode = 'resizable'">Resizable</MChip>
</div>
<MSupportingPane
  v-model:open="cartOpen"
  :single-pane="cartMode === 'sheet' ? 'sheet' : 'levitate'"
  sheet-title="Your cart"
  v-bind="cartMode === 'resizable' ? { levitateResize: 'bottom', supportingLevitateWhen: 'always', levitateAlign: 'bottom', levitateWidth: '100%', levitateHeight: '50%' } : {}"
  class="h-full p-4"
>
  <template #main="{ twoPane }">
    <div class="mb-4 flex aspect-[4/3] items-center justify-center rounded-2xl bg-secondary-container">
      <MIcon name="steps" :size="72" class="text-on-secondary-container" />
    </div>
    <p class="text-label-large text-primary">New season</p>
    <h2 class="mb-1 text-headline-small text-on-surface">{{ product.name }}</h2>
    <p class="mb-4 text-title-large text-on-surface">\${{ product.price }}</p>
    <div class="mb-4 flex flex-wrap gap-2">
      <MChip clickable v-for="c in product.colors" :key="c" :selected="c === color" @click="color = c">{{ c }}</MChip>
    </div>
    <div class="flex flex-wrap gap-2">
      <MButton icon="add_shopping_cart" @click="addToCart">Add to cart</MButton>
      <MButton v-if="!twoPane || cartMode === 'resizable'" variant="tonal" icon="shopping_cart" @click="cartOpen = true">
        View cart ({{ cartCount }})
      </MButton>
    </div>
  </template>
  <template #supporting="{ twoPane, levitated }">
    <div :class="levitated ? 'p-4' : twoPane ? 'rounded-2xl bg-surface-container p-4' : 'pb-4'">
      <div v-if="twoPane || levitated" class="mb-3 flex items-center">
        <p class="flex-1 text-title-medium text-on-surface">Your cart</p>
        <MIconButton v-if="levitated" icon="close" label="Close" @click="cartOpen = false" />
      </div>
      <div v-for="i in cart" :key="i.name" class="flex items-center gap-3 py-2">
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-highest">
          <MIcon name="inventory_2" :size="20" class="text-on-surface-variant" />
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-body-medium text-on-surface">{{ i.name }}</p>
          <p class="text-body-small text-on-surface-variant">{{ i.qty }} × \${{ i.price }}</p>
        </div>
        <MIconButton icon="remove" size="xs" label="Remove one" @click="i.qty > 1 ? i.qty-- : cart.splice(cart.indexOf(i), 1)" />
      </div>
      <MDivider class="my-3" />
      <div class="mb-4 flex items-center justify-between">
        <span class="text-body-large text-on-surface-variant">Subtotal</span>
        <span class="text-title-medium tabular-nums text-on-surface">\${{ subtotal }}</span>
      </div>
      <MButton class="w-full" :disabled="!cart.length">Checkout</MButton>
    </div>
  </template>
</MSupportingPane>`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSupportingPane</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3's supporting pane layout: main content plus a narrower pane that supports it, like related
        videos next to a player, a cart next to a product or comments next to a document. With room for two panes
        (840px and up) the supporting pane sits beside the main one; on smaller screens it moves under it, or into
        a bottom sheet with <code>single-pane="sheet"</code>. It measures its own width, not the window's.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Lesson with up next"
      description="A course player. On Desktop the lesson list sits beside the video; on Phone it flows under the lesson, and the whole page scrolls as one column. Pick a lesson to play it. With resizable, drag the handle between the panes to widen the lesson list, or hide it to watch the video alone. Its anchors are Compose's kinds: 360px from the end and half the width, positions of the handle measured from the start."
      :code="lessonCode"
      :script="`import { computed, ref } from 'vue'
import { MSupportingPane, MIcon, MChip, MProgressBar } from '@m3ui-vue/m3ui-vue'

// Course lesson
const lessons = [
  { title: 'Why adaptive layouts', min: 6, done: true },
  { title: 'Window size classes', min: 9, done: true },
  { title: 'Navigation that adapts', min: 12, done: false },
  { title: 'List-detail in practice', min: 14, done: false },
  { title: 'Supporting panes', min: 8, done: false },
  { title: 'Foldables and large screens', min: 11, done: false },
]
const lesson = ref(2)
const progress = computed(() => Math.round((lessons.filter((l) => l.done).length / lessons.length) * 100))`"
    >
      <AdaptiveFrame height="540px" initial="desktop">
        <MSupportingPane resizable :anchors="[...lessonAnchors]" class="h-full p-4">
          <template #main>
            <div
              class="relative mb-4 flex aspect-video items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-tertiary"
            >
              <MIcon name="play_circle" :size="64" class="text-on-primary" />
              <span class="absolute end-3 bottom-3 rounded-md bg-scrim/60 px-2 py-0.5 text-label-medium text-on-primary">
                {{ lessons[lesson]!.min }}:00
              </span>
            </div>
            <MChip class="mb-2">Lesson {{ lesson + 1 }} of {{ lessons.length }}</MChip>
            <h2 class="mb-2 text-headline-small text-on-surface">{{ lessons[lesson]!.title }}</h2>
            <p class="text-body-large text-on-surface-variant">
              How to pick the right navigation for each screen size, and swap it without losing the user's place.
              We go from a bottom bar on phones to a rail on tablets, and look at what changes in landscape.
            </p>
          </template>
          <template #supporting>
            <div class="rounded-2xl bg-surface-container p-2">
              <div class="px-3 pt-2 pb-3">
                <p class="mb-2 text-title-medium text-on-surface">Up next</p>
                <MProgressBar :value="progress" />
                <p class="mt-1 text-label-medium text-on-surface-variant">{{ progress }}% complete</p>
              </div>
              <div
                v-for="(l, i) in lessons"
                :key="l.title"
                class="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors"
                :class="i === lesson ? 'bg-secondary-container' : 'hover:bg-surface-container-high'"
                @click="lesson = i"
              >
                <MIcon
                  :name="l.done ? 'check_circle' : i === lesson ? 'play_circle' : 'radio_button_unchecked'"
                  :class="l.done ? 'text-primary' : 'text-on-surface-variant'"
                />
                <span class="min-w-0 flex-1 truncate text-body-medium text-on-surface">{{ l.title }}</span>
                <span class="text-label-small text-on-surface-variant">{{ l.min }} min</span>
              </div>
            </div>
          </template>
        </MSupportingPane>
      </AdaptiveFrame>
    </ComponentDemo>

    <ComponentDemo
      title="Product with a cart sheet"
      description="A shop page. On Desktop the cart is always visible beside the product; on Phone it moves into a bottom sheet behind a View cart button, so the product gets the whole screen. With Levitate the cart floats over the product instead (single-pane='levitate'), over a scrim that dismisses it, like Escape does. Resizable docks it to the bottom (levitate-resize='bottom'): drag the handle at its top to resize it, or click it to go expanded, collapsed and back; it floats on Desktop too (supporting-levitate-when='always')."
      :code="shopCode"
      :script="`import { computed, ref } from 'vue'
import { MSupportingPane, MIcon, MIconButton, MButton, MChip, MDivider } from '@m3ui-vue/m3ui-vue'

// Shop with a cart sheet
const product = { name: 'Trail running shoe', price: 129, colors: ['Moss', 'Sand', 'Night'] }
const color = ref('Moss')
const cart = ref([
  { name: 'Merino running socks', qty: 2, price: 18 },
  { name: 'Water bottle 600 ml', qty: 1, price: 24 },
])
const cartOpen = ref(false)
const cartMode = ref<'sheet' | 'levitate' | 'resizable'>('sheet')
const cartCount = computed(() => cart.value.reduce((n, i) => n + i.qty, 0))
const subtotal = computed(() => cart.value.reduce((n, i) => n + i.qty * i.price, 0))
function addToCart() {
  const name = \`\${product.name} · \${color.value}\`
  const line = cart.value.find((i) => i.name === name)
  if (line) line.qty++
  else cart.value.push({ name, qty: 1, price: product.price })
}`"
    >
      <div class="mb-3 flex gap-2">
        <MChip clickable :selected="cartMode === 'sheet'" @click="cartMode = 'sheet'">Sheet</MChip>
        <MChip clickable :selected="cartMode === 'levitate'" @click="cartMode = 'levitate'">Levitate</MChip>
        <MChip clickable :selected="cartMode === 'resizable'" @click="cartMode = 'resizable'">Resizable</MChip>
      </div>
      <AdaptiveFrame height="520px" initial="phone">
        <MSupportingPane
          v-model:open="cartOpen"
          :single-pane="cartMode === 'sheet' ? 'sheet' : 'levitate'"
          sheet-title="Your cart"
          v-bind="cartMode === 'resizable' ? { levitateResize: 'bottom', supportingLevitateWhen: 'always', levitateAlign: 'bottom', levitateWidth: '100%', levitateHeight: '50%' } : {}"
          class="h-full p-4"
        >
          <template #main="{ twoPane }">
            <div class="mb-4 flex aspect-[4/3] items-center justify-center rounded-2xl bg-secondary-container">
              <MIcon name="steps" :size="72" class="text-on-secondary-container" />
            </div>
            <p class="text-label-large text-primary">New season</p>
            <h2 class="mb-1 text-headline-small text-on-surface">{{ product.name }}</h2>
            <p class="mb-4 text-title-large text-on-surface">${{ product.price }}</p>
            <div class="mb-4 flex flex-wrap gap-2">
              <MChip clickable v-for="c in product.colors" :key="c" :selected="c === color" @click="color = c">{{ c }}</MChip>
            </div>
            <div class="flex flex-wrap gap-2">
              <MButton icon="add_shopping_cart" @click="addToCart">Add to cart</MButton>
              <MButton v-if="!twoPane || cartMode === 'resizable'" variant="tonal" icon="shopping_cart" @click="cartOpen = true">
                View cart ({{ cartCount }})
              </MButton>
            </div>
          </template>
          <template #supporting="{ twoPane, levitated }">
            <div :class="levitated ? 'p-4' : twoPane ? 'rounded-2xl bg-surface-container p-4' : 'pb-4'">
              <div v-if="twoPane || levitated" class="mb-3 flex items-center">
                <p class="flex-1 text-title-medium text-on-surface">Your cart</p>
                <MIconButton v-if="levitated" icon="close" label="Close" @click="cartOpen = false" />
              </div>
              <div v-for="i in cart" :key="i.name" class="flex items-center gap-3 py-2">
                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-highest">
                  <MIcon name="inventory_2" :size="20" class="text-on-surface-variant" />
                </div>
                <div class="min-w-0 flex-1">
                  <p class="truncate text-body-medium text-on-surface">{{ i.name }}</p>
                  <p class="text-body-small text-on-surface-variant">{{ i.qty }} × ${{ i.price }}</p>
                </div>
                <MIconButton icon="remove" size="xs" label="Remove one" @click="i.qty > 1 ? i.qty-- : cart.splice(cart.indexOf(i), 1)" />
              </div>
              <MDivider class="my-3" />
              <div class="mb-4 flex items-center justify-between">
                <span class="text-body-large text-on-surface-variant">Subtotal</span>
                <span class="text-title-medium tabular-nums text-on-surface">${{ subtotal }}</span>
              </div>
              <MButton class="w-full" :disabled="!cart.length">Checkout</MButton>
            </div>
          </template>
        </MSupportingPane>
      </AdaptiveFrame>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="spProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="spEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="spSlots" />

    <ComponentPager current="MSupportingPane" />
  </div>
</template>
