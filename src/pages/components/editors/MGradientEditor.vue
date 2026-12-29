<script setup lang="ts">
import { computed, ref } from 'vue'
import { MGradientEditor, MIcon, MIconButton, gradientColorAt, gradientToCss, parseGradient } from '@m3ui-vue/m3ui-vue'
import type { Gradient, GradientPreset } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const hero = ref<Gradient>({
  type: 'linear',
  angle: 135,
  stops: [{ color: '#6750a4', position: 0 }, { color: '#e07a9b', position: 60 }, { color: '#ffc48c', position: 100 }],
})

const scrim = ref<Gradient>({
  type: 'linear',
  angle: 0,
  stops: [{ color: '#000000d9', position: 0 }, { color: '#00000066', position: 40 }, { color: '#00000000', position: 75 }],
})

const scale = ref<Gradient>({
  type: 'linear',
  angle: 90,
  stops: [{ color: '#2b6cb0', position: 0 }, { color: '#f6e05e', position: 55 }, { color: '#c53030', position: 100 }],
})
const days = [
  { day: 'Mon', temp: 9 }, { day: 'Tue', temp: 14 }, { day: 'Wed', temp: 21 }, { day: 'Thu', temp: 27 },
  { day: 'Fri', temp: 33 }, { day: 'Sat', temp: 24 }, { day: 'Sun', temp: 12 },
]
// 0 to 35 °C along the gradient
const colorOf = (temp: number) => gradientColorAt(scale.value, (temp / 35) * 100)

const brand = ref<Gradient>({ type: 'linear', angle: 90, stops: [{ color: '#0b5cad', position: 0 }, { color: '#23b5a6', position: 100 }] })
const swatches = ['#0b5cad', '#23b5a6', '#f2b134', '#ed553b', '#173f5f', '#ffffff']
const kits: GradientPreset[] = [
  { label: 'Ocean', value: 'linear-gradient(90deg, #0b5cad, #23b5a6)' },
  { label: 'Sunrise', value: 'linear-gradient(45deg, #ed553b, #f2b134)' },
  { label: 'Deep', value: 'linear-gradient(180deg, #173f5f, #0b5cad)' },
]

// What the theme file has: a string
const background = ref('conic-gradient(from 45deg, tomato, gold 30%, mediumseagreen, tomato)')
const editable = computed({
  get: () => parseGradient(background.value) ?? undefined,
  set: (g) => { if (g) background.value = gradientToCss(g) },
})

const current = ref<Gradient>({ type: 'radial', shape: 'circle', center: { x: 35, y: 35 }, stops: [{ color: '#ffe29a', position: 0 }, { color: '#ff5f6d', position: 100 }] })
const history = ref<Gradient[]>([current.value])
function undo() {
  history.value.pop()
  current.value = history.value[history.value.length - 1]!
}

const keys = [
  ['Tab', 'Go through the color stops, then the rest of the controls.'],
  ['Arrow keys', 'Move the stop one step; on the preview, turn the angle or move the center.'],
  ['Shift + arrow keys', 'Ten steps, or 15° for the angle.'],
  ['Page Up / Page Down', 'Ten steps.'],
  ['Home / End', 'To the start or the end of the bar.'],
  ['Enter', 'Open the color of the stop.'],
  ['Delete / Backspace', 'Remove the stop.'],
  ['Escape', 'Cancel a drag and put everything back.'],
]

