<script setup lang="ts">
import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref('#6750a4')
const colorVal = ref('#6750a4')
const autoModeVal = ref('#6750a4')
const colorCustomPresets = ref('#1976d2')
const colorAlpha = ref('#6750a4cc')
const colorAlphaModal = ref('#00000066')

const colorPickerProps: PropDef[] = [
  { name: 'modelValue', type: 'string', description: 'Selected color in hex format (v-model): #rrggbb, or #rrggbbaa when alpha is on and the color isn\'t opaque. Updates live while picking' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'mode', type: "'docked' | 'modal' | 'auto'", default: "'docked'", description: 'How it opens: a panel under the field, or the same picker as a dialog (its title is the label; the value changes on Confirm); or auto: the dialog in a compact window (under 600px wide, a phone), docked otherwise' },
  { name: 'dialogTitle', type: 'string', description: "The dialog's title (mode=\"modal\"); defaults to the label, then the locale's selectColor" },
  { name: 'presets', type: 'string[]', default: '21-color default set', description: 'Preset color swatches shown in the panel' },
  { name: 'alpha', type: 'boolean', default: 'false', description: 'Adds an opacity slider and an alpha channel to the value' },
  { name: 'recent', type: 'boolean', default: 'true', description: 'Remember picked colors and show them above the presets (localStorage, shared by every picker)' },
  { name: 'recentLimit', type: 'number', default: '7', description: 'How many recent colors to keep' },
  { name: 'eyedropper', type: 'boolean', default: 'true', description: 'Show a button to pick a color from the screen, where the browser supports it (Chrome, Edge)' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the picker' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors()): 12dp corners and the label inside the box; outlined with an outline-variant border, filled on surface-container with no indicator line" },
  { name: 'variant', type: "'outlined' | 'filled'", default: "'outlined'", description: "The field's box: outlined, or filled (surface-container-highest with a bottom indicator, as Compose's TextField; with tonal, the tonal filled box on surface-container with no indicator)" },
  { name: 'labelPosition', type: "'cutout' | 'inside' | 'above'", default: "outlined: 'cutout', filled/tonal: 'inside'", description: "Where the always-small label sits (Compose's TextFieldLabelPosition): cut into the outlined border, inside the box, or above it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label (Compose's minimizedAlignment / Above(alignment))" },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'hint', type: 'string', description: 'Hint text below the field' },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the border' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MColorPicker</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An outlined field that opens a color picker in a dropdown: saturation/brightness area, hue slider, eyedropper,
        HEX/RGB/HSL fields, recent colors and preset swatches. The value updates live while picking; the preview shows
        the color the panel opened with next to the new one (click it to go back). Arrow keys move the area and the
        sliders (Shift for steps of 10).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Color Picker"
      description="Drag the area or the hue slider, type a value in HEX, RGB or HSL, or pick a swatch. Colors you pick show up under Recent."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MColorPicker v-model=&quot;color&quot; label=&quot;Brand color&quot; />
  <div class=&quot;flex items-center gap-3&quot;>
    <span
      class=&quot;h-10 w-10 rounded-full border border-outline-variant&quot;
      :style=&quot;{ backgroundColor: color }&quot;
    />
    <span class=&quot;text-body-medium text-on-surface-variant&quot;>{{ color }}</span>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#6750a4')`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MColorPicker v-model="colorVal" label="Brand color" />
        <div class="flex items-center gap-3">
          <span
            class="h-10 w-10 rounded-full border border-outline-variant"
            :style="{ backgroundColor: colorVal }"
          />
          <span class="text-body-medium text-on-surface-variant">{{ colorVal }}</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Variants & Label Position"
      description="variant=&quot;filled&quot; gives the field Compose's filled TextField box (its label inside); label-position=&quot;above&quot; puts the label above the box, and label-alignment aligns it (Compose's TextFieldLabelPosition). With tonal, filled is the tonal filled box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MColorPicker v-model=&quot;color&quot; label=&quot;Filled&quot; variant=&quot;filled&quot; />
  <MColorPicker v-model=&quot;color&quot; label=&quot;Filled tonal&quot; variant=&quot;filled&quot; tonal />
  <MColorPicker v-model=&quot;color&quot; label=&quot;Outlined tonal&quot; tonal />
  <MColorPicker v-model=&quot;color&quot; label=&quot;Above&quot; label-position=&quot;above&quot; />
  <MColorPicker v-model=&quot;color&quot; label=&quot;Centered&quot; label-alignment=&quot;center&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#6750a4')`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MColorPicker v-model="colorVal" label="Filled" variant="filled" />
        <MColorPicker v-model="colorVal" label="Filled tonal" variant="filled" tonal />
        <MColorPicker v-model="colorVal" label="Outlined tonal" tonal />
        <MColorPicker v-model="colorVal" label="Above" label-position="above" />
        <MColorPicker v-model="colorVal" label="Centered" label-alignment="center" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the trigger M3 Expressive's look, as MTextField's outlined one (Compose's roundedShape and tonalColors()): 12dp corners, a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MColorPicker v-model=&quot;tonalSel&quot; label=&quot;Label&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref('#6750a4')`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MColorPicker v-model="tonalSel" label="Label" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom presets"
      description="Override the default 21 swatches with your own brand palette."
      :code="`<MColorPicker v-model=&quot;color&quot; label=&quot;Accent&quot; :presets=&quot;['#1976d2', '#388e3c', '#f57c00', '#d32f2f', '#7b1fa2']&quot; />`"
      :script="`import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#1976d2')`"
    >
      <MColorPicker v-model="colorCustomPresets" label="Accent" :presets="['#1976d2', '#388e3c', '#f57c00', '#d32f2f', '#7b1fa2']" />
    </ComponentDemo>

    <ComponentDemo
      title="Opacity"
      description="alpha adds an opacity slider and an A field; the value becomes #rrggbbaa when the color isn't fully opaque. In the panel and in the dialog of mode=&quot;modal&quot;."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MColorPicker v-model=&quot;colorAlpha&quot; label=&quot;Overlay&quot; alpha />
  <MColorPicker v-model=&quot;colorAlphaModal&quot; label=&quot;Scrim (dialog)&quot; mode=&quot;modal&quot; alpha />
</div>`"
      :script="`import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const colorAlpha = ref('#6750a4cc')
const colorAlphaModal = ref('#00000066')`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MColorPicker v-model="colorAlpha" label="Overlay" alpha />
        <MColorPicker v-model="colorAlphaModal" label="Scrim (dialog)" mode="modal" alpha />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Modal mode"
      description="With mode=&quot;modal&quot; the field opens the same picker as a dialog instead of the panel under it, titled by the label (or dialog-title); the color only changes on Confirm, instead of live as in the panel. Handy on small screens."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MColorPicker v-model=&quot;color&quot; label=&quot;Accent&quot; mode=&quot;modal&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#6750a4')`"
    >
      <div class="w-full sm:w-80">
        <MColorPicker v-model="colorVal" label="Accent" mode="modal" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto mode"
      description="With mode=&quot;auto&quot; it opens as a dialog on a phone (a window under 600px wide, M3&apos;s compact size class) and docked under the field on wider windows; the window decides, not the field. Narrow the window (or open the page on a phone) and open it again: an open one keeps its mode until it closes."
      :code="`<div class=&quot;w-full sm:w-80&quot;>
  <MColorPicker v-model=&quot;color&quot; label=&quot;Accent&quot; mode=&quot;auto&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MColorPicker } from '@m3ui-vue/m3ui-vue'

const color = ref('#6750a4')`"
    >
      <div class="w-full sm:w-80">
        <MColorPicker v-model="autoModeVal" label="Accent" mode="auto" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="colorPickerProps" />

    <ComponentPager current="MColorPicker" />
  </div>
</template>
