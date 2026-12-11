<script setup lang="ts">
import { MButton, MCard, MCheckbox, MIcon, MSwitch, vFocusRing } from '@m3ui-vue/m3ui-vue'
import { ref } from 'vue'

const insetChecked = ref(true)
const insetOn = ref(false)
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

const tiles = [
  { icon: 'photo_library', label: 'Photos' },
  { icon: 'music_note', label: 'Music' },
  { icon: 'movie', label: 'Videos' },
  { icon: 'description', label: 'Documents' },
]

const swatches = [
  { label: 'Secondary (default)', value: undefined },
  { label: 'Primary', value: 'var(--color-primary)' },
  { label: 'Tertiary', value: 'var(--color-tertiary)' },
  { label: 'Pink', value: '#e91e63' },
]

const types: TypeDef[] = [
  {
    name: 'FocusRingValue',
    description: 'What v-focus-ring accepts',
    fields: [
      { name: '(none) / true', type: 'undefined | true', description: 'Ring on, in secondary, 2px outside the element' },
      { name: 'false', type: 'false', description: 'No ring (same as { disabled: true })' },
      { name: "'#e91e63'", type: 'string', description: 'Ring on, in that CSS color (same as { color })' },
      { name: '{ … }', type: 'FocusRingOptions', description: 'Several settings at once' },
    ],
  },
  {
    name: 'FocusRingOptions',
    fields: [
      { name: 'disabled', type: 'boolean', description: 'No ring while true' },
      { name: 'color', type: 'string', description: 'Any CSS color or token; defaults to var(--color-secondary)' },
      { name: 'innerColor', type: 'string', description: "The inner stroke's color in the inset focus ring mode; defaults to var(--color-on-secondary) (color is then the outer stroke)" },
      { name: 'inset', type: 'boolean', description: "Draws the ring inside the element's edge instead of outside it, for elements a parent clips (rows in a rounded list with overflow-hidden)" },
      { name: 'within', type: 'boolean', description: 'Also shows while an element inside it has keyboard focus: a card around a link or a field' },
    ],
  },
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">v-focus-ring</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      The Material 3 focus indicator on any element of your own: a 3dp ring in the secondary color, 2dp outside
      the element and following its corners. It shows on keyboard focus only, never on a click or a tap, and wins
      over an <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">outline-none</code> class
      on the same element.
    </p>

    <ComponentDemo
      title="Basic"
      description="Press Tab to move through the tiles; clicking them shows no ring."
      :code="`<div
  v-for=&quot;tile in tiles&quot;
  :key=&quot;tile.label&quot;
  v-focus-ring
  v-state-layer
  tabindex=&quot;0&quot;
  class=&quot;rounded-2xl bg-surface-container p-4 outline-none&quot;
>
  <MIcon :name=&quot;tile.icon&quot; />
  {{ tile.label }}
</div>`"
      :script="`// With createM3UI() installed, v-focus-ring is already registered.
// Without the plugin, import it: a vFocusRing variable becomes v-focus-ring in the template.
import { vFocusRing } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          v-for="tile in tiles"
          :key="tile.label"
          v-focus-ring
          v-state-layer
          tabindex="0"
          class="flex cursor-pointer select-none flex-col items-center gap-2 rounded-2xl bg-surface-container p-4 text-label-large outline-none"
        >
          <MIcon :name="tile.icon" class="text-primary" />
          {{ tile.label }}
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Color"
      description="Pass a CSS color or a theme token."
      :code="`<button v-focus-ring=&quot;'var(--color-tertiary)'&quot;>Tertiary</button>
<button v-focus-ring=&quot;{ color: '#e91e63' }&quot;>Pink</button>`"
    >
      <div class="flex flex-wrap gap-3">
        <button
          v-for="s in swatches"
          :key="s.label"
          v-focus-ring="s.value"
          type="button"
          class="rounded-full border border-outline-variant px-4 py-2 text-label-large outline-none"
        >
          {{ s.label }}
        </button>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Inset and within"
      description="In a list that clips its rows (overflow-hidden), inset draws the ring inside each row so it isn't cut. With within, the card shows the ring while its link or field has keyboard focus."
      :code="`<ul class=&quot;overflow-hidden rounded-xl bg-surface-container&quot;>
  <li v-for=&quot;…&quot; v-focus-ring=&quot;{ inset: true }&quot; tabindex=&quot;0&quot;>…</li>
</ul>

<div v-focus-ring=&quot;{ within: true }&quot; class=&quot;rounded-xl&quot;>
  <a href=&quot;#&quot; class=&quot;outline-none&quot;>Read more</a>
</div>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <ul class="overflow-hidden rounded-xl bg-surface-container">
          <li
            v-for="tile in tiles.slice(0, 3)"
            :key="tile.label"
            v-focus-ring="{ inset: true }"
            v-state-layer
            tabindex="0"
            class="flex cursor-pointer select-none items-center gap-4 px-4 py-3 outline-none"
          >
            <MIcon :name="tile.icon" class="text-on-surface-variant" />
            <span class="text-body-large">{{ tile.label }}</span>
          </li>
        </ul>
        <div v-focus-ring="{ within: true }" class="flex flex-col gap-2 rounded-xl border border-outline-variant p-4">
          <p class="text-title-medium">Storage almost full</p>
          <p class="text-body-medium text-on-surface-variant">You've used 92% of your space.</p>
          <a href="#" class="self-start text-label-large text-primary outline-none" @click.prevent>Manage storage</a>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      id="inset-focus-ring"
      title="Inset focus ring (Compose)"
      description="createM3UI({ focusRing: 'inset' }) switches the whole app to Compose's inset focus ring (RippleDefaults.InsetFocusRingThemeConfiguration): a 2dp secondary stroke at the edge over a 3dp onSecondary one, drawn inside the element and following its shape, growing in with the FastSpatial spring, in place of the focus state layer. v-focus-ring and every component follow it. data-m3-focus=&quot;inset&quot; on any element does the same for what's inside it, as here: press Tab through the row."
      :code="`// main.ts: the whole app
app.use(createM3UI({ focusRing: 'inset' }))

<!-- or only part of the page -->
<div data-m3-focus=&quot;inset&quot;>
  <div v-focus-ring tabindex=&quot;0&quot; class=&quot;rounded-2xl bg-surface-container p-4&quot;>Photos</div>
  <MButton>Save</MButton>
  <MCheckbox v-model=&quot;checked&quot; label=&quot;Checkbox&quot; />
  <MSwitch v-model=&quot;on&quot; />
</div>`"
    >
      <div data-m3-focus="inset" class="flex w-full flex-wrap items-center gap-4">
        <div
          v-focus-ring
          v-state-layer
          tabindex="0"
          class="flex cursor-pointer select-none flex-col items-center gap-2 rounded-2xl bg-surface-container p-4 text-label-large outline-none"
        >
          <MIcon name="photo_library" class="text-primary" />
          Photos
        </div>
        <MButton>Save</MButton>
        <MButton variant="outlined">Cancel</MButton>
        <MCheckbox v-model="insetChecked" label="Checkbox" />
        <MSwitch v-model="insetOn" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Value</h3>
    <TypesTable :types="types" />

    <MCard class="mt-4 overflow-hidden border-s-4 border-s-tertiary p-5">
      <p class="mb-2 text-title-small font-medium">Details</p>
      <ul class="list-inside list-disc space-y-1 text-body-medium text-on-surface-variant">
        <li>It's an outline, so it follows the element's rounded corners and takes no space in the layout</li>
        <li>It shows on <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">:focus-visible</code> only: an element that can't take focus needs a <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">tabindex</code>. <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">within</code> uses <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">:has()</code></li>
        <li>The ring's rule is in the library's theme stylesheet (<code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">[data-m3-focus-ring]</code>); the directive sets <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">--m3-focus-ring-color</code> and <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">--m3-focus-ring-offset</code> on the element</li>
        <li>Under the inset mode (<code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">data-m3-focus="inset"</code> on an ancestor) the ring is an inset outline (outer stroke) plus an inset box-shadow (inner stroke, <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">--m3-focus-ring-inner-color</code>); <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">inset</code> has no effect there, the ring is always inside</li>
        <li>The ring grows in with FastSpatial and, with <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">createM3UI()</code> installed, shrinks back out with FastEffects when focus leaves, as in Compose</li>
        <li>The inner stroke starts inside the element's border: a <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">border</code>…<code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">border-4</code> class is subtracted for you; for a border set another way, put its width in <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">--m3-inset-ring-border</code> on the element</li>
        <li>A focus state layer you paint as a background tint can follow the mode too: write <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">m3-focus-layer:bg-on-surface/10</code> instead of <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">focus-visible:bg-on-surface/10</code> and add <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">data-m3-inset-ring="self"</code> for the ring</li>
        <li>On a component it lands on the component's root element, and Vue ignores it on components with more than one root</li>
      </ul>
    </MCard>

    <ComponentPager current="v-focus-ring" />
  </div>
</template>
