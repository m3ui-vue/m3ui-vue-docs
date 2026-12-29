<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, onUnmounted, ref } from 'vue'
import {
  MChip,
  MExpansionPanel,
  MColorPicker,
  generateScheme,
  schemeToCss,
  MButton,
  MButtonGroup,
  MFab,
  MIcon,
  MIconButton,
  MScheme,
  MSegmentedButton,
  MShape,
  MSwitch,
  shouldReduceMotion,
  useColorPalette,
  useTheme,
} from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, SegmentedOption, SchemeVariant, ShapeName } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import palettesCss from '@m3ui-vue/m3ui-vue/palettes?raw'
import StylesHero from '@/components/guide/styles/StylesHero.vue'
import StyleSection from '@/components/guide/styles/StyleSection.vue'
import StyleStep from '@/components/guide/styles/StyleStep.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCommand from '@/components/guide/GuideCommand.vue'
import SchemePoster from '@/components/guide/styles/SchemePoster.vue'
import StylesNext from '@/components/guide/styles/StylesNext.vue'

const { palette, palettes, set, seed, setSeed, contrast, activeContrast, setContrast } = useColorPalette()

// The hero's poster names the palette in use
const activeLabel = computed(() =>
  palette.value === 'seed' ? 'Your seed color' : palettes.find((p) => p.id === palette.value)?.label ?? palette.value,
)

// ── Contrast levels ──────────────────────────────────────────────────────────
const contrastLevelOptions: SegmentedOption[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'system', label: 'System' },
]
const contrastModel = computed({
  get: () => contrast.value,
  set: (v: string) => setContrast(v as 'standard' | 'medium' | 'high' | 'system'),
})
const contrastImportCode = `@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
@import '@m3ui-vue/m3ui-vue/palettes-contrast'; /* medium and high, ~27 KB gzipped */
@import '@m3ui-vue/m3ui-vue/styles';`
const contrastApiCode = `// First-visit default ('system' follows the OS accessibility setting)
app.use(createM3UI({ palette: 'teal', contrast: 'system' }))

// At runtime, remembered like the palette
const { contrast, activeContrast, setContrast } = useColorPalette()
setContrast('high')`

// ── Expressive light scheme ─────────────────────────────────────────────────
const schemeStyleOptions: SegmentedOption[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'expressive', label: 'Expressive' },
]
// The page's own toggle, put back when leaving so the rest of the docs keep the site's setting
const initialSchemeStyle = typeof document !== 'undefined' ? document.documentElement.dataset.m3ColorScheme : undefined
const schemeStyle = ref(initialSchemeStyle === 'expressive' ? 'expressive' : 'standard')
function setSchemeStyle(v: string) {
  schemeStyle.value = v
  if (v === 'expressive') document.documentElement.dataset.m3ColorScheme = 'expressive'
  else delete document.documentElement.dataset.m3ColorScheme
}
onUnmounted(() => setSchemeStyle(initialSchemeStyle === 'expressive' ? 'expressive' : 'standard'))
const expressiveSchemeCode = `// main.ts: Compose's expressiveLightColorScheme() for the whole app
app.use(createM3UI({ colorScheme: 'expressive' }))

<!-- or the attribute itself, e.g. in server-rendered HTML -->
<html data-m3-color-scheme="expressive">`


const seedColor = ref(seed.value?.seed ?? '#0b57d0')
const seedVariant = ref<SchemeVariant>(seed.value?.variant ?? 'tonal-spot')
const seedContrast = ref<number>(seed.value?.contrast ?? 0)
const variantOptions: SegmentedOption[] = [
  { value: 'tonal-spot', label: 'Tonal spot' },
  { value: 'vibrant', label: 'Vibrant' },
  { value: 'expressive', label: 'Expressive' },
  { value: 'fidelity', label: 'Fidelity' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'monochrome', label: 'Mono' },
]
const contrastOptions: SegmentedOption[] = [
  { value: 0, label: 'Standard' },
  { value: 0.5, label: 'Medium' },
  { value: 1, label: 'High' },
]
const seedActive = computed(() => palette.value === 'seed')
function applySeed() {
  setSeed(seedColor.value, { variant: seedVariant.value, contrast: seedContrast.value })
}
// Live while it's the active palette
function onSeedChange() {
  if (seedActive.value) applySeed()
}
const copiedSeed = ref(false)
async function copySeedCss() {
  const scheme = await generateScheme(seedColor.value, { variant: seedVariant.value, contrast: seedContrast.value })
  await navigator.clipboard.writeText(schemeToCss(scheme, 'brand'))
  copiedSeed.value = true
  setTimeout(() => { copiedSeed.value = false }, 2000)
}
const seedPluginCode = computed(() => `import { createM3UI } from '@m3ui-vue/m3ui-vue'

app.use(createM3UI({
  seed: '${seedColor.value}',
  seedOptions: { variant: '${seedVariant.value}', contrast: ${seedContrast.value} },
}))`)
const themeColorCode = `app.use(createM3UI({ palette: 'teal', themeColor: 'surface' }))`
const seedRuntimeCode = `import { useColorPalette } from '@m3ui-vue/m3ui-vue'

const { setSeed, set } = useColorPalette()

setSeed('#0b57d0')                       // generate and switch to it
setSeed('#0b57d0', { variant: 'vibrant', contrast: 0.5 })
set('teal')                              // a named palette again (the last choice wins)`
const { theme } = useTheme()
// Dark mode's mark: a sun, a moon-round circle, or half of each for "system"
const themeShape = computed<ShapeName>(() => (theme.value === 'light' ? 'VerySunny' : theme.value === 'dark' ? 'Circle' : 'SemiCircle'))
const demoSwitch = ref(true)

