<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MIconButton, MTransformBox, MZoomable, useUndo } from '@m3ui-vue/m3ui-vue'
import type { TransformBoxValue, TransformEvent } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// Stickers on a photo
const photo = 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=1200&h=900&fit=crop&q=80'
const stickers = ref([
  { id: 'hat', emoji: '🎩', box: { x: 40, y: 64, width: 72, height: 72, rotation: -12 } as TransformBoxValue },
  { id: 'party', emoji: '🎉', box: { x: 180, y: 130, width: 80, height: 80, rotation: 15 } as TransformBoxValue },
])
const sticker = ref<string | null>('hat')
const others = (id: string) => stickers.value.filter((s) => s.id !== id).map((s) => s.box)

// A slide editor
interface Block { id: number; text: string; class: string; box: TransformBoxValue }
const blocks = ref<Block[]>([
  { id: 1, text: 'Q3 review', class: 'bg-primary-container text-on-primary-container text-title-large', box: { x: 24, y: 48, width: 170, height: 64, rotation: 0 } },
  { id: 2, text: '+18%', class: 'bg-tertiary-container text-on-tertiary-container text-headline-small', box: { x: 120, y: 160, width: 110, height: 88, rotation: 0 } },
])
const block = ref<number | null>(2)
const rest = (id: number) => blocks.value.filter((b) => b.id !== id).map((b) => b.box)
function duplicate(b: Block) {
  const id = Math.max(...blocks.value.map((x) => x.id)) + 1
  blocks.value.push({ ...b, id, box: { ...b.box, x: b.box.x + 16, y: b.box.y + 16 } })
  block.value = id
}
const removeBlock = (id: number) => (blocks.value = blocks.value.filter((b) => b.id !== id))

// Undo, one step per gesture
const arrow = ref<TransformBoxValue>({ x: 60, y: 70, width: 150, height: 100, rotation: 0 })
const undone = useUndo({ keyboard: false })
function remember(e: TransformEvent) {
  if (e.cancelled) return
  const { start, value } = e
  undone.run({ do: () => { arrow.value = value }, undo: () => { arrow.value = start } })
}

// On a grid
const desks = ref<TransformBoxValue[]>([
  { x: 24, y: 24, width: 96, height: 48, rotation: 0 },
  { x: 144, y: 96, width: 72, height: 96, rotation: 0 },
])
const desk = ref(-1)

// Inside something zoomed
const note = ref<TransformBoxValue>({ x: 60, y: 60, width: 160, height: 110, rotation: -6 })

