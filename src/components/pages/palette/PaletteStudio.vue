<script setup lang="ts">
import { tr } from '@/i18n'
/**
 * The Palette Builder as a creative tool: a hero painted in the scheme being built (the page's <h1> + intro go in
 * the default slot), the controls beside a stage with a live app screen in that scheme, its role swatches, and the
 * export. Same features as the old PaletteBuilder.vue (Google or classic algorithm, auto or custom secondary and
 * tertiary, generated or hand-edited tokens in light and dark, preview on the whole page, CSS to copy), plus the
 * dynamic color variants and contrast levels the library's generateScheme takes, a seed snippet and a download.
 *
 * The scheme reaches the stage as inline --color-* variables, so every M3 utility and component inside uses it
 * while the rest of the site keeps the reader's palette.
 */
import { computed, defineAsyncComponent, onUnmounted, ref, watch } from 'vue'
import {
  MButton, MButtonGroup, MCheckbox, MChip, MColorPicker, MCopyButton, MIcon, MSegmentedButton, MShape, MTextField,
  generateScheme, palettes, useDevice,
} from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, GeneratedScheme, SchemeVariant, SegmentedOption, ShapeName } from '@m3ui-vue/m3ui-vue'
import { TOKEN_GROUPS, buildClassic, classicSecondary, classicTertiary, hexToHsl, hslToHex } from './classicScheme'
import PalettePreviewApp from './PalettePreviewApp.vue'

// codemirror is heavy: its chunk loads with the export panel's first render, not with the page
const MCodeEditor = defineAsyncComponent(() => import('@m3ui-vue/m3ui-vue/code-editor').then((m) => m.MCodeEditor))

const { isMobile } = useDevice()
const pickerMode = computed(() => (isMobile.value ? 'modal' : 'docked'))

// ── State ──
type BuilderMode = 'generated' | 'manual'
type ThemeMode = 'light' | 'dark'

const builderMode = ref<BuilderMode>('generated')
const modeOptions: SegmentedOption<BuilderMode>[] = [
  { value: 'generated', label: tr('Generated'), icon: 'auto_awesome' },
  { value: 'manual', label: tr('Manual'), icon: 'tune' },
]
const themeMode = ref<ThemeMode>(
  typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light',
)
const themeOptions: ButtonGroupOption<ThemeMode>[] = [
  { value: 'light', label: tr('Light'), icon: 'light_mode' },
  { value: 'dark', label: tr('Dark'), icon: 'dark_mode' },
]
const paletteName = ref('my-brand')

const primaryHex = ref('#6750A4')
const autoSecondary = ref(true)
const secondaryHex = ref('#4355B9')
const autoTertiary = ref(true)
const tertiaryHex = ref('#6E5676')

const useGoogle = ref(true)
const algorithmOptions: ButtonGroupOption<boolean>[] = [
  { value: true, label: tr('Dynamic color'), icon: 'auto_awesome' },
  { value: false, label: tr('Classic'), icon: 'gradient' },
]

const variants: { value: SchemeVariant; label: string }[] = [
  { value: 'tonal-spot', label: tr('Tonal spot') },
  { value: 'expressive', label: tr('Expressive') },
  { value: 'vibrant', label: tr('Vibrant') },
  { value: 'fidelity', label: tr('Fidelity') },
  { value: 'content', label: tr('Content') },
  { value: 'neutral', label: tr('Neutral') },
  { value: 'monochrome', label: tr('Monochrome') },
  { value: 'rainbow', label: tr('Rainbow') },
  { value: 'fruit-salad', label: tr('Fruit salad') },
]
const variant = ref<SchemeVariant>('tonal-spot')
const contrastOptions: SegmentedOption<string>[] = [
  { value: '0', label: tr('Standard') },
  { value: '0.5', label: tr('Medium') },
  { value: '1', label: tr('High') },
]
const contrastValue = ref('0')
const contrast = computed(() => Number(contrastValue.value))

// ── Seeds: the palettes' seeds to start from, or a random one ──
const starters = palettes.filter((p) => p.seed)
function surprise() {
  primaryHex.value = hslToHex(Math.floor(Math.random() * 360), 55 + Math.floor(Math.random() * 30), 38 + Math.floor(Math.random() * 16))
}