function jump(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: shouldReduceMotion() ? 'auto' : 'smooth', block: 'start' })
}

// ── Built-in palette CSS copy ────────────────────────────────────────────────

const copiedPalette = ref<string | null>(null)

function extractPaletteCSS(id: string): string {
  const light = palettesCss.match(
    new RegExp(`\\[data-palette='${id}'\\](?!\\.dark)\\s*\\{[\\s\\S]*?\\}`)
  )?.[0] ?? ''
  const dark = palettesCss.match(
    new RegExp(`\\[data-palette='${id}'\\]\\.dark\\s*\\{[\\s\\S]*?\\}`)
  )?.[0] ?? ''
  return [light, dark].filter(Boolean).join('\n\n')
}

async function copyPaletteCSS(id: string) {
  await navigator.clipboard.writeText(extractPaletteCSS(id))
  copiedPalette.value = id
  setTimeout(() => { copiedPalette.value = null }, 2000)
}

const themeOptions: ButtonGroupOption<string>[] = [
  { value: 'light', label: 'Light', icon: 'light_mode' },
  { value: 'dark', label: 'Dark', icon: 'dark_mode' },
  { value: 'system', label: 'System', icon: 'brightness_auto' },
]

const darkModeCode = `import { useTheme } from '@m3ui-vue/m3ui-vue'

const { theme, cycle } = useTheme()

// theme is a ref: 'light' | 'dark' | 'system'
theme.value = 'dark'

// or cycle through light → dark → system
cycle()`

const darkModeCssCode = `/* All M3UI tokens adapt automatically.
   No extra CSS needed — just toggle the .dark class. */

/* You can also use Tailwind's dark: modifier in your own code */
<div class="bg-surface dark:bg-surface-dim">
  <p class="text-on-surface">Adapts automatically</p>
</div>`

const installCode = `@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
@import '@m3ui-vue/m3ui-vue/styles';`

const usageCode = `import { useColorPalette } from '@m3ui-vue/m3ui-vue'

const { palette, palettes, set } = useColorPalette()

// Switch to teal
set('teal')`

const pluginCode = `import { createM3UI } from '@m3ui-vue/m3ui-vue'

app.use(createM3UI({ palette: 'teal' }))`

const pluginFixedCode = `import { createM3UI } from '@m3ui-vue/m3ui-vue'

// Always boots with 'teal', ignoring any palette a returning visitor
// already has stored in localStorage. set() still works live within
// the session — it just stops persisting while this is on.
app.use(createM3UI({ palette: 'teal', persistPalette: false }))`

const customPaletteCode = `/* Add this to your main CSS file, after the m3ui imports */

/* Light mode */
[data-palette='brand'] {
  --color-primary: #0057B8;
  --color-on-primary: #ffffff;
  --color-primary-container: #D4E3FF;
  --color-on-primary-container: #001B3D;

  --color-secondary: #555F71;
  --color-on-secondary: #ffffff;
  --color-secondary-container: #D9E3F8;
  --color-on-secondary-container: #121C2B;

  --color-tertiary: #6E5676;
  --color-on-tertiary: #ffffff;
  --color-tertiary-container: #F8D8FE;
  --color-on-tertiary-container: #271430;

  --color-surface: #FAFBFF;
  --color-on-surface: #1A1C20;
  --color-surface-variant: #DFE2EB;
  --color-on-surface-variant: #43474E;

  --color-surface-dim: #DAD9E0;
  --color-surface-bright: #FAFBFF;
  --color-surface-container-lowest: #ffffff;
  --color-surface-container-low: #F4F3FA;
  --color-surface-container: #EEECF4;
  --color-surface-container-high: #E8E7EF;
  --color-surface-container-highest: #E3E1E9;

  --color-background: #FAFBFF;
  --color-on-background: #1A1C20;
  --color-outline: #73777F;
  --color-outline-variant: #C3C6CF;
  --color-inverse-surface: #2F3036;
  --color-inverse-on-surface: #F1F0F7;
  --color-inverse-primary: #A6C8FF;
}

/* Dark mode */
[data-palette='brand'].dark {
  --color-primary: #A6C8FF;
  --color-on-primary: #003063;
  --color-primary-container: #00468C;
  --color-on-primary-container: #D4E3FF;

  --color-secondary: #BDC7DC;
  --color-on-secondary: #273141;
  --color-secondary-container: #3E4758;
  --color-on-secondary-container: #D9E3F8;

  --color-tertiary: #DBBCE2;
  --color-on-tertiary: #3E2846;
  --color-tertiary-container: #553F5D;
  --color-on-tertiary-container: #F8D8FE;

  --color-surface: #121318;
  --color-on-surface: #E3E1E9;
  --color-surface-variant: #43474E;
  --color-on-surface-variant: #C3C6CF;

  --color-surface-dim: #121318;
  --color-surface-bright: #38393F;
  --color-surface-container-lowest: #0D0E13;
  --color-surface-container-low: #1A1C20;
  --color-surface-container: #1E1F25;
  --color-surface-container-high: #292A2F;
  --color-surface-container-highest: #33343A;

  --color-background: #121318;
  --color-on-background: #E3E1E9;
  --color-outline: #8D9199;
  --color-outline-variant: #43474E;
  --color-inverse-surface: #E3E1E9;
  --color-inverse-on-surface: #2F3036;
  --color-inverse-primary: #0057B8;
}`

