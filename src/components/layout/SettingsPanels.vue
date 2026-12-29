<script setup lang="ts">
import { tr } from '@/i18n'
/*
 * The site's appearance settings, written once and shown in two places: one part per menu of the top bar's toolbar
 * (palette, font, language), or all of them stacked in the Customize sheet on narrow screens (part="all").
 * The seed color picker is a modal: it lives in TopAppBar, outside any menu (a menu unmounts its content when it
 * closes), so this only emits `seed`.
 */
import { computed } from 'vue'
import { MIcon, MSegmentedButton, MTooltip, useColorPalette, useReducedMotion, useTheme } from '@m3ui-vue/m3ui-vue'
import { siteMotionScheme, setSiteMotionScheme } from '@/composables/useSiteMotion'
import { activeLocaleId, localeOptions, setSiteLocale } from '@/composables/useSiteLocale'
import { siteDirection, setSiteDirection } from '@/composables/useSiteDirection'
import {
  activeFontId,
  fontOptions,
  fontStack,
  monoFontOptions,
  activeMonoFontId,
  setSiteFont,
  setSiteMonoFont,
} from '@/composables/useSiteFont'

const props = withDefaults(defineProps<{ part?: 'palette' | 'swatches' | 'font' | 'language' | 'all' }>(), { part: 'all' })
defineEmits<{ seed: [] }>()

const show = (p: 'palette' | 'font' | 'language') => props.part === 'all' || props.part === p
const all = computed(() => props.part === 'all')
// Only the palette swatches: the toolbar's expressive menu puts the seed and contrast in menu groups of its own
const swatchesOnly = computed(() => props.part === 'swatches')

const { theme } = useTheme()
const { palette, palettes: paletteList, set: setPalette, seed, contrast, setContrast } = useColorPalette()

const themeOptions = [
  { value: 'light', label: tr('Light'), icon: 'light_mode' },
  { value: 'dark', label: tr('Dark'), icon: 'dark_mode' },
  { value: 'system', label: tr('System'), icon: 'brightness_auto' },
]
const themeModel = computed({
  get: () => theme.value as string,
  set: (v: string) => { theme.value = v as typeof theme.value },
})
const directionOptions = [
  { value: 'ltr', label: tr('Left to right'), icon: 'format_textdirection_l_to_r' },
  { value: 'rtl', label: tr('Right to left'), icon: 'format_textdirection_r_to_l' },
]
const directionModel = computed({
  get: () => siteDirection.value as string,
  set: (v: string) => setSiteDirection(v as 'ltr' | 'rtl'),
})
const motionSchemeOptions = [
  { value: 'standard', label: tr('Standard') },
  { value: 'expressive', label: tr('Expressive') },
]
const motionSchemeModel = computed({
  get: () => siteMotionScheme.value as string,
  set: (v: string) => setSiteMotionScheme(v as 'standard' | 'expressive'),
})
const { mode: motionMode } = useReducedMotion()
const reduceOptions = [
  { value: 'system', label: tr('Follow device') },
  { value: 'always', label: tr('Always') },
]
const reduceModel = computed({
  get: () => motionMode.value as string,
  set: (v: string) => { motionMode.value = v as 'system' | 'always' },
})
const contrastOptions = [
  { value: 'standard', label: tr('Default') },
  { value: 'medium', label: tr('Medium') },
  { value: 'high', label: tr('High') },
]
const contrastModel = computed({
  get: () => (contrast.value === 'system' ? 'standard' : contrast.value),
  set: (v: string) => setContrast(v as 'standard' | 'medium' | 'high'),
})
</script>