// ── Classic scheme ──
const classicSecondaryHex = computed(() => (autoSecondary.value ? classicSecondary(primaryHex.value) : secondaryHex.value))
const classicTertiaryHex = computed(() => (autoTertiary.value ? classicTertiary(primaryHex.value) : tertiaryHex.value))
const classicLight = computed(() => buildClassic(primaryHex.value, classicSecondaryHex.value, classicTertiaryHex.value, false))
const classicDark = computed(() => buildClassic(primaryHex.value, classicSecondaryHex.value, classicTertiaryHex.value, true))

// ── Google scheme ──
// A custom secondary or tertiary color takes the key-color roles of a scheme seeded with it, the way Material Theme
// Builder treats extra key colors.
const generated = ref<GeneratedScheme>({ light: {}, dark: {} })
const KEY_ROLES = ['', 'on-', '-container', 'on--container', '-fixed', '-fixed-dim', 'on--fixed', 'on--fixed-variant']
const roleName = (pattern: string, key: string) =>
  pattern.startsWith('on-') ? `on-${key}${pattern.slice(3)}` : `${key}${pattern}`
function borrowKeyRoles(target: GeneratedScheme, from: GeneratedScheme, key: 'secondary' | 'tertiary') {
  for (const mode of ['light', 'dark'] as const) {
    for (const pattern of KEY_ROLES) {
      const value = from[mode][roleName(pattern, 'primary')]
      if (value) target[mode][roleName(pattern, key)] = value
    }
  }
}
let generation = 0
watch([primaryHex, autoSecondary, secondaryHex, autoTertiary, tertiaryHex, variant, contrast], async () => {
  const mine = ++generation
  const options = { variant: variant.value, contrast: contrast.value }
  const scheme = await generateScheme(primaryHex.value, options)
  if (!autoSecondary.value) borrowKeyRoles(scheme, await generateScheme(secondaryHex.value, options), 'secondary')
  if (!autoTertiary.value) borrowKeyRoles(scheme, await generateScheme(tertiaryHex.value, options), 'tertiary')
  if (mine === generation) generated.value = scheme
}, { immediate: true })

const generatedLight = computed(() => (useGoogle.value ? generated.value.light : classicLight.value))
const generatedDark = computed(() => (useGoogle.value ? generated.value.dark : classicDark.value))

const effectiveSecondaryHex = computed(() => (!useGoogle.value ? classicSecondaryHex.value
  : autoSecondary.value ? generated.value.light.secondary ?? '' : secondaryHex.value))
const effectiveTertiaryHex = computed(() => (!useGoogle.value ? classicTertiaryHex.value
  : autoTertiary.value ? generated.value.light.tertiary ?? '' : tertiaryHex.value))

// ── Manual mode ──
const manualLight = ref<Record<string, string>>({})
const manualDark = ref<Record<string, string>>({})
const selectedToken = ref('primary')
function seedManual() {
  manualLight.value = { ...generatedLight.value }
  manualDark.value = { ...generatedDark.value }
}
watch(builderMode, (m) => {
  if (m === 'manual' && Object.keys(manualLight.value).length === 0) seedManual()
})
function resetGroup(groupTokens: string[]) {
  const gen = themeMode.value === 'light' ? generatedLight.value : generatedDark.value
  const manual = themeMode.value === 'light' ? manualLight : manualDark
  for (const t of groupTokens) manual.value[t] = gen[t]!
}
function setManualToken(token: string, value: string) {
  if (themeMode.value === 'light') manualLight.value[token] = value
  else manualDark.value[token] = value
}
function getManualToken(token: string): string {
  const map = themeMode.value === 'light' ? manualLight.value : manualDark.value
  return map[token] ?? '#000000'
}
const selectedGroup = computed(() => TOKEN_GROUPS.find((g) => g.tokens.includes(selectedToken.value)) ?? TOKEN_GROUPS[0]!)
function pick(token: string) {
  if (builderMode.value === 'manual') selectedToken.value = token
}

// ── Effective tokens ──
const effectiveLight = computed(() => (builderMode.value === 'generated' ? generatedLight.value : manualLight.value))
const effectiveDark = computed(() => (builderMode.value === 'generated' ? generatedDark.value : manualDark.value))
const shown = computed(() => (themeMode.value === 'light' ? effectiveLight.value : effectiveDark.value))
const tokenOf = (key: string) => shown.value[key] ?? ''

