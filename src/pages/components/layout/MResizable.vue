<script setup lang="ts">
import { ref } from 'vue'
import { MResizable, MIcon } from '@m3ui-vue/m3ui-vue'
import type { ResizableEvent } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const resizableProps: PropDef[] = [
  { name: 'modelValue', type: '{ width: number; height: number }', description: 'The size in px (v-model). Or use v-model:width / v-model:height; with none it starts at its natural size and keeps what it is resized to' },
  { name: 'width', type: 'number', description: 'The width in px (v-model:width)' },
  { name: 'height', type: 'number', description: 'The height in px (v-model:height)' },
  { name: 'x', type: 'number', description: 'The left offset in px (v-model:x), written as left: give the box position: absolute. A handle on the left side moves it' },
  { name: 'y', type: 'number', description: 'The top offset in px (v-model:y), written as top. The top handles move it' },
  { name: 'handles', type: "ResizeHandle[]", default: "['end', 'bottom', 'bottom-end']", description: "Which edges and corners get a handle: 'top', 'bottom', 'start', 'end', 'top-start', 'top-end', 'bottom-start', 'bottom-end'. start/end follow the page's direction (end is on the left right to left)" },
  { name: 'minWidth', type: 'number', default: '48', description: 'Smallest width, px' },
  { name: 'maxWidth', type: 'number', description: 'Largest width, px' },
  { name: 'minHeight', type: 'number', default: '48', description: 'Smallest height, px' },
  { name: 'maxHeight', type: 'number', description: 'Largest height, px' },
  { name: 'aspectRatio', type: 'number | boolean', default: 'false', description: 'Width / height to keep, or true to keep the ratio it has when a resize starts. Without one, holding Shift while dragging keeps it' },
  { name: 'step', type: 'number', description: 'Snap the size to multiples of this many px (a grid)' },
  { name: 'keyStep', type: 'number', description: 'Px per arrow key press on a focused handle (Shift: five times as far). Defaults to step, or 10' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No handles: the box keeps its size' },
  { name: 'showHandles', type: "'always' | 'hover'", default: "'hover'", description: 'Show the handles all the time, or only while the pointer is over the box or a handle has focus. Always shown on touch screens' },
]

const resizableEvents: EventDef[] = [
  { name: 'update:modelValue', payload: '{ width, height }', description: 'The size changed (v-model)' },
  { name: 'update:width', payload: 'number', description: 'The width changed' },
  { name: 'update:height', payload: 'number', description: 'The height changed' },
  { name: 'update:x', payload: 'number', description: 'A handle on the left side moved the left edge (only with v-model:x)' },
  { name: 'update:y', payload: 'number', description: 'A top handle moved the top edge (only with v-model:y)' },
  { name: 'resize-start', payload: 'ResizableEvent', description: "A drag or a key press started resizing: { width, height, x, y, handle, source: 'pointer' | 'keyboard' }. Without v-model:x / v-model:y, x and y say how far the left / top edge has moved since the start" },
  { name: 'resize', payload: 'ResizableEvent', description: 'The size changed during the resize' },
  { name: 'resize-end', payload: 'ResizableEvent', description: 'The resize ended; cancelled is true when Escape put the size back' },
]

const resizableSlots: SlotDef[] = [
  { name: 'default', description: 'The content' },
  { name: 'handle', scope: '{ handle, resizing, active }', description: 'Draw a handle yourself. It goes inside the handle\'s 24px hit area, which keeps the pointer, keyboard and ARIA behavior. resizing: this handle is being dragged; active: any is' },
]

// Resizable card
const card = ref({ width: 320, height: 180 })
const cardCode = `<template>
  <MResizable v-model="size" class="rounded-xl bg-surface-container-high">
    <div class="flex h-full flex-col gap-2 overflow-hidden p-4">
      <h4 class="text-title-medium">Notes</h4>
      <p class="text-body-medium text-on-surface-variant">
        Drag the end edge, the bottom edge or the corner.
      </p>
      <p class="mt-auto text-label-medium text-on-surface-variant">
        {{ Math.round(size.width) }} × {{ Math.round(size.height) }}
      </p>
    </div>
  </MResizable>
</template>`
const cardScript = `import { ref } from 'vue'
import { MResizable } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 320, height: 180 })`

// Aspect-locked image
const photo = ref({ width: 288, height: 180 })
const photoCode = `<template>
  <MResizable
    v-model="size"
    aspect-ratio
    :handles="['bottom-end']"
    :min-width="160"
    :max-width="560"
    show-handles="always"
  >
    <img
      src="https://picsum.photos/seed/m3ui-resizable/960/600"
      alt="A landscape"
      class="size-full rounded-xl object-cover"
      draggable="false"
    />
  </MResizable>
</template>`
const photoScript = `import { ref } from 'vue'
import { MResizable } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 288, height: 180 })`

// All eight handles, moving the box
const free = ref({ width: 200, height: 120 })
const freeX = ref(120)
const freeY = ref(60)
const freeCode = `<template>
  <div class="relative h-80 overflow-hidden rounded-xl bg-surface-container-low">
    <MResizable
      v-model="size"
      v-model:x="x"
      v-model:y="y"
      :handles="['top', 'bottom', 'start', 'end', 'top-start', 'top-end', 'bottom-start', 'bottom-end']"
      :max-width="400"
      :max-height="260"
      show-handles="always"
      class="absolute rounded-lg bg-primary-container text-on-primary-container"
    >
      <div class="grid h-full place-items-center text-label-large">
        {{ Math.round(size.width) }} × {{ Math.round(size.height) }}
      </div>
    </MResizable>
  </div>
</template>`
const freeScript = `import { ref } from 'vue'
import { MResizable } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 200, height: 120 })
const x = ref(120)
const y = ref(60)`

// Custom handle
const panel = ref({ width: 300, height: 160 })
const customCode = `<template>
  <MResizable v-model="size" :handles="['end', 'bottom-end']" show-handles="always" class="rounded-xl border border-outline-variant">
    <div class="h-full overflow-hidden p-4 text-body-medium">A panel with its own grips.</div>
    <template #handle="{ handle, resizing }">
      <span
        class="grid size-6 place-items-center rounded-full text-primary transition-colors"
        :class="resizing ? 'bg-primary text-on-primary' : 'bg-primary-container'"
      >
        <MIcon :name="handle === 'end' ? 'drag_indicator' : 'open_in_full'" :size="16" />
      </span>
    </template>
  </MResizable>
</template>`
const customScript = `import { ref } from 'vue'
import { MResizable, MIcon } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 300, height: 160 })`

// Limits and a grid
const grid = ref({ width: 240, height: 144 })
const lastEvent = ref('')
function onEnd(e: ResizableEvent) {
  lastEvent.value = e.cancelled ? 'Cancelled' : `Ended at ${e.width} × ${e.height} (${e.source})`
}
const gridCode = `<template>
  <MResizable
    v-model="size"
    :min-width="96"
    :max-width="480"
    :min-height="48"
    :max-height="240"
    :step="24"
    class="rounded-lg bg-secondary-container text-on-secondary-container"
    @resize-end="onEnd"
  >
    <div class="grid h-full place-items-center text-label-large">
      {{ size.width }} × {{ size.height }}
    </div>
  </MResizable>
  <p class="mt-4 text-body-small">{{ last }}</p>
</template>`
const gridScript = `import { ref } from 'vue'
import { MResizable } from '@m3ui-vue/m3ui-vue'
import type { ResizableEvent } from '@m3ui-vue/m3ui-vue'

const size = ref({ width: 240, height: 144 })
const last = ref('')
function onEnd(e: ResizableEvent) {
  last.value = e.cancelled ? 'Cancelled' : \`Ended at \${e.width} × \${e.height} (\${e.source})\`
}`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MResizable</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Wraps content in a box people resize by handles on any of its edges and corners. Not a Material 3 component
        (a plus), built from M3 pieces: a small pill in on-surface-variant like the bottom sheet's drag handle, a
        state layer on hover and press, and the focus ring. Each handle is a 24px hit area centered on its edge, so
        it's easy to grab with a finger even though it looks thin. Hold Shift while dragging to keep the aspect
        ratio, press Escape to put the size back. From the keyboard, Tab to a handle and use the arrow keys (Shift
        for five times as far), or Home and End for the minimum and maximum. Edge handles are WAI-ARIA window
        splitters whose value is the width or height; corners announce the new size. start and end follow the
        page's direction.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Resizable card"
      description="The default handles: the end edge, the bottom edge and the corner between them, shown while the pointer is over the card."
      :code="cardCode"
      :script="cardScript"
    >
      <div class="min-h-56">
        <MResizable v-model="card" class="rounded-xl bg-surface-container-high">
          <div class="flex h-full flex-col gap-2 overflow-hidden p-4">
            <h4 class="text-title-medium">Notes</h4>
            <p class="text-body-medium text-on-surface-variant">Drag the end edge, the bottom edge or the corner.</p>
            <p class="mt-auto text-label-medium text-on-surface-variant">
              {{ Math.round(card.width) }} × {{ Math.round(card.height) }}
            </p>
          </div>
        </MResizable>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Aspect-locked image"
      description="aspect-ratio (true keeps the ratio it starts with, or pass a number) with a single corner handle, always shown, between 160 and 560px wide."
      :code="photoCode"
      :script="photoScript"
    >
      <div class="min-h-[360px]">
        <MResizable
          v-model="photo"
          aspect-ratio
          :handles="['bottom-end']"
          :min-width="160"
          :max-width="560"
          show-handles="always"
        >
          <img
            src="https://picsum.photos/seed/m3ui-resizable/960/600"
            alt="A landscape"
            class="size-full rounded-xl object-cover"
            draggable="false"
          />
        </MResizable>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="All eight handles"
      description="With v-model:x and v-model:y on an absolutely positioned box, the start and top handles move it, so the opposite edge stays put."
      :code="freeCode"
      :script="freeScript"
    >
      <div class="relative h-80 w-full overflow-hidden rounded-xl bg-surface-container-low">
        <MResizable
          v-model="free"
          v-model:x="freeX"
          v-model:y="freeY"
          :handles="['top', 'bottom', 'start', 'end', 'top-start', 'top-end', 'bottom-start', 'bottom-end']"
          :max-width="400"
          :max-height="260"
          show-handles="always"
          class="absolute rounded-lg bg-primary-container text-on-primary-container"
        >
          <div class="grid h-full place-items-center text-label-large">
            {{ Math.round(free.width) }} × {{ Math.round(free.height) }}
          </div>
        </MResizable>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom handle"
      description="The #handle slot draws your own grip; the hit area around it keeps the dragging, keys and ARIA."
      :code="customCode"
      :script="customScript"
    >
      <div class="min-h-48">
        <MResizable v-model="panel" :handles="['end', 'bottom-end']" show-handles="always" class="rounded-xl border border-outline-variant">
          <div class="h-full overflow-hidden p-4 text-body-medium">A panel with its own grips.</div>
          <template #handle="{ handle, resizing }">
            <span
              class="grid size-6 place-items-center rounded-full text-primary transition-colors"
              :class="resizing ? 'bg-primary text-on-primary' : 'bg-primary-container'"
            >
              <MIcon :name="handle === 'end' ? 'drag_indicator' : 'open_in_full'" :size="16" />
            </span>
          </template>
        </MResizable>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Limits and a grid"
      description="min/max width and height, and step snapping the size to a 24px grid. Press Escape mid-drag to cancel; resize-end says how it ended."
      :code="gridCode"
      :script="gridScript"
    >
      <div class="min-h-72">
        <MResizable
          v-model="grid"
          :min-width="96"
          :max-width="480"
          :min-height="48"
          :max-height="240"
          :step="24"
          class="rounded-lg bg-secondary-container text-on-secondary-container"
          @resize-end="onEnd"
        >
          <div class="grid h-full place-items-center text-label-large">{{ grid.width }} × {{ grid.height }}</div>
        </MResizable>
        <p class="mt-4 text-body-small text-on-surface-variant">{{ lastEvent }}</p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="resizableProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="resizableEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="resizableSlots" />

    <ComponentPager current="MResizable" />
  </div>
</template>
