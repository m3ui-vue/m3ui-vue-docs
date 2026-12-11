<script setup lang="ts">
import { ref } from 'vue'
import { MLabel, MIconButton, MChip } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// A draggable knob: the label follows it while it's dragged
const knob = ref(40)
const track = ref<HTMLElement>()
let dragging = false
function moveTo(e: PointerEvent) {
  const r = track.value!.getBoundingClientRect()
  knob.value = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)))
}
function onDown(e: PointerEvent) {
  dragging = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  moveTo(e)
}
function onMove(e: PointerEvent) {
  if (dragging) moveTo(e)
}
function onUp() {
  dragging = false
}

const labelProps: PropDef[] = [
  { name: 'text', type: 'string', description: "The label's text, in a plain tooltip (inverse surface, bodySmall), as Compose's samples draw it" },
  { name: 'persistent', type: 'boolean', default: 'false', description: "Compose's isPersistent: the label always shows, anchored to the content. Without it, it shows only while the content is pressed (or dragged from a press) or a mouse hovers it" },
]

const labelExposed: PropDef[] = [
  { name: 'reposition()', type: '() => void', description: 'Places the label against its content again, for content that moved without a scroll or a resize (while pressed it follows the content every frame on its own)' },
  { name: 'isVisible', type: 'boolean', description: 'Whether the label shows' },
]

const labelSlots: SlotDef[] = [
  { name: '#default', description: 'The content the label is anchored to' },
  { name: '#label', description: "The label itself, drawn as is (Compose's label); without it, text in a plain tooltip" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MLabel</h1>
      <p class="mb-4 text-body-large text-on-surface-variant">
        Appends a label to its content, after Compose's experimental <code>Label</code>. The label is placed like a plain
        tooltip (above, or below when there's no room) and shows while the content is pressed, dragged or hovered, or
        always with <code>persistent</code>.
      </p>
    </PageHeader>
    <p class="mb-8 text-body-medium text-on-surface-variant">
      Unlike MTooltip it has no delay, doesn't show on keyboard focus, isn't interactive (clicks go through it) and
      doesn't animate. Compose's samples use it on a slider thumb, to show the value while it's dragged.
    </p>

    <ComponentDemo
      title="On press, drag or hover"
      description="Press and hold the button (or hover it with a mouse): the label shows at once and stays until the press ends."
      :code="`<MLabel text=&quot;Recording&quot;>
  <MIconButton icon=&quot;mic&quot; label=&quot;Record&quot; variant=&quot;tonal&quot; />
</MLabel>`"
      :script="`import { MLabel, MIconButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <MLabel text="Recording">
        <MIconButton icon="mic" label="Record" variant="tonal" />
      </MLabel>
    </ComponentDemo>

    <ComponentDemo
      title="Following a dragged thumb"
      description="A drag that starts on the content keeps the label up even when the pointer leaves it; the label follows the content while pressed."
      :code="`<div class=&quot;w-full max-w-sm px-4 py-8&quot;>
  <div ref=&quot;track&quot; class=&quot;relative h-1 rounded-full bg-secondary-container&quot;>
    <MLabel
      :text=&quot;String(value)&quot;
      class=&quot;absolute top-1/2 -translate-x-1/2 -translate-y-1/2 touch-none&quot;
      :style=&quot;{ left: value + '%' }&quot;
    >
      <span
        class=&quot;block h-11 w-1 cursor-grab rounded-full bg-primary&quot;
        @pointerdown=&quot;onDown&quot;
        @pointermove=&quot;onMove&quot;
        @pointerup=&quot;onUp&quot;
        @pointercancel=&quot;onUp&quot;
      />
    </MLabel>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MLabel } from '@m3ui-vue/m3ui-vue'

// A draggable knob: the label follows it while it's dragged
const value = ref(40)
const track = ref<HTMLElement>()
let dragging = false
function moveTo(e: PointerEvent) {
  const r = track.value!.getBoundingClientRect()
  value.value = Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)))
}
function onDown(e: PointerEvent) {
  dragging = true
  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  moveTo(e)
}
function onMove(e: PointerEvent) {
  if (dragging) moveTo(e)
}
function onUp() {
  dragging = false
}`"
    >
      <div class="w-full max-w-sm px-4 py-8">
        <div ref="track" class="relative h-1 rounded-full bg-secondary-container">
          <MLabel
            :text="String(knob)"
            class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 touch-none"
            :style="{ left: knob + '%' }"
          >
            <span
              class="block h-11 w-1 cursor-grab rounded-full bg-primary"
              @pointerdown="onDown"
              @pointermove="onMove"
              @pointerup="onUp"
              @pointercancel="onUp"
            />
          </MLabel>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Persistent, with custom content"
      description="persistent keeps the label up; #label draws anything in its place."
      :code="`<div class=&quot;pt-8&quot;>
  <MLabel persistent>
    <MChip>Inbox</MChip>
    <template #label>
      <span class=&quot;rounded-full bg-primary px-2 py-0.5 text-label-small text-on-primary&quot;>12 new</span>
    </template>
  </MLabel>
</div>`"
      :script="`import { MLabel, MChip } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="pt-8">
        <MLabel persistent>
          <MChip>Inbox</MChip>
          <template #label>
            <span class="rounded-full bg-primary px-2 py-0.5 text-label-small text-on-primary">12 new</span>
          </template>
        </MLabel>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="labelProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed</h3>
    <PropsTable :props="labelExposed" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="labelSlots" />

    <ComponentPager current="MLabel" />
  </div>
</template>
