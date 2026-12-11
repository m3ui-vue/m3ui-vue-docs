<script setup lang="ts">
import { computed, ref } from 'vue'
import { MVirtualGrid, MCard, MButton, MIcon, MSearchField, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const props: PropDef[] = [
  { name: 'items', type: 'T[]', description: 'All the items; only the rows on screen (plus overscan) are rendered' },
  { name: 'itemKey', type: 'string | ((item, index) => string | number)', default: "'id'", description: "Each item's key (also what v-model holds with selectable)" },
  { name: 'columns', type: 'number', description: 'A fixed number of columns. Without it, columns come from minItemWidth' },
  { name: 'minItemWidth', type: 'number', default: '160', description: "Responsive columns: as many cells at least this wide (px) as fit the grid's own width (not the window's), updated as it resizes" },
  { name: 'gap', type: 'number', default: '8', description: 'Space between cells, both ways (px)' },
  { name: 'itemHeight', type: 'number', description: 'A fixed row height (px)' },
  { name: 'aspectRatio', type: 'number', description: 'Rows as tall as a column is wide divided by this (width / height: 1 = square, 4/3 = landscape)' },
  { name: 'estimatedItemHeight', type: 'number', default: '160', description: 'With neither itemHeight nor aspectRatio, rows are measured (each as tall as its tallest cell): the guess until a row is rendered' },
  { name: 'overscan', type: 'number', default: '3', description: 'Rows rendered beyond each edge of the view' },
  { name: 'endThreshold', type: 'number', default: '3', description: 'How many rows before the end end-reached fires' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'More items are loading: shows #loading (a spinner) after the rows' },
  { name: 'selectable', type: 'boolean', default: 'false', description: 'Cells can be selected: click or Space toggles one, Shift+click or Shift+arrows extend from the last one toggled' },
  { name: 'modelValue', type: '(string | number)[]', description: 'The selected keys (v-model)' },
  { name: 'selectionIndicator', type: 'boolean', default: 'true', description: "With selectable, a check badge on selected cells' start corner. Turn it off to draw your own from the slot's selected" },
  { name: 'label', type: 'string', description: "The grid's accessible name" },
]
const events: EventDef[] = [
  { name: 'end-reached', payload: '', description: 'The last rows came into view (once per length of items): load more' },
  { name: 'update:modelValue', payload: '(string | number)[]', description: 'The selected keys changed — powers v-model' },
]
const slots: SlotDef[] = [
  { name: '#default', scope: '{ item, index, row, column, selected, focused, toggle }', description: 'One cell. Clicks on buttons, links, inputs or [data-grid-action] inside it don’t select' },
  { name: '#empty', description: "No items (and not loading); defaults to the locale's “No results”" },
  { name: '#loading', description: 'After the rows while loading; defaults to a spinner' },
  { name: '#footer', description: 'After the rows (and the loading indicator)' },
]
const types: TypeDef[] = [
  {
    name: 'Template ref',
    fields: [
      { name: 'scrollToIndex(index, options?)', type: "(index: number, options?: { align?: 'start' | 'center' | 'end' | 'auto', behavior?: ScrollBehavior }) => void", required: true, description: "Scrolls the item's row into view (align defaults to start)" },
      { name: 'focusIndex(index)', type: '(index: number) => Promise<void>', required: true, description: 'Moves keyboard focus to a cell, rendering and scrolling it into view first' },
    ],
  },
]

// 10,000 photos
const photos = Array.from({ length: 10_000 }, (_, i) => ({ id: i, hue: (i * 37) % 360, light: 45 + ((i * 13) % 25) }))
const gallery = ref<InstanceType<typeof MVirtualGrid>>()

// Icons
const ICONS = [
  'home', 'search', 'settings', 'favorite', 'star', 'delete', 'add', 'close', 'menu', 'check', 'edit', 'share',
  'download', 'upload', 'cloud', 'folder', 'description', 'image', 'photo_camera', 'videocam', 'mic', 'music_note',
  'play_arrow', 'pause', 'stop', 'skip_next', 'skip_previous', 'volume_up', 'notifications', 'mail', 'chat',
  'call', 'person', 'group', 'account_circle', 'lock', 'lock_open', 'key', 'visibility', 'visibility_off',
  'shopping_cart', 'store', 'payments', 'credit_card', 'receipt', 'local_shipping', 'flight', 'train',
  'directions_car', 'directions_bike', 'map', 'place', 'explore', 'public', 'language', 'translate', 'schedule',
  'alarm', 'calendar_month', 'event', 'today', 'timer', 'hourglass_empty', 'bolt', 'wb_sunny', 'dark_mode',
  'light_mode', 'water_drop', 'eco', 'pets', 'restaurant', 'local_cafe', 'cake', 'sports_soccer', 'fitness_center',
  'school', 'work', 'build', 'code', 'terminal', 'bug_report', 'memory', 'dns', 'storage', 'wifi', 'bluetooth',
  'battery_full', 'smartphone', 'laptop', 'desktop_windows', 'keyboard', 'mouse', 'print', 'tv', 'headphones',
  'palette', 'brush', 'format_paint', 'content_cut', 'content_copy', 'content_paste', 'undo', 'redo', 'save',
  'refresh', 'sync', 'history', 'bookmark', 'label', 'flag', 'push_pin', 'attach_file', 'link', 'qr_code',
  'help', 'info', 'warning', 'error', 'report', 'thumb_up', 'thumb_down', 'mood', 'sentiment_satisfied', 'celebration',
]
const query = ref('')
const icons = computed(() => {
  const q = query.value.trim().toLowerCase().replace(/\s+/g, '_')
  return ICONS.filter((name) => name.includes(q)).map((name) => ({ id: name }))
})

// Products with infinite loading
const ADJ = ['Classic', 'Organic', 'Handmade', 'Vintage', 'Compact', 'Deluxe', 'Everyday', 'Pocket']
const NOUN = ['tote bag', 'coffee mug', 'desk lamp', 'notebook', 'backpack', 'water bottle', 'scarf', 'plant pot']
const makeProducts = (from: number, n: number) =>
  Array.from({ length: n }, (_, k) => {
    const i = from + k
    return {
      id: i,
      name: ADJ[i % ADJ.length] + ' ' + NOUN[(i * 3) % NOUN.length],
      price: 9 + ((i * 7) % 90),
      hue: (i * 53) % 360,
      blurb: i % 3 === 0 ? 'Long description that takes a few more lines, so this row is measured taller than the rest.' : '',
    }
  })
const products = ref(makeProducts(0, 24))
const loadingProducts = ref(false)
function loadMore() {
  if (loadingProducts.value || products.value.length >= 240) return
  loadingProducts.value = true
  setTimeout(() => {
    products.value = [...products.value, ...makeProducts(products.value.length, 24)]
    loadingProducts.value = false
  }, 900)
}

// Keyboard + selection
const files = Array.from({ length: 500 }, (_, i) => ({ id: 'f' + i, name: 'IMG_' + String(1000 + i) + '.jpg', hue: (i * 29) % 360 }))
const picked = ref<(string | number)[]>([])
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MVirtualGrid</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A grid for very large collections (photo galleries, icon pickers, product grids, file managers) that only
        renders the rows on screen, on the same row engine as <code>MVirtualList</code>. Columns are fixed or fit
        the grid's own width; rows are a fixed height, follow an aspect ratio, or are measured. It's a keyboard
        navigable ARIA grid with optional selection, and <code>end-reached</code> tells you when to load more. Give it a
        height: it scrolls itself. Not an M3 component: a plus built from M3 pieces.
      </p>
    </PageHeader>

    <ComponentDemo
      title="10,000 photos"
      description="Square tiles (aspectRatio 1) at least 120px wide, as many columns as fit: resize the window. Only the rows on screen are in the DOM."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; @click=&quot;gallery?.scrollToIndex(5000, { align: 'center', behavior: 'smooth' })&quot;>Go to photo 5,000</MButton>
    <MButton variant=&quot;tonal&quot; size=&quot;sm&quot; @click=&quot;gallery?.scrollToIndex(0)&quot;>Top</MButton>
  </div>
  <MVirtualGrid ref=&quot;gallery&quot; :items=&quot;photos&quot; :min-item-width=&quot;120&quot; :aspect-ratio=&quot;1&quot; :gap=&quot;4&quot; label=&quot;Photos&quot; class=&quot;h-96 rounded-xl&quot;>
    <template #default=&quot;{ item, index }&quot;>
      <div
        class=&quot;flex size-full items-end rounded-md p-2 text-label-small text-white&quot;
        :style=&quot;{ background: 'linear-gradient(135deg, hsl(' + item.hue + ' 60% ' + item.light + '%), hsl(' + (item.hue + 40) + ' 70% 30%))' }&quot;
      >
        {{ index + 1 }}
      </div>
    </template>
  </MVirtualGrid>
</div>`"
      :script="`import { ref } from 'vue'
import { MVirtualGrid, MButton } from '@m3ui-vue/m3ui-vue'

const photos = Array.from({ length: 10_000 }, (_, i) => ({ id: i, hue: (i * 37) % 360, light: 45 + ((i * 13) % 25) }))
const gallery = ref<InstanceType<typeof MVirtualGrid>>()`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" size="sm" @click="gallery?.scrollToIndex(5000, { align: 'center', behavior: 'smooth' })">Go to photo 5,000</MButton>
          <MButton variant="tonal" size="sm" @click="gallery?.scrollToIndex(0)">Top</MButton>
        </div>
        <MVirtualGrid ref="gallery" :items="photos" :min-item-width="120" :aspect-ratio="1" :gap="4" label="Photos" class="h-96 rounded-xl">
          <template #default="{ item, index }">
            <div
              class="flex size-full items-end rounded-md p-2 text-label-small text-white"
              :style="{ background: 'linear-gradient(135deg, hsl(' + item.hue + ' 60% ' + item.light + '%), hsl(' + (item.hue + 40) + ' 70% 30%))' }"
            >
              {{ index + 1 }}
            </div>
          </template>
        </MVirtualGrid>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Icon picker with search"
      description="Responsive columns (minItemWidth 96) and a fixed itemHeight. Filtering just replaces items; #empty shows when nothing matches."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-xl overflow-hidden p-3&quot;>
  <MSearchField v-model=&quot;query&quot; placeholder=&quot;Search icons&quot; class=&quot;mb-3&quot; />
  <MVirtualGrid :items=&quot;icons&quot; :min-item-width=&quot;96&quot; :item-height=&quot;88&quot; :gap=&quot;4&quot; label=&quot;Icons&quot; class=&quot;h-72&quot;>
    <template #default=&quot;{ item }&quot;>
      <div class=&quot;flex size-full flex-col items-center justify-center gap-2 rounded-md hover:bg-on-surface/8&quot;>
        <MIcon :name=&quot;item.id&quot; :size=&quot;28&quot; />
        <span class=&quot;max-w-full truncate px-1 text-label-small text-on-surface-variant&quot;>{{ item.id }}</span>
      </div>
    </template>
    <template #empty>No icon matches “{{ query }}”</template>
  </MVirtualGrid>
</MCard>`"
      :script="`import { computed, ref } from 'vue'
import { MVirtualGrid, MCard, MIcon, MSearchField } from '@m3ui-vue/m3ui-vue'

const ICONS = ['home', 'search', 'settings', 'favorite', 'star', 'delete', /* … */]
const query = ref('')
const icons = computed(() => {
  const q = query.value.trim().toLowerCase().replace(/\\s+/g, '_')
  return ICONS.filter((name) => name.includes(q)).map((name) => ({ id: name }))
})`"
    >
      <MCard variant="outlined" class="w-full max-w-xl overflow-hidden p-3">
        <MSearchField v-model="query" placeholder="Search icons" class="mb-3" />
        <MVirtualGrid :items="icons" :min-item-width="96" :item-height="88" :gap="4" label="Icons" class="h-72">
          <template #default="{ item }">
            <div class="flex size-full flex-col items-center justify-center gap-2 rounded-md hover:bg-on-surface/8">
              <MIcon :name="item.id" :size="28" />
              <span class="max-w-full truncate px-1 text-label-small text-on-surface-variant">{{ item.id }}</span>
            </div>
          </template>
          <template #empty>No icon matches “{{ query }}”</template>
        </MVirtualGrid>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Product cards with infinite loading"
      description="No itemHeight or aspectRatio: each row is measured, as tall as its tallest card. end-reached loads 24 more (up to 240) while loading shows the spinner."
      :code="`<MVirtualGrid
  :items=&quot;products&quot;
  :min-item-width=&quot;200&quot;
  :gap=&quot;12&quot;
  :estimated-item-height=&quot;260&quot;
  :loading=&quot;loading&quot;
  label=&quot;Products&quot;
  class=&quot;h-[28rem] w-full&quot;
  @end-reached=&quot;loadMore&quot;
>
  <template #default=&quot;{ item }&quot;>
    <MCard variant=&quot;filled&quot; class=&quot;h-full overflow-hidden&quot;>
      <div class=&quot;aspect-[4/3]&quot; :style=&quot;{ background: 'hsl(' + item.hue + ' 45% 70%)' }&quot; />
      <div class=&quot;p-3&quot;>
        <div class=&quot;text-title-small&quot;>{{ item.name }}</div>
        <div class=&quot;text-label-large text-primary&quot;>\${{ item.price }}</div>
        <p v-if=&quot;item.blurb&quot; class=&quot;mt-1 text-body-small text-on-surface-variant&quot;>{{ item.blurb }}</p>
      </div>
    </MCard>
  </template>
  <template #loading>
    <div class=&quot;flex justify-center py-4&quot;><MLoadingIndicator /></div>
  </template>
</MVirtualGrid>`"
      :script="`import { ref } from 'vue'
import { MVirtualGrid, MCard, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const ADJ = ['Classic', 'Organic', 'Handmade', 'Vintage', 'Compact', 'Deluxe', 'Everyday', 'Pocket']
const NOUN = ['tote bag', 'coffee mug', 'desk lamp', 'notebook', 'backpack', 'water bottle', 'scarf', 'plant pot']
const makeProducts = (from: number, n: number) =>
  Array.from({ length: n }, (_, k) => {
    const i = from + k
    return {
      id: i,
      name: ADJ[i % ADJ.length] + ' ' + NOUN[(i * 3) % NOUN.length],
      price: 9 + ((i * 7) % 90),
      hue: (i * 53) % 360,
      blurb: i % 3 === 0 ? 'Long description that takes a few more lines, so this row is measured taller than the rest.' : '',
    }
  })
const products = ref(makeProducts(0, 24))
const loading = ref(false)
function loadMore() {
  if (loading.value || products.value.length >= 240) return
  loading.value = true
  setTimeout(() => {
    products.value = [...products.value, ...makeProducts(products.value.length, 24)]
    loading.value = false
  }, 900)
}`"
    >
      <MVirtualGrid
        :items="products"
        :min-item-width="200"
        :gap="12"
        :estimated-item-height="260"
        :loading="loadingProducts"
        label="Products"
        class="h-[28rem] w-full"
        @end-reached="loadMore"
      >
        <template #default="{ item }">
          <MCard variant="filled" class="h-full overflow-hidden">
            <div class="aspect-[4/3]" :style="{ background: 'hsl(' + item.hue + ' 45% 70%)' }" />
            <div class="p-3">
              <div class="text-title-small">{{ item.name }}</div>
              <div class="text-label-large text-primary">${{ item.price }}</div>
              <p v-if="item.blurb" class="mt-1 text-body-small text-on-surface-variant">{{ item.blurb }}</p>
            </div>
          </MCard>
        </template>
        <template #loading>
          <div class="flex justify-center py-4"><MLoadingIndicator /></div>
        </template>
      </MVirtualGrid>
    </ComponentDemo>

    <ComponentDemo
      title="Keyboard and selection"
      description="Tab into the grid, then arrows (left/right run on across rows), PageUp/PageDown, Home/End, Ctrl+Home/End: the focused cell is scrolled into view even when it wasn't rendered. Click or Space toggles a file; Shift+click or Shift+arrows extend the selection."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex items-center gap-2&quot;>
    <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ picked.length }} selected</span>
    <MButton v-if=&quot;picked.length&quot; variant=&quot;text&quot; size=&quot;sm&quot; @click=&quot;picked = []&quot;>Clear</MButton>
  </div>
  <MVirtualGrid
    v-model=&quot;picked&quot;
    :items=&quot;files&quot;
    :columns=&quot;5&quot;
    :aspect-ratio=&quot;4 / 3&quot;
    selectable
    label=&quot;Files&quot;
    class=&quot;h-80&quot;
  >
    <template #default=&quot;{ item, selected }&quot;>
      <div
        class=&quot;flex size-full flex-col overflow-hidden rounded-md border transition-colors&quot;
        :class=&quot;selected ? 'border-primary bg-primary-container text-on-primary-container' : 'border-outline-variant'&quot;
      >
        <div class=&quot;min-h-0 flex-1&quot; :style=&quot;{ background: 'hsl(' + item.hue + ' 40% 75%)' }&quot; />
        <div class=&quot;truncate px-2 py-1 text-label-small&quot;>{{ item.name }}</div>
      </div>
    </template>
  </MVirtualGrid>
</div>`"
      :script="`import { ref } from 'vue'
import { MVirtualGrid, MButton } from '@m3ui-vue/m3ui-vue'

const files = Array.from({ length: 500 }, (_, i) => ({ id: 'f' + i, name: 'IMG_' + String(1000 + i) + '.jpg', hue: (i * 29) % 360 }))
const picked = ref<(string | number)[]>([])`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex items-center gap-2">
          <span class="text-body-medium text-on-surface-variant">{{ picked.length }} selected</span>
          <MButton v-if="picked.length" variant="text" size="sm" @click="picked = []">Clear</MButton>
        </div>
        <MVirtualGrid
          v-model="picked"
          :items="files"
          :columns="5"
          :aspect-ratio="4 / 3"
          selectable
          label="Files"
          class="h-80"
        >
          <template #default="{ item, selected }">
            <div
              class="flex size-full flex-col overflow-hidden rounded-md border transition-colors"
              :class="selected ? 'border-primary bg-primary-container text-on-primary-container' : 'border-outline-variant'"
            >
              <div class="min-h-0 flex-1" :style="{ background: 'hsl(' + item.hue + ' 40% 75%)' }" />
              <div class="truncate px-2 py-1 text-label-small">{{ item.name }}</div>
            </div>
          </template>
        </MVirtualGrid>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <ComponentPager current="MVirtualGrid" />
  </div>
</template>
