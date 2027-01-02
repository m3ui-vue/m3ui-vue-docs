<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MCard, MIcon, MScheme, MSwitch, vScrollbar } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const messages = Array.from({ length: 30 }, (_, i) => ({
  from: ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'][i % 6]!,
  text: ['Lunch tomorrow?', 'Draft attached', 'Build is green', 'Re: the release', 'Photos from Saturday', 'Quick question'][i % 6]!,
}))
const photos = Array.from({ length: 16 }, (_, i) => i)
const fade = ref(true)
const lastInteraction = ref('')
// One object, so a re-render doesn't hand the directive new options for nothing
const stateColorsOptions = {
  mode: 'interactive' as const,
  colors: {
    thumbColor: 'var(--color-secondary)',
    hoveredThumbColor: 'var(--color-primary)',
    pressedThumbColor: 'var(--color-tertiary)',
    draggedThumbColor: 'var(--color-tertiary)',
  },
  onThumbInteraction: (i: { type: string }) => (lastInteraction.value = i.type),
}

const light = 'bg-primary-fixed-dim text-on-primary-fixed'
const deep = 'bg-on-primary-fixed-variant text-primary-fixed'
const sections = [
  { palette: 'red', bg: deep },
  { palette: 'orange', bg: light },
  { palette: 'purple', bg: deep },
  { palette: 'lime', bg: light },
  { palette: 'blue', bg: deep },
  { palette: 'teal', bg: light },
  { palette: 'magenta', bg: deep },
  { palette: 'amber', bg: light },
  { palette: 'green', bg: deep },
  { palette: 'monochrome', bg: light },
]
// Where each section is, and a tone between its text and its background
const measure = (el: HTMLElement) => {
  const top = el.getBoundingClientRect().top + el.clientTop - el.scrollTop
  return [...el.querySelectorAll<HTMLElement>('[data-band]')].map((s) => {
    const r = s.getBoundingClientRect()
    const { color, backgroundColor } = getComputedStyle(s)
    const mix = (n: number) => `color-mix(in oklab, ${color} ${n}%, ${backgroundColor})`
    return { start: r.top - top, end: r.bottom - top, thumbColor: mix(80), trackColor: mix(18) }
  })
}
const withBands = ref(true)
const bandOptions = computed(() => ({ mode: 'expressive' as const, fade: false, bands: withBands.value ? measure : undefined }))
const names = ['red', 'orange', 'purple', 'lime', 'blue', 'teal', 'magenta', 'amber', 'green', 'pink', 'cyan', 'monochrome']
let nextId = 0
const block = () => {
  const i = nextId++
  return { id: i, palette: names[i % names.length]!, bg: i % 2 ? light : deep, height: 120 }
}
const blocks = ref([block(), block(), block(), block()])
const addBlock = () => blocks.value.push(block())
const removeBlock = () => blocks.value.shift()
const resizeBlocks = () => blocks.value.forEach((b) => (b.height = 64 + Math.round(Math.random() * 200)))
const recolorBlocks = () => blocks.value.forEach((b) => {
  b.palette = names[(names.indexOf(b.palette) + 1) % names.length]!
})
const options = ref({ mode: 'expressive' as const, fade: false, bands: measure })
// Assigning the options again measures again
const remeasure = () => { options.value = { ...options.value } }

