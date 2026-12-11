<script setup lang="ts">
import { ref } from 'vue'
import { MSelectionBox, MIcon, MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const selectionBoxProps: PropDef[] = [
  { name: 'modelValue', type: 'string[]', default: '[]', description: 'Selected item keys (v-model), updated live while dragging' },
  { name: 'mode', type: "'intersect' | 'contain'", default: "'intersect'", description: "'intersect': items the rectangle touches are selected. 'contain': only items fully inside it" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Turns selection off: the gesture, item clicks and the shortcuts' },
  { name: 'threshold', type: 'number', default: '4', description: 'Screen px a mouse or pen has to move before a press becomes a rectangle, so a click stays a click' },
  { name: 'autoScroll', type: 'boolean', default: 'true', description: 'Scrolls the scroll container (the box itself if it scrolls, else its nearest scrolling ancestor or the page) while dragging near its edge' },
  { name: 'itemSelector', type: 'string', default: "'[data-selection-key]'", description: "CSS selector of the selectable items. An item's key is its data-selection-key, else its id, else its index among the items" },
  { name: 'clickToSelect', type: 'boolean', default: 'true', description: 'Clicking an item selects it: Ctrl/Cmd toggles it, Shift selects the range from the last clicked item. Buttons, links and fields inside an item keep their own clicks' },
  { name: 'touch', type: 'boolean', default: 'true', description: 'Holding a finger still on empty space (~450ms) starts a rectangle; a swipe still scrolls. Off: touch never selects by dragging' },
  { name: 'canStart', type: '(e: PointerEvent) => boolean', description: 'Whether a press may start a rectangle. Default: not on an item, a form control or a link' },
  { name: 'label', type: 'string', description: 'Accessible name of the box (a focusable group)' },
]

const selectionBoxEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string[]', description: 'The selected keys, live while dragging — powers v-model' },
  { name: 'selection-start', payload: 'PointerEvent', description: 'A rectangle started (past the threshold, or after the long press on touch)' },
  { name: 'selection-end', payload: 'string[]', description: 'The rectangle was released, with the resulting selection' },
  { name: 'selection-cancel', payload: 'string[]', description: 'Escape cancelled the rectangle, with the selection it restored' },
]

const selectionBoxSlots: SlotDef[] = [
  { name: 'default', description: 'The content. Receives { isSelected(key), selected, selecting }: a check for one key, the selected keys, and whether a rectangle is being dragged' },
  { name: 'rect', description: 'Draws the rectangle yourself, filling a box positioned over the dragged area. Receives { rect } ({ x, y, width, height } in the box\'s content space)' },
]

const files = [
  { id: 'f1', name: 'Budget.xlsx', icon: 'table_chart' },
  { id: 'f2', name: 'Roadmap.pdf', icon: 'picture_as_pdf' },
  { id: 'f3', name: 'Logo.svg', icon: 'image' },
  { id: 'f4', name: 'Notes.md', icon: 'description' },
  { id: 'f5', name: 'Invoice.pdf', icon: 'picture_as_pdf' },
  { id: 'f6', name: 'Photos', icon: 'folder' },
  { id: 'f7', name: 'Demo.mp4', icon: 'movie' },
  { id: 'f8', name: 'Backup.zip', icon: 'folder_zip' },
]
const fileSel = ref<string[]>([])
const containSel = ref<string[]>([])
const customSel = ref<string[]>([])
const scrollSel = ref<string[]>([])
const rows = Array.from({ length: 40 }, (_, i) => ({ id: `r${i + 1}`, title: `Message ${i + 1}` }))
const dots = Array.from({ length: 48 }, (_, i) => `d${i}`)
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSelectionBox</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Marquee ("rubber band") selection over any content: drag a rectangle on empty space and every item it touches
        is selected, live as you drag, like a file manager. Items are elements carrying <code>data-selection-key</code>.
        Shift adds to the selection, Ctrl/Cmd toggles, Escape while dragging restores what was selected before, and
        dragging near the edge of a scrolling area scrolls it. On touch a swipe still scrolls: hold a finger still on
        empty space to start the rectangle. With the box focused, Ctrl/Cmd+A selects everything and Escape clears.
        Not an M3 component (a plus): the rectangle uses M3's primary color and extra-small corners.
      </p>
    </PageHeader>

    <ComponentDemo
      title="File Grid"
      description="Drag on the background between the cards. Click a card to select it, Ctrl/Cmd+click to toggle, Shift+click for a range. The default slot's isSelected(key) styles the selected cards."
      :code="`<MSelectionBox v-model=&quot;selected&quot; label=&quot;Files&quot; class=&quot;rounded-xl bg-surface-container-low p-4&quot;>
  <template #default=&quot;{ isSelected }&quot;>
    <div class=&quot;grid grid-cols-2 gap-4 sm:grid-cols-4&quot;>
      <div
        v-for=&quot;f in files&quot;
        :key=&quot;f.id&quot;
        :data-selection-key=&quot;f.id&quot;
        class=&quot;flex cursor-default flex-col items-center gap-2 rounded-md p-3 transition-colors&quot;
        :class=&quot;isSelected(f.id) ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-highest text-on-surface'&quot;
      >
        <MIcon :name=&quot;f.icon&quot; :size=&quot;36&quot; />
        <span class=&quot;text-label-large&quot;>{{ f.name }}</span>
      </div>
    </div>
  </template>
</MSelectionBox>
<p class=&quot;mt-3 text-body-medium text-on-surface-variant&quot;>{{ selected.length }} selected</p>`"
      :script="`import { ref } from 'vue'
import { MSelectionBox, MIcon } from '@m3ui-vue/m3ui-vue'

const files = [
  { id: 'f1', name: 'Budget.xlsx', icon: 'table_chart' },
  { id: 'f2', name: 'Roadmap.pdf', icon: 'picture_as_pdf' },
  // …
]
const selected = ref<string[]>([])`"
    >
      <div class="w-full">
        <MSelectionBox v-model="fileSel" label="Files" class="rounded-xl bg-surface-container-low p-4">
          <template #default="{ isSelected }">
            <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div
                v-for="f in files"
                :key="f.id"
                :data-selection-key="f.id"
                class="flex cursor-default flex-col items-center gap-2 rounded-md p-3 transition-colors"
                :class="isSelected(f.id) ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-highest text-on-surface'"
              >
                <MIcon :name="f.icon" :size="36" />
                <span class="text-label-large">{{ f.name }}</span>
              </div>
            </div>
          </template>
        </MSelectionBox>
        <p class="mt-3 text-body-medium text-on-surface-variant">{{ fileSel.length }} selected</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Contain Mode"
      description="mode=&quot;contain&quot; only selects items entirely inside the rectangle, useful when items are dense and a loose sweep would catch too many."
      :code="`<MSelectionBox v-model=&quot;selected&quot; mode=&quot;contain&quot; class=&quot;rounded-xl bg-surface-container-low p-6&quot;>
  <template #default=&quot;{ isSelected }&quot;>
    <div class=&quot;grid grid-cols-8 gap-3&quot;>
      <div
        v-for=&quot;d in dots&quot;
        :key=&quot;d&quot;
        :data-selection-key=&quot;d&quot;
        class=&quot;size-6 rounded-full transition-colors&quot;
        :class=&quot;isSelected(d) ? 'bg-primary' : 'bg-outline-variant'&quot;
      />
    </div>
  </template>
</MSelectionBox>`"
      :script="`import { ref } from 'vue'
import { MSelectionBox } from '@m3ui-vue/m3ui-vue'

const dots = Array.from({ length: 48 }, (_, i) => \`d\${i}\`)
const selected = ref<string[]>([])`"
    >
      <div class="w-full">
        <MSelectionBox v-model="containSel" mode="contain" class="rounded-xl bg-surface-container-low p-6">
          <template #default="{ isSelected }">
            <div class="grid grid-cols-8 gap-3">
              <div
                v-for="d in dots"
                :key="d"
                :data-selection-key="d"
                class="size-6 rounded-full transition-colors"
                :class="isSelected(d) ? 'bg-primary' : 'bg-outline-variant'"
              />
            </div>
          </template>
        </MSelectionBox>
        <p class="mt-3 text-body-medium text-on-surface-variant">{{ containSel.length }} selected</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Rectangle"
      description="The rect slot draws the rectangle yourself; it fills a box over the dragged area and receives its size."
      :code="`<MSelectionBox v-model=&quot;selected&quot; class=&quot;rounded-xl bg-surface-container-low p-4&quot;>
  <template #default=&quot;{ isSelected }&quot;>
    <div class=&quot;flex flex-wrap gap-3&quot;>
      <div
        v-for=&quot;f in files&quot;
        :key=&quot;f.id&quot;
        :data-selection-key=&quot;f.id&quot;
        class=&quot;rounded-full px-4 py-2 text-label-large transition-colors&quot;
        :class=&quot;isSelected(f.id) ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-highest'&quot;
      >
        {{ f.name }}
      </div>
    </div>
  </template>
  <template #rect=&quot;{ rect }&quot;>
    <div class=&quot;relative size-full rounded-md border-2 border-dashed border-tertiary bg-tertiary/12&quot;>
      <span class=&quot;absolute -top-6 start-0 rounded-xs bg-tertiary px-1.5 text-label-small text-on-tertiary&quot;>
        {{ Math.round(rect.width) }} × {{ Math.round(rect.height) }}
      </span>
    </div>
  </template>
</MSelectionBox>`"
      :script="`import { ref } from 'vue'
import { MSelectionBox } from '@m3ui-vue/m3ui-vue'

const files = [/* … */]
const selected = ref<string[]>([])`"
    >
      <div class="w-full">
        <MSelectionBox v-model="customSel" class="rounded-xl bg-surface-container-low p-4 pt-8">
          <template #default="{ isSelected }">
            <div class="flex flex-wrap gap-3">
              <div
                v-for="f in files"
                :key="f.id"
                :data-selection-key="f.id"
                class="rounded-full px-4 py-2 text-label-large transition-colors"
                :class="isSelected(f.id) ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-highest text-on-surface'"
              >
                {{ f.name }}
              </div>
            </div>
          </template>
          <template #rect="{ rect }">
            <div class="relative size-full rounded-md border-2 border-dashed border-tertiary bg-tertiary/12">
              <span class="absolute -top-6 start-0 rounded-xs bg-tertiary px-1.5 text-label-small text-on-tertiary">
                {{ Math.round(rect.width) }} × {{ Math.round(rect.height) }}
              </span>
            </div>
          </template>
        </MSelectionBox>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Inside a Scrolling Area"
      description="When the box scrolls, the rectangle lives in its content and follows the scroll: drag toward the top or bottom edge and it scrolls by itself, faster the closer you get. Rows are full width, so this list starts the drag from the gutter on the side."
      :code="`<div class=&quot;flex items-center gap-2&quot;>
  <MButton variant=&quot;text&quot; :disabled=&quot;!selected.length&quot; @click=&quot;selected = []&quot;>Clear</MButton>
  <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ selected.length }} selected</span>