const componentProps: PropDef[] = [
  { name: 'modelValue', type: 'Gradient', description: 'The gradient (v-model): { type, angle?, center?, shape?, extent?, repeating?, stops: { color, position }[] }. Without it the editor keeps its own.' },
  { name: 'types', type: "('linear' | 'radial' | 'conic')[]", default: 'all three', description: 'The kinds of gradient to choose from. With one, the choice is not shown.' },
  { name: 'alpha', type: 'boolean', default: 'true', description: 'Colors can be see-through (an opacity slider in the color picker).' },
  { name: 'colorPresets', type: 'string[]', description: "Swatches in the color picker, such as a brand's colors." },
  { name: 'pickerMode', type: "'docked' | 'modal' | 'auto'", default: "'auto'", description: 'How the color picker opens; auto is a dialog on phones.' },
  { name: 'presets', type: '{ label?, value }[] | false', description: 'Gradients to start from, as data or as CSS strings. false hides them.' },
  { name: 'preview', type: 'boolean', default: 'true', description: 'The live preview, where the angle and the center are dragged.' },
  { name: 'previewHeight', type: 'number', default: '160', description: 'Height of the preview in px.' },
  { name: 'inputs', type: 'boolean', default: 'true', description: 'The fields for the angle, the center and the shape.' },
  { name: 'showCss', type: 'boolean', default: 'true', description: 'The gradient as CSS, to copy, type or paste.' },
  { name: 'step', type: 'number', default: '1', description: 'Percent a stop moves by, dragging and with the arrow keys. The position field takes anything.' },
  { name: 'minStops', type: 'number', default: '2', description: 'Fewest stops: at this many, none can be removed.' },
  { name: 'maxStops', type: 'number', default: '12', description: 'Most stops.' },
  { name: 'label', type: 'string', description: 'Accessible name; defaults to "Gradient editor" in the app language.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Shows the gradient without letting it change.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables everything.' },
]
const componentSlots: SlotDef[] = [
  { name: 'preview', scope: '{ gradient, css }', description: 'Drawn over the preview: a sample heading or button on the gradient.' },
  { name: 'actions', scope: '{ gradient, css }', description: 'More buttons after the built-in ones.' },
]
const componentEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'Gradient', description: 'The new gradient, live while dragging or picking a color (v-model).' },
  { name: 'change', payload: 'Gradient', description: 'The gradient once an edit is done. The one to save or to put in an undo history.' },
  { name: 'select', payload: 'number', description: 'The index of the stop that got selected.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MGradientEditor</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Build a gradient on a bar of color stops: linear, radial or conic, with an angle and a center you drag on a live preview,
        opacity per color, even spacing, presets, and the CSS to copy or paste back. The value is a plain object. Its colors are
        your data, so they stay the same in every theme. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A background, live"
      description="Click the bar to add a color, drag it past the others, drag it away to remove it. Turn the angle on the preview, or type any value."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MGradientEditor v-model=&quot;hero&quot; />
  <div class=&quot;flex items-center gap-4 rounded-xl p-6 text-white&quot; :style=&quot;{ background: gradientToCss(hero) }&quot;>
    <MIcon name=&quot;album&quot; :size=&quot;40&quot; />
    <div>
      <p class=&quot;text-title-large&quot;>Evening mix</p>
      <p class=&quot;text-body-medium&quot;>48 songs, 3 hours</p>
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MGradientEditor, MIcon, gradientToCss } from '@m3ui-vue/m3ui-vue'
import type { Gradient } from '@m3ui-vue/m3ui-vue'

const hero = ref<Gradient>({
  type: 'linear',
  angle: 135,
  stops: [{ color: '#6750a4', position: 0 }, { color: '#e07a9b', position: 60 }, { color: '#ffc48c', position: 100 }],
})`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MGradientEditor v-model="hero" />
        <div class="flex items-center gap-4 rounded-xl p-6 text-white" :style="{ background: gradientToCss(hero) }">
          <MIcon name="album" :size="40" />
          <div>
            <p class="text-title-large">Evening mix</p>
            <p class="text-body-medium">48 songs, 3 hours</p>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A see-through scrim"
      description="Every color has its opacity, over a checkerboard on the bar. The #preview slot draws on top of the gradient, here to check that a caption stays readable."
      :code="`<MGradientEditor v-model=&quot;scrim&quot; class=&quot;max-w-lg&quot; :types=&quot;['linear']&quot; :presets=&quot;false&quot; :preview-height=&quot;220&quot;>
  <template #preview>
    <div class=&quot;flex h-full flex-col justify-end p-5 text-white&quot;>
      <p class=&quot;text-headline-small&quot;>Night train to Lisbon</p>
      <p class=&quot;text-body-medium&quot;>A documentary in three parts</p>
    </div>
  </template>
</MGradientEditor>`"
      :script="`import { ref } from 'vue'