/** The scheme as inline CSS variables, for the hero and the stage */
const schemeVars = computed(() => {
  const vars: Record<string, string> = {}
  for (const [k, v] of Object.entries(shown.value)) vars[`--color-${k}`] = v
  vars['color-scheme'] = themeMode.value
  return vars
})

// ── Export ──
function tokensToVars(tokens: Record<string, string>, indent = '  '): string {
  return Object.entries(tokens).map(([k, v]) => `${indent}--color-${k}: ${v};`).join('\n')
}
const safeName = computed(() => paletteName.value.trim() || 'my-brand')
const generatedCss = computed(() =>
  `[data-palette='${safeName.value}'] {\n${tokensToVars(effectiveLight.value)}\n}\n\n[data-palette='${safeName.value}'].dark {\n${tokensToVars(effectiveDark.value)}\n}`)

// The seed snippet only describes what createM3UI's seed can rebuild: Google's algorithm, one seed, untouched tokens
const seedExportable = computed(() => useGoogle.value && autoSecondary.value && autoTertiary.value && builderMode.value === 'generated')
const seedSnippet = computed(() => {
  const opts: string[] = []
  if (variant.value !== 'tonal-spot') opts.push(`variant: '${variant.value}'`)
  if (contrast.value !== 0) opts.push(`contrast: ${contrast.value}`)
  const seedOptions = opts.length ? `,\n  seedOptions: { ${opts.join(', ')} },` : ','
  return `import { createM3UI } from '@m3ui-vue/m3ui-vue'\n\napp.use(createM3UI({\n  seed: '${primaryHex.value}'${seedOptions}\n}))`
})
type ExportKind = 'css' | 'seed'
const exportKind = ref<ExportKind>('css')
const exportOptions = computed<ButtonGroupOption<ExportKind>[]>(() => [
  { value: 'css', label: 'CSS', icon: 'css' },
  { value: 'seed', label: 'Seed', icon: 'eco', disabled: !seedExportable.value },
])
watch(seedExportable, (ok) => { if (!ok) exportKind.value = 'css' })
const exportCode = computed(() => (exportKind.value === 'css' ? generatedCss.value : seedSnippet.value))

