<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MIcon, MSlider } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import InlineCode from '@/components/InlineCode.vue'
import StylesHero from '@/components/guide/styles/StylesHero.vue'
import StyleSection from '@/components/guide/styles/StyleSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import StylesNext from '@/components/guide/styles/StylesNext.vue'

// M3's spacing scale (MeasurementTokens, md.sys.measurement.space*): an 8dp scale with a few nested steps
const scale = [
  { token: 'space-0', px: 0 },
  { token: 'space-25', px: 2 },
  { token: 'space-50', px: 4 },
  { token: 'space-75', px: 6 },
  { token: 'space-100', px: 8 },
  { token: 'space-125', px: 10 },
  { token: 'space-150', px: 12 },
  { token: 'space-175', px: 14 },
  { token: 'space-200', px: 16 },
  { token: 'space-250', px: 20 },
  { token: 'space-300', px: 24 },
  { token: 'space-400', px: 32 },
  { token: 'space-450', px: 36 },
  { token: 'space-500', px: 40 },
  { token: 'space-600', px: 48 },
  { token: 'space-700', px: 56 },
  { token: 'space-800', px: 64 },
  { token: 'space-900', px: 72 },
]

// The scale's chosen step, shown at full size
const picked = ref('space-200')
const pickedStep = computed(() => scale.find((s) => s.token === picked.value) ?? scale[0]!)

// The anatomy demo: padding and gap picked by slider, as an index into the scale (from space-0)
const tokenAt = (i: number) => scale[Math.max(0, Math.min(scale.length - 1, Math.round(i)))]!
const padX = ref(8) // space-200
const padY = ref(4) // space-100
const gap = ref(4) // space-100
const anatomyClasses = computed(() => `px-${tokenAt(padX.value).token} py-${tokenAt(padY.value).token} gap-${tokenAt(gap.value).token}`)
const v = (i: number) => `var(--spacing-${tokenAt(i).token})`

const tokensCode = `/* theme.css */
@theme {
  --spacing-space-0: 0px;
  --spacing-space-25: 2px;
  --spacing-space-50: 4px;
  --spacing-space-75: 6px;
  --spacing-space-100: 8px;
  --spacing-space-125: 10px;
  --spacing-space-150: 12px;
  --spacing-space-175: 14px;
  --spacing-space-200: 16px;
  --spacing-space-250: 20px;
  --spacing-space-300: 24px;
  --spacing-space-400: 32px;
  --spacing-space-450: 36px;
  --spacing-space-500: 40px;
  --spacing-space-600: 48px;
  --spacing-space-700: 56px;
  --spacing-space-800: 64px;
  --spacing-space-900: 72px;
}`

const usageCode = `<!-- Padding and gap on the container, not margins on the children -->
<div class="flex items-center gap-space-200 px-space-300 py-space-200">…</div>

<!-- Leading / trailing: logical, so they swap sides right to left -->
<div class="ps-space-200 pe-space-100">…</div>

<!-- In your own CSS -->
.panel { padding: var(--spacing-space-300); gap: var(--spacing-space-150); }`

const adaptCode = `<!-- Wider margins from the medium breakpoint up -->
<main class="px-space-200 md:px-space-300">…</main>`
</script>