import { MGradientEditor } from '@m3ui-vue/m3ui-vue'
import type { Gradient } from '@m3ui-vue/m3ui-vue'

const scrim = ref<Gradient>({
  type: 'linear',
  angle: 0,
  stops: [{ color: '#000000d9', position: 0 }, { color: '#00000066', position: 40 }, { color: '#00000000', position: 75 }],
})`"
    >
      <MGradientEditor v-model="scrim" class="max-w-lg" :types="['linear']" :presets="false" :preview-height="220">
        <template #preview>
          <div class="flex h-full flex-col justify-end p-5 text-white">
            <p class="text-headline-small">Night train to Lisbon</p>
            <p class="text-body-medium">A documentary in three parts</p>
          </div>
        </template>
      </MGradientEditor>
    </ComponentDemo>

    <ComponentDemo
      title="Colors for data"
      description="Only the bar and its fields: gradientColorAt() gives the color of each value, from cold to hot."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <div class=&quot;flex h-36 items-end gap-2&quot;>
    <div v-for=&quot;d in days&quot; :key=&quot;d.day&quot; class=&quot;flex flex-1 flex-col items-center gap-1&quot;>
      <span class=&quot;text-label-small text-on-surface-variant&quot;>{{ d.temp }}°</span>
      <div class=&quot;w-full rounded-sm&quot; :style=&quot;{ height: \`\${d.temp * 2.6}px\`, background: colorOf(d.temp) }&quot; />
      <span class=&quot;text-label-small&quot;>{{ d.day }}</span>
    </div>
  </div>
  <MGradientEditor v-model=&quot;scale&quot; label=&quot;Temperature scale&quot; :types=&quot;['linear']&quot; :alpha=&quot;false&quot; :preview=&quot;false&quot; :inputs=&quot;false&quot; :show-css=&quot;false&quot; :presets=&quot;false&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MGradientEditor, gradientColorAt } from '@m3ui-vue/m3ui-vue'
import type { Gradient } from '@m3ui-vue/m3ui-vue'

const scale = ref<Gradient>({
  type: 'linear',
  angle: 90,
  stops: [{ color: '#2b6cb0', position: 0 }, { color: '#f6e05e', position: 55 }, { color: '#c53030', position: 100 }],
})
const days = [
  { day: 'Mon', temp: 9 }, { day: 'Tue', temp: 14 }, { day: 'Wed', temp: 21 }, { day: 'Thu', temp: 27 },
  { day: 'Fri', temp: 33 }, { day: 'Sat', temp: 24 }, { day: 'Sun', temp: 12 },
]
// 0 to 35 °C along the gradient
const colorOf = (temp: number) => gradientColorAt(scale.value, (temp / 35) * 100)`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <div class="flex h-36 items-end gap-2">
          <div v-for="d in days" :key="d.day" class="flex flex-1 flex-col items-center gap-1">
            <span class="text-label-small text-on-surface-variant">{{ d.temp }}°</span>
            <div class="w-full rounded-sm" :style="{ height: `${d.temp * 2.6}px`, background: colorOf(d.temp) }" />
            <span class="text-label-small">{{ d.day }}</span>
          </div>
        </div>
        <MGradientEditor v-model="scale" label="Temperature scale" :types="['linear']" :alpha="false" :preview="false" :inputs="false" :show-css="false" :presets="false" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Inside a brand"
      description="Opaque colors only, the brand's swatches in the color picker, three stops at most, and presets written as CSS."
      :code="`<MGradientEditor
  v-model=&quot;brand&quot;
  class=&quot;max-w-lg&quot;
  :types=&quot;['linear']&quot;
  :alpha=&quot;false&quot;
  :color-presets=&quot;swatches&quot;
  :presets=&quot;kits&quot;
  :max-stops=&quot;3&quot;
  :preview-height=&quot;120&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MGradientEditor } from '@m3ui-vue/m3ui-vue'
import type { Gradient, GradientPreset } from '@m3ui-vue/m3ui-vue'

