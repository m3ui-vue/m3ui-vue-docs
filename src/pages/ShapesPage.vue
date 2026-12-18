<script setup lang="ts">
import { computed, ref } from 'vue'
import { MShape } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import InlineCode from '@/components/InlineCode.vue'
import StylesHero from '@/components/guide/styles/StylesHero.vue'
import StyleSection from '@/components/guide/styles/StyleSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import ShapePlayground from '@/components/guide/styles/ShapePlayground.vue'
import StylesNext from '@/components/guide/styles/StylesNext.vue'

// M3's corner scale (ShapeKeyTokens), with the three steps Material 3 Expressive added
const scale = [
  { token: 'None', cls: 'rounded-none', px: 0 },
  { token: 'Extra small', cls: 'rounded-xs', px: 4 },
  { token: 'Small', cls: 'rounded-sm', px: 8 },
  { token: 'Medium', cls: 'rounded-md', px: 12 },
  { token: 'Large', cls: 'rounded-lg', px: 16 },
  { token: 'Large increased', cls: 'rounded-lg-increased', px: 20, expressive: true },
  { token: 'Extra large', cls: 'rounded-xl', px: 28 },
  { token: 'Extra large increased', cls: 'rounded-xl-increased', px: 32, expressive: true },
  { token: 'Extra extra large', cls: 'rounded-xxl', px: 48, expressive: true },
  { token: 'Full', cls: 'rounded-full', px: null },
]

// The corner lab: one big surface wearing the chosen step
const chosen = ref('rounded-xl-increased')
const chosenStep = computed(() => scale.find((s) => s.cls === chosen.value) ?? scale[0]!)
const chosenRadius = computed(() => (chosenStep.value.px === null ? '9999px' : `${chosenStep.value.px}px`))

// M3's elevation levels (ElevationTokens): level 0 has no shadow
const elevation = [
  { level: 0, dp: 0, cls: 'shadow-none', use: 'Flat: most surfaces, filled cards' },
  { level: 1, dp: 1, cls: 'shadow-elevation-1', use: 'Elevated cards and buttons, sheets' },
  { level: 2, dp: 3, cls: 'shadow-elevation-2', use: 'Menus, a scrolled app bar' },
  { level: 3, dp: 6, cls: 'shadow-elevation-3', use: 'FABs, dialogs, search' },
  { level: 4, dp: 8, cls: 'shadow-elevation-4', use: 'Hovered FAB, a lifted dragged item' },
  { level: 5, dp: 12, cls: 'shadow-elevation-5', use: 'The highest: rarely needed' },
]

const tokensCode = `/* theme.css */
@theme {
  --radius-xs: 4px;
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-lg-increased: 20px;
  --radius-xl: 28px;
  --radius-xl-increased: 32px;
  --radius-xxl: 48px;
}`

const elevationCode = `<div class="rounded-xl bg-surface-container-low shadow-elevation-1 hover:shadow-elevation-2">…</div>

/* In your own CSS */
.floating { box-shadow: var(--shadow-elevation-3); }`

const usageCode = `<div class="rounded-xl-increased bg-surface-container-high p-6">…</div>

<!-- One corner, or one side -->
<div class="rounded-t-xxl rounded-b-xs">…</div>

<!-- In your own CSS -->
.hero { border-radius: var(--radius-xxl); }`
</script>