const customGenerateCode = `pnpm create @m3ui-vue palette brand '#0B6E4F'`

const customImportCode = `/* main.css, after the library's palettes */
@import '@m3ui-vue/m3ui-vue/palettes';
@import './palette-brand.css';`

const customScriptCode = `// A build script (Node), e.g. one palette per customer
import { writeFile } from 'node:fs/promises'
import { paletteCss } from '@m3ui-vue/m3ui-vue/color'

const css = await paletteCss('brand', '#0B6E4F', { variant: 'vibrant' })
await writeFile('src/palette-brand.css', css)`

const customUsageCode = `import { useColorPalette } from '@m3ui-vue/m3ui-vue'

const { set } = useColorPalette()
set('brand') // activates your custom palette`

const customListCode = `import { createM3UI } from '@m3ui-vue/m3ui-vue'

app.use(createM3UI({
  customPalettes: [{ id: 'brand', label: 'Brand', seed: '#0B6E4F' }],
}))

// useColorPalette().palettes now ends with { id: 'brand', ... }`

const colorTokens = [
  { name: 'primary', var: '--color-primary', desc: 'Main brand color' },
  { name: 'on-primary', var: '--color-on-primary', desc: 'Text/icons on primary' },
  { name: 'primary-container', var: '--color-primary-container', desc: 'Container using primary' },
  { name: 'secondary', var: '--color-secondary', desc: 'Supporting color' },
  { name: 'tertiary', var: '--color-tertiary', desc: 'Accent color' },
  { name: 'error', var: '--color-error', desc: 'Error states' },
  { name: 'surface', var: '--color-surface', desc: 'Background surfaces' },
  { name: 'on-surface', var: '--color-on-surface', desc: 'Text on surfaces' },
  { name: 'outline', var: '--color-outline', desc: 'Borders and dividers' },
]

const allTokens = [
  { group: 'Primary', tokens: ['primary', 'on-primary', 'primary-container', 'on-primary-container'] },
  { group: 'Secondary', tokens: ['secondary', 'on-secondary', 'secondary-container', 'on-secondary-container'] },
  { group: 'Tertiary', tokens: ['tertiary', 'on-tertiary', 'tertiary-container', 'on-tertiary-container'] },
  { group: 'Fixed (same in light and dark)', tokens: ['primary-fixed', 'primary-fixed-dim', 'on-primary-fixed', 'on-primary-fixed-variant', 'secondary-fixed', 'secondary-fixed-dim', 'on-secondary-fixed', 'on-secondary-fixed-variant', 'tertiary-fixed', 'tertiary-fixed-dim', 'on-tertiary-fixed', 'on-tertiary-fixed-variant'] },
  { group: 'Surface', tokens: ['surface', 'on-surface', 'surface-variant', 'on-surface-variant', 'surface-dim', 'surface-bright', 'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest'] },
  { group: 'Other', tokens: ['background', 'on-background', 'outline', 'outline-variant', 'inverse-surface', 'inverse-on-surface', 'inverse-primary', 'shadow', 'scrim'] },
]
</script>