const brand = ref<Gradient>({ type: 'linear', angle: 90, stops: [{ color: '#0b5cad', position: 0 }, { color: '#23b5a6', position: 100 }] })
const swatches = ['#0b5cad', '#23b5a6', '#f2b134', '#ed553b', '#173f5f', '#ffffff']
const kits: GradientPreset[] = [
  { label: 'Ocean', value: 'linear-gradient(90deg, #0b5cad, #23b5a6)' },
  { label: 'Sunrise', value: 'linear-gradient(45deg, #ed553b, #f2b134)' },
  { label: 'Deep', value: 'linear-gradient(180deg, #173f5f, #0b5cad)' },
]`"
    >
      <MGradientEditor
        v-model="brand"
        class="max-w-lg"
        :types="['linear']"
        :alpha="false"
        :color-presets="swatches"
        :presets="kits"
        :max-stops="3"
        :preview-height="120"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Stored as a CSS string"
      description="parseGradient() and gradientToCss() keep a plain string in your data. Named colors, turns, missing positions and corners are understood; what cannot be kept exactly (sizes in px, several layers) gives null instead of a guess."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MGradientEditor v-model=&quot;editable&quot; :presets=&quot;false&quot; :show-css=&quot;false&quot; />
  <code class=&quot;break-all rounded-md bg-surface-container-high p-3 text-body-small&quot;>{{ background }}</code>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MGradientEditor, gradientToCss, parseGradient } from '@m3ui-vue/m3ui-vue'

// What the theme file has: a string
const background = ref('conic-gradient(from 45deg, tomato, gold 30%, mediumseagreen, tomato)')
const editable = computed({
  get: () => parseGradient(background.value) ?? undefined,
  set: (g) => { if (g) background.value = gradientToCss(g) },
})`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MGradientEditor v-model="editable" :presets="false" :show-css="false" />
        <code class="break-all rounded-md bg-surface-container-high p-3 text-body-small">{{ background }}</code>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Undo"
      description="change fires once per edit (a drag released, a color that rests, a preset), so each one is a step to undo. The #actions slot puts the button with the rest."
      :code="`<MGradientEditor v-model=&quot;current&quot; class=&quot;max-w-lg&quot; :show-css=&quot;false&quot; @change=&quot;(g: Gradient) => history.push(g)&quot;>
  <template #actions>
    <MIconButton icon=&quot;undo&quot; label=&quot;Undo&quot; :disabled=&quot;history.length < 2&quot; @click=&quot;undo&quot; />
  </template>
</MGradientEditor>`"
      :script="`import { ref } from 'vue'
import { MGradientEditor, MIconButton } from '@m3ui-vue/m3ui-vue'
import type { Gradient } from '@m3ui-vue/m3ui-vue'

const current = ref<Gradient>({ type: 'radial', shape: 'circle', center: { x: 35, y: 35 }, stops: [{ color: '#ffe29a', position: 0 }, { color: '#ff5f6d', position: 100 }] })
const history = ref<Gradient[]>([current.value])
function undo() {
  history.value.pop()
  current.value = history.value[history.value.length - 1]!
}`"
    >
      <MGradientEditor v-model="current" class="max-w-lg" :show-css="false" @change="(g: Gradient) => history.push(g)">
        <template #actions>
          <MIconButton icon="undo" label="Undo" :disabled="history.length < 2" @click="undo" />
        </template>
      </MGradientEditor>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <div class="overflow-hidden rounded-lg border border-outline-variant">
      <table class="w-full text-body-medium">
        <tbody>
          <tr v-for="[k, what] in keys" :key="k" class="border-b border-outline-variant last:border-0">
            <td class="w-32 px-4 py-2 font-mono text-label-large sm:w-72">{{ k }}</td>
            <td class="px-4 py-2 text-on-surface-variant">{{ what }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <p class="mb-2 text-body-medium text-on-surface-variant">
      Exported functions that work on a <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Gradient</code> anywhere, a server included:
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">gradientToCss()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">parseGradient()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">gradientColorAt()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reverseGradient()</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">distributeGradientStops()</code>.
    </p>
    <p class="text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">addStop(position?, color?)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">removeStop(index)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">selectStop(index)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reverse()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">distribute()</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">toCss()</code>.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="componentProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="componentSlots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="componentEvents" />

    <ComponentPager current="MGradientEditor" />
  </div>
</template>