<template>
  <div>
    <StylesHero>
      <h1 class="mb-2 text-headline-large font-medium">Shapes</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material 3's corner radius scale, as Tailwind utilities and CSS variables. Components use it for their own
        corners; use the same steps in your markup so custom surfaces match them.
      </p>
      <template #art>
        <!-- Round next to square: the scale's two ends, with an expressive shape between them -->
        <div class="relative mx-auto grid aspect-square w-full max-w-80 grid-cols-2 grid-rows-2 gap-2" aria-hidden="true">
          <span class="rounded-full bg-primary" />
          <span class="rounded-xs bg-secondary-container" />
          <span class="rounded-xxl bg-tertiary-container" />
          <MShape shape="Cookie9Sided" fill="var(--color-primary)" class="h-full w-full" />
        </div>
      </template>
    </StylesHero>

    <StyleSection id="corner-scale" toc="Corner scale" n="01" overline="Ten steps, from square to round" shape="Cookie9Sided" tone="primary">
      <h2 class="mb-4 text-headline-small font-medium">Corner scale</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        Each step is a <code>rounded-*</code> class (and <code>rounded-t-*</code>, <code>rounded-s-*</code> and the
        other sides and corners). The three marked <em>Expressive</em> come from Material 3 Expressive, which
        rounds containers more. The largest is <code>xxl</code>, not <code>2xl</code>: <code>rounded-2xl</code> and
        <code>rounded-3xl</code> stay Tailwind's own 16px and 24px.
      </p>

      <div class="grid gap-3 rounded-[2.5rem] bg-surface-container p-3 sm:p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <!-- The lab: the chosen step on one big surface -->
        <div class="flex min-w-0 flex-col gap-4 rounded-[2rem] bg-surface p-5">
          <div
            class="corner-lab grid aspect-[4/3] w-full place-items-center bg-primary-container text-on-primary-container"
            :style="{ borderRadius: chosenRadius }"
          >
            <span class="text-display-small font-medium tracking-[-0.03em]">{{ chosenStep.px === null ? '50%' : `${chosenStep.px}px` }}</span>
          </div>
          <div class="min-w-0">
            <span class="block text-title-large font-medium">{{ chosenStep.token }}</span>
            <div class="mt-2 flex flex-wrap gap-1.5">
              <InlineCode :code="chosenStep.cls" />
              <InlineCode v-if="chosenStep.px !== null && chosenStep.px > 0" :code="`--radius-${chosenStep.cls.replace('rounded-', '')}`" />
            </div>
          </div>
        </div>
        <!-- Every step -->
        <div class="grid min-w-0 grid-cols-2 content-start gap-1.5 sm:grid-cols-3">
          <button
            v-for="s in scale"
            :key="s.cls"
            type="button"
            v-state-layer
            class="corner-step relative flex min-w-0 cursor-pointer flex-col gap-2 overflow-hidden rounded-[1.25rem] p-3 text-start"
            :class="chosen === s.cls ? 'bg-primary text-on-primary' : 'bg-surface text-on-surface'"
            :aria-pressed="chosen === s.cls"
            @click="chosen = s.cls"
          >
            <span class="flex items-start justify-between gap-2">
              <span :class="[s.cls, chosen === s.cls ? 'bg-on-primary/25' : 'bg-primary-container']" class="h-10 w-14 shrink-0" />
              <span class="text-label-large">{{ s.px === null ? '50%' : `${s.px}px` }}</span>
            </span>
            <span class="min-w-0">
              <span class="block text-title-small [overflow-wrap:anywhere]">{{ s.token }}</span>
              <code class="block text-label-medium [overflow-wrap:anywhere]" :class="chosen === s.cls ? '' : 'text-primary'">{{ s.cls }}</code>
              <span
                v-if="s.expressive"
                class="mt-1 inline-block rounded-full px-2 py-0.5 text-label-small"
                :class="chosen === s.cls ? 'bg-on-primary/20' : 'bg-tertiary-container text-on-tertiary-container'"
              >Expressive</span>
            </span>
          </button>
        </div>
      </div>
    </StyleSection>

    <StyleSection id="tokens" toc="Tokens" n="02" overline="theme.css" shape="Square" tone="secondary">
      <h2 class="mb-4 text-headline-small font-medium">Tokens</h2>
      <p class="mb-3 text-body-medium text-on-surface-variant">
        Defined in the library's <code>theme.css</code>. Override any of them in your own <code>@theme</code> block,
        after the imports, to change every component and utility that uses it.
      </p>
      <GuideCode label="theme.css" icon="css">
        <MCodeEditor variant="expressive" :model-value="tokensCode" language="css" :readonly="true" :line-numbers="false" min-height="50px" max-height="260px" />
      </GuideCode>
      <h3 class="mb-4 text-headline-small font-medium">Using them</h3>
      <GuideCode>
        <MCodeEditor variant="expressive" :model-value="usageCode" language="vue" :readonly="true" :line-numbers="false" min-height="50px" max-height="200px" />
      </GuideCode>
    </StyleSection>

    <StyleSection id="elevation" toc="Elevation" n="03" overline="Shadows for what floats" shape="Puffy" tone="tertiary">
      <h2>Elevation</h2>
      <p>
        M3 tells most elevation with color: a higher surface is a higher <code>surface-container</code> tone, not a
        bigger shadow. Shadows are for what floats above the rest (FABs, menus, a dragged item). The five levels are
        <code>shadow-elevation-1</code> to <code>shadow-elevation-5</code> classes and <code>--shadow-elevation-*</code>
        variables, the same in light and dark.
      </p>
      <div class="grid grid-cols-2 gap-x-4 gap-y-6 rounded-[2.5rem] bg-surface-container-low p-5 sm:grid-cols-3 sm:p-8">
        <div v-for="e in elevation" :key="e.level" class="flex min-w-0 flex-col gap-3">
          <div class="elev-card flex aspect-[4/3] flex-col justify-between rounded-[1.5rem] bg-surface-container-low p-4" :class="e.cls">
            <span class="text-display-small font-medium leading-none tracking-[-0.03em] text-tertiary">{{ e.level }}</span>
            <span class="text-label-large text-on-surface-variant">{{ e.dp }}dp</span>
          </div>
          <div class="min-w-0 px-1">
            <code class="block text-label-medium text-primary [overflow-wrap:anywhere]">{{ e.cls }}</code>
            <span class="text-body-small text-on-surface-variant">{{ e.use }}</span>
          </div>
        </div>
      </div>
      <GuideCode class="mt-4">
        <MCodeEditor variant="expressive" :model-value="elevationCode" language="vue" :readonly="true" :line-numbers="false" min-height="50px" max-height="160px" />
      </GuideCode>
    </StyleSection>

    <StyleSection id="expressive-shapes" toc="Expressive shapes" n="04" overline="35 MaterialShapes" shape="SoftBurst" tone="primary">
      <h2>Expressive shapes</h2>
      <p>
        For M3 Expressive's other shapes (cookie, clover, flower, sunny and the rest), with morphing between them,
        see <RouterLink to="/components/layout/mshape" class="text-primary underline">MShape</RouterLink>.
        Pick one below and watch the stage morph into it on MShape's spring.
      </p>
      <ShapePlayground />
    </StyleSection>

    <StylesNext />
  </div>
</template>

<style scoped>
.corner-lab {
  transition: border-radius var(--duration-long-2) var(--ease-emphasized);
}
.corner-step:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .corner-lab {
    transition: none;
  }
}
</style>