const types: TypeDef[] = [
  {
    name: 'ScrollbarValue',
    description: 'What v-scrollbar accepts',
    fields: [
      { name: '(none) / true', type: 'undefined | true', description: 'The indicator, on the axes the element scrolls on' },
      { name: 'false', type: 'false', description: "Off: the browser's scrollbar comes back (same as { disabled: true })" },
      { name: "'indicator' / 'interactive' / 'expressive'", type: 'string', description: 'Same as { mode }' },
      { name: '{ … }', type: 'ScrollbarDirectiveOptions', description: 'Several settings at once' },
    ],
  },
  {
    name: 'ScrollbarDirectiveOptions',
    fields: [
      { name: 'mode', type: "'indicator' | 'interactive' | 'expressive'", description: "'indicator' (default): thin and visual only, like Compose's nonInteractiveScrollbar. 'interactive': drag the thumb, or press the track to jump there and keep dragging, like interactiveScrollbar. 'expressive' (not Material 3): thin while scrolling, wider with the mouse near the edge, to drag it" },
      { name: 'direction', type: "'auto' | 'vertical' | 'horizontal' | 'both'", description: "Which axes get one; 'auto' (default) follows the element's overflow-x / overflow-y" },
      { name: 'fade', type: 'boolean', description: 'Show it only while scrolling (and while a mouse is over the interactive one), fading out after (default true)' },
      { name: 'thickness', type: 'number', description: 'px (default 4 indicator and expressive, 8 interactive)' },
      { name: 'expandedThickness', type: 'number', description: "'expressive': px with the mouse on it or while dragging (default 10)" },
      { name: 'hoverArea', type: 'number', description: "'expressive': how close to the edge the mouse widens it, px (default 16)" },
      { name: 'collapseDelay', type: 'number', description: "'expressive': ms after the mouse leaves before it gets thin again, and then fades (default 400)" },
      { name: 'thumbMinLength', type: 'number', description: 'Shortest the thumb gets, px (default 24)' },
      { name: 'thumbMaxLengthFraction', type: 'number', description: 'Longest the thumb gets, as a fraction of the track (default 0.9)' },
      { name: 'fadeDelay', type: 'number', description: 'ms after the last scroll before it fades (default 400)' },
      { name: 'fadeDuration', type: 'number', description: 'ms the fade lasts (default 250)' },
      { name: 'mainAxisInset', type: 'number', description: 'Gap at both ends of the track, px (default 2)' },
      { name: 'crossAxisInset', type: 'number', description: 'Gap from the edge, px (default 0 indicator, 2 interactive and expressive)' },
      { name: 'thumbColor', type: 'string', description: "Any CSS color (default var(--color-outline)); M3's opacities go on top: 70%, 80% hovered, 95% pressed" },
      { name: 'trackColor', type: 'string', description: 'Any CSS color (default transparent; expressive, on-surface at 10%, shown only while wide)' },
      { name: 'colors', type: 'string | ScrollbarColors', description: "Compose's InteractiveScrollbarColors: { thumbColor, hoveredThumbColor, pressedThumbColor, draggedThumbColor, trackColor }, each any CSS color used as given (no opacity on top); one left out keeps its default (thumbColor above at M3's opacities, the trackColor above). Win over thumbColor / trackColor. A string is the same as thumbColor. The indicator uses thumbColor and trackColor" },
      { name: 'bands', type: 'ScrollbarBand[] | ((el, axis) => ScrollbarBand[])', description: "Stretches of the content with their own colors, { start, end, thumbColor, trackColor? } in px from the start of the content along the scrollbar's axis, or a function (el, axis) => bands that measures them. M3's opacities go on top of thumbColor; outside the bands, the usual colors" },
      { name: 'onThumbInteraction', type: '(i: ScrollbarThumbInteraction) => void', description: "Called on each interaction with the interactive thumb, as Compose emits them into thumbInteractionSource: { axis: 'vertical' | 'horizontal', type, state: { hovered, pressed, dragged } }, type one of hover-enter, hover-exit, press, release, press-cancel, drag-start, drag-stop, drag-cancel. A press on the track isn't one until it drags the thumb" },
      { name: 'thumbState', type: 'ScrollbarThumbStates', description: "{ vertical?: { hovered, pressed, dragged }, horizontal?: … }: draws that thumb in this state instead of its own, as a hoisted thumbInteractionSource does (to preview states, or to mirror onThumbInteraction back). Look only: it doesn't wake a faded scrollbar" },
      { name: 'disabled', type: 'boolean', description: "Gives the browser's scrollbar back while true" },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">v-scrollbar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3's scrollbar on any element that scrolls: your own list, a sidebar, a code block. The thin
        indicator shows where you are while you scroll and fades out after; the interactive one is thicker and
        you can drag it. It's the same scrollbar as MScrollable's
        <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">scrollbar</code> prop, for when the
        scroll container is already yours. Wheel, touch and keyboard scrolling stay the browser's.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Indicator"
      description="Put it on the element that scrolls. Scroll the list: the 4px indicator appears and fades out 400ms after you stop."
      :code="`<ul v-scrollbar=&quot;{ fade }&quot; class=&quot;h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface&quot;>
  <li v-for=&quot;(m, i) in messages&quot; :key=&quot;i&quot; class=&quot;flex items-center gap-4 px-4 py-3&quot;>
    <MIcon name=&quot;account_circle&quot; class=&quot;text-on-surface-variant&quot; />
    <div class=&quot;min-w-0&quot;>
      <p class=&quot;text-body-large&quot;>{{ m.from }}</p>
      <p class=&quot;truncate text-body-medium text-on-surface-variant&quot;>{{ m.text }}</p>
    </div>
  </li>
</ul>
<label class=&quot;mt-3 flex items-center gap-3 text-body-medium&quot;>
  <MSwitch v-model=&quot;fade&quot; />
  fade
</label>`"
      :script="`// With createM3UI() installed, v-scrollbar is already registered.
// Without the plugin, import it: a vScrollbar variable becomes v-scrollbar in the template.
import { ref } from 'vue'
import { MIcon, MSwitch, vScrollbar } from '@m3ui-vue/m3ui-vue'

const messages = Array.from({ length: 30 }, (_, i) => ({
  from: ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'][i % 6]!,
  text: ['Lunch tomorrow?', 'Draft attached', 'Build is green', 'Re: the release', 'Photos from Saturday', 'Quick question'][i % 6]!,
}))
const fade = ref(true)`"
    >
      <ul v-scrollbar="{ fade }" class="h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface">
        <li v-for="(m, i) in messages" :key="i" class="flex items-center gap-4 px-4 py-3">
          <MIcon name="account_circle" class="text-on-surface-variant" />
          <div class="min-w-0">
            <p class="text-body-large">{{ m.from }}</p>
            <p class="truncate text-body-medium text-on-surface-variant">{{ m.text }}</p>
          </div>
        </li>
      </ul>
      <label class="mt-3 flex items-center gap-3 text-body-medium">
        <MSwitch v-model="fade" />
        fade
      </label>
    </ComponentDemo>

    <ComponentDemo
      title="Interactive"
      description="'interactive' gives the 8px scrollbar: drag its thumb, or press the track to jump there and keep dragging. A mouse over it wakes it and keeps it visible. When it has faded out, touches go to the content."
      :code="`<ul v-scrollbar=&quot;'interactive'&quot; class=&quot;h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface&quot;>
  <li v-for=&quot;(m, i) in messages&quot; :key=&quot;i&quot; class=&quot;px-4 py-3 text-body-large&quot;>{{ i + 1 }}. {{ m.text }}</li>
</ul>`"
      :script="`import { vScrollbar } from '@m3ui-vue/m3ui-vue'

const messages = Array.from({ length: 30 }, (_, i) => ({
  from: ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'][i % 6]!,
  text: ['Lunch tomorrow?', 'Draft attached', 'Build is green', 'Re: the release', 'Photos from Saturday', 'Quick question'][i % 6]!,
}))`"
    >
      <ul v-scrollbar="'interactive'" class="h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface">
        <li v-for="(m, i) in messages" :key="i" class="px-4 py-3 text-body-large">{{ i + 1 }}. {{ m.text }}</li>
      </ul>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive Scrollbar"
      description="'expressive' is our own, not a Material 3 scrollbar: thin while you scroll, and with the mouse near the edge it widens and shows its track, to drag the thumb or press to jump. It stays wide while you drag. Touch never widens it."
      :code="`<ul v-scrollbar=&quot;'expressive'&quot; class=&quot;h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface&quot;>
  <li v-for=&quot;(m, i) in messages&quot; :key=&quot;i&quot; class=&quot;px-4 py-3 text-body-large&quot;>{{ i + 1 }}. {{ m.text }}</li>
</ul>`"
      :script="`import { vScrollbar } from '@m3ui-vue/m3ui-vue'

const messages = Array.from({ length: 30 }, (_, i) => ({
  from: ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'][i % 6]!,
  text: ['Lunch tomorrow?', 'Draft attached', 'Build is green', 'Re: the release', 'Photos from Saturday', 'Quick question'][i % 6]!,
}))`"
    >
      <ul v-scrollbar="'expressive'" class="h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface">
        <li v-for="(m, i) in messages" :key="i" class="px-4 py-3 text-body-large">{{ i + 1 }}. {{ m.text }}</li>
      </ul>
    </ComponentDemo>

    <ComponentDemo
      title="Horizontal"
      description="It follows the axes the element scrolls on: here only overflow-x. In a right-to-left page it mirrors (a vertical one sits on the left)."
      :code="`<div v-scrollbar=&quot;'interactive'&quot; class=&quot;flex w-full max-w-xl gap-3 overflow-x-auto overflow-y-hidden pb-4&quot;>
  <div
    v-for=&quot;i in photos&quot;
    :key=&quot;i&quot;
    class=&quot;flex h-28 w-40 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-title-medium text-on-secondary-container&quot;
  >
    {{ i + 1 }}
  </div>
</div>`"
      :script="`import { vScrollbar } from '@m3ui-vue/m3ui-vue'

const photos = Array.from({ length: 16 }, (_, i) => i)`"
    >
      <div v-scrollbar="'interactive'" class="flex w-full max-w-xl gap-3 overflow-x-auto overflow-y-hidden pb-4">
        <div
          v-for="i in photos"
          :key="i"
          class="flex h-28 w-40 shrink-0 items-center justify-center rounded-lg bg-secondary-container text-title-medium text-on-secondary-container"
        >
          {{ i + 1 }}
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own look"
      description="Thickness, insets and colors are options. The thumb color keeps M3's opacities on top."
      :code="`<pre
  v-scrollbar=&quot;{ thickness: 6, thumbColor: 'var(--color-primary)', trackColor: 'var(--color-surface-container-highest)', fade: false }&quot;
  class=&quot;h-48 w-full max-w-md overflow-auto rounded-xl bg-surface-container p-4 font-mono text-body-small&quot;
>{{ messages.map((m, i) => \`\${String(i + 1).padStart(2, '0')}  \${m.from.padEnd(10)} \${m.text} — a long line that also scrolls sideways\`).join('\\n') }}</pre>`"
      :script="`import { vScrollbar } from '@m3ui-vue/m3ui-vue'

const messages = Array.from({ length: 30 }, (_, i) => ({
  from: ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'][i % 6]!,
  text: ['Lunch tomorrow?', 'Draft attached', 'Build is green', 'Re: the release', 'Photos from Saturday', 'Quick question'][i % 6]!,
}))`"
    >
      <pre
        v-scrollbar="{ thickness: 6, thumbColor: 'var(--color-primary)', trackColor: 'var(--color-surface-container-highest)', fade: false }"
        class="h-48 w-full max-w-md overflow-auto rounded-xl bg-surface-container p-4 font-mono text-body-small"
      >{{ messages.map((m, i) => `${String(i + 1).padStart(2, '0')}  ${m.from.padEnd(10)} ${m.text} — a long line that also scrolls sideways`).join('\n') }}</pre>
    </ComponentDemo>

    <ComponentDemo
      title="Per-state colors and thumb interactions"
      description="colors gives each thumb state its own color, used as given (Compose's InteractiveScrollbarColors); onThumbInteraction reports the thumb's hover, press and drag (its thumbInteractionSource). Hover, press and drag the thumb."
      :code="`<p class=&quot;mb-2 text-label-large text-on-surface-variant&quot;>Last interaction: {{ last || '—' }}</p>
<ul v-scrollbar=&quot;options&quot; class=&quot;h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface&quot;>
  <li v-for=&quot;(m, i) in messages&quot; :key=&quot;i&quot; class=&quot;px-4 py-3 text-body-large&quot;>{{ i + 1 }}. {{ m.text }}</li>
</ul>`"
      :script="`import { ref } from 'vue'
import { vScrollbar } from '@m3ui-vue/m3ui-vue'

const messages = Array.from({ length: 30 }, (_, i) => ({
  from: ['Ada', 'Grace', 'Alan', 'Linus', 'Margaret', 'Dennis'][i % 6]!,
  text: ['Lunch tomorrow?', 'Draft attached', 'Build is green', 'Re: the release', 'Photos from Saturday', 'Quick question'][i % 6]!,
}))
const last = ref('')
// One object, so a re-render doesn't hand the directive new options for nothing
const options = {
  mode: 'interactive' as const,
  colors: {
    thumbColor: 'var(--color-secondary)',
    hoveredThumbColor: 'var(--color-primary)',
    pressedThumbColor: 'var(--color-tertiary)',
    draggedThumbColor: 'var(--color-tertiary)',
  },
  onThumbInteraction: (i: { type: string }) => (last.value = i.type),
}`"
    >
      <p class="mb-2 text-label-large text-on-surface-variant">Last interaction: {{ lastInteraction || '—' }}</p>
      <ul v-scrollbar="stateColorsOptions" class="h-72 w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface">
        <li v-for="(m, i) in messages" :key="i" class="px-4 py-3 text-body-large">{{ i + 1 }}. {{ m.text }}</li>
      </ul>
    </ComponentDemo>

    <ComponentDemo
      title="A scrollbar that follows the page's colors"
      description="bands gives stretches of the content their own scrollbar colors, so it contrasts with sections of any color, and the cut lines up with the page's. Each section here is an MScheme. The function mixes the section's text color into its background, for a tone that stands out from both in any theme."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <label class=&quot;flex items-center gap-3 text-body-medium&quot;>
    <MSwitch v-model=&quot;withBands&quot; />
    bands
  </label>
  <div v-scrollbar=&quot;bandOptions&quot; class=&quot;h-96 overflow-y-auto rounded-xl&quot;>
    <MScheme v-for=&quot;s in sections&quot; :key=&quot;s.palette&quot; :palette=&quot;s.palette&quot;>
      <section data-band class=&quot;flex h-36 items-center justify-center text-headline-small&quot; :class=&quot;s.bg&quot;>{{ s.palette }}</section>
    </MScheme>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MScheme, MSwitch, vScrollbar } from '@m3ui-vue/m3ui-vue'

const light = 'bg-primary-fixed-dim text-on-primary-fixed'
const deep = 'bg-on-primary-fixed-variant text-primary-fixed'
const sections = [
  { palette: 'red', bg: deep },
  { palette: 'orange', bg: light },
  { palette: 'purple', bg: deep },
  { palette: 'lime', bg: light },
  { palette: 'blue', bg: deep },
  { palette: 'teal', bg: light },
  { palette: 'magenta', bg: deep },
  { palette: 'amber', bg: light },
  { palette: 'green', bg: deep },
  { palette: 'monochrome', bg: light },
]
// Where each section is, and a tone between its text and its background
const measure = (el: HTMLElement) => {
  const top = el.getBoundingClientRect().top + el.clientTop - el.scrollTop
  return [...el.querySelectorAll<HTMLElement>('[data-band]')].map((s) => {
    const r = s.getBoundingClientRect()
    const { color, backgroundColor } = getComputedStyle(s)
    const mix = (n: number) => \`color-mix(in oklab, \${color} \${n}%, \${backgroundColor})\`
    return { start: r.top - top, end: r.bottom - top, thumbColor: mix(80), trackColor: mix(18) }
  })
}
const withBands = ref(true)
const bandOptions = computed(() => ({ mode: 'expressive' as const, fade: false, bands: withBands.value ? measure : undefined }))`"
    >
      <div class="flex w-full max-w-md flex-col gap-3">
        <label class="flex items-center gap-3 text-body-medium">
          <MSwitch v-model="withBands" />
          bands
        </label>
        <div v-scrollbar="bandOptions" class="h-96 overflow-y-auto rounded-xl">
          <MScheme v-for="s in sections" :key="s.palette" :palette="s.palette">
            <section data-band class="flex h-36 items-center justify-center text-headline-small" :class="s.bg">{{ s.palette }}</section>
          </MScheme>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Bands that change"
      description="Add or remove sections, resize them or change their colors: the function measures again and the scrollbar follows, also while the sizes animate. New sections slide in with a transform, which changes no size, so the example measures again when that ends."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton size=&quot;sm&quot; variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;addBlock&quot;>Add</MButton>
    <MButton size=&quot;sm&quot; variant=&quot;tonal&quot; icon=&quot;remove&quot; :disabled=&quot;blocks.length < 2&quot; @click=&quot;removeBlock&quot;>Remove</MButton>
    <MButton size=&quot;sm&quot; variant=&quot;tonal&quot; icon=&quot;height&quot; @click=&quot;resizeBlocks&quot;>Resize</MButton>
    <MButton size=&quot;sm&quot; variant=&quot;tonal&quot; icon=&quot;palette&quot; @click=&quot;recolorBlocks&quot;>Recolor</MButton>
  </div>
  <div v-scrollbar=&quot;options&quot; class=&quot;h-96 overflow-y-auto rounded-xl bg-surface-container&quot; @transitionend=&quot;remeasure&quot;>
    <MScheme v-for=&quot;b in blocks&quot; :key=&quot;b.id&quot; :palette=&quot;b.palette&quot;>
      <section
        data-band
        class=&quot;flex items-center justify-center text-title-large transition-[height,translate] duration-500 starting:translate-y-16&quot;
        :class=&quot;b.bg&quot;
        :style=&quot;{ height: \`\${b.height}px\` }&quot;
      >
        {{ b.palette }} · {{ b.height }}px
      </section>
    </MScheme>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MScheme, vScrollbar } from '@m3ui-vue/m3ui-vue'

const light = 'bg-primary-fixed-dim text-on-primary-fixed'
const deep = 'bg-on-primary-fixed-variant text-primary-fixed'
// Where each section is, and a tone between its text and its background
const measure = (el: HTMLElement) => {
  const top = el.getBoundingClientRect().top + el.clientTop - el.scrollTop
  return [...el.querySelectorAll<HTMLElement>('[data-band]')].map((s) => {
    const r = s.getBoundingClientRect()
    const { color, backgroundColor } = getComputedStyle(s)
    const mix = (n: number) => \`color-mix(in oklab, \${color} \${n}%, \${backgroundColor})\`
    return { start: r.top - top, end: r.bottom - top, thumbColor: mix(80), trackColor: mix(18) }
  })
}
const names = ['red', 'orange', 'purple', 'lime', 'blue', 'teal', 'magenta', 'amber', 'green', 'pink', 'cyan', 'monochrome']
let nextId = 0
const block = () => {
  const i = nextId++
  return { id: i, palette: names[i % names.length]!, bg: i % 2 ? light : deep, height: 120 }
}
const blocks = ref([block(), block(), block(), block()])
const addBlock = () => blocks.value.push(block())
const removeBlock = () => blocks.value.shift()
const resizeBlocks = () => blocks.value.forEach((b) => (b.height = 64 + Math.round(Math.random() * 200)))
const recolorBlocks = () => blocks.value.forEach((b) => {
  b.palette = names[(names.indexOf(b.palette) + 1) % names.length]!
})
const options = ref({ mode: 'expressive' as const, fade: false, bands: measure })
// Assigning the options again measures again
const remeasure = () => { options.value = { ...options.value } }`"
    >
      <div class="flex w-full max-w-md flex-col gap-3">
        <div class="flex flex-wrap gap-2">
          <MButton size="sm" variant="tonal" icon="add" @click="addBlock">Add</MButton>
          <MButton size="sm" variant="tonal" icon="remove" :disabled="blocks.length < 2" @click="removeBlock">Remove</MButton>
          <MButton size="sm" variant="tonal" icon="height" @click="resizeBlocks">Resize</MButton>
          <MButton size="sm" variant="tonal" icon="palette" @click="recolorBlocks">Recolor</MButton>
        </div>
        <div v-scrollbar="options" class="h-96 overflow-y-auto rounded-xl bg-surface-container" @transitionend="remeasure">
          <MScheme v-for="b in blocks" :key="b.id" :palette="b.palette">
            <section
              data-band
              class="flex items-center justify-center text-title-large transition-[height,translate] duration-500 starting:translate-y-16"
              :class="b.bg"
              :style="{ height: `${b.height}px` }"
            >
              {{ b.palette }} · {{ b.height }}px
            </section>
          </MScheme>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Value</h3>
    <TypesTable :types="types" />

    <MCard class="mt-4 overflow-hidden border-s-4 border-s-tertiary p-5">
      <p class="mb-2 text-title-small font-medium">Details</p>
      <ul class="list-inside list-disc space-y-1 text-body-medium text-on-surface-variant">
        <li>A port of Compose's <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">Modifier.nonInteractiveScrollbar</code> and <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">Modifier.interactiveScrollbar</code>: same sizes, insets, outline opacities, fade delay and duration</li>
        <li>The track is drawn inside the element (absolutely positioned; a static element gets <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">position: relative</code>), so it doesn't work on elements without children, like a textarea</li>
        <li>It follows the element's size and its content's (a ResizeObserver), and puts itself back if the content is replaced</li>
        <li>A bands function reads colors already resolved: the scrollbar sits outside each section and can't see its variables. It runs again when sizes change, and when the page's theme or palette does (once more as the transition ends), never while scrolling. For any other change, set the options again. A section that is an image needs its color given by hand</li>
        <li>It also measures again when an MScheme in the content changes its colors. What it can't see is a change with no new size: a section recolored on hover, or moved with a transform by an entrance animation. Measure again yourself, in the second case on transitionend or animationend</li>
        <li>To measure again with v-scrollbar, assign the options again: <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">options.value = { ...options.value }</code>. MScrollable has <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">measureBands()</code> for it</li>
        <li>For a ready-made scroll area with a fixed or maximum height, MScrollable's <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">scrollbar</code> prop does the same</li>
      </ul>
    </MCard>

    <ComponentPager current="v-scrollbar" />
  </div>
</template>
