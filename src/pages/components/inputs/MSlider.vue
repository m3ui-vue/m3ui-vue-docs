<script setup lang="ts">
import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const sliderVal = ref(40)
// Each demo has its own value: a slider dragged re-renders only its demo's sliders, not every one on the page
const sizesVal = ref(40)
const stopsVal = ref(40)
const verticalVal = ref(40)
const iconVal = ref(40)
const endIconVal = ref(60)
const colorsVal = ref(40)
const thumbIconVal = ref(40)
const sliderCentered = ref(0)
const sliderRange = ref<[number, number]>([20, 70])
const musicVolume = ref(65)
const musicBass = ref(10)
const musicTreble = ref(-5)
const eqLow = ref(50)
const eqMid = ref(70)
const eqHigh = ref(40)
const vertCentered = ref(0)
const vertRange = ref<[number, number]>([30, 75])
const changeVal = ref(40)
const committed = ref(40)
const customVal = ref(60)
const customRange = ref<[number, number]>([25, 75])

const sliderProps: PropDef[] = [
  { name: 'modelValue', type: 'number | [number, number]', description: 'Current value — a tuple when variant is range' },
  { name: 'min', type: 'number', default: '0', description: 'Minimum value' },
  { name: 'max', type: 'number', default: '100', description: 'Maximum value' },
  { name: 'step', type: 'number', default: '1', description: 'Step increment: the values emitted snap to it. While dragging (without stops) the thumb follows the pointer smoothly and settles on its step when released' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the slider' },
  { name: 'label', type: 'string', description: 'Label text; it names the slider for assistive technology (aria-labelledby). An aria-label attribute goes on the slider element and wins over it' },
  { name: 'showValue', type: 'boolean', default: 'false', description: 'Show current value beside label' },
  { name: 'showTooltip', type: 'boolean', default: 'false', description: 'Show the value indicator (inverse surface, label large) 12px above the thumb while dragging' },
  { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Slider orientation' },
  { name: 'topToBottom', type: 'boolean', default: 'true', description: "Vertical only: the minimum at the top, growing downward, like Compose's VerticalSlider(topToBottom = true); the up arrow moves the thumb up. false puts the minimum at the bottom (a volume or equalizer)" },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'xs'", description: 'M3 size tier (track / corner / handle height): xs 16/8/44, sm 24/8/44, md 40/12/44, lg 56/16/68, xl 96/28/108; the handle is 4px wide in all of them' },
  { name: 'variant', type: "'standard' | 'centered' | 'range'", default: "'standard'", description: 'Standard, centered (from middle), or range (two thumbs)' },
  { name: 'stops', type: 'boolean', default: 'false', description: 'A discrete slider: a tick at each step (max 28 drawn) between the track\'s end corners, colored for the piece it is on, and a dragged thumb snaps from step to step' },
  { name: 'icon', type: 'string', description: 'Inset icon 10px into the piece at the track\'s start (the active one); when the thumb gets too close it moves to just after the thumb, on the inactive piece, recolored, and back. Sized per tier (md/lg 24px, xl 32px; xs/sm 14/16px are a plus)' },
  { name: 'endIcon', type: 'string', description: 'Inset icon 10px into the piece at the track\'s end (the inactive one); when the thumb gets too close it moves to just before the thumb, on the active piece, and back. Takes the place of the end stop indicator' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: "'primary'", description: 'Base color — used for the fill and thumb unless overridden by fillColor/thumbColor' },
  { name: 'fillColor', type: 'string', description: 'Custom color (hex, rgb(), a CSS var…) for the filled/active track (and the stop indicators and icons on the inactive one) — not limited to the 4 M3 roles. Defaults to color' },
  { name: 'thumbColor', type: 'string', description: 'Custom color (hex, rgb(), a CSS var…) for the thumb (bar or icon) — not limited to the 4 M3 roles. Defaults to color' },
  { name: 'thumbIcon', type: 'string', description: 'Replaces the draggable bar thumb with a Material Symbol icon' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Adds the asterisk; a slider always has a value, so use rules (e.g. min(1)) for limits' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema. See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
]

const sliderEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'number | [number, number]', description: 'While dragging and on each key press — powers v-model' },
  { name: 'change', payload: 'number | [number, number]', description: "Once the user finishes changing the value: on releasing a drag or a tap, and on each key up: arrows, Page Up/Down (a tenth of the steps, 1 to 10), Home/End (Compose's onValueChangeFinished). Save or seek here instead of on every step" },
  { name: 'blur', payload: '—', description: 'Focus left the slider (both thumbs, for a range)' },
]

const sliderSlots: SlotDef[] = [
  { name: 'thumb', description: "Replaces the thumb (each of a range's two), centered on its position, like Compose's thumb lambda. Scope: { value, index, dragging, focused, disabled }" },
  { name: 'track', description: "Replaces what is drawn in the track (pieces, stop indicators, ticks, inset icons), like Compose's track lambda. It fills the track's box, drawn from the minimum's end (mirrored right to left, and top to bottom when vertical). Scope: { value, percent, startPercent, endPercent, vertical, dragging, disabled }" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSlider</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The M3 slider — vertical bar thumb, rounded track with gap, standard/centered/range variants, horizontal or
        vertical.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Standard Slider"
      description="M3 slider with vertical bar thumb, rounded track with gap, and optional tooltip."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;val&quot; label=&quot;Volume&quot; :show-value=&quot;true&quot; :show-tooltip=&quot;true&quot; />
  <MSlider v-model=&quot;val&quot; label=&quot;Tertiary&quot; :show-value=&quot;true&quot; color=&quot;tertiary&quot; />
  <MSlider :model-value=&quot;60&quot; label=&quot;Disabled&quot; :disabled=&quot;true&quot; :show-value=&quot;true&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="sliderVal" label="Volume" :show-value="true" :show-tooltip="true" />
        <MSlider v-model="sliderVal" label="Tertiary" :show-value="true" color="tertiary" />
        <MSlider :model-value="60" label="Disabled" :disabled="true" :show-value="true" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="The five M3 size tiers, XS (default) to XL: track 16/24/40/56/96px with corners 8/8/12/16/28px, a 4px handle 44px tall (68px for LG, 108px for XL)."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;val&quot; label=&quot;XS&quot; size=&quot;xs&quot; :show-value=&quot;true&quot; />
  <MSlider v-model=&quot;val&quot; label=&quot;SM&quot; size=&quot;sm&quot; :show-value=&quot;true&quot; />
  <MSlider v-model=&quot;val&quot; label=&quot;MD&quot; size=&quot;md&quot; :show-value=&quot;true&quot; :show-tooltip=&quot;true&quot; />
  <MSlider v-model=&quot;val&quot; label=&quot;LG&quot; size=&quot;lg&quot; :show-value=&quot;true&quot; :show-tooltip=&quot;true&quot; />
  <MSlider v-model=&quot;val&quot; label=&quot;XL&quot; size=&quot;xl&quot; :show-value=&quot;true&quot; :show-tooltip=&quot;true&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="sizesVal" label="XS" size="xs" :show-value="true" />
        <MSlider v-model="sizesVal" label="SM" size="sm" :show-value="true" />
        <MSlider v-model="sizesVal" label="MD" size="md" :show-value="true" :show-tooltip="true" />
        <MSlider v-model="sizesVal" label="LG" size="lg" :show-value="true" :show-tooltip="true" />
        <MSlider v-model="sizesVal" label="XL" size="xl" :show-value="true" :show-tooltip="true" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Stops"
      description="A discrete slider: a tick at each step between the track's end corners (none in the thumb's gap), in the inactive track's color on the active piece and the active color on the inactive one, plus the stop indicator at the end."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;val&quot; label=&quot;Step 10&quot; :step=&quot;10&quot; :stops=&quot;true&quot; :show-value=&quot;true&quot; size=&quot;sm&quot; />
  <MSlider v-model=&quot;val&quot; label=&quot;Step 20&quot; :step=&quot;20&quot; :stops=&quot;true&quot; :show-value=&quot;true&quot; size=&quot;md&quot; color=&quot;secondary&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="stopsVal" label="Step 10" :step="10" :stops="true" :show-value="true" size="sm" />
        <MSlider v-model="stopsVal" label="Step 20" :step="20" :stops="true" :show-value="true" size="md" color="secondary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical"
      description="Vertical orientation. Same design rotated — the thumb becomes horizontal. Supports icons, stops, and tooltip. Like Compose's VerticalSlider, the minimum is at the top by default (topToBottom); the last two set :top-to-bottom=&quot;false&quot; to grow upward. The track fills the height its box gives it (shorter than 160px too) and is 160px tall when nothing sets one."
      :code="`<div class=&quot;flex items-stretch gap-8&quot; style=&quot;height: 360px&quot;>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;val&quot; orientation=&quot;vertical&quot; :show-tooltip=&quot;true&quot; size=&quot;xs&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>XS</span>
  </div>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;val&quot; orientation=&quot;vertical&quot; :show-tooltip=&quot;true&quot; size=&quot;sm&quot; icon=&quot;volume_up&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Volume</span>
  </div>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;val&quot; orientation=&quot;vertical&quot; :show-tooltip=&quot;true&quot; size=&quot;md&quot; icon=&quot;brightness_6&quot; color=&quot;tertiary&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Brightness</span>
  </div>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;val&quot; orientation=&quot;vertical&quot; :top-to-bottom=&quot;false&quot; :show-tooltip=&quot;true&quot; size=&quot;lg&quot; icon=&quot;thermostat&quot; color=&quot;secondary&quot; :step=&quot;10&quot; :stops=&quot;true&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Temperature (bottom up)</span>
  </div>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;val&quot; orientation=&quot;vertical&quot; :top-to-bottom=&quot;false&quot; :show-tooltip=&quot;true&quot; size=&quot;xl&quot; icon=&quot;speed&quot; color=&quot;error&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Speed (bottom up)</span>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)`"
    >
      <div class="flex items-stretch gap-8" style="height: 360px">
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="verticalVal" orientation="vertical" :show-tooltip="true" size="xs" />
          <span class="text-label-small text-on-surface-variant">XS</span>
        </div>
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="verticalVal" orientation="vertical" :show-tooltip="true" size="sm" icon="volume_up" />
          <span class="text-label-small text-on-surface-variant">Volume</span>
        </div>
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="verticalVal" orientation="vertical" :show-tooltip="true" size="md" icon="brightness_6" color="tertiary" />
          <span class="text-label-small text-on-surface-variant">Brightness</span>
        </div>
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="verticalVal" orientation="vertical" :top-to-bottom="false" :show-tooltip="true" size="lg" icon="thermostat" color="secondary" :step="10" :stops="true" />
          <span class="text-label-small text-on-surface-variant">Temperature (bottom up)</span>
        </div>
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="verticalVal" orientation="vertical" :top-to-bottom="false" :show-tooltip="true" size="xl" icon="speed" color="error" />
          <span class="text-label-small text-on-surface-variant">Speed (bottom up)</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical in a Short Box"
      description="A vertical slider fills the box it sits in, even one shorter than its 160px default: here a 96px toolbar."
      :code="`<div class=&quot;flex h-24 items-stretch gap-4 rounded-lg bg-surface-container px-4 py-2&quot;>
  <MSlider v-model=&quot;val&quot; orientation=&quot;vertical&quot; size=&quot;xs&quot; />
  <MSlider v-model=&quot;val&quot; orientation=&quot;vertical&quot; size=&quot;sm&quot; color=&quot;tertiary&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)`"
    >
      <div class="flex h-24 items-stretch gap-4 rounded-lg bg-surface-container px-4 py-2">
        <MSlider v-model="verticalVal" orientation="vertical" size="xs" />
        <MSlider v-model="verticalVal" orientation="vertical" size="sm" color="tertiary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Centered"
      description="Starts from the middle — for values like -50 to 50. The active track extends from center toward the value."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;val&quot; :min=&quot;-50&quot; :max=&quot;50&quot; variant=&quot;centered&quot; :show-tooltip=&quot;true&quot; :show-value=&quot;true&quot; label=&quot;Balance&quot; size=&quot;sm&quot; />
  <MSlider v-model=&quot;val&quot; :min=&quot;-50&quot; :max=&quot;50&quot; variant=&quot;centered&quot; :show-tooltip=&quot;true&quot; :show-value=&quot;true&quot; label=&quot;Pan&quot; size=&quot;md&quot; color=&quot;tertiary&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(0)`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="sliderCentered" :min="-50" :max="50" variant="centered" :show-tooltip="true" :show-value="true" label="Balance" size="sm" />
        <MSlider v-model="sliderCentered" :min="-50" :max="50" variant="centered" :show-tooltip="true" :show-value="true" label="Pan" size="md" color="tertiary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Range"
      description="Two thumbs to select a range. The active track spans between both values. A thumb never passes the other, so v-model is always [low, high]; on two overlapping thumbs, the drag's direction picks one. Each thumb is a slider of its own for the keyboard and screen readers (Tab between them, arrows, Home, End), and label names the pair."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;range&quot; variant=&quot;range&quot; :show-tooltip=&quot;true&quot; :show-value=&quot;true&quot; label=&quot;Price range&quot; size=&quot;sm&quot; />
  <MSlider v-model=&quot;range&quot; variant=&quot;range&quot; :show-tooltip=&quot;true&quot; :show-value=&quot;true&quot; label=&quot;Age range&quot; size=&quot;md&quot; color=&quot;secondary&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const range = ref<[number, number]>([20, 70])`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="sliderRange" variant="range" :show-tooltip="true" :show-value="true" label="Price range" size="sm" />
        <MSlider v-model="sliderRange" variant="range" :show-tooltip="true" :show-value="true" label="Age range" size="md" color="secondary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With Icon"
      description="Inset icons, as in M3's slider with track icons: icon sits 10px into the active piece at the start, endIcon 10px into the inactive piece at the end. Drag the thumb close to one and it jumps past the thumb to the other piece, recolored, and comes back once there is room. Meant for the medium, large and extra large tiers."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;iconVal&quot; icon=&quot;volume_up&quot; :show-tooltip=&quot;true&quot; size=&quot;md&quot; />
  <MSlider v-model=&quot;endIconVal&quot; icon=&quot;music_note&quot; end-icon=&quot;music_off&quot; :show-tooltip=&quot;true&quot; size=&quot;lg&quot; color=&quot;tertiary&quot; />
  <MSlider v-model=&quot;endIconVal&quot; icon=&quot;brightness_low&quot; end-icon=&quot;brightness_high&quot; size=&quot;xl&quot; color=&quot;secondary&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const iconVal = ref(40)
const endIconVal = ref(60)`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="iconVal" icon="volume_up" :show-tooltip="true" size="md" />
        <MSlider v-model="endIconVal" icon="music_note" end-icon="music_off" :show-tooltip="true" size="lg" color="tertiary" />
        <MSlider v-model="endIconVal" icon="brightness_low" end-icon="brightness_high" size="xl" color="secondary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Independent Colors"
      description="color picks an M3 role and is the shared default for both the fill and the thumb. fillColor and thumbColor override each independently — unlike color, they accept any CSS color (hex, rgb(), a var…), not just the four M3 roles, so you can match an arbitrary brand color. The unfilled track stays secondary-container, as in M3."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;val&quot; color=&quot;tertiary&quot; :show-value=&quot;true&quot; label=&quot;color (M3 role)&quot; />
  <MSlider v-model=&quot;val&quot; fill-color=&quot;#e63946&quot; :show-value=&quot;true&quot; label=&quot;fillColor (hex)&quot; />
  <MSlider v-model=&quot;val&quot; thumb-color=&quot;#4361ee&quot; :show-value=&quot;true&quot; label=&quot;thumbColor (hex)&quot; />
  <MSlider v-model=&quot;val&quot; fill-color=&quot;#2a9d8f&quot; thumb-color=&quot;#f4a261&quot; :show-value=&quot;true&quot; label=&quot;both, independent hex&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="colorsVal" color="tertiary" :show-value="true" label="color (M3 role)" />
        <MSlider v-model="colorsVal" fill-color="#e63946" :show-value="true" label="fillColor (hex)" />
        <MSlider v-model="colorsVal" thumb-color="#4361ee" :show-value="true" label="thumbColor (hex)" />
        <MSlider v-model="colorsVal" fill-color="#2a9d8f" thumb-color="#f4a261" :show-value="true" label="both, independent hex" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Thumb Icon"
      description="thumbIcon replaces the draggable bar with a Material Symbol icon, with its own thumbColor. It keeps the same edge margin as the bar thumb, and grows slightly on press instead of pinching thin."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;val&quot; thumb-icon=&quot;drag_indicator&quot; :show-value=&quot;true&quot; label=&quot;Default&quot; />
  <MSlider v-model=&quot;val&quot; thumb-icon=&quot;volume_up&quot; thumb-color=&quot;#e76f51&quot; :show-value=&quot;true&quot; label=&quot;Custom color (hex)&quot; />
  <MSlider v-model=&quot;range&quot; variant=&quot;range&quot; thumb-icon=&quot;drag_indicator&quot; thumb-color=&quot;#264653&quot; :show-value=&quot;true&quot; label=&quot;Range&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)
const range = ref<[number, number]>([20, 70])`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="thumbIconVal" thumb-icon="drag_indicator" :show-value="true" label="Default" />
        <MSlider v-model="thumbIconVal" thumb-icon="volume_up" thumb-color="#e76f51" :show-value="true" label="Custom color (hex)" />
        <MSlider v-model="sliderRange" variant="range" thumb-icon="drag_indicator" thumb-color="#264653" :show-value="true" label="Range" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical Centered & Range"
      description="Centered and range variants also work vertically."
      :code="`<div class=&quot;flex items-stretch gap-8&quot; style=&quot;height: 300px&quot;>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;vertCentered&quot; orientation=&quot;vertical&quot; variant=&quot;centered&quot; :min=&quot;-50&quot; :max=&quot;50&quot; :show-tooltip=&quot;true&quot; size=&quot;sm&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Centered</span>
  </div>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;vertCentered&quot; orientation=&quot;vertical&quot; variant=&quot;centered&quot; :min=&quot;-50&quot; :max=&quot;50&quot; :show-tooltip=&quot;true&quot; size=&quot;md&quot; color=&quot;tertiary&quot; icon=&quot;swap_vert&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>With icon</span>
  </div>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;vertRange&quot; orientation=&quot;vertical&quot; variant=&quot;range&quot; :show-tooltip=&quot;true&quot; size=&quot;sm&quot; color=&quot;secondary&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Range</span>
  </div>
  <div class=&quot;flex flex-1 flex-col items-center gap-2&quot;>
    <MSlider v-model=&quot;vertRange&quot; orientation=&quot;vertical&quot; variant=&quot;range&quot; :show-tooltip=&quot;true&quot; size=&quot;lg&quot; color=&quot;error&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Range LG</span>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const vertCentered = ref(0)
const vertRange = ref<[number, number]>([30, 75])`"
    >
      <div class="flex items-stretch gap-8" style="height: 300px">
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="vertCentered" orientation="vertical" variant="centered" :min="-50" :max="50" :show-tooltip="true" size="sm" />
          <span class="text-label-small text-on-surface-variant">Centered</span>
        </div>
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="vertCentered" orientation="vertical" variant="centered" :min="-50" :max="50" :show-tooltip="true" size="md" color="tertiary" icon="swap_vert" />
          <span class="text-label-small text-on-surface-variant">With icon</span>
        </div>
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="vertRange" orientation="vertical" variant="range" :show-tooltip="true" size="sm" color="secondary" />
          <span class="text-label-small text-on-surface-variant">Range</span>
        </div>
        <div class="flex flex-1 flex-col items-center gap-2">
          <MSlider v-model="vertRange" orientation="vertical" variant="range" :show-tooltip="true" size="lg" color="error" />
          <span class="text-label-small text-on-surface-variant">Range LG</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Change on Release"
      description="update:modelValue fires on every step; change fires once the drag or tap ends, and on each key up (Compose's onValueChangeFinished): the place to save a setting or seek a player once."
      :code="`<div class=&quot;w-full space-y-2&quot;>
  <MSlider v-model=&quot;val&quot; label=&quot;Drag me&quot; :show-value=&quot;true&quot; @change=&quot;committed = $event as number&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>Committed: <span class=&quot;tabular-nums text-on-surface&quot;>{{ committed }}</span></p>
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(40)
const committed = ref(40)`"
    >
      <div class="w-full space-y-2">
        <MSlider v-model="changeVal" label="Drag me" :show-value="true" @change="committed = $event as number" />
        <p class="text-body-medium text-on-surface-variant">Committed: <span class="tabular-nums text-on-surface">{{ committed }}</span></p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Thumb and Track"
      description="The #thumb and #track slots replace the thumb and what the track draws, like Compose's thumb and track lambdas (SliderWithCustomTrackAndThumbSample). The track slot is drawn from the minimum's end; percent, startPercent and endPercent say where the thumb and the active piece are."
      :code="`<div class=&quot;w-full space-y-6&quot;>
  <MSlider v-model=&quot;val&quot; label=&quot;Custom thumb and track&quot;>
    <template #thumb=&quot;{ value }&quot;>
      <span class=&quot;grid size-10 place-items-center rounded-full bg-primary text-label-large tabular-nums text-on-primary shadow-elevation-2&quot;>{{ value }}</span>
    </template>
    <template #track=&quot;{ percent }&quot;>
      <div class=&quot;absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-container-highest&quot; />
      <div class=&quot;absolute start-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary&quot; :style=&quot;{ width: percent + '%' }&quot; />
    </template>
  </MSlider>
  <MSlider v-model=&quot;customRange&quot; variant=&quot;range&quot; label=&quot;Range with custom thumbs&quot;>
    <template #thumb=&quot;{ dragging }&quot;>
      <span class=&quot;block size-5 rounded-full border-2 border-tertiary bg-surface transition-transform&quot; :class=&quot;dragging &amp;&amp; 'scale-125'&quot; />
    </template>
  </MSlider>
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const val = ref(60)
const customRange = ref<[number, number]>([25, 75])`"
    >
      <div class="w-full space-y-6">
        <MSlider v-model="customVal" label="Custom thumb and track">
          <template #thumb="{ value }">
            <span class="grid size-10 place-items-center rounded-full bg-primary text-label-large tabular-nums text-on-primary shadow-elevation-2">{{ value }}</span>
          </template>
          <template #track="{ percent }">
            <div class="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-container-highest" />
            <div class="absolute start-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-primary" :style="{ width: percent + '%' }" />
          </template>
        </MSlider>
        <MSlider v-model="customRange" variant="range" label="Range with custom thumbs">
          <template #thumb="{ dragging }">
            <span class="block size-5 rounded-full border-2 border-tertiary bg-surface transition-transform" :class="dragging && 'scale-125'" />
          </template>
        </MSlider>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Audio Mixer"
      description="Practical example combining horizontal and vertical sliders with icons, centered variant, and different sizes."
      :code="`<div class=&quot;w-full rounded-xl bg-surface-container p-6&quot;>
  <p class=&quot;mb-4 text-title-medium font-medium text-on-surface&quot;>Audio Mixer</p>

  <div class=&quot;mb-6 space-y-4&quot;>
    <MSlider v-model=&quot;volume&quot; icon=&quot;volume_up&quot; label=&quot;Master Volume&quot; :show-value=&quot;true&quot; :show-tooltip=&quot;true&quot; size=&quot;md&quot; />
    <MSlider v-model=&quot;bass&quot; :min=&quot;-20&quot; :max=&quot;20&quot; variant=&quot;centered&quot; label=&quot;Bass&quot; :show-value=&quot;true&quot; :show-tooltip=&quot;true&quot; size=&quot;sm&quot; color=&quot;secondary&quot; />
    <MSlider v-model=&quot;low&quot; :min=&quot;-20&quot; :max=&quot;20&quot; variant=&quot;centered&quot; label=&quot;Treble&quot; :show-value=&quot;true&quot; :show-tooltip=&quot;true&quot; size=&quot;sm&quot; color=&quot;tertiary&quot; />
  </div>

  <p class=&quot;mb-3 text-label-large text-on-surface-variant&quot;>Equalizer</p>
  <div class=&quot;flex items-stretch gap-6&quot; style=&quot;height: 240px&quot;>
    <div class=&quot;flex flex-1 flex-col items-center gap-1&quot;>
      <MSlider v-model=&quot;eqLow&quot; orientation=&quot;vertical&quot; :top-to-bottom=&quot;false&quot; :show-tooltip=&quot;true&quot; size=&quot;lg&quot; icon=&quot;graphic_eq&quot; color=&quot;secondary&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>Low</span>
    </div>
    <div class=&quot;flex flex-1 flex-col items-center gap-1&quot;>
      <MSlider v-model=&quot;eqMid&quot; orientation=&quot;vertical&quot; :top-to-bottom=&quot;false&quot; :show-tooltip=&quot;true&quot; size=&quot;lg&quot; icon=&quot;graphic_eq&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>Mid</span>
    </div>
    <div class=&quot;flex flex-1 flex-col items-center gap-1&quot;>
      <MSlider v-model=&quot;eqHigh&quot; orientation=&quot;vertical&quot; :top-to-bottom=&quot;false&quot; :show-tooltip=&quot;true&quot; size=&quot;lg&quot; icon=&quot;graphic_eq&quot; color=&quot;tertiary&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>High</span>
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSlider } from '@m3ui-vue/m3ui-vue'