<template>
  <div>
    <StylesHero>
      <h1 class="mb-2 text-headline-large font-medium">Color Palettes</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        M3UI ships with 40 pre-built color palettes (including a dedicated pure black-and-white Monochrome and 11 muted neutrals), each with light and dark variants.
        Click any palette below to apply it — the entire page updates instantly.
      </p>
      <template #actions>
        <MButton icon="palette" @click="jump('available-palettes')">Browse palettes</MButton>
        <MButton variant="outlined" icon="colorize" @click="jump('seed')">Use your own color</MButton>
      </template>
      <template #art>
        <SchemePoster :title="activeLabel" :caption="theme === 'system' ? 'System' : theme === 'dark' ? 'Dark' : 'Light'" class="mx-auto w-full max-w-80" />
      </template>
    </StylesHero>

    <!-- Palette grid: every tile paints itself with its own palette (MScheme) -->
    <StyleSection id="available-palettes" toc="Available Palettes" n="01" overline="40 palettes, light and dark" shape="Flower" tone="primary">
      <h2 class="mb-4 text-headline-small font-medium">Available Palettes</h2>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
        <div
          v-for="p in palettes"
          :key="p.id"
          class="palette-tile relative min-w-0 rounded-[1.75rem] p-1 transition-[background-color] duration-(--duration-short-4)"
          :class="p.id === palette ? 'bg-primary' : 'bg-transparent'"
        >
          <MScheme
            as="button"
            :palette="p.id"
            type="button"
            v-state-layer
            class="relative flex w-full cursor-pointer flex-col gap-2 overflow-hidden rounded-[1.5rem] bg-surface-container p-2 text-start focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            :aria-pressed="p.id === palette"
            @click="set(p.id)"
          >
            <span class="relative block aspect-[5/3] overflow-hidden rounded-[1.125rem] bg-primary-container" aria-hidden="true">
              <span class="absolute -bottom-[30%] -start-[10%] aspect-square w-[62%] rounded-full bg-primary" />
              <span class="absolute end-[10%] top-[14%] aspect-square w-[30%] rounded-[30%] bg-secondary" />
              <span class="absolute bottom-[12%] end-[34%] aspect-square w-[17%] rounded-full bg-tertiary" />
              <MIcon v-if="p.id === palette" name="check" :size="20" class="absolute start-2.5 top-2 text-on-primary-container" />
            </span>
            <span class="flex min-w-0 flex-col px-1.5 pb-1 pe-9">
              <span class="truncate text-label-large font-medium">{{ p.label }}</span>
              <span class="truncate font-mono text-label-small text-on-surface-variant">{{ p.id }}</span>
            </span>
          </MScheme>
          <!-- Copy CSS: outside the tile's button, so it isn't a control inside a control -->
          <span class="absolute bottom-2.5 end-2.5">
            <MIconButton
              :icon="copiedPalette === p.id ? 'check' : 'content_copy'"
              :label="copiedPalette === p.id ? `Copied the CSS for ${p.label}` : `Copy CSS for ${p.label}`"
              size="xs"
              @click="copyPaletteCSS(p.id)"
            />
          </span>
        </div>
      </div>
    </StyleSection>

    <!-- Contrast -->
    <StyleSection id="contrast" toc="Contrast" n="02" overline="Accessibility" shape="Sunny" tone="secondary">
      <h2 class="mb-2 text-headline-small font-medium">Contrast</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Material 3's contrast levels, as on Android's accessibility settings: medium and high push text, icons and
        outlines further from their backgrounds, and turn containers into stronger mid-tone fills. Every palette has
        them in light and dark, generated from the palette's own colors with Google's algorithm, so the hues stay the
        same. <code>system</code> follows the device's "increase contrast" setting. A seed palette is regenerated at
        the chosen level.
      </p>
      <div class="rounded-[2.5rem] bg-secondary-container p-2 text-on-secondary-container sm:p-3">
        <div class="flex flex-wrap items-center justify-between gap-3 px-3 pb-3 pt-2 sm:px-4">
          <span class="flex items-center gap-2 text-title-medium font-medium">
            <MIcon name="contrast" />
            Contrast level
          </span>
          <div class="max-w-full overflow-x-auto">
            <MSegmentedButton v-model="contrastModel" :options="contrastLevelOptions" />
          </div>
        </div>
        <div class="rounded-[2rem] bg-surface p-5 text-on-surface sm:p-7">
          <span class="mb-1 block text-headline-small font-medium">Weekend in Lisbon</span>
          <p class="mb-5 text-body-large text-on-surface-variant">Contrast in use: {{ activeContrast }}. Notice the secondary text, the outline and the containers.</p>
          <div class="mb-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <span class="rounded-[1.25rem] bg-primary-container px-4 py-4 text-label-large text-on-primary-container">Primary container</span>
            <span class="rounded-[1.25rem] bg-secondary-container px-4 py-4 text-label-large text-on-secondary-container">Secondary container</span>
            <span class="rounded-[1.25rem] bg-tertiary-container px-4 py-4 text-label-large text-on-tertiary-container">Tertiary container</span>
          </div>
          <div class="flex flex-wrap gap-2 border-t border-outline-variant pt-5">
            <MButton>Book</MButton>
            <MButton variant="tonal">Save</MButton>
            <MButton variant="outlined">Share</MButton>
            <MButton variant="text">Details</MButton>
          </div>
        </div>
      </div>
      <p class="mb-3 mt-8 text-body-medium text-on-surface-variant">
        The built-in palettes' medium and high levels are a separate stylesheet, so apps that don't use them don't
        load them:
      </p>
      <div class="grid gap-4 lg:grid-cols-2">
        <GuideCode label="main.css" icon="css">
          <MCodeEditor variant="expressive" :model-value="contrastImportCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="190px" />
        </GuideCode>
        <GuideCode label="main.ts" icon="javascript">
          <MCodeEditor variant="expressive" :model-value="contrastApiCode" language="javascript" :readonly="true" :line-numbers="false" min-height="50px" max-height="190px" />
        </GuideCode>
      </div>
    </StyleSection>

    <!-- Expressive light scheme -->
    <StyleSection id="expressive-scheme" toc="Expressive Light Scheme" n="03" overline="M3 Expressive" shape="SoftBurst" tone="tertiary">
      <h2 class="mb-2 text-headline-small font-medium">Expressive Light Scheme</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Compose's <code>MaterialExpressiveTheme</code> defaults to <code>expressiveLightColorScheme()</code>: the
        standard light scheme with text and icons on primary, secondary, tertiary and error containers at tone 30 of
        their palette instead of tone 10, softer against the container. Those four roles are the only difference, and
        there's no dark counterpart (Compose pairs it with the regular dark scheme). Opt in with
        <code>colorScheme: 'expressive'</code>; it follows every built-in palette, applies in light mode at standard
        contrast only, and leaves dark mode alone. It's not the seed variant <code>expressive</code> below, which picks
        other hues for the whole scheme. Seed palettes already have tone 30 (Google's color library moved to it), so
        the switch changes nothing for those four roles there. A custom palette follows it if its CSS defines the
        <code>--color-on-*-fixed-variant</code> roles. As a plus, since Compose has no such roles, the library's
        success, warning and info colors follow it too: their <code>on-*-container</code> goes to tone 30 of their
        own palette, in built-in and seed palettes alike.
      </p>
      <div class="rounded-[2.5rem] bg-surface-container-low p-4 sm:p-6">
        <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p class="text-body-large text-on-surface-variant">Switch to light mode and a built-in palette, then compare the text on the containers.</p>
          <MSegmentedButton :model-value="schemeStyle" :options="schemeStyleOptions" @update:model-value="setSchemeStyle" />
        </div>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <span class="exp-tile col-span-2 row-span-2 bg-primary-container text-on-primary-container sm:min-h-52"><b>Aa</b>Primary container</span>
          <span class="exp-tile bg-secondary-container text-on-secondary-container"><b>Aa</b>Secondary container</span>
          <span class="exp-tile bg-tertiary-container text-on-tertiary-container"><b>Aa</b>Tertiary container</span>
          <span class="exp-tile bg-error-container text-on-error-container"><b>Aa</b>Error container</span>
          <span class="exp-tile bg-success-container text-on-success-container"><b>Aa</b>Success container</span>
          <span class="exp-tile bg-warning-container text-on-warning-container"><b>Aa</b>Warning container</span>
          <span class="exp-tile bg-info-container text-on-info-container"><b>Aa</b>Info container</span>
        </div>
      </div>
      <GuideCode label="main.ts" icon="javascript" class="mt-4">
        <MCodeEditor variant="expressive" :model-value="expressiveSchemeCode" language="javascript" :readonly="true" :line-numbers="false" min-height="50px" max-height="150px" />
      </GuideCode>
    </StyleSection>

    <!-- Seed color -->
    <StyleSection id="seed" toc="Your Own Color" n="04" overline="Dynamic color" shape="Cookie12Sided" tone="primary">
      <h2 class="mb-2 text-headline-small font-medium">Your Own Color</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Pick any color and the library generates the whole scheme from it, light and dark, with Google's own dynamic
        color algorithm (the one Android uses to theme apps from your wallpaper). The variant changes how much the
        seed spreads into the other colors; contrast raises the contrast between text and surfaces.
      </p>
      <div class="grid gap-3 rounded-[2.5rem] bg-surface-container p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:p-4">
        <div class="flex min-w-0 flex-col gap-6 rounded-[2rem] bg-surface p-5 sm:p-6">
          <div class="w-full max-w-60">
            <MColorPicker v-model="seedColor" label="Seed color" :recent="false" @update:model-value="onSeedChange" />
          </div>
          <div class="min-w-0">
            <span class="mb-2 block text-label-large text-on-surface-variant">Variant</span>
            <div class="overflow-x-auto pb-1">
              <MSegmentedButton v-model="seedVariant" :options="variantOptions" density="compact" @update:model-value="onSeedChange" />
            </div>
          </div>
          <div class="min-w-0">
            <span class="mb-2 block text-label-large text-on-surface-variant">Contrast</span>
            <div class="overflow-x-auto pb-1">
              <MSegmentedButton v-model="seedContrast" :options="contrastOptions" density="compact" @update:model-value="onSeedChange" />
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <MButton :icon="seedActive ? 'check' : 'palette'" :variant="seedActive ? 'tonal' : 'filled'" @click="applySeed">
              {{ seedActive ? 'Applied to the site' : 'Apply to the site' }}
            </MButton>
            <MButton variant="text" :icon="copiedSeed ? 'check' : 'content_copy'" @click="copySeedCss">
              {{ copiedSeed ? 'Copied' : 'Copy as CSS' }}
            </MButton>
          </div>
        </div>
        <!-- The scheme the seed makes, before it's applied (MScheme paints just this preview) -->
        <MScheme :seed="seedColor" :variant="seedVariant" :contrast="seedContrast" class="flex min-w-0 flex-col justify-center">
          <SchemePoster title="Preview" :caption="seedActive ? 'Applied' : 'Not applied'" />
        </MScheme>
      </div>
      <div class="mt-4 grid gap-4 lg:grid-cols-2">
        <div class="min-w-0">
          <h3 class="mb-2 text-title-medium font-medium">From the plugin</h3>
          <GuideCode>
            <MCodeEditor variant="expressive" :model-value="seedPluginCode" language="typescript" :readonly="true" :line-numbers="false" min-height="60px" max-height="240px" />
          </GuideCode>
        </div>
        <div class="min-w-0">
          <h3 class="mb-2 text-title-medium font-medium">At runtime</h3>
          <GuideCode>
            <MCodeEditor variant="expressive" :model-value="seedRuntimeCode" language="typescript" :readonly="true" :line-numbers="false" min-height="60px" max-height="240px" />
          </GuideCode>
        </div>
      </div>
      <GuideCallout tone="neutral" icon="bolt" class="mt-6">
        <p>
          A named <code>palette</code> wins over <code>seed</code> in <code>createM3UI</code>; at runtime the last
          choice wins. The generated CSS is cached, so a returning visitor sees their colors without a flash, and the
          generator (about 20 KB gzipped) only downloads for apps that use a seed. A custom palette with a
          <code>seed</code> and no CSS of its own is generated the same way.
        </p>
      </GuideCallout>
    </StyleSection>

    <!-- Color tokens preview -->
    <StyleSection id="color-tokens" toc="Color Tokens" n="05" overline="The scheme, role by role" shape="Clover4Leaf" tone="secondary">
      <h2 class="mb-4 text-headline-small font-medium">Color Tokens</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Each palette defines a full set of M3 design tokens. They update automatically when you switch palettes.
        Their CSS variables and Tailwind classes, and what each role is for, are on the
        <RouterLink to="/styles/colors" class="text-primary underline">Colors</RouterLink> page.
      </p>
      <div class="flex flex-col gap-3">
        <div v-for="group in allTokens" :key="group.group" class="rounded-[2rem] bg-surface-container-low p-4 sm:p-5">
          <span class="mb-3 block text-title-small font-medium text-on-surface-variant">{{ group.group }}</span>
          <div class="grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-x-3 gap-y-4">
            <div v-for="token in group.tokens" :key="token" class="flex min-w-0 flex-col gap-1.5">
              <span class="h-12 rounded-[1rem] border border-outline-variant" :style="{ backgroundColor: `var(--color-${token})` }" />
              <code class="text-label-medium break-words text-on-surface-variant">{{ token }}</code>
            </div>
          </div>
        </div>
      </div>
    </StyleSection>

    <!-- Live demo -->
    <StyleSection id="live-preview" toc="Live Preview" n="06" overline="Everything follows" shape="Puffy" tone="tertiary">
      <h2 class="mb-4 text-headline-small font-medium">Live Preview</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        These components react to the active palette in real time:
      </p>
      <div class="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div class="flex min-w-0 flex-wrap content-center items-center gap-3 rounded-[2rem] bg-surface-container p-6">
          <MButton>Primary</MButton>
          <MButton variant="tonal">Tonal</MButton>
          <MButton variant="outlined">Outlined</MButton>
          <MButton variant="elevated">Elevated</MButton>
          <MButton color="error">Error</MButton>
        </div>
        <div class="flex min-w-0 flex-wrap content-center items-center gap-3 rounded-[2rem] bg-tertiary-container p-6 text-on-tertiary-container">
          <MSwitch v-model="demoSwitch" label="Sync" />
          <MChip selected>Selected</MChip>
          <MFab icon="edit" size="small" aria-label="Edit" />
        </div>
      </div>
    </StyleSection>

    <!-- Setup instructions -->
    <StyleSection id="setup" toc="Setup" n="07" overline="In your app" shape="Cookie9Sided" tone="primary">
      <h2 class="mb-4 text-headline-small font-medium">Setup</h2>
      <div class="mt-8">
        <StyleStep n="1">
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">1. </span>Import the CSS</h3>
          <GuideCode label="main.css" icon="css">
            <MCodeEditor variant="expressive" :model-value="installCode" language="css" :readonly="true" :line-numbers="false" min-height="60px" max-height="200px" />
          </GuideCode>
        </StyleStep>

        <StyleStep n="2a" shape="Cookie6Sided">
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">2a. </span>Set palette via plugin</h3>
          <p class="mb-3 text-body-medium text-on-surface-variant">
            <code>palette</code> only seeds the <em>first visit</em> — once a user switches palettes (e.g. with
            <code>set()</code>), that choice is persisted to <code>localStorage</code> and wins over
            <code>palette</code> on every later boot.
          </p>
          <GuideCode label="main.ts" icon="javascript">
            <MCodeEditor variant="expressive" :model-value="pluginCode" language="typescript" :readonly="true" :line-numbers="false" min-height="60px" max-height="200px" />
          </GuideCode>
          <p class="mb-3 mt-5 text-body-medium text-on-surface-variant">
            To force a fixed palette that always wins regardless of what's stored, pass
            <code>persistPalette: false</code>:
          </p>
          <GuideCode label="main.ts" icon="javascript">
            <MCodeEditor variant="expressive" :model-value="pluginFixedCode" language="typescript" :readonly="true" :line-numbers="false" min-height="80px" max-height="200px" />
          </GuideCode>
        </StyleStep>

        <StyleStep n="2b" shape="Cookie6Sided">
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">2b. </span>Or switch at runtime</h3>
          <GuideCode>
            <MCodeEditor variant="expressive" :model-value="usageCode" language="typescript" :readonly="true" :line-numbers="false" min-height="60px" max-height="200px" />
          </GuideCode>
          <p class="mt-4 text-body-medium text-on-surface-variant">
            Selection is persisted to <code>localStorage</code> by default. Toggle that at runtime with
            <code>useColorPalette().setPersistPalette(true | false)</code>
            — <code>set()</code> keeps applying the palette live either way, it's only the "remember it for next time" part that gets disabled.
          </p>
        </StyleStep>

        <StyleStep n="3" shape="Cookie7Sided" last>
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">3. </span>Color the browser bar on phones (optional)</h3>
          <p class="mb-3 text-body-medium text-on-surface-variant">
            Phone browsers tint their address bar and the status bar with <code>&lt;meta name="theme-color"&gt;</code>.
            With <code>themeColor</code>, the library keeps it in sync with a color of the active palette, through palette,
            seed and dark mode changes. <code>'surface'</code> matches a top app bar, the way Material apps look on
            Android; any color role works. This site uses it: switch the palette on your phone and watch the bar.
            In a regular tab, Chrome and Samsung Internet on Android ignore it while the phone is in dark mode (they keep
            their own dark bar); an installed app (Add to Home screen) still gets it.
          </p>
          <GuideCode label="main.ts" icon="javascript">
            <MCodeEditor variant="expressive" :model-value="themeColorCode" language="typescript" :readonly="true" :line-numbers="false" min-height="40px" max-height="120px" />
          </GuideCode>
        </StyleStep>
      </div>
    </StyleSection>

    <!-- Custom palette -->
    <StyleSection id="custom-palette" toc="Custom Palette" n="08" overline="Bring your brand" shape="Gem" tone="secondary">
      <h2 class="mb-4 text-headline-small font-medium">Custom Palette</h2>
      <p class="mb-4 text-body-large text-on-surface-variant">
        A palette is a set of CSS custom properties under a <code>data-palette</code> attribute selector, in light
        and dark. Make one from your brand's color with one command, in the project's folder: it writes the whole
        stylesheet, medium and high contrast included, with the same colors the library would generate in the
        browser, so nothing is computed or downloaded when the app loads.
      </p>
      <div class="mt-8">
        <StyleStep n="1">
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">1. </span>Generate it from one color</h3>
          <p class="mb-3 text-body-medium text-on-surface-variant">
            Run it without arguments to be asked for the ID, the color and how it spreads (<code>--variant</code>:
            tonal-spot, vibrant, expressive, fidelity…), or pass them. It writes <code>src/palette-brand.css</code>
            (<code>--out</code> to change it, <code>--no-contrast</code> to skip the contrast levels). Needs
            <code>@m3ui-vue/m3ui-vue</code> 2.3.0 or later in the project.
          </p>
          <div class="flex flex-col gap-6">
            <GuideCommand :code="customGenerateCode" />
            <GuideCode label="main.css" icon="css" :code="customImportCode" language="css" />
            <MExpansionPanel title="Or from a script, or by hand" subtitle="paletteCss() in Node, or the properties written yourself" icon="code" variant="expressive" unmount-on-close>
              <div class="flex flex-col gap-4">
                <p class="text-body-medium text-on-surface-variant">
                  <code>paletteCss()</code> from <code>@m3ui-vue/m3ui-vue/color</code> (no Vue, runs in Node) returns the
                  same stylesheet, for build scripts that make many palettes. Or write the properties yourself:
                </p>
                <GuideCode label="build-palettes.ts" icon="javascript" :code="customScriptCode" language="typescript" />
                <GuideCode label="main.css" icon="css">
                  <MCodeEditor :model-value="customPaletteCode" language="css" :readonly="true" :line-numbers="true" variant="expressive" min-height="200px" max-height="500px" />
                </GuideCode>
              </div>
            </MExpansionPanel>
          </div>
        </StyleStep>
        <StyleStep n="2" shape="Cookie6Sided">
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">2. </span>Activate it</h3>
          <GuideCode>
            <MCodeEditor variant="expressive" :model-value="customUsageCode" language="typescript" :readonly="true" :line-numbers="false" min-height="60px" max-height="200px" />
          </GuideCode>
        </StyleStep>
        <StyleStep n="3" shape="Cookie7Sided" last>
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">3. </span>List it in your palette picker</h3>
          <p class="mb-3 text-body-medium text-on-surface-variant">
            A picker built from <code>useColorPalette().palettes</code>
            only knows the built-in palettes. Register yours with
            <code>customPalettes</code> and it shows up there too
            (<code>seed</code> is the swatch color). An entry with
            the ID of a built-in palette replaces it. It can also be the starting
            <code>palette</code>.
          </p>
          <GuideCode label="main.ts" icon="javascript">
            <MCodeEditor variant="expressive" :model-value="customListCode" language="typescript" :readonly="true" :line-numbers="false" min-height="60px" max-height="240px" />
          </GuideCode>
        </StyleStep>
      </div>
      <GuideCallout tone="tip" class="mt-8">
        <p>
          <strong>Tip:</strong> The palette ID in <code>[data-palette='brand']</code>
          must match the string you pass to <code>set('brand')</code>.
          You need at minimum the <code>primary</code>, <code>surface</code>, and <code>outline</code> token groups
          for components to render correctly.
        </p>
      </GuideCallout>
    </StyleSection>

    <!-- Dark mode -->
    <StyleSection id="dark-mode" toc="Dark Mode" n="09" overline="Light, dark or the system's" shape="SemiCircle" tone="tertiary">
      <h2 class="mb-4 mt-14 text-headline-small font-medium">Dark Mode</h2>
      <p class="mb-4 text-body-large text-on-surface-variant">
        Every palette includes both light and dark variants. The
        <code>useTheme()</code>
        composable manages the current theme and persists it to localStorage.
      </p>

      <div class="grid items-center gap-6 rounded-[2.5rem] bg-inverse-surface p-6 text-inverse-on-surface sm:grid-cols-[auto_minmax(0,1fr)] sm:p-8">
        <MShape :shape="themeShape" fill="var(--color-inverse-primary)" class="mx-auto h-28 w-28 sm:h-36 sm:w-36" aria-hidden="true" />
        <div class="min-w-0">
          <h3 class="mb-3 text-title-medium font-medium" style="margin-top: 0">Try it</h3>
          <div class="theme-try flex flex-wrap items-center gap-4">
            <div class="max-w-full overflow-x-auto">
              <MButtonGroup v-model="theme" :options="themeOptions" variant="connected" selection-required />
            </div>
            <span class="text-body-large">
              Current: <strong>{{ theme }}</strong>
            </span>
          </div>
        </div>
      </div>

      <h3 class="mb-2 text-title-medium font-medium">Usage</h3>
      <GuideCode>
        <MCodeEditor variant="expressive" :model-value="darkModeCode" language="typescript" :readonly="true" :line-numbers="false" min-height="50px" max-height="250px" />
      </GuideCode>

      <GuideCallout tone="info" icon="info" class="mt-6">
        <p>
          <strong>How it works:</strong>
          <code>useTheme()</code>
          toggles the <code>.dark</code> class on
          <code>&lt;html&gt;</code>.
          All M3 color tokens automatically switch to their dark variants &mdash; no extra CSS needed.
          The <code>system</code> option
          follows the user's OS preference via
          <code>prefers-color-scheme</code>.
        </p>
      </GuideCallout>

      <h3 class="mb-2 text-title-medium font-medium">In your templates</h3>
      <GuideCode>
        <MCodeEditor variant="expressive" :model-value="darkModeCssCode" language="html" :readonly="true" :line-numbers="false" min-height="50px" max-height="200px" />
      </GuideCode>
    </StyleSection>

    <StylesNext />
  </div>
</template>

<style scoped>
.exp-tile {
  display: flex;
  min-width: 0;
  min-height: 6.5rem;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.5rem;
  border-radius: 1.5rem;
  padding: 1rem;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
  overflow-wrap: anywhere;
}
.exp-tile b {
  font-size: var(--text-headline-medium);
  line-height: 1;
  font-weight: 500;
  letter-spacing: -0.02em;
}
.col-span-2.exp-tile b {
  font-size: var(--text-display-medium);
}
</style>