const props: PropDef[] = [
  { name: 'modelValue', type: 'TransformBoxValue', description: 'The box (v-model): { x, y, width, height, rotation }, plus flipX / flipY. In px of the parent: x and y are the top-left corner before turning, rotation is in degrees around the center' },
  { name: 'active', type: 'boolean', description: 'Selected (v-model:active): it shows its frame and handles, and a finger can drag it. Without it the box keeps track by itself' },
  { name: 'movable', type: 'boolean', default: 'true', description: 'It can be moved' },
  { name: 'resizable', type: 'boolean', default: 'true', description: 'It can be resized' },
  { name: 'rotatable', type: 'boolean', default: 'true', description: 'It can be rotated' },
  { name: 'flippable', type: 'boolean', default: 'false', description: 'H and V mirror the content, and so does dragging a handle past the opposite side' },
  { name: 'handles', type: 'TransformHandle[]', default: 'all eight', description: 'Which sides and corners have a handle: \'top\', \'right\', \'bottom\', \'left\', \'top-left\', \'top-right\', \'bottom-right\', \'bottom-left\'' },
  { name: 'rotateHandle', type: '\'top\' | \'bottom\' | \'none\'', default: '\'top\'', description: 'Where the rotation handle sits' },
  { name: 'aspectRatio', type: 'number | boolean', default: 'false', description: 'Width / height to keep, or true to keep the ratio it has. Otherwise Shift keeps it while dragging' },
  { name: 'minWidth', type: 'number', default: '16', description: 'Smallest width' },
  { name: 'maxWidth', type: 'number', description: 'Largest width' },
  { name: 'minHeight', type: 'number', default: '16', description: 'Smallest height' },
  { name: 'maxHeight', type: 'number', description: 'Largest height' },
  { name: 'bounds', type: '\'parent\' | { x, y, width, height } | null', default: 'null', description: 'Keeps the whole box, as turned, inside its parent or a rectangle' },
  { name: 'grid', type: 'number', default: '0', description: 'Move and resize in steps of this many px' },
  { name: 'snapTo', type: 'TransformBoxValue[]', default: '[]', description: 'Other boxes whose sides and centers it lines up with, drawing the line. bounds counts too' },
  { name: 'snapThreshold', type: 'number', default: '6', description: 'How near a line catches it, in px on screen' },
  { name: 'rotationSnap', type: 'number', default: '45', description: 'Angles that catch the rotation, every so many degrees; 0 is off' },
  { name: 'rotationSnapTolerance', type: 'number', default: '4', description: 'How near one of those angles catches it, in degrees' },
  { name: 'keyStep', type: 'number', description: 'Px an arrow key moves or resizes (default: grid, or 1). Shift: ten times as far' },
  { name: 'scale', type: 'number', description: 'The zoom of whatever it is inside of, so handles keep their size on screen' },
  { name: 'badge', type: 'boolean', default: 'true', description: 'Shows the size, position or angle next to the box during a gesture' },
  { name: 'label', type: 'string', description: 'Accessible name' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Only shows the content, in place' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'TransformBoxValue', description: 'The box changed' },
  { name: 'update:active', payload: 'boolean', description: 'It was pressed, or left (a press elsewhere in its parent, or Escape)' },
  { name: 'transform-start', payload: 'TransformEvent', description: 'A gesture or a key started changing it: { value, start, action, handle?, source }, where action is \'move\', \'resize\', \'rotate\', \'pinch\' or \'flip\'' },
  { name: 'transform', payload: 'TransformEvent', description: 'It changed' },
  { name: 'transform-end', payload: 'TransformEvent', description: 'It ended; start is what undo goes back to, and cancelled is true when Escape put it back' },
  { name: 'delete', description: 'Delete or Backspace on the active box' },
]
const slots: SlotDef[] = [
  { name: 'default', scope: '{ value, active, action }', description: 'The content, filling the box. action is what is going on, or null' },
  { name: 'badge', scope: '{ value, action }', description: 'What the badge shows during a gesture' },
  { name: 'toolbar', scope: '{ value }', description: 'Actions under the active box, upright and at their own size, hidden during a gesture' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTransformBox</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A box to move, resize and rotate whatever you put in it, as in a design tool. A turned box resizes with its
        opposite corner still, and it snaps to other boxes, to angles or to a grid. Mouse, touch with two fingers, and
        keyboard. Its parent must be positioned (class relative). For a panel that only changes size, use MResizable.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Stickers on a photo"
      description="Press a sticker and drag it, pull its corners, turn it from the round handle or just outside a corner. On a phone, use two fingers. They stay inside the photo and stick to each other's sides and centers."
      :code="`<div class=&quot;relative h-80 w-full max-w-lg overflow-hidden rounded-xl&quot;>
  <img :src=&quot;photo&quot; alt=&quot;A tabby cat lying on a sofa&quot; class=&quot;size-full object-cover&quot; />
  <MTransformBox
    v-for=&quot;s in stickers&quot;
    :key=&quot;s.id&quot;
    v-model=&quot;s.box&quot;
    :active=&quot;sticker === s.id&quot;
    aspect-ratio
    bounds=&quot;parent&quot;
    :min-width=&quot;40&quot;
    :snap-to=&quot;others(s.id)&quot;
    :label=&quot;\`Sticker \${s.emoji}\`&quot;
    @update:active=&quot;(on: boolean) => (sticker = on ? s.id : sticker === s.id ? null : sticker)&quot;
  >
    <svg viewBox=&quot;0 0 100 100&quot; class=&quot;size-full&quot; aria-hidden=&quot;true&quot;>
      <text x=&quot;50&quot; y=&quot;54&quot; font-size=&quot;84&quot; text-anchor=&quot;middle&quot; dominant-baseline=&quot;central&quot;>{{ s.emoji }}</text>
    </svg>
  </MTransformBox>
</div>`"
      :script="`import { ref } from 'vue'
import { MTransformBox } from '@m3ui-vue/m3ui-vue'
import type { TransformBoxValue } from '@m3ui-vue/m3ui-vue'

const photo = 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=1200&amp;h=900&amp;fit=crop&amp;q=80'
const stickers = ref([
  { id: 'hat', emoji: '🎩', box: { x: 40, y: 64, width: 72, height: 72, rotation: -12 } as TransformBoxValue },
  { id: 'party', emoji: '🎉', box: { x: 180, y: 130, width: 80, height: 80, rotation: 15 } as TransformBoxValue },
])
const sticker = ref<string | null>('hat')
const others = (id: string) => stickers.value.filter((s) => s.id !== id).map((s) => s.box)`"
    >
      <div class="relative h-80 w-full max-w-lg overflow-hidden rounded-xl">
        <img :src="photo" alt="A tabby cat lying on a sofa" class="size-full object-cover" />
        <MTransformBox
          v-for="s in stickers"
          :key="s.id"
          v-model="s.box"
          :active="sticker === s.id"
          aspect-ratio
          bounds="parent"
          :min-width="40"
          :snap-to="others(s.id)"
          :label="`Sticker ${s.emoji}`"
          @update:active="(on: boolean) => (sticker = on ? s.id : sticker === s.id ? null : sticker)"
        >
          <svg viewBox="0 0 100 100" class="size-full" aria-hidden="true">
            <text x="50" y="54" font-size="84" text-anchor="middle" dominant-baseline="central">{{ s.emoji }}</text>
          </svg>
        </MTransformBox>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A slide editor"
      description="Blocks line up with each other and with the middle of the slide. Hold Shift for a straight move or 15° steps, Alt to resize from the center, Ctrl to stop snapping. The toolbar slot sits under the active block."
      :code="`<div class=&quot;relative h-96 w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest&quot;>
  <MTransformBox
    v-for=&quot;b in blocks&quot;
    :key=&quot;b.id&quot;
    v-model=&quot;b.box&quot;
    :active=&quot;block === b.id&quot;
    bounds=&quot;parent&quot;
    :min-width=&quot;60&quot;
    :min-height=&quot;40&quot;
    :snap-to=&quot;rest(b.id)&quot;
    :label=&quot;b.text&quot;
    @update:active=&quot;(on: boolean) => (block = on ? b.id : block === b.id ? null : block)&quot;
    @delete=&quot;removeBlock(b.id)&quot;
  >
    <div class=&quot;flex size-full items-center justify-center overflow-hidden rounded-lg&quot; :class=&quot;b.class&quot;>{{ b.text }}</div>
    <template #toolbar>
      <div class=&quot;flex rounded-full bg-surface-container-high px-1 shadow-elevation-2&quot;>
        <MIconButton icon=&quot;content_copy&quot; label=&quot;Duplicate&quot; size=&quot;xs&quot; @click=&quot;duplicate(b)&quot; />
        <MIconButton icon=&quot;delete&quot; label=&quot;Delete&quot; size=&quot;xs&quot; @click=&quot;removeBlock(b.id)&quot; />
      </div>
    </template>
  </MTransformBox>
</div>`"
      :script="`import { ref } from 'vue'
import { MIconButton, MTransformBox } from '@m3ui-vue/m3ui-vue'
import type { TransformBoxValue } from '@m3ui-vue/m3ui-vue'

interface Block { id: number; text: string; class: string; box: TransformBoxValue }
const blocks = ref<Block[]>([
  { id: 1, text: 'Q3 review', class: 'bg-primary-container text-on-primary-container text-title-large', box: { x: 24, y: 48, width: 170, height: 64, rotation: 0 } },
  { id: 2, text: '+18%', class: 'bg-tertiary-container text-on-tertiary-container text-headline-small', box: { x: 120, y: 160, width: 110, height: 88, rotation: 0 } },
])
const block = ref<number | null>(2)
const rest = (id: number) => blocks.value.filter((b) => b.id !== id).map((b) => b.box)
function duplicate(b: Block) {
  const id = Math.max(...blocks.value.map((x) => x.id)) + 1
  blocks.value.push({ ...b, id, box: { ...b.box, x: b.box.x + 16, y: b.box.y + 16 } })
  block.value = id
}
const removeBlock = (id: number) => (blocks.value = blocks.value.filter((b) => b.id !== id))`"
    >
      <div class="relative h-96 w-full overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest">
        <MTransformBox
          v-for="b in blocks"
          :key="b.id"
          v-model="b.box"
          :active="block === b.id"
          bounds="parent"
          :min-width="60"
          :min-height="40"
          :snap-to="rest(b.id)"
          :label="b.text"
          @update:active="(on: boolean) => (block = on ? b.id : block === b.id ? null : block)"
          @delete="removeBlock(b.id)"
        >
          <div class="flex size-full items-center justify-center overflow-hidden rounded-lg" :class="b.class">{{ b.text }}</div>
          <template #toolbar>
            <div class="flex rounded-full bg-surface-container-high px-1 shadow-elevation-2">
              <MIconButton icon="content_copy" label="Duplicate" size="xs" @click="duplicate(b)" />
              <MIconButton icon="delete" label="Delete" size="xs" @click="removeBlock(b.id)" />
            </div>
          </template>
        </MTransformBox>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Undo, one step per gesture"
      description="transform-end carries where the box started, so a whole drag (or a held arrow key) is one step. With flippable, H and V mirror the content, and so does pulling a side past the opposite one."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex items-center gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;undo&quot; :disabled=&quot;!undone.canUndo.value&quot; @click=&quot;undone.undo()&quot;>Undo</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;redo&quot; :disabled=&quot;!undone.canRedo.value&quot; @click=&quot;undone.redo()&quot;>Redo</MButton>
  </div>
  <div class=&quot;relative h-72 w-full overflow-hidden rounded-xl bg-surface-container-low&quot;>
    <MTransformBox v-model=&quot;arrow&quot; flippable bounds=&quot;parent&quot; label=&quot;Arrow&quot; @transform-end=&quot;remember&quot;>
      <svg viewBox=&quot;0 0 150 100&quot; preserveAspectRatio=&quot;none&quot; class=&quot;size-full text-tertiary&quot; aria-hidden=&quot;true&quot;>
        <path d=&quot;M0 35h85V5l65 45-65 45V65H0z&quot; fill=&quot;currentColor&quot; />
      </svg>
    </MTransformBox>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MTransformBox, useUndo } from '@m3ui-vue/m3ui-vue'
import type { TransformBoxValue, TransformEvent } from '@m3ui-vue/m3ui-vue'

const arrow = ref<TransformBoxValue>({ x: 60, y: 70, width: 150, height: 100, rotation: 0 })
const undone = useUndo({ keyboard: false })
function remember(e: TransformEvent) {
  if (e.cancelled) return
  const { start, value } = e
  undone.run({ do: () => { arrow.value = value }, undo: () => { arrow.value = start } })
}`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex items-center gap-2">
          <MButton variant="tonal" icon="undo" :disabled="!undone.canUndo.value" @click="undone.undo()">Undo</MButton>
          <MButton variant="tonal" icon="redo" :disabled="!undone.canRedo.value" @click="undone.redo()">Redo</MButton>
        </div>
        <div class="relative h-72 w-full overflow-hidden rounded-xl bg-surface-container-low">
          <MTransformBox v-model="arrow" flippable bounds="parent" label="Arrow" @transform-end="remember">
            <svg viewBox="0 0 150 100" preserveAspectRatio="none" class="size-full text-tertiary" aria-hidden="true">
              <path d="M0 35h85V5l65 45-65 45V65H0z" fill="currentColor" />
            </svg>
          </MTransformBox>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="On a grid"
      description="Sides land on every 24 px, and so do arrow keys. Desks don't turn here (rotatable is off) and can't be smaller than two squares."
      :code="`<div
  class=&quot;relative h-72 w-full overflow-hidden rounded-xl bg-surface-container-lowest&quot;
  style=&quot;background-image: linear-gradient(to right, var(--color-outline-variant) 1px, transparent 1px), linear-gradient(to bottom, var(--color-outline-variant) 1px, transparent 1px); background-size: 24px 24px&quot;
>
  <MTransformBox
    v-for=&quot;(d, i) in desks&quot;
    :key=&quot;i&quot;
    v-model=&quot;desks[i]&quot;
    :active=&quot;desk === i&quot;
    :grid=&quot;24&quot;
    :snap-threshold=&quot;0&quot;
    :min-width=&quot;48&quot;
    :min-height=&quot;48&quot;
    :rotatable=&quot;false&quot;
    bounds=&quot;parent&quot;
    :label=&quot;\`Desk \${i + 1}\`&quot;
    @update:active=&quot;(on: boolean) => (desk = on ? i : desk === i ? -1 : desk)&quot;
  >
    <div class=&quot;flex size-full items-center justify-center rounded-md bg-secondary-container text-label-large text-on-secondary-container&quot;>
      {{ d.width / 24 }} × {{ d.height / 24 }}
    </div>
  </MTransformBox>
</div>`"
      :script="`import { ref } from 'vue'
import { MTransformBox } from '@m3ui-vue/m3ui-vue'
import type { TransformBoxValue } from '@m3ui-vue/m3ui-vue'

const desks = ref<TransformBoxValue[]>([
  { x: 24, y: 24, width: 96, height: 48, rotation: 0 },
  { x: 144, y: 96, width: 72, height: 96, rotation: 0 },
])
const desk = ref(-1)`"
    >
      <div
        class="relative h-72 w-full overflow-hidden rounded-xl bg-surface-container-lowest"
        style="background-image: linear-gradient(to right, var(--color-outline-variant) 1px, transparent 1px), linear-gradient(to bottom, var(--color-outline-variant) 1px, transparent 1px); background-size: 24px 24px"
      >
        <MTransformBox
          v-for="(d, i) in desks"
          :key="i"
          v-model="desks[i]"
          :active="desk === i"
          :grid="24"
          :snap-threshold="0"
          :min-width="48"
          :min-height="48"
          :rotatable="false"
          bounds="parent"
          :label="`Desk ${i + 1}`"
          @update:active="(on: boolean) => (desk = on ? i : desk === i ? -1 : desk)"
        >
          <div class="flex size-full items-center justify-center rounded-md bg-secondary-container text-label-large text-on-secondary-container">
            {{ d.width / 24 }} × {{ d.height / 24 }}
          </div>
        </MTransformBox>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Inside something zoomed"
      description="Pass the zoom as scale: the handles keep their size on screen and the box follows the pointer at any zoom. Dragging outside it pans the board."
      :code="`<MZoomable v-slot=&quot;{ zoom }&quot; controls :min-zoom=&quot;0.5&quot; :max-zoom=&quot;4&quot; class=&quot;w-full rounded-xl bg-surface-container-low&quot;>
  <div class=&quot;relative h-[480px] w-[720px]&quot;>
    <MTransformBox v-model=&quot;note&quot; :scale=&quot;zoom&quot; active label=&quot;Note&quot;>
      <div class=&quot;size-full overflow-hidden rounded-md bg-tertiary-container p-3 text-body-medium text-on-tertiary-container shadow-elevation-1&quot;>
        Ship the beta on Friday
      </div>
    </MTransformBox>
  </div>
</MZoomable>`"
      :script="`import { ref } from 'vue'
import { MTransformBox, MZoomable } from '@m3ui-vue/m3ui-vue'
import type { TransformBoxValue } from '@m3ui-vue/m3ui-vue'

const note = ref<TransformBoxValue>({ x: 60, y: 60, width: 160, height: 110, rotation: -6 })`"
    >
      <MZoomable v-slot="{ zoom }" controls :min-zoom="0.5" :max-zoom="4" class="w-full rounded-xl bg-surface-container-low">
        <div class="relative h-[480px] w-[720px]">
          <MTransformBox v-model="note" :scale="zoom" active label="Note">
            <div class="size-full overflow-hidden rounded-md bg-tertiary-container p-3 text-body-medium text-on-tertiary-container shadow-elevation-1">
              Ship the beta on Friday
            </div>
          </MTransformBox>
        </div>
      </MZoomable>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <ul class="flex list-disc flex-col gap-1.5 ps-5 text-body-medium text-on-surface-variant">
      <li>Enter or Space makes the focused box active, Escape leaves it.</li>
      <li>Arrows move it, and with Shift ten times as far. Ctrl (⌘ on a Mac) + arrows resize it.</li>
      <li>[ and ] rotate it by 1°, with Shift by 15°. H and V mirror it when flippable. Delete emits the delete event.</li>
      <li>Tab goes on to the handles: arrows resize from that side or corner (Alt: from the center) or rotate, Escape goes back to the box.</li>
      <li>While dragging: Shift keeps the direction, the proportions or 15° steps, Alt resizes from the center, Ctrl turns snapping off, Escape puts the box back.</li>
    </ul>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">flip(axis)</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">rotateTo(degrees)</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">getBounds()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">cancel()</code>.
      The library also exports <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">boxCorners(box)</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">boxBounds(box)</code>: where a turned box shows, for hit tests or exports of your own.
    </p>
    <ComponentPager current="MTransformBox" />
  </div>
</template>