function download() {
  const blob = new Blob([generatedCss.value + '\n'], { type: 'text/css' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${safeName.value}.css`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ── Preview on the whole page ──
const isPreviewing = ref(false)
let styleEl: HTMLStyleElement | null = null
let prevPalette: string | null = null
function injectStyle() {
  styleEl?.remove()
  styleEl = document.createElement('style')
  styleEl.id = 'm3-palette-builder-preview'
  styleEl.textContent = `[data-palette='__preview__'] {\n${tokensToVars(effectiveLight.value)}\n}\n[data-palette='__preview__'].dark {\n${tokensToVars(effectiveDark.value)}\n}`
  document.head.appendChild(styleEl)
}
function applyPreview() {
  prevPalette = document.documentElement.getAttribute('data-palette')
  injectStyle()
  document.documentElement.setAttribute('data-palette', '__preview__')
  isPreviewing.value = true
}
function clearPreview() {
  // Unmounting without an active preview must leave the user's palette alone
  if (!isPreviewing.value) return
  styleEl?.remove()
  styleEl = null
  if (prevPalette !== null) document.documentElement.setAttribute('data-palette', prevPalette)
  else document.documentElement.removeAttribute('data-palette')
  prevPalette = null
  isPreviewing.value = false
}
watch([effectiveLight, effectiveDark], () => { if (isPreviewing.value) injectStyle() })
onUnmounted(clearPreview)

// ── The hero's mark morphs a step each time the seed settles ──
const heroShapes: ShapeName[] = ['Cookie9Sided', 'Flower', 'Sunny', 'Clover8Leaf', 'SoftBurst', 'Cookie12Sided', 'Puffy']
const heroStep = ref(0)
let morphTimer = 0
watch(primaryHex, () => {
  window.clearTimeout(morphTimer)
  morphTimer = window.setTimeout(() => { heroStep.value++ }, 250)
})
onUnmounted(() => window.clearTimeout(morphTimer))

const seedHsl = computed(() => hexToHsl(primaryHex.value))

// ── Role cards ──
const keyRoles = [
  { key: 'primary', label: tr('Primary') },
  { key: 'secondary', label: tr('Secondary') },
  { key: 'tertiary', label: tr('Tertiary') },
  { key: 'error', label: tr('Error') },
]
const surfaceRamp = [
  'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest',
]
</script>

<template>
  <div class="@container">
    <div class="flex flex-col gap-3 @3xl:gap-4">
      <!-- ══ HERO, in the scheme being built ════════════════════ -->
      <section
        class="studio-hero relative isolate overflow-hidden rounded-[48px] bg-primary-container text-on-primary-container"
        :style="schemeVars"
      >
        <MShape shape="Cookie12Sided" :animate="false" class="pointer-events-none absolute -bottom-28 -start-20 -z-10 h-72 w-72 text-tertiary-container" aria-hidden="true" />
        <div class="grid items-center gap-8 px-6 py-8 @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:px-12 @3xl:py-12">
          <div class="studio-intro min-w-0">
            <slot />
          </div>
          <div class="relative mx-auto aspect-square w-48 @3xl:w-64" aria-hidden="true">
            <MShape :shape="heroShapes[heroStep % heroShapes.length]!" class="h-full w-full text-primary" />
            <span class="absolute inset-0 grid place-items-center text-center font-mono text-title-medium text-on-primary @3xl:text-title-large">
              {{ primaryHex.toUpperCase() }}
            </span>
            <span class="absolute -bottom-1 -end-2 h-[36%] w-[36%] rounded-full bg-tertiary" />
            <span class="absolute -top-1 start-0 h-[26%] w-[26%] rounded-[14px] bg-secondary" />
          </div>
        </div>
      </section>

      <!-- Whole-page preview banner -->
      <div
        v-if="isPreviewing"
        class="flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-secondary-container px-5 py-3 text-on-secondary-container"
        role="status"
      >
        <p class="flex items-center gap-2 text-body-medium">
          <MIcon name="palette" :size="20" />
          Previewing <strong>{{ safeName }}</strong>: the entire page is using your palette.
        </p>
        <MButton variant="filled" morph icon="restart_alt" @click="clearPreview">Restore</MButton>
      </div>

      <div class="grid gap-3 @4xl:grid-cols-[21rem_minmax(0,1fr)] @4xl:gap-4">
        <!-- ══ CONTROLS ═════════════════════════════════════════ -->
        <aside class="flex min-w-0 flex-col gap-3 @4xl:self-start">
          <!-- Seeds -->
          <section class="flex flex-col gap-4 rounded-[32px] bg-surface-container-low p-5">
            <header class="flex items-center justify-between gap-2">
              <h2 class="flex items-center gap-2 text-title-large font-medium text-on-surface">
                <MShape shape="Flower" class="h-7 w-7 text-primary" aria-hidden="true" />
                Seeds
              </h2>
              <MButton variant="tonal" size="sm" morph icon="casino" @click="surprise">Surprise me</MButton>
            </header>

            <div class="flex items-center gap-3">
              <span class="h-14 w-14 shrink-0 rounded-[18px] shadow-elevation-1" :style="{ backgroundColor: primaryHex }" aria-hidden="true" />
              <MColorPicker v-model="primaryHex" label="Primary (seed)" :mode="pickerMode" class="min-w-0 flex-1" />
            </div>

            <div class="flex flex-col gap-1">
              <div class="flex items-center gap-3">
                <span class="h-14 w-14 shrink-0 rounded-full shadow-elevation-1" :style="{ backgroundColor: effectiveSecondaryHex }" aria-hidden="true" />
                <MColorPicker
                  v-model="secondaryHex"
                  :label="autoSecondary ? 'Secondary (auto)' : tr('Secondary')"
                  :disabled="autoSecondary"
                  :mode="pickerMode"
                  class="min-w-0 flex-1"
                />
              </div>
              <MCheckbox v-model="autoSecondary" label="Derive automatically" class="ms-16" />
            </div>

            <div class="flex flex-col gap-1">
              <div class="flex items-center gap-3">
                <span class="h-14 w-14 shrink-0 rounded-[10px] shadow-elevation-1" :style="{ backgroundColor: effectiveTertiaryHex }" aria-hidden="true" />
                <MColorPicker
                  v-model="tertiaryHex"
                  :label="autoTertiary ? 'Tertiary (auto)' : tr('Tertiary')"
                  :disabled="autoTertiary"
                  :mode="pickerMode"
                  class="min-w-0 flex-1"
                />
              </div>
              <MCheckbox v-model="autoTertiary" label="Derive automatically" class="ms-16" />
            </div>

            <div>
              <p class="mb-2 text-label-large text-on-surface-variant">Start from a palette</p>
              <div class="flex flex-wrap gap-1.5">
                <button
                  v-for="p in starters"
                  :key="p.id"
                  type="button"
                  class="h-8 w-8 rounded-full outline-offset-2 transition-[border-radius] duration-300 hover:rounded-[10px] focus-visible:outline-2 focus-visible:outline-primary"
                  :class="p.seed?.toLowerCase() === primaryHex.toLowerCase() ? 'rounded-[10px] ring-2 ring-on-surface ring-offset-2 ring-offset-surface-container-low' : ''"
                  :style="{ backgroundColor: p.seed }"
                  :title="p.label"
                  :aria-label="`${p.label} (${p.seed})`"
                  @click="primaryHex = p.seed!"
                />
              </div>
            </div>
          </section>

          <!-- Algorithm, variant, contrast -->
          <section class="flex flex-col gap-4 rounded-[32px] bg-surface-container-low p-5">
            <h2 class="flex items-center gap-2 text-title-large font-medium text-on-surface">
              <MShape shape="Gem" class="h-7 w-7 text-tertiary" aria-hidden="true" />
              Algorithm
            </h2>
            <MButtonGroup v-model="useGoogle" :options="algorithmOptions" variant="connected" selection-required size="sm" class="w-full" />
            <p class="text-body-small text-on-surface-variant">
              {{ useGoogle
                ? "Google's dynamic color (material-color-utilities): balanced, accessible tones, the same algorithm as the library's seed option."
                : 'Classic: keeps the colors closer to the ones you pick, with fixed lightness steps for each role.' }}
            </p>
            <template v-if="useGoogle">
              <div>
                <p class="mb-2 text-label-large text-on-surface-variant">Variant</p>
                <div class="flex flex-wrap gap-1.5">
                  <MChip
                    v-for="v in variants"
                    :key="v.value"
                    type="filter"
                    :selected="variant === v.value"
                    @update:selected="variant = v.value"
                  >{{ v.label }}</MChip>
                </div>
              </div>
              <div>
                <p class="mb-2 text-label-large text-on-surface-variant">Contrast</p>
                <MSegmentedButton v-model="contrastValue" :options="contrastOptions" density="compact" class="w-full" />
              </div>
            </template>
          </section>

          <!-- Name and editing mode -->
          <section class="flex flex-col gap-4 rounded-[32px] bg-surface-container-low p-5">
            <h2 class="flex items-center gap-2 text-title-large font-medium text-on-surface">
              <MShape shape="Clover4Leaf" class="h-7 w-7 text-secondary" aria-hidden="true" />
              Tokens
            </h2>
            <MTextField v-model="paletteName" label="Palette name" placeholder="my-brand" variant="outlined" />
            <MSegmentedButton v-model="builderMode" :options="modeOptions" class="w-full" />
            <template v-if="builderMode === 'manual'">
              <p class="text-body-small text-on-surface-variant">
                Edit each token by hand, in light and dark (switch the stage). Initialized from the generated values.
                Pick a token in the swatches to change it.
              </p>
              <div class="flex flex-col gap-3 rounded-[20px] bg-surface-container-high p-4">
                <div class="flex items-center gap-3">
                  <span class="h-12 w-12 shrink-0 rounded-[14px] border border-outline-variant" :style="{ backgroundColor: getManualToken(selectedToken) }" aria-hidden="true" />
                  <div class="min-w-0">
                    <p class="truncate text-title-small font-medium text-on-surface">{{ selectedToken }}</p>
                    <p class="text-label-medium text-on-surface-variant">{{ selectedGroup.label }} · {{ themeMode }}</p>
                  </div>
                </div>
                <MColorPicker
                  :key="selectedToken + themeMode"
                  :model-value="getManualToken(selectedToken)"
                  :label="selectedToken"
                  :mode="pickerMode"
                  @update:model-value="setManualToken(selectedToken, $event)"
                />
                <div class="flex flex-wrap gap-2">
                  <MButton variant="text" size="sm" icon="refresh" @click="resetGroup(selectedGroup.tokens)">Reset {{ selectedGroup.label }}</MButton>
                  <MButton variant="text" size="sm" icon="restart_alt" @click="seedManual">Reset all from generated</MButton>
                </div>
              </div>
            </template>
          </section>
        </aside>

        <!-- ══ STAGE ════════════════════════════════════════════ -->
        <div class="flex min-w-0 flex-col gap-3 @4xl:gap-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <MButtonGroup v-model="themeMode" :options="themeOptions" variant="connected" selection-required size="sm" />
            <MButton v-if="!isPreviewing" morph icon="visibility" @click="applyPreview">Preview on page</MButton>
            <MButton v-else variant="tonal" color="error" morph icon="visibility_off" @click="clearPreview">Remove preview</MButton>
          </div>

          <!-- The app screen on a backdrop, all in the scheme -->
          <div
            class="stage relative isolate overflow-hidden rounded-[40px] bg-surface-container px-4 py-8 @2xl:px-10"
            :class="themeMode === 'dark' ? 'dark' : ''"
            :style="schemeVars"
          >
            <MShape shape="Sunny" :animate="false" class="pointer-events-none absolute -end-16 -top-16 -z-10 h-64 w-64 text-primary-container" aria-hidden="true" />
            <MShape shape="Clover4Leaf" :animate="false" class="pointer-events-none absolute -bottom-20 -start-16 -z-10 h-56 w-56 text-tertiary-container" aria-hidden="true" />
            <div class="mx-auto w-full max-w-[360px] overflow-hidden rounded-[36px] border-[6px] border-surface-container-highest shadow-elevation-3">
              <PalettePreviewApp />
            </div>
          </div>

          <!-- Key roles -->
          <div class="grid grid-cols-2 gap-2 @3xl:grid-cols-4">
            <div v-for="r in keyRoles" :key="r.key" class="flex min-w-0 flex-col overflow-hidden rounded-[28px]">
              <component
                :is="builderMode === 'manual' ? 'button' : 'div'"
                :type="builderMode === 'manual' ? 'button' : undefined"
                class="swatch flex min-h-24 flex-col justify-between p-3 text-start"
                :class="{ 'is-picked': builderMode === 'manual' && selectedToken === r.key }"
                :style="{ backgroundColor: tokenOf(r.key), color: tokenOf(`on-${r.key}`) }"
                @click="pick(r.key)"
              >
                <span class="text-title-medium font-medium">{{ r.label }}</span>
                <span class="font-mono text-label-medium">{{ tokenOf(r.key) }}</span>
              </component>
              <component
                :is="builderMode === 'manual' ? 'button' : 'div'"
                :type="builderMode === 'manual' ? 'button' : undefined"
                class="swatch flex min-h-16 flex-col justify-between p-3 text-start"
                :class="{ 'is-picked': builderMode === 'manual' && selectedToken === `${r.key}-container` }"
                :style="{ backgroundColor: tokenOf(`${r.key}-container`), color: tokenOf(`on-${r.key}-container`) }"
                @click="pick(`${r.key}-container`)"
              >
                <span class="text-label-large">Container</span>
                <span class="font-mono text-label-small">{{ tokenOf(`${r.key}-container`) }}</span>
              </component>
            </div>
          </div>

          <!-- Surface ramp -->
          <div class="grid grid-cols-5 overflow-hidden rounded-[28px]">
            <component
              :is="builderMode === 'manual' ? 'button' : 'div'"
              v-for="(s, i) in surfaceRamp"
              :key="s"
              :type="builderMode === 'manual' ? 'button' : undefined"
              class="swatch flex min-h-24 min-w-0 flex-col justify-end p-2 text-start @2xl:p-3"
              :class="{ 'is-picked': builderMode === 'manual' && selectedToken === s }"
              :style="{ backgroundColor: tokenOf(s), color: tokenOf('on-surface') }"
              :title="`${s} · ${tokenOf(s)}`"
              @click="pick(s)"
            >
              <span class="truncate text-label-small">{{ [tr('Lowest'), tr('Low'), tr('Container'), tr('High'), tr('Highest')][i] }}</span>
              <span class="hidden truncate font-mono text-label-small opacity-70 @2xl:block">{{ tokenOf(s) }}</span>
            </component>
          </div>

          <!-- Every token, by group -->
          <details class="group rounded-[28px] bg-surface-container-low" :open="builderMode === 'manual'">
            <summary class="flex cursor-pointer list-none items-center justify-between gap-2 rounded-[28px] px-5 py-4 text-title-medium font-medium text-on-surface outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary">
              <span class="flex items-center gap-2"><MIcon name="grid_view" :size="22" /> Every token ({{ themeMode }})</span>
              <MIcon name="expand_more" :size="24" class="transition-transform duration-300 group-open:rotate-180" />
            </summary>
            <div class="flex flex-col gap-5 px-5 pb-5">
              <div v-for="g in TOKEN_GROUPS" :key="g.label">
                <p class="mb-2 text-label-large text-on-surface-variant">{{ g.label }}</p>
                <div class="grid grid-cols-2 gap-1.5 @2xl:grid-cols-3 @4xl:grid-cols-4">
                  <component
                    :is="builderMode === 'manual' ? 'button' : 'div'"
                    v-for="t in g.tokens"
                    :key="t"
                    :type="builderMode === 'manual' ? 'button' : undefined"
                    class="token flex min-w-0 items-center gap-2 rounded-[14px] p-1.5 pe-2 text-start"
                    :class="builderMode === 'manual' && selectedToken === t ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container text-on-surface'"
                    @click="pick(t)"
                  >
                    <span class="h-8 w-8 shrink-0 rounded-[10px] border border-outline-variant" :style="{ backgroundColor: tokenOf(t) }" />
                    <span class="min-w-0">
                      <span class="block truncate text-label-medium">{{ t }}</span>
                      <span class="block font-mono text-label-small opacity-70">{{ tokenOf(t) }}</span>
                    </span>
                  </component>
                </div>
              </div>
            </div>
          </details>

          <!-- Export -->
          <section class="flex flex-col gap-3 rounded-[32px] bg-surface-container-low p-4 @2xl:p-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h2 class="flex items-center gap-2 text-title-large font-medium text-on-surface">
                <MShape shape="Cookie6Sided" class="h-7 w-7 text-primary" aria-hidden="true" />
                Export
              </h2>
              <div class="flex flex-wrap items-center gap-2">
                <MButtonGroup v-model="exportKind" :options="exportOptions" variant="connected" selection-required size="sm" />
                <MCopyButton :value="exportCode" variant="tonal" label="Copy the code" />
                <MButton variant="tonal" size="sm" icon="download" @click="download">.css</MButton>
              </div>
            </div>
            <p class="text-body-small text-on-surface-variant">
              <template v-if="exportKind === 'css'">
                Light and dark blocks for <code>[data-palette='{{ safeName }}']</code>: add it to your CSS and pick it with
                <code>useColorPalette()</code> or <code>createM3UI({ palette: '{{ safeName }}' })</code>.
              </template>
              <template v-else>The library rebuilds this scheme from the seed at runtime, no CSS needed.</template>
              <template v-if="!seedExportable"> The seed snippet covers dynamic color with derived secondary and tertiary colors and untouched tokens.</template>
            </p>
            <div class="min-w-0 overflow-hidden rounded-[20px]">
              <MCodeEditor
                :model-value="exportCode"
                :language="exportKind === 'css' ? 'css' : 'javascript'"
                :readonly="true"
                :line-numbers="exportKind === 'css'"
                min-height="160px"
                max-height="480px"
              />
            </div>
          </section>

          <p class="text-body-small text-on-surface-variant">
            Seed {{ primaryHex.toUpperCase() }} · hue {{ seedHsl.h }}° · saturation {{ seedHsl.s }}% · lightness {{ seedHsl.l }}%
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* The page's <h1> and intro, passed in the slot: poster type in the scheme's own colors */
.studio-intro :slotted(h1) {
  margin: 0;
  font-size: clamp(2.75rem, 9cqw, 5rem);
  font-weight: 700;
  line-height: 0.95;
  letter-spacing: -0.045em;
}
.studio-intro :slotted(p) {
  margin: 1rem 0 0;
  max-width: 60ch;
  color: color-mix(in srgb, var(--color-on-primary-container) 85%, transparent);
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
}
.studio-intro :slotted(p a) {
  color: inherit;
  text-decoration: underline;
}

.swatch {
  position: relative;
  outline-offset: -4px;
}
button.swatch {
  cursor: pointer;
}
button.swatch:focus-visible,
button.token:focus-visible {
  outline: 3px solid var(--color-secondary);
}
.swatch.is-picked {
  outline: 3px solid currentColor;
}
</style>