<template>
  <div class="flex flex-col" :class="all ? 'gap-6' : 'gap-3'">
    <!-- Theme and direction: buttons of their own in the toolbar, so only in the sheet -->
    <section v-if="all">
      <h3 class="mb-3 text-title-small font-medium text-on-surface-variant">Theme</h3>
      <MSegmentedButton v-model="themeModel" :options="themeOptions" class="w-full" />
    </section>
    <section v-if="all">
      <h3 class="mb-3 text-title-small font-medium text-on-surface-variant">Reading direction</h3>
      <MSegmentedButton v-model="directionModel" :options="directionOptions" class="w-full" />
    </section>

    <section v-if="show('palette') || swatchesOnly">
      <h3 v-if="!swatchesOnly" class="mb-3 text-title-small font-medium" :class="all ? 'text-on-surface-variant' : 'text-on-surface'">Color palette</h3>
      <div class="grid" :class="all ? 'gap-2 grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]' : swatchesOnly ? 'grid-cols-8 gap-1.5' : 'gap-2 grid-cols-5'">
        <MTooltip v-for="p in paletteList" :key="p.id" :text="p.label">
          <button
            type="button"
            :aria-label="p.label"
            :aria-pressed="palette === p.id"
            class="flex cursor-pointer items-center justify-center rounded-full transition-[border-radius] duration-200"
            :class="[
              swatchesOnly ? 'size-7 hover:rounded-lg' : 'size-10 hover:rounded-xl',
              palette === p.id ? 'rounded-xl! ring-2 ring-on-surface ring-offset-2 ring-offset-surface-container' : '',
              p.id === 'monochrome' ? 'bg-black dark:bg-white' : '',
            ]"
            :style="p.id === 'monochrome' ? {} : { backgroundColor: p.seed }"
            @click="setPalette(p.id)"
          >
            <MIcon
              v-if="palette === p.id"
              name="check"
              :size="18"
              :class="p.id === 'monochrome' ? 'text-white dark:text-black' : 'text-white'"
            />
          </button>
        </MTooltip>
      </div>
      <button
        v-if="!swatchesOnly"
        type="button"
        class="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-full py-1.5 pe-4 ps-1 text-start text-body-large text-on-surface transition-colors hover:bg-on-surface/8"
        @click="$emit('seed')"
      >
        <span
          class="flex size-10 shrink-0 items-center justify-center rounded-full"
          :class="palette === 'seed' ? 'ring-2 ring-on-surface ring-offset-2 ring-offset-surface-container' : ''"
          :style="{ background: seed ? seed.seed : 'conic-gradient(#f44336, #ffeb3b, #4caf50, #00bcd4, #3f51b5, #e91e63, #f44336)' }"
        >
          <MIcon :name="palette === 'seed' ? 'check' : 'colorize'" :size="18" class="text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]" />
        </span>
        <span class="flex-1">Your own color…</span>
      </button>
      <template v-if="!swatchesOnly">
      <h3 class="mb-2 mt-4 text-title-small font-medium" :class="all ? 'text-on-surface-variant' : 'text-on-surface'">Contrast</h3>
      <MSegmentedButton v-model="contrastModel" :options="contrastOptions" density="compact" class="w-full" />
      </template>
    </section>

    <section v-if="show('font')">
      <h3 class="mb-1 text-title-small font-medium" :class="all ? 'text-on-surface-variant' : 'px-2 text-on-surface'">Font</h3>
      <div class="grid grid-cols-2">
        <button
          v-for="f in fontOptions"
          :key="f.id"
          type="button"
          class="flex cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-2 text-start text-body-large transition-colors hover:bg-on-surface/8"
          :class="activeFontId === f.id && 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container'"
          :style="{ fontFamily: fontStack(f) }"
          @click="setSiteFont(f.id)"
        >
          <span class="truncate">{{ f.label }}</span>
          <MIcon v-if="activeFontId === f.id" name="check" :size="18" class="shrink-0" />
        </button>
      </div>
      <h3 class="mb-1 mt-3 text-title-small font-medium" :class="all ? 'text-on-surface-variant' : 'px-2 text-on-surface'">Code font</h3>
      <div class="grid grid-cols-2">
        <button
          v-for="f in monoFontOptions"
          :key="f.id"
          type="button"
          class="flex cursor-pointer items-center justify-between gap-2 rounded-full px-3 py-2 text-start text-body-medium transition-colors hover:bg-on-surface/8"
          :class="activeMonoFontId === f.id && 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container'"
          :style="{ fontFamily: fontStack(f, 'mono') }"
          @click="setSiteMonoFont(f.id)"
        >
          <span class="truncate">{{ f.label }}</span>
          <MIcon v-if="activeMonoFontId === f.id" name="check" :size="18" class="shrink-0" />
        </button>
      </div>
    </section>

    <section v-if="all">
      <h3 class="mb-3 text-title-small font-medium text-on-surface-variant">Motion scheme</h3>
      <MSegmentedButton v-model="motionSchemeModel" :options="motionSchemeOptions" class="w-full" />
      <h3 class="mb-3 mt-4 text-title-small font-medium text-on-surface-variant">Reduce motion</h3>
      <MSegmentedButton v-model="reduceModel" :options="reduceOptions" class="w-full" />
    </section>

    <section v-if="show('language')">
      <h3 class="text-title-small font-medium" :class="all ? 'text-on-surface-variant' : 'px-2 text-on-surface'">Language</h3>
      <p class="mb-2 text-body-small text-on-surface-variant" :class="!all && 'px-2'">
        Some languages only change the components for now, not the site's own text
      </p>
      <div :class="all ? 'grid grid-cols-2' : 'flex flex-col'">
        <button
          v-for="l in localeOptions"
          :key="l.id"
          type="button"
          class="flex w-full cursor-pointer items-center justify-between gap-3 rounded-full px-3 py-2 text-start text-body-large transition-colors hover:bg-on-surface/8"
          :class="activeLocaleId === l.id && 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container'"
          @click="setSiteLocale(l.id)"
        >
          <span>{{ l.label }}</span>
          <MIcon v-if="activeLocaleId === l.id" name="check" :size="18" class="shrink-0" />
        </button>
      </div>
    </section>
  </div>
</template>
