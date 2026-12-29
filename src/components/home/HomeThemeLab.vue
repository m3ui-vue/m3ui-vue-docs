<script setup lang="ts">
// Live theming on the home: light / dark / system, the 40 built-in palettes (the picked one morphs from a circle into
// a cookie), a scheme generated from the visitor's own color in any of the dynamic color styles, and the language of
// the components' built-in strings. Everything changes the whole site at once.
import { computed, ref } from 'vue'
import {
  MButton, MButtonGroup, MChip, MColorPickerModal, MIcon, MShape, MTooltip, useColorPalette, useTheme,
} from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, SchemeVariant } from '@m3ui-vue/m3ui-vue'
import { activeLocaleId, localeOptions, setSiteLocale } from '@/composables/useSiteLocale'
import { emitDemo } from './demoEvent'

const { theme } = useTheme()
const { palette, palettes, set, seed, setSeed } = useColorPalette()

const modeOptions: ButtonGroupOption<string>[] = [
  { value: 'light', label: 'Light', icon: 'light_mode' },
  { value: 'dark', label: 'Dark', icon: 'dark_mode' },
  { value: 'system', label: 'Auto', icon: 'brightness_auto' },
]
const mode = computed({
  get: () => theme.value as string,
  set: (v) => {
    theme.value = v as typeof theme.value
    emitDemo('theme-cycle', v)
  },
})

function pick(id: string) {
  set(id)
  emitDemo('palette-change', id)
}

// Your own color
const pickerOpen = ref(false)
const draft = ref('#0b57d0')
function openPicker() {
  if (seed.value) draft.value = seed.value.seed
  pickerOpen.value = true
}
const variants: { id: SchemeVariant; label: string }[] = [
  { id: 'tonal-spot', label: 'Tonal spot' },
  { id: 'expressive', label: 'Expressive' },
  { id: 'vibrant', label: 'Vibrant' },
  { id: 'fruit-salad', label: 'Fruit salad' },
  { id: 'rainbow', label: 'Rainbow' },
]
const activeVariant = computed<SchemeVariant>(() => seed.value?.variant ?? 'tonal-spot')
function applySeed(color: string, variant: SchemeVariant = activeVariant.value) {
  setSeed(color, { variant })
  emitDemo('seed-change', { seed: color, variant })
}
function pickVariant(variant: SchemeVariant) {
  applySeed(seed.value?.seed ?? draft.value, variant)
}

function pickLocale(id: string) {
  setSiteLocale(id)
  emitDemo('locale-change', id)
}

// The live roles, drawn with their own tokens
const roles = [
  { name: 'Primary', cls: 'bg-primary text-on-primary', round: true },
  { name: 'Secondary', cls: 'bg-secondary text-on-secondary', round: false },
  { name: 'Tertiary', cls: 'bg-tertiary text-on-tertiary', round: true },
  { name: 'Primary container', cls: 'bg-primary-container text-on-primary-container', round: false },
  { name: 'Tertiary container', cls: 'bg-tertiary-container text-on-tertiary-container', round: true },
  { name: 'Surface', cls: 'bg-surface text-on-surface', round: false },
]
</script>

<template>
  <section class="@container overflow-hidden rounded-[48px] bg-secondary-container text-on-secondary-container">
    <div class="grid gap-8 p-6 @3xl:grid-cols-[1fr_1.15fr] @3xl:gap-10 @3xl:p-10">
      <div class="flex min-w-0 flex-col gap-6">
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-3">
            <MShape shape="Flower" class="h-8 w-8 shrink-0 text-secondary" aria-hidden="true" />
            <p class="text-title-medium opacity-80">Live theming</p>
          </div>
          <h2 class="text-display-small font-medium tracking-[-0.025em] @3xl:text-display-medium">Your color, everywhere.</h2>
          <p class="text-body-large opacity-85">
            Pick a palette, or bring your own color and the whole scheme is generated from it, Material You style.
            This entire site follows along, dark mode included.
          </p>
        </div>

        <div class="flex flex-col gap-2">
          <p class="text-label-large opacity-80">Mode</p>
          <MButtonGroup v-model="mode" :options="modeOptions" selection-required color="secondary" />
        </div>

        <div class="flex flex-col gap-3">
          <p class="text-label-large opacity-80">Your own color</p>
          <div class="flex flex-wrap items-center gap-3">
            <MButton size="md" morph icon="colorize" @click="openPicker">Pick a color</MButton>
            <span v-if="seed" class="flex items-center gap-2 text-label-large">
              <MShape shape="Cookie9Sided" :fill="seed.seed" class="h-9 w-9" aria-hidden="true" />
              {{ seed.seed }}
              <MIcon v-if="palette === 'seed'" name="check_circle" filled :size="18" />
            </span>
          </div>
          <div class="flex flex-wrap gap-2" role="group" aria-label="Scheme style">
            <MChip
              v-for="v in variants"
              :key="v.id"
              type="filter"
              :selected="palette === 'seed' && activeVariant === v.id"
              @click="pickVariant(v.id)"
            >
              {{ v.label }}
            </MChip>
          </div>
          <MColorPickerModal v-model="draft" v-model:show="pickerOpen" title="Your own color" @update:model-value="applySeed($event)" />
        </div>
      </div>

      <div class="flex min-w-0 flex-col gap-6">
        <div class="rounded-[32px] bg-surface-container-lowest p-4 text-on-surface @3xl:p-5">
          <p class="mb-3 text-label-large text-on-surface-variant">40 palettes</p>
          <div class="grid grid-cols-8 gap-1.5 @md:gap-2">
            <MTooltip v-for="p in palettes" :key="p.id" :text="p.label">
              <button
                type="button"
                class="relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-full outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                :aria-label="p.label"
                :aria-pressed="palette === p.id"
                @click="pick(p.id)"
              >
                <MShape
                  :shape="palette === p.id ? 'Cookie9Sided' : 'Circle'"
                  :fill="p.id === 'monochrome' ? undefined : p.seed"
                  class="h-full w-full"
                  :class="p.id === 'monochrome' ? 'text-on-surface' : ''"
                />
                <span v-if="palette === p.id" class="absolute inset-0 flex items-center justify-center" :class="p.id === 'monochrome' ? 'text-surface' : 'text-white'">
                  <MIcon name="check" :size="18" />
                </span>
              </button>
            </MTooltip>
          </div>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div
            v-for="r in roles"
            :key="r.name"
            class="flex aspect-square min-w-0 flex-col overflow-hidden p-3 text-label-medium leading-tight [overflow-wrap:break-word]"
            :class="[r.cls, r.round ? 'items-center justify-center rounded-full text-center' : 'justify-end rounded-[20px]']"
          >
            {{ r.name }}
          </div>
        </div>

        <div class="flex flex-col gap-2">
          <p class="text-label-large opacity-80">Component language</p>
          <p class="text-body-medium opacity-80">
            Every component's built-in strings (dates, validation, empty states) follow along. Some languages translate this whole site too.
          </p>
          <div class="flex flex-wrap gap-2">
            <MChip
              v-for="l in localeOptions"
              :key="l.id"
              type="filter"
              :selected="activeLocaleId === l.id"
              @click="pickLocale(l.id)"
            >
              {{ l.label }}
            </MChip>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