</div>
<MSelectionBox
  v-model=&quot;selected&quot;
  label=&quot;Messages&quot;
  class=&quot;h-72 overflow-y-auto rounded-xl border border-outline-variant py-2 pe-12 ps-2&quot;
>
  <template #default=&quot;{ isSelected }&quot;>
    <div
      v-for=&quot;r in rows&quot;
      :key=&quot;r.id&quot;
      :data-selection-key=&quot;r.id&quot;
      class=&quot;mb-1 flex items-center gap-3 rounded-md px-3 py-2 transition-colors&quot;
      :class=&quot;isSelected(r.id) ? 'bg-secondary-container text-on-secondary-container' : 'hover:bg-on-surface/8'&quot;
    >
      <MIcon :name=&quot;isSelected(r.id) ? 'check_circle' : 'mail'&quot; :size=&quot;20&quot; />
      <span class=&quot;text-body-large&quot;>{{ r.title }}</span>
    </div>
  </template>
</MSelectionBox>`"
      :script="`import { ref } from 'vue'
import { MSelectionBox, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const rows = Array.from({ length: 40 }, (_, i) => ({ id: \`r\${i + 1}\`, title: \`Message \${i + 1}\` }))
const selected = ref<string[]>([])`"
    >
      <div class="w-full">
        <div class="mb-2 flex items-center gap-2">
          <MButton variant="text" :disabled="!scrollSel.length" @click="scrollSel = []">Clear</MButton>
          <span class="text-body-medium text-on-surface-variant">{{ scrollSel.length }} selected</span>
        </div>
        <MSelectionBox
          v-model="scrollSel"
          label="Messages"
          class="h-72 overflow-y-auto rounded-xl border border-outline-variant py-2 pe-12 ps-2"
        >
          <template #default="{ isSelected }">
            <div
              v-for="r in rows"
              :key="r.id"
              :data-selection-key="r.id"
              class="mb-1 flex items-center gap-3 rounded-md px-3 py-2 transition-colors"
              :class="isSelected(r.id) ? 'bg-secondary-container text-on-secondary-container' : 'hover:bg-on-surface/8'"
            >
              <MIcon :name="isSelected(r.id) ? 'check_circle' : 'mail'" :size="20" />
              <span class="text-body-large">{{ r.title }}</span>
            </div>
          </template>
        </MSelectionBox>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="selectionBoxProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="selectionBoxEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="selectionBoxSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed</h3>
    <p class="mb-6 text-body-medium text-on-surface-variant">
      Through a template ref: <code>selectAll()</code>, <code>clear()</code>, and <code>cancel()</code> (stops a running
      rectangle and restores the selection it started from).
    </p>

    <ComponentPager current="MSelectionBox" />
  </div>
</template>