const volume = ref(65)
const bass = ref(10)
const low = ref(-5)
const eqLow = ref(50)
const eqMid = ref(70)
const eqHigh = ref(40)`"
    >
      <div class="w-full rounded-xl bg-surface-container p-6">
        <p class="mb-4 text-title-medium font-medium text-on-surface">Audio Mixer</p>

        <div class="mb-6 space-y-4">
          <MSlider v-model="musicVolume" icon="volume_up" label="Master Volume" :show-value="true" :show-tooltip="true" size="md" />
          <MSlider v-model="musicBass" :min="-20" :max="20" variant="centered" label="Bass" :show-value="true" :show-tooltip="true" size="sm" color="secondary" />
          <MSlider v-model="musicTreble" :min="-20" :max="20" variant="centered" label="Treble" :show-value="true" :show-tooltip="true" size="sm" color="tertiary" />
        </div>

        <p class="mb-3 text-label-large text-on-surface-variant">Equalizer</p>
        <div class="flex items-stretch gap-6" style="height: 240px">
          <div class="flex flex-1 flex-col items-center gap-1">
            <MSlider v-model="eqLow" orientation="vertical" :top-to-bottom="false" :show-tooltip="true" size="lg" icon="graphic_eq" color="secondary" />
            <span class="text-label-small text-on-surface-variant">Low</span>
          </div>
          <div class="flex flex-1 flex-col items-center gap-1">
            <MSlider v-model="eqMid" orientation="vertical" :top-to-bottom="false" :show-tooltip="true" size="lg" icon="graphic_eq" />
            <span class="text-label-small text-on-surface-variant">Mid</span>
          </div>
          <div class="flex flex-1 flex-col items-center gap-1">
            <MSlider v-model="eqHigh" orientation="vertical" :top-to-bottom="false" :show-tooltip="true" size="lg" icon="graphic_eq" color="tertiary" />
            <span class="text-label-small text-on-surface-variant">High</span>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="sliderProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="sliderEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="sliderSlots" />

    <ComponentPager current="MSlider" />
  </div>
</template>