<template>
  <div>
    <StylesHero>
      <h1 class="mb-2 text-headline-large font-medium">Spacing</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3's spacing scale, as Tailwind utilities and CSS variables. It's measured on an 8dp scale, where
        <code>space-100</code> is 8px, with a few nested steps (2, 4, 6, 10…) that layouts and components use. Apply it
        to the padding, gaps and margins of your own surfaces so they line up with the components.
      </p>
      <template #art>
        <!-- The scale as a skyline: one bar per step, as tall as the step -->
        <div class="mx-auto flex aspect-square w-full max-w-80 items-end gap-[3px] rounded-[2.5rem] bg-secondary p-5 pt-10" aria-hidden="true">
          <span
            v-for="s in scale"
            :key="s.token"
            class="min-w-0 flex-1 rounded-t-full bg-on-secondary"
            :style="{ height: `${(s.px / 72) * 100}%`, opacity: 0.45 + (s.px / 72) * 0.55 }"
          />
        </div>
      </template>
    </StylesHero>

    <StyleSection id="spacing-scale" toc="Spacing scale" n="01" overline="18 steps on an 8dp grid" shape="Cookie4Sided" tone="secondary">
      <h2 class="mb-4 text-headline-small font-medium">Spacing scale</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Each step works with every spacing utility: <code>p-</code>, <code>px-</code>, <code>ps-</code>,
        <code>gap-</code>, <code>m-</code>, <code>ms-</code>, <code>w-</code>, <code>h-</code>, <code>inset-</code> and
        the rest. Tailwind's own numeric scale (<code>p-4</code>, <code>gap-2</code>) stays as it is.
      </p>
      <div class="grid gap-3 rounded-[2.5rem] bg-surface-container p-3 sm:p-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <!-- Every step, at its real size -->
        <div class="grid min-w-0 grid-cols-2 gap-1.5 sm:grid-cols-3">
          <button
            v-for="s in scale"
            :key="s.token"
            type="button"
            v-state-layer
            class="space-step relative flex min-w-0 cursor-pointer items-center gap-3 overflow-hidden rounded-[1rem] px-3 py-2.5 text-start"
            :class="picked === s.token ? 'bg-secondary text-on-secondary' : 'bg-surface text-on-surface'"
            :aria-pressed="picked === s.token"
            @click="picked = s.token"
          >
            <span class="flex h-6 w-10 shrink-0 items-center">
              <span class="h-6 rounded-xs" :class="picked === s.token ? 'bg-on-secondary' : 'bg-primary'" :style="{ width: `${Math.min(s.px, 40)}px` }" />
            </span>
            <span class="min-w-0">
              <code class="block truncate text-label-medium" :class="picked === s.token ? '' : 'text-primary'">{{ s.token }}</code>
              <span class="block text-label-small opacity-80">{{ s.px }}px</span>
            </span>
          </button>
        </div>
        <!-- The chosen step, measured -->
        <div class="flex min-w-0 flex-col justify-between gap-6 rounded-[2rem] bg-secondary-container p-6 text-on-secondary-container">
          <div class="min-w-0">
            <span class="block text-display-medium font-medium leading-none tracking-[-0.03em]">{{ pickedStep.px }}<span class="text-headline-small">px</span></span>
            <span class="mt-2 block text-title-medium">{{ pickedStep.px / 8 }} × 8dp</span>
          </div>
          <div class="flex min-h-24 items-center gap-0 rounded-[1.25rem] bg-surface p-3" aria-hidden="true">
            <span class="h-16 w-10 shrink-0 rounded-md bg-primary-container" />
            <span class="h-16 shrink-0 bg-[repeating-linear-gradient(45deg,var(--color-tertiary)_0_2px,transparent_2px_6px)]" :style="{ width: `${pickedStep.px}px` }" />
            <span class="h-16 w-10 shrink-0 rounded-md bg-primary-container" />
          </div>
          <div class="flex flex-wrap gap-1.5">
            <InlineCode :code="`gap-${pickedStep.token}`" />
            <InlineCode :code="`--spacing-${pickedStep.token}`" />
          </div>
        </div>
      </div>
    </StyleSection>

    <StyleSection id="padding-gaps-and-margins" toc="Padding, gaps and margins" n="02" overline="Inside, between, outside" shape="Clover4Leaf" tone="primary">
      <h2 class="mb-4 text-headline-small font-medium">Padding, gaps and margins</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        <strong>Padding</strong> is the space inside an element, <strong>gaps</strong> the space between elements in
        a container, and <strong>margins</strong> the space outside an element. M3 prefers padding and gaps on the
        parent over margins on each child: they space everything inside uniformly and need fewer tokens. Leading and
        trailing edges swap sides right to left, so use the logical utilities (<code>ps-</code>/<code>pe-</code>,
        <code>ms-</code>/<code>me-</code>).
      </p>
      <div class="grid gap-3 rounded-[2.5rem] bg-surface-container-low p-3 sm:p-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div class="flex min-w-0 flex-col justify-center gap-4 rounded-[2rem] bg-surface p-5 sm:p-8">
          <!-- The tertiary stripes are the padding; the children's dashed outlines show the gaps between them -->
          <div
            class="anatomy flex min-w-0 flex-wrap items-center rounded-full bg-surface-container-high"
            :style="{ paddingInline: v(padX), paddingBlock: v(padY), gap: v(gap) }"
          >
            <MIcon name="search" class="anatomy-child text-on-surface-variant" />
            <span class="anatomy-child min-w-0 flex-1 text-body-large text-on-surface-variant">Search</span>
            <MButton variant="tonal" size="sm" class="anatomy-child">Go</MButton>
          </div>
          <p class="text-body-small text-on-surface-variant">
            At first <code>px-space-200 py-space-100 gap-space-100</code> on the container; no margins on the children.
            The sliders try other steps: the stripes are the padding, the dashed outlines the children.
          </p>
        </div>
        <div class="flex min-w-0 flex-col gap-2 rounded-[2rem] bg-primary-container p-5 text-on-primary-container">
          <MSlider v-model="padX" :min="0" :max="13" :step="1" :label="`Padding inline · ${tokenAt(padX).token}`" size="xs" />
          <MSlider v-model="padY" :min="0" :max="13" :step="1" :label="`Padding block · ${tokenAt(padY).token}`" size="xs" />
          <MSlider v-model="gap" :min="0" :max="13" :step="1" :label="`Gap · ${tokenAt(gap).token}`" size="xs" />
          <InlineCode :code="anatomyClasses" class="mt-2" />
        </div>
      </div>
    </StyleSection>

    <StyleSection id="tokens" toc="Tokens" n="03" overline="theme.css" shape="Square" tone="tertiary">
      <h2 class="mb-4 text-headline-small font-medium">Tokens</h2>
      <p class="mb-3 text-body-medium text-on-surface-variant">
        Defined in the library's <code>theme.css</code>. Override any of them in your own <code>@theme</code> block,
        after the imports, to change every utility that uses it.
      </p>
      <GuideCode label="theme.css" icon="css">
        <MCodeEditor variant="expressive" :model-value="tokensCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="260px" />
      </GuideCode>
      <h3 class="mb-4 text-headline-small font-medium">Using them</h3>
      <GuideCode>
        <MCodeEditor variant="expressive" :model-value="usageCode" language="vue" :readonly="true" :line-numbers="false" min-height="50px" max-height="200px" />
      </GuideCode>
    </StyleSection>

    <StyleSection id="adapting-to-the-breakpoint" toc="Adapting to the breakpoint" n="04" overline="Phone to desktop" shape="Pill" tone="secondary">
      <h2 class="mb-4 text-headline-small font-medium">Adapting to the breakpoint</h2>
      <p class="mb-3 text-body-medium text-on-surface-variant">
        Spacing should adapt to the context, like a phone versus a desktop. Combine the tokens with breakpoint
        variants, or with
        <RouterLink to="/composables/usewindowsizeclass" class="text-primary underline">useWindowSizeClass</RouterLink>
        to follow an element's own width.
      </p>
      <GuideCode>
        <MCodeEditor variant="expressive" :model-value="adaptCode" language="vue" :readonly="true" :line-numbers="false" min-height="50px" max-height="120px" />
      </GuideCode>
    </StyleSection>

    <StylesNext />
  </div>
</template>

<style scoped>
.space-step:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
/* The padding, painted as stripes around the content box */
.anatomy {
  background:
    linear-gradient(var(--color-surface-container-high), var(--color-surface-container-high)) content-box,
    repeating-linear-gradient(45deg, color-mix(in srgb, var(--color-tertiary) 45%, transparent) 0 2px, transparent 2px 7px) padding-box,
    var(--color-surface-container-high);
  transition: padding var(--duration-medium-2) var(--ease-emphasized), gap var(--duration-medium-2) var(--ease-emphasized);
}
.anatomy-child {
  outline: 1px dashed var(--color-outline);
  outline-offset: 0;
}
@media (prefers-reduced-motion: reduce) {
  .anatomy {
    transition: none;
  }
}
</style>
