<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { MButton, MContextualToolbar, MDivider, MIcon, MIconButton, MTextField } from '@m3ui-vue/m3ui-vue'
import type { AppBarRowItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Formatting bubble ───────────────────────────────────────────────────────────────────────────────────────
const note = ref<HTMLElement | null>(null)
const noteOpen = ref(false)
const format = (command: string) => document.execCommand(command)

// ── Actions from a list, with overflow ──────────────────────────────────────────────────────────────────────
const draft = ref('Thanks for the quick turnaround on the Q3 report. Could you double-check the churn numbers in section 2 before Friday?')
const replyWrap = ref<HTMLElement | null>(null)
const replyOpen = ref(false)
const last = ref('')
const replyActions: AppBarRowItem[] = [
  { icon: 'content_copy', label: 'Copy', onClick: () => (last.value = 'Copy') },
  { icon: 'format_quote', label: 'Quote', onClick: () => (last.value = 'Quote') },
  { icon: 'translate', label: 'Translate', onClick: () => (last.value = 'Translate') },
  { icon: 'auto_awesome', label: 'Rewrite', onClick: () => (last.value = 'Rewrite') },
  { icon: 'travel_explore', label: 'Search the web', onClick: () => (last.value = 'Search the web') },
  { icon: 'flag', label: 'Report', onClick: () => (last.value = 'Report') },
]

// ── Over a selected item ────────────────────────────────────────────────────────────────────────────────────
const photoUrl = (id: string) => `https://images.unsplash.com/photo-${id}?w=400&h=400&fit=crop&q=70`
const allPhotos = [
  { id: 1, src: photoUrl('1506905925346-21bda4d32df4'), alt: 'Mountain lake at dawn' },
  { id: 2, src: photoUrl('1507525428034-b723cf961d3e'), alt: 'Beach at sunset' },
  { id: 3, src: photoUrl('1519681393784-d120267933ba'), alt: 'Snowy peaks under the stars' },
  { id: 4, src: photoUrl('1472214103451-9374bd1c798e'), alt: 'Green valley' },
  { id: 5, src: photoUrl('1518791841217-8f162f1e1131'), alt: 'A cat looking up' },
]
const photos = ref([...allPhotos])
const photoRefs = reactive<Record<number, HTMLElement>>({})
const selectedPhoto = ref<number | null>(null)
const photoOpen = ref(false)
const favs = reactive(new Set<number>())
function selectPhoto(id: number) {
  selectedPhoto.value = id
  photoOpen.value = true
}
function toggleFav(on: boolean) {
  if (selectedPhoto.value == null) return
  if (on) favs.add(selectedPhoto.value)
  else favs.delete(selectedPhoto.value)
}
function removePhoto(close: () => void) {
  photos.value = photos.value.filter((p) => p.id !== selectedPhoto.value)
  close()
  selectedPhoto.value = null
}

// ── On a point: any rectangle ───────────────────────────────────────────────────────────────────────────────
const pinOpen = ref(false)
const pinRect = ref<DOMRect | null>(null)
const pinPoint = ref<{ x: number; y: number } | null>(null)
const pinLast = ref('')
const pinActions: AppBarRowItem[] = [
  { icon: 'add_comment', label: 'Comment', onClick: () => (pinLast.value = 'Comment') },
  { icon: 'directions', label: 'Directions', onClick: () => (pinLast.value = 'Directions') },
  { icon: 'bookmark_add', label: 'Save place', onClick: () => (pinLast.value = 'Save place') },
  { icon: 'wrong_location', label: 'Remove pin', onClick: () => { pinPoint.value = null; pinOpen.value = false } },
]
function dropPin(e: MouseEvent) {
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  pinPoint.value = { x: e.clientX - box.left, y: e.clientY - box.top }
  // The pin icon is 24px tall and stands on the point: hang the toolbar from its top
  pinRect.value = new DOMRect(e.clientX - 12, e.clientY - 24, 24, 24)
  pinOpen.value = true
}
// A rectangle doesn't move with the page: close it when the page scrolls
const closePin = () => { pinOpen.value = false }
onMounted(() => window.addEventListener('scroll', closePin, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', closePin))

// ── Keyboard ────────────────────────────────────────────────────────────────────────────────────────────────
const kbText = ref<HTMLElement | null>(null)
const bubble = ref<InstanceType<typeof MContextualToolbar> | null>(null)
const kbOpen = ref(false)
const cmd = (name: string, value?: string) => document.execCommand(name, false, value)

// ── API ─────────────────────────────────────────────────────────────────────────────────────────────────────
const toolbarProps: PropDef[] = [
  { name: 'open (v-model)', type: 'boolean', default: 'false', description: 'Whether it shows. With target="selection" it opens and closes with the selection by itself' },
  { name: 'target', type: "HTMLElement | DOMRect | { top, left, width, height } | 'selection' | null", default: 'null', description: "What it hangs from: an element (followed as the page scrolls, closed when it scrolls out of sight), a rectangle in viewport coordinates, or 'selection', the text selected inside container, which opens it by itself" },
  { name: 'container', type: 'HTMLElement | string | null', default: 'null', description: "With target=\"selection\": where a selection opens it (an element or a CSS selector): a contenteditable, a textarea or input, or plain text. Default: the whole page" },
  { name: 'placement', type: "'top' | 'bottom'", default: "'top'", description: "Which side of the target it goes, flipping to the other when there's no room" },
  { name: 'offset', type: 'number', default: '8', description: 'Space between the target and the toolbar, in px' },
  { name: 'items', type: 'AppBarRowItem[]', description: "Actions shown as icon buttons with tooltips, the ones that don't fit going into a ⋮ menu (the same items as MAppBarRow)" },
  { name: 'maxItemCount', type: 'number', default: 'Infinity', description: 'Most items shown before the rest go into the menu' },
  { name: 'color', type: "'surface' | 'primary' | 'secondary' | 'tertiary'", default: "'surface'", description: "Background color scheme, as MToolbar's" },
  { name: 'shortcut', type: 'string | false', default: "'Alt+F10'", description: "Key combination that moves the focus into it while it's open ('Ctrl+Shift+K'…); false for none" },
  { name: 'closeOnOutside', type: 'boolean', default: 'true', description: 'Closes on a press outside it and its target (element and rectangle targets)' },
  { name: 'label', type: 'string', description: "Accessible name of the toolbar (default: the locale's)" },
]

const toolbarSlots: SlotDef[] = [
  { name: '#default', scope: '{ close }', description: 'Toolbar items (MIconButton, MButton, MDivider…), before items when both are given' },
  { name: '#item', scope: '{ item }', description: 'Draws a custom entry of items in the bar' },
  { name: '#menu-item', scope: '{ item, close }', description: 'Draws a custom entry of items in the overflow menu' },
]

const toolbarEvents: EventDef[] = [
  { name: 'update:open', payload: 'boolean', description: 'It opened (text selected) or closed (selection gone, Escape, a press outside, the target scrolled out of sight) — powers v-model:open' },
  { name: 'click', payload: 'AppBarRowItem', description: 'An items entry was clicked, in the bar or in its overflow menu' },
  { name: 'toggle', payload: '(item: AppBarRowItem, checked: boolean)', description: 'A toggle entry of items was flipped' },
]

const exposedRows: PropDef[] = [
  { name: 'focus()', type: 'void', description: 'Moves the focus into the toolbar, as the shortcut does' },
  { name: 'place()', type: 'void', description: 'Measures the target again and places the toolbar (after the target moved without the page scrolling)' },
  { name: 'side', type: "'top' | 'bottom'", description: 'The side it ended up on, after flipping' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MContextualToolbar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A floating toolbar that appears right next to what it acts on: selected text, a selected item, or any rectangle
        on screen. It's M3's floating toolbar (MToolbar) lifted above the page, centered on its target, placed above it
        and flipped below when there's no room, and it follows the target as the page scrolls. Clicking its buttons
        never steals the text selection or the focus; keyboard users reach it with Alt+F10, move with the arrow keys
        and leave with Escape, which hands the focus (and the selection) back. Not an M3 spec component: built from
        M3's floating toolbar.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Formatting bubble"
      description="Select some text in the note: the toolbar opens by itself once the pointer is up (target=&quot;selection&quot;, watching the selection inside container). The buttons format the selection in place, since pressing them keeps it."
      :code="`<div class=&quot;mx-auto w-full max-w-xl rounded-3xl bg-surface-container-low p-6&quot;>
  <p class=&quot;mb-2 text-label-large text-on-surface-variant&quot;>Trip notes · Lisbon</p>
  <div
    ref=&quot;note&quot;
    contenteditable=&quot;true&quot;
    class=&quot;min-h-40 rounded-xl p-3 text-body-large text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary&quot;
  >
    Day one: tram 28 up to Graça before the crowds, then pastéis de nata at the bakery on Rua Augusta.
    Sunset from the Miradouro da Senhora do Monte — bring a jacket, the wind picks up after seven.
  </div>
  <MContextualToolbar v-model:open=&quot;open&quot; target=&quot;selection&quot; :container=&quot;note&quot;>
    <MIconButton icon=&quot;format_bold&quot; label=&quot;Bold&quot; @click=&quot;format('bold')&quot; />
    <MIconButton icon=&quot;format_italic&quot; label=&quot;Italic&quot; @click=&quot;format('italic')&quot; />
    <MIconButton icon=&quot;format_underlined&quot; label=&quot;Underline&quot; @click=&quot;format('underline')&quot; />
    <MIconButton icon=&quot;strikethrough_s&quot; label=&quot;Strikethrough&quot; @click=&quot;format('strikeThrough')&quot; />
    <MDivider vertical class=&quot;mx-1 h-6&quot; />
    <MIconButton icon=&quot;format_clear&quot; label=&quot;Clear formatting&quot; @click=&quot;format('removeFormat')&quot; />
  </MContextualToolbar>
</div>`"
      :script="`import { ref } from 'vue'
import { MContextualToolbar, MDivider, MIconButton } from '@m3ui-vue/m3ui-vue'

const note = ref<HTMLElement | null>(null)
const open = ref(false)
const format = (command: string) => document.execCommand(command)`"
    >
      <div class="mx-auto w-full max-w-xl rounded-3xl bg-surface-container-low p-6">
        <p class="mb-2 text-label-large text-on-surface-variant">Trip notes · Lisbon</p>
        <div
          ref="note"
          contenteditable="true"
          class="min-h-40 rounded-xl p-3 text-body-large text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Day one: tram 28 up to Graça before the crowds, then pastéis de nata at the bakery on Rua Augusta.
          Sunset from the Miradouro da Senhora do Monte — bring a jacket, the wind picks up after seven.
        </div>
        <MContextualToolbar v-model:open="noteOpen" target="selection" :container="note">
          <MIconButton icon="format_bold" label="Bold" @click="format('bold')" />
          <MIconButton icon="format_italic" label="Italic" @click="format('italic')" />
          <MIconButton icon="format_underlined" label="Underline" @click="format('underline')" />
          <MIconButton icon="strikethrough_s" label="Strikethrough" @click="format('strikeThrough')" />
          <MDivider vertical class="mx-1 h-6" />
          <MIconButton icon="format_clear" label="Clear formatting" @click="format('removeFormat')" />
        </MContextualToolbar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Actions from a list, with overflow"
      description="Pass items (the same AppBarRowItems as MAppBarRow) instead of a slot: they show as icon buttons with tooltips, and past maxItemCount the rest go into a ⋮ menu. It works on a textarea's selection too: select part of the reply."
      :code="`<div ref=&quot;wrap&quot; class=&quot;mx-auto w-full max-w-xl&quot;>
  <MTextField v-model=&quot;draft&quot; label=&quot;Reply&quot; multiline :rows=&quot;5&quot; />
  <MContextualToolbar
    v-model:open=&quot;open&quot;
    target=&quot;selection&quot;
    :container=&quot;wrap&quot;
    :items=&quot;actions&quot;
    :max-item-count=&quot;4&quot;
    color=&quot;primary&quot;
  />
  <p class=&quot;mt-3 text-body-medium text-on-surface-variant&quot;>Last action: {{ last || '—' }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MContextualToolbar, MTextField, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const draft = ref('Thanks for the quick turnaround on the Q3 report. Could you double-check the churn numbers in section 2 before Friday?')
const wrap = ref<HTMLElement | null>(null)
const open = ref(false)
const last = ref('')
const actions: AppBarRowItem[] = [
  { icon: 'content_copy', label: 'Copy', onClick: () => (last.value = 'Copy') },
  { icon: 'format_quote', label: 'Quote', onClick: () => (last.value = 'Quote') },
  { icon: 'translate', label: 'Translate', onClick: () => (last.value = 'Translate') },
  { icon: 'auto_awesome', label: 'Rewrite', onClick: () => (last.value = 'Rewrite') },
  { icon: 'travel_explore', label: 'Search the web', onClick: () => (last.value = 'Search the web') },
  { icon: 'flag', label: 'Report', onClick: () => (last.value = 'Report') },
]`"
    >
      <div ref="replyWrap" class="mx-auto w-full max-w-xl">
        <MTextField v-model="draft" label="Reply" multiline :rows="5" />
        <MContextualToolbar
          v-model:open="replyOpen"
          target="selection"
          :container="replyWrap"
          :items="replyActions"
          :max-item-count="4"
          color="primary"
        />
        <p class="mt-3 text-body-medium text-on-surface-variant">Last action: {{ last || '—' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Over a selected item"
      description="Give it an element as target: it opens over that element when open is set, and follows it as the page scrolls. Tap a photo to select it; the toolbar hangs below it (placement=&quot;bottom&quot;), flipping above near the bottom of the window. A press elsewhere closes it (closeOnOutside)."
      :code="`<div class=&quot;grid w-full grid-cols-3 gap-2 sm:grid-cols-5&quot;>
  <button
    v-for=&quot;photo in photos&quot;
    :key=&quot;photo.id&quot;
    :ref=&quot;(el) => (refs[photo.id] = el as HTMLElement)&quot;
    class=&quot;aspect-square overflow-hidden rounded-2xl outline-3 outline-offset-2&quot;
    :class=&quot;open && selected === photo.id ? 'outline-primary' : 'outline-transparent'&quot;
    :aria-pressed=&quot;open && selected === photo.id&quot;
    @click=&quot;select(photo.id)&quot;
  >
    <img :src=&quot;photo.src&quot; :alt=&quot;photo.alt&quot; class=&quot;size-full object-cover&quot; />
  </button>
</div>
<MContextualToolbar v-model:open=&quot;open&quot; :target=&quot;selected != null ? refs[selected] : null&quot; placement=&quot;bottom&quot;>
  <template #default=&quot;{ close }&quot;>
    <MIconButton icon=&quot;favorite&quot; label=&quot;Favorite&quot; :checked=&quot;selected != null && favs.has(selected)&quot; @update:checked=&quot;toggleFav&quot; />
    <MIconButton icon=&quot;share&quot; label=&quot;Share&quot; />
    <MIconButton icon=&quot;edit&quot; label=&quot;Edit&quot; />
    <MIconButton icon=&quot;delete&quot; label=&quot;Delete&quot; @click=&quot;remove(close)&quot; />
  </template>
</MContextualToolbar>`"
      :script="`import { reactive, ref } from 'vue'
import { MContextualToolbar, MIconButton } from '@m3ui-vue/m3ui-vue'

const url = (id: string) => \`https://images.unsplash.com/photo-\${id}?w=400&h=400&fit=crop&q=70\`
const photos = ref([
  { id: 1, src: url('1506905925346-21bda4d32df4'), alt: 'Mountain lake at dawn' },
  { id: 2, src: url('1507525428034-b723cf961d3e'), alt: 'Beach at sunset' },
  { id: 3, src: url('1519681393784-d120267933ba'), alt: 'Snowy peaks under the stars' },
  { id: 4, src: url('1472214103451-9374bd1c798e'), alt: 'Green valley' },
  { id: 5, src: url('1518791841217-8f162f1e1131'), alt: 'A cat looking up' },
])
const refs = reactive<Record<number, HTMLElement>>({})
const selected = ref<number | null>(null)
const open = ref(false)
const favs = reactive(new Set<number>())

function select(id: number) {
  selected.value = id
  open.value = true
}
function toggleFav(on: boolean) {
  if (selected.value == null) return
  if (on) favs.add(selected.value)
  else favs.delete(selected.value)
}
function remove(close: () => void) {
  photos.value = photos.value.filter((p) => p.id !== selected.value)
  close()
  selected.value = null
}`"
    >
      <div class="w-full">
        <div class="grid w-full grid-cols-3 gap-2 sm:grid-cols-5">
          <button
            v-for="photo in photos"
            :key="photo.id"
            :ref="(el) => { if (el) photoRefs[photo.id] = el as HTMLElement }"
            class="aspect-square overflow-hidden rounded-2xl outline-3 outline-offset-2"
            :class="photoOpen && selectedPhoto === photo.id ? 'outline-primary' : 'outline-transparent'"
            :aria-pressed="photoOpen && selectedPhoto === photo.id"
            @click="selectPhoto(photo.id)"
          >
            <img :src="photo.src" :alt="photo.alt" class="size-full object-cover" />
          </button>
        </div>
        <MButton v-if="photos.length < allPhotos.length" variant="text" icon="restore" class="mt-3" @click="photos = [...allPhotos]">Restore photos</MButton>
        <MContextualToolbar v-model:open="photoOpen" :target="selectedPhoto != null ? photoRefs[selectedPhoto] : null" placement="bottom">
          <template #default="{ close }">
            <MIconButton icon="favorite" label="Favorite" :checked="selectedPhoto != null && favs.has(selectedPhoto)" @update:checked="toggleFav" />
            <MIconButton icon="share" label="Share" />
            <MIconButton icon="edit" label="Edit" />
            <MIconButton icon="delete" label="Delete" @click="removePhoto(close)" />
          </template>
        </MContextualToolbar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="On a point: any rectangle"
      description="A DOMRect (or any { top, left, width, height } in viewport coordinates) works as a target, for things that aren't elements: a point on a canvas, a bar in a chart. Pass a new one to move it. A rectangle doesn't follow the page, so this demo closes it on scroll."
      :code="`<div class=&quot;w-full&quot;>
  <div class=&quot;relative h-64 cursor-crosshair overflow-hidden rounded-3xl bg-surface-container&quot; @click=&quot;pin&quot;>
    <span class=&quot;absolute inset-x-0 top-4 text-center text-body-medium text-on-surface-variant&quot;>Click anywhere to drop a pin</span>
    <MIcon
      v-if=&quot;point&quot;
      name=&quot;location_on&quot;
      filled
      class=&quot;pointer-events-none absolute -translate-x-1/2 -translate-y-full text-primary&quot;
      :style=&quot;{ left: \`\${point.x}px\`, top: \`\${point.y}px\` }&quot;
    />
  </div>
  <p class=&quot;mt-3 text-body-medium text-on-surface-variant&quot;>Last action: {{ last || '—' }}</p>
  <MContextualToolbar v-model:open=&quot;open&quot; :target=&quot;rect&quot; :items=&quot;pinActions&quot; />
</div>`"
      :script="`import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MContextualToolbar, MIcon, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const rect = ref<DOMRect | null>(null)
const point = ref<{ x: number; y: number } | null>(null)
const last = ref('')
const pinActions: AppBarRowItem[] = [
  { icon: 'add_comment', label: 'Comment', onClick: () => (last.value = 'Comment') },
  { icon: 'directions', label: 'Directions', onClick: () => (last.value = 'Directions') },
  { icon: 'bookmark_add', label: 'Save place', onClick: () => (last.value = 'Save place') },
  { icon: 'wrong_location', label: 'Remove pin', onClick: () => { point.value = null; open.value = false } },
]

function pin(e: MouseEvent) {
  const box = (e.currentTarget as HTMLElement).getBoundingClientRect()
  point.value = { x: e.clientX - box.left, y: e.clientY - box.top }
  // The pin icon is 24px tall and stands on the point: hang the toolbar from its top
  rect.value = new DOMRect(e.clientX - 12, e.clientY - 24, 24, 24)
  open.value = true
}
// A rectangle doesn't move with the page: close it when the page scrolls
const close = () => { open.value = false }
onMounted(() => window.addEventListener('scroll', close, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', close))`"
    >
      <div class="w-full">
        <div class="relative h-64 cursor-crosshair overflow-hidden rounded-3xl bg-surface-container" @click="dropPin">
          <span class="absolute inset-x-0 top-4 text-center text-body-medium text-on-surface-variant">Click anywhere to drop a pin</span>
          <MIcon
            v-if="pinPoint"
            name="location_on"
            filled
            class="pointer-events-none absolute -translate-x-1/2 -translate-y-full text-primary"
            :style="{ left: `${pinPoint.x}px`, top: `${pinPoint.y}px` }"
          />
        </div>
        <p class="mt-3 text-body-medium text-on-surface-variant">Last action: {{ pinLast || '—' }}</p>
        <MContextualToolbar v-model:open="pinOpen" :target="pinRect" :items="pinActions" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Keyboard"
      description="Select text with Shift + arrows and press Alt+F10 (or the shortcut you set, here Ctrl+Shift+F): the focus moves to the first button, the arrow keys move between them (Home/End to the ends, mirrored right to left), and Escape closes it and puts the focus and the selection back where they were. A template ref's focus() does the same."
      :code="`<div class=&quot;mx-auto w-full max-w-xl space-y-3&quot;>
  <div
    ref=&quot;text&quot;
    contenteditable=&quot;true&quot;
    class=&quot;rounded-xl bg-surface-container-low p-4 text-body-large text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary&quot;
  >
    Keyboard users get the same toolbar: select a few words with Shift and the arrow keys, then press Ctrl+Shift+F.
  </div>
  <MContextualToolbar ref=&quot;bubble&quot; v-model:open=&quot;open&quot; target=&quot;selection&quot; :container=&quot;text&quot; shortcut=&quot;Ctrl+Shift+F&quot; label=&quot;Text actions&quot;>
    <MIconButton icon=&quot;format_bold&quot; label=&quot;Bold&quot; @click=&quot;cmd('bold')&quot; />
    <MIconButton icon=&quot;format_italic&quot; label=&quot;Italic&quot; @click=&quot;cmd('italic')&quot; />
    <MIconButton icon=&quot;format_ink_highlighter&quot; label=&quot;Highlight&quot; @click=&quot;cmd('hiliteColor', 'rgba(255, 213, 79, 0.45)')&quot; />
    <MIconButton icon=&quot;link&quot; label=&quot;Link&quot; @click=&quot;cmd('createLink', 'https://m3ui.dev')&quot; />
  </MContextualToolbar>
  <MButton variant=&quot;tonal&quot; icon=&quot;keyboard&quot; :disabled=&quot;!open&quot; @click=&quot;bubble?.focus()&quot;>Focus the toolbar</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MContextualToolbar, MIconButton } from '@m3ui-vue/m3ui-vue'

const text = ref<HTMLElement | null>(null)
const bubble = ref<InstanceType<typeof MContextualToolbar> | null>(null)
const open = ref(false)
const cmd = (name: string, value?: string) => document.execCommand(name, false, value)`"
    >
      <div class="mx-auto w-full max-w-xl space-y-3">
        <div
          ref="kbText"
          contenteditable="true"
          class="rounded-xl bg-surface-container-low p-4 text-body-large text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          Keyboard users get the same toolbar: select a few words with Shift and the arrow keys, then press Ctrl+Shift+F.
        </div>
        <MContextualToolbar ref="bubble" v-model:open="kbOpen" target="selection" :container="kbText" shortcut="Ctrl+Shift+F" label="Text actions">
          <MIconButton icon="format_bold" label="Bold" @click="cmd('bold')" />
          <MIconButton icon="format_italic" label="Italic" @click="cmd('italic')" />
          <MIconButton icon="format_ink_highlighter" label="Highlight" @click="cmd('hiliteColor', 'rgba(255, 213, 79, 0.45)')" />
          <MIconButton icon="link" label="Link" @click="cmd('createLink', 'https://m3ui.dev')" />
        </MContextualToolbar>
        <MButton variant="tonal" icon="keyboard" :disabled="!kbOpen" @click="bubble?.focus()">Focus the toolbar</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="toolbarProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="toolbarSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="toolbarEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed</h3>
    <PropsTable :props="exposedRows" />

    <ComponentPager current="MContextualToolbar" />
  </div>
</template>
