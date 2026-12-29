<script setup lang="ts">
import { tr } from '@/i18n'
import { computed, ref, onMounted } from 'vue'
import { MButton, MChip, MIcon, MTextField, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { SegmentedOption } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import StylesHero from '@/components/guide/styles/StylesHero.vue'
import StyleSection from '@/components/guide/styles/StyleSection.vue'
import StyleStep from '@/components/guide/styles/StyleStep.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import StylesNext from '@/components/guide/styles/StylesNext.vue'
import {
  activeFontId, activeMonoFontId, fontOptions, monoFontOptions, fontStack, loadFontPreviews, setSiteFont, setSiteMonoFont,
} from '@/composables/useSiteFont'

// Same site-wide font state as the navbar's font menu
onMounted(loadFontPreviews)

const demoText = ref('Hello, Material 3')

// The hero names the font in use
const activeFont = computed(() => fontOptions.find((f) => f.id === activeFontId.value) ?? fontOptions[0]!)
const activeMono = computed(() => monoFontOptions.find((f) => f.id === activeMonoFontId.value) ?? monoFontOptions[0]!)

// The specimen: one line of the reader's own text through the whole scale
const specimen = ref('Material Design 3')

const monoSample = `function greet(name: string) {
  return \`Hello, \${name}!\` // 0O 1lI {} => !== ===
}`

// ── Type scale ───────────────────────────────────────────────────────────────

const typeStyle = ref<'regular' | 'emphasized'>('regular')
const typeScaleOptions: SegmentedOption[] = [
  { value: 'regular', label: 'Regular' },
  { value: 'emphasized', label: 'Emphasized' },
]
const typeScale = [
  { cls: 'text-display-large', emphasized: 'text-display-large-emphasized', base: 400, weight: 500, size: '57 / 64' },
  { cls: 'text-display-medium', emphasized: 'text-display-medium-emphasized', base: 400, weight: 500, size: '45 / 52' },
  { cls: 'text-display-small', emphasized: 'text-display-small-emphasized', base: 400, weight: 500, size: '36 / 44' },
  { cls: 'text-headline-large', emphasized: 'text-headline-large-emphasized', base: 400, weight: 500, size: '32 / 40' },
  { cls: 'text-headline-medium', emphasized: 'text-headline-medium-emphasized', base: 400, weight: 500, size: '28 / 36' },
  { cls: 'text-headline-small', emphasized: 'text-headline-small-emphasized', base: 400, weight: 500, size: '24 / 32' },
  { cls: 'text-title-large', emphasized: 'text-title-large-emphasized', base: 400, weight: 500, size: '22 / 28' },
  { cls: 'text-title-medium', emphasized: 'text-title-medium-emphasized', base: 500, weight: 700, size: '16 / 24' },
  { cls: 'text-title-small', emphasized: 'text-title-small-emphasized', base: 500, weight: 700, size: '14 / 20' },
  { cls: 'text-body-large', emphasized: 'text-body-large-emphasized', base: 400, weight: 500, size: '16 / 24' },
  { cls: 'text-body-medium', emphasized: 'text-body-medium-emphasized', base: 400, weight: 500, size: '14 / 20' },
  { cls: 'text-body-small', emphasized: 'text-body-small-emphasized', base: 400, weight: 500, size: '12 / 16' },
  { cls: 'text-label-large', emphasized: 'text-label-large-emphasized', base: 500, weight: 700, size: '14 / 20' },
  { cls: 'text-label-medium', emphasized: 'text-label-medium-emphasized', base: 500, weight: 700, size: '12 / 16' },
  { cls: 'text-label-small', emphasized: 'text-label-small-emphasized', base: 500, weight: 700, size: '11 / 16' },
]

// The scale by role, for the specimen's groups
const roles = ['Display', 'Headline', 'Title', 'Body', 'Label'].map((role) => ({
  role,
  rows: typeScale.filter((t) => t.cls.startsWith(`text-${role.toLowerCase()}-`)),
}))

// The three font tokens, each set in its own face
const fontTokens = [
  { token: '--font-sans', sample: 'Aa', use: 'All UI text: titles, body, labels', style: 'font-family: var(--font-sans)' },
  { token: '--font-brand', sample: 'Aa', use: 'Display and headline styles', style: 'font-family: var(--font-brand, var(--font-sans))' },
  { token: '--font-mono', sample: '{ }', use: 'Code in MCodeEditor and MMarkdown', style: 'font-family: var(--font-mono)' },
]

// ── Code samples ─────────────────────────────────────────────────────────────

const defaultsCode = `/* theme.css */
@theme {
  --font-sans: 'Roboto', system-ui, -apple-system, sans-serif;
  --font-mono: 'Roboto Mono', ui-monospace, 'Fira Code', Consolas, monospace;
  --font-brand: var(--font-sans); /* display + headline styles */
}`

const overrideCode = `@import 'tailwindcss';
@import '@m3ui-vue/m3ui-vue/theme';
@import '@m3ui-vue/m3ui-vue/palettes';
@import '@m3ui-vue/m3ui-vue/styles';

@theme {
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
  /* optional: a brand face for display and headline text only */
  --font-brand: 'Fraunces', Georgia, serif;
}`

const fontsourceInstallCode = `pnpm add @fontsource/inter @fontsource/jetbrains-mono`

const fontsourceCssCode = `@import '@fontsource/inter/400.css';
@import '@fontsource/inter/500.css';
@import '@fontsource/inter/700.css';
@import '@fontsource/jetbrains-mono/400.css';`

const fontFaceCode = `/* Font files in public/fonts/ */
@font-face {
  font-family: 'Brand Sans';
  src: url('/fonts/brand-sans-regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap;
}
@font-face {
  font-family: 'Brand Sans';
  src: url('/fonts/brand-sans-medium.woff2') format('woff2');
  font-weight: 500;
  font-display: swap;
}

@theme {
  --font-sans: 'Brand Sans', system-ui, sans-serif;
}`

const runtimeCode = `// Switch the font at runtime — every component follows, including MChart's canvas
document.documentElement.style.setProperty('--font-sans', "'Inter', system-ui, sans-serif")

// Back to the theme default
document.documentElement.style.removeProperty('--font-sans')`
</script>

<template>
  <div>
    <StylesHero>
      <h1 class="mb-2 text-headline-large font-medium">Typography</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        M3UI uses Roboto by default, but it isn't required — every component reads its typeface from two CSS tokens,
        so you can swap in any font you like.
      </p>
      <template #art>
        <div class="type-art relative mx-auto flex aspect-square w-full max-w-80 flex-col justify-between overflow-hidden rounded-[2.5rem] bg-tertiary p-6 text-on-tertiary" aria-hidden="true">
          <span class="flex items-center justify-between gap-2 text-label-large">
            <span class="min-w-0 truncate">{{ activeFont.label }}</span>
            <span class="shrink-0 opacity-75">57 / 64</span>
          </span>
          <span class="type-art-glyph">Aa</span>
          <span class="flex items-end justify-between gap-2">
            <span class="text-body-medium opacity-85">Regular · <b class="font-bold">Bold</b></span>
            <span class="font-mono text-label-medium opacity-75">{ }</span>
          </span>
        </div>
      </template>
    </StylesHero>

    <!-- Type scale -->
    <StyleSection id="type-scale" toc="Type Scale" n="01" overline="15 styles, two weights" shape="Slanted" tone="tertiary">
      <h2 class="mb-4 text-headline-small font-medium">Type Scale</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        The full M3 type scale is available as Tailwind utilities (size / line height in px), each with M3's weight
        (regular 400, except title medium, title small and the labels, which are medium 500) and letter spacing
        (tracking: −0.25px for display large, 0.5px for body large and the small labels, and so on). A
        <code>font-*</code> class on the same element still wins over the style's weight. Each
        style also has an emphasized version from Material 3 Expressive (<code>text-title-large-emphasized</code>
        and so on): the same size and spacing, heavier (medium or bold), for the text that should stand out.
      </p>
      <div class="rounded-[2.5rem] bg-surface-container-low p-2 sm:p-3">
        <div class="flex flex-wrap items-center gap-3 px-3 pb-3 pt-2">
          <MTextField v-model="specimen" label="Specimen text" density="compact" class="w-full min-w-0 sm:w-72" />
          <div class="max-w-full overflow-x-auto">
            <MSegmentedButton v-model="typeStyle" :options="typeScaleOptions" density="compact" />
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <div v-for="g in roles" :key="g.role" class="rounded-[2rem] bg-surface px-4 py-3 sm:px-6 sm:py-4">
            <span class="mb-1 flex items-center gap-2 text-label-large font-medium text-tertiary">
              <span class="h-2 w-2 rounded-full bg-tertiary" />
              {{ g.role }}
            </span>
            <div
              v-for="t in g.rows"
              :key="t.cls"
              class="flex min-w-0 flex-col gap-1 border-b border-outline-variant py-3 last:border-b-0 md:flex-row md:items-baseline md:gap-6"
            >
              <div class="min-w-0 md:w-64 md:shrink-0">
                <code class="block break-words text-label-medium text-primary">{{ typeStyle === 'emphasized' ? t.emphasized : t.cls }}</code>
                <span class="text-label-small text-on-surface-variant">{{ t.size }} · weight {{ typeStyle === 'emphasized' ? t.weight : t.base }}</span>
              </div>
              <span :class="typeStyle === 'emphasized' ? t.emphasized : t.cls" class="min-w-0 [overflow-wrap:anywhere]">{{ specimen || 'Material Design 3' }}</span>
            </div>
          </div>
        </div>
      </div>
    </StyleSection>

    <!-- Tokens -->
    <StyleSection id="font-tokens" toc="Font tokens" n="02" overline="Three tokens" shape="Cookie4Sided" tone="primary">
      <h2 class="mb-4 text-headline-small font-medium">Font tokens</h2>
      <p class="mb-3 text-body-medium text-on-surface-variant">
        <code>--font-sans</code> is used for all UI text;
        <code>--font-mono</code> for code in
        <code>MCodeEditor</code> and
        <code>MMarkdown</code>.
        <code>--font-brand</code> is M3's brand
        typeface: the display and headline styles use it, while title, body and label keep the plain one. It follows
        <code>--font-sans</code> until you set it.
        The library doesn't ship the font files — if Roboto isn't loaded, text falls back to the system font.
      </p>
      <div class="mb-4 grid gap-3 sm:grid-cols-3">
        <div
          v-for="(f, i) in fontTokens"
          :key="f.token"
          class="flex min-w-0 flex-col justify-between gap-6 rounded-[2rem] p-5"
          :class="['bg-primary-container text-on-primary-container', 'bg-secondary-container text-on-secondary-container', 'bg-tertiary-container text-on-tertiary-container'][i]"
        >
          <span class="text-display-large leading-none tracking-[-0.03em]" :style="f.style">{{ f.sample }}</span>
          <span class="min-w-0">
            <code class="block break-words font-mono text-label-large">{{ f.token }}</code>
            <span class="text-body-small opacity-85">{{ f.use }}</span>
          </span>
        </div>
      </div>
      <GuideCode label="theme.css" icon="css">
        <MCodeEditor variant="expressive" :model-value="defaultsCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="150px" />
      </GuideCode>
    </StyleSection>

    <!-- Live preview -->
    <StyleSection id="live-preview" toc="Live Preview" n="03" overline="Try a font on this site" shape="Puffy" tone="secondary">
      <h2 class="mb-4 text-headline-small font-medium">Live Preview</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Pick a Google Font — the whole site switches by loading it and setting <code>--font-sans</code> (or <code>--font-mono</code>) on <code>&lt;html&gt;</code>.
        This switcher is part of this docs site, not the library — M3UI only reads the tokens, so how your app picks fonts is up to you.
        Your choice is remembered, and you can also change it from the <strong>Font</strong> menu in the top bar.
      </p>
      <div class="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div class="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            v-for="f in fontOptions"
            :key="f.id"
            type="button"
            v-state-layer
            class="font-card relative flex min-w-0 cursor-pointer flex-col justify-between gap-3 overflow-hidden rounded-[1.5rem] p-4 text-start"
            :class="activeFontId === f.id
              ? 'bg-secondary text-on-secondary'
              : 'bg-surface-container text-on-surface'"
            :aria-pressed="activeFontId === f.id"
            @click="setSiteFont(f.id)"
          >
            <span class="text-headline-large leading-none" :style="{ fontFamily: fontStack(f) }">Aa</span>
            <span class="min-w-0">
              <span class="block truncate text-title-small" :style="{ fontFamily: fontStack(f) }">{{ f.label }}</span>
              <span class="block text-label-small opacity-80">{{ f.family ? 'Google Fonts' : 'Default' }}</span>
            </span>
          </button>
        </div>
        <div class="flex min-w-0 flex-col justify-between gap-6 rounded-[2rem] bg-secondary-container p-6 text-on-secondary-container">
          <div>
            <span class="block text-headline-medium [overflow-wrap:anywhere]">The quick brown fox</span>
            <span class="mt-1 block text-body-large opacity-85">jumps over the lazy dog — 0123456789</span>
          </div>
          <div class="flex flex-wrap items-center gap-3 rounded-[1.5rem] bg-surface p-4 text-on-surface">
            <MButton>Primary</MButton>
            <MButton variant="tonal">Tonal</MButton>
            <MChip>Chip</MChip>
            <MTextField v-model="demoText" label="Text field" class="w-full min-w-0" />
          </div>
        </div>
      </div>

      <h3 class="mb-3 mt-8 text-title-medium font-medium">Code font</h3>
      <div class="grid gap-3 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div class="grid min-w-0 grid-cols-2 content-start gap-2 sm:grid-cols-3">
          <button
            v-for="f in monoFontOptions"
            :key="f.id"
            type="button"
            v-state-layer
            class="font-card relative flex min-w-0 cursor-pointer flex-col gap-1 overflow-hidden rounded-[1.5rem] px-4 py-3 text-start"
            :class="activeMonoFontId === f.id
              ? 'bg-secondary text-on-secondary'
              : 'bg-surface-container text-on-surface'"
            :aria-pressed="activeMonoFontId === f.id"
            @click="setSiteMonoFont(f.id)"
          >
            <span class="block truncate text-title-small" :style="{ fontFamily: fontStack(f, 'mono') }">{{ f.label }}</span>
            <span class="block text-label-small opacity-80">{{ f.family ? 'Google Fonts' : 'Default' }}</span>
          </button>
        </div>
        <GuideCode :label="activeMono.label" icon="code">
          <MCodeEditor variant="expressive" :model-value="monoSample" language="typescript" :readonly="true" :line-numbers="false" min-height="50px" max-height="120px" />
        </GuideCode>
      </div>
    </StyleSection>

    <!-- Change the font -->
    <StyleSection id="using-a-different-font" toc="Using a different font" n="04" overline="Your own typeface" shape="Cookie9Sided" tone="tertiary">
      <h2 class="mb-4 text-headline-small font-medium">Using a different font</h2>
      <div class="mt-8">
        <StyleStep n="1">
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">1. </span>Load the font</h3>
          <p class="mb-3 text-body-medium text-on-surface-variant">
            From a CDN (a Google Fonts <code>&lt;link&gt;</code>, same as in Setup), or self-hosted with
            <code>@fontsource/*</code> so no third-party requests are made:
          </p>
          <GuideCode label="Terminal" icon="terminal">
            <MCodeEditor variant="expressive" :model-value="fontsourceInstallCode" language="javascript" :readonly="true" :line-numbers="false" min-height="50px" max-height="80px" />
          </GuideCode>
          <GuideCode label="main.css" icon="css" class="mt-3">
            <MCodeEditor variant="expressive" :model-value="fontsourceCssCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="150px" />
          </GuideCode>
          <p class="mb-3 mt-5 text-body-medium text-on-surface-variant">
            Or with your own font files and <code>@font-face</code>:
          </p>
          <GuideCode label="main.css" icon="css">
            <MCodeEditor variant="expressive" :model-value="fontFaceCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="400px" />
          </GuideCode>
        </StyleStep>

        <StyleStep n="2" shape="Cookie6Sided" last>
          <h3 class="mb-2 text-title-medium font-medium"><span class="sr-only">2. </span>Override the tokens</h3>
          <p class="mb-3 text-body-medium text-on-surface-variant">
            In your main stylesheet, after importing the theme:
          </p>
          <GuideCode label="main.css" icon="css">
            <MCodeEditor variant="expressive" :model-value="overrideCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="250px" />
          </GuideCode>
        </StyleStep>
      </div>

      <div class="mt-10 rounded-[2.5rem] bg-tertiary-container p-3 text-on-tertiary-container sm:p-4">
        <div class="flex items-start gap-3 px-3 pb-4 pt-3">
          <MIcon name="sync_alt" class="mt-1 shrink-0" />
          <div class="min-w-0">
            <h3 class="mb-2 text-title-medium font-medium" style="margin-top: 0">Switching at runtime</h3>
            <p class="text-body-medium">
              There's no built-in font switcher (fonts need loading, unlike palettes), but since everything reads the token, one line does it:
            </p>
          </div>
        </div>
        <GuideCode class="bg-surface-container-lowest!">
          <MCodeEditor variant="expressive" :model-value="runtimeCode" language="javascript" :readonly="true" :line-numbers="false" min-height="50px" max-height="150px" />
        </GuideCode>
      </div>
    </StyleSection>

    <StylesNext />
  </div>
</template>

<style scoped>
.type-art-glyph {
  font-family: var(--font-brand, var(--font-sans));
  font-size: clamp(6rem, 22vw, 9.5rem);
  line-height: 0.85;
  font-weight: 500;
  letter-spacing: -0.05em;
}
.font-card:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
</style>
