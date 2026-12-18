<script setup lang="ts">
import { MShape } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import InlineCode from '@/components/InlineCode.vue'
import StylesHero from '@/components/guide/styles/StylesHero.vue'
import StyleSection from '@/components/guide/styles/StyleSection.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import ColorMap from '@/components/guide/styles/ColorMap.vue'
import StylesNext from '@/components/guide/styles/StylesNext.vue'

interface Role { name: string; use: string }

const groups: { group: string; note?: string; roles: Role[] }[] = [
  {
    group: 'Primary',
    roles: [
      { name: 'primary', use: 'Most prominent actions: filled buttons, active states, the FAB icon' },
      { name: 'on-primary', use: 'Text and icons on primary' },
      { name: 'primary-container', use: 'Less prominent fills: tonal buttons, selected chips, the FAB' },
      { name: 'on-primary-container', use: 'Text and icons on primary-container' },
    ],
  },
  {
    group: 'Secondary',
    roles: [
      { name: 'secondary', use: 'Less prominent accents' },
      { name: 'on-secondary', use: 'Text and icons on secondary' },
      { name: 'secondary-container', use: 'Selected items in lists and navigation, tonal fills' },
      { name: 'on-secondary-container', use: 'Text and icons on secondary-container' },
    ],
  },
  {
    group: 'Tertiary',
    roles: [
      { name: 'tertiary', use: 'Contrasting accents that balance primary and secondary' },
      { name: 'on-tertiary', use: 'Text and icons on tertiary' },
      { name: 'tertiary-container', use: 'Contrasting fills, e.g. a highlighted input or badge' },
      { name: 'on-tertiary-container', use: 'Text and icons on tertiary-container' },
    ],
  },
  {
    group: 'Error',
    roles: [
      { name: 'error', use: 'Errors and destructive actions' },
      { name: 'on-error', use: 'Text and icons on error' },
      { name: 'error-container', use: 'Error banners and backgrounds' },
      { name: 'on-error-container', use: 'Text and icons on error-container' },
    ],
  },
  {
    group: 'Success',
    note: 'A library extension, not an M3 role: each built-in palette and any seed harmonizes it toward its own hue, as M3 does with custom colors',
    roles: [
      { name: 'success', use: 'Success states' },
      { name: 'on-success', use: 'Text and icons on success' },
      { name: 'success-container', use: 'Success banners and backgrounds' },
      { name: 'on-success-container', use: 'Text and icons on success-container' },
    ],
  },
  {
    group: 'Warning',
    note: 'A library extension like success (M3 custom-color tones of amber #ffb300): MAlert, toasts, MResult, MChip and the other status colors use it; harmonized with a seed too',
    roles: [
      { name: 'warning', use: 'Warning states' },
      { name: 'on-warning', use: 'Text and icons on warning' },
      { name: 'warning-container', use: 'Warning banners and backgrounds' },
      { name: 'on-warning-container', use: 'Text and icons on warning-container' },
    ],
  },
  {
    group: 'Info',
    note: 'The third status extension (M3 custom-color tones of light blue #0288d1), for neutral notices: MAlert and MResult use it, and MChip, MStatCard, MListItem, MKanban and MNotificationCenter take it as a color; harmonized like the others',
    roles: [
      { name: 'info', use: 'Informational states' },
      { name: 'on-info', use: 'Text and icons on info' },
      { name: 'info-container', use: 'Info banners and backgrounds' },
      { name: 'on-info-container', use: 'Text and icons on info-container' },
    ],
  },
  {
    group: 'Surface',
    roles: [
      { name: 'surface', use: 'The default background of the app' },
      { name: 'on-surface', use: 'Main text and icons' },
      { name: 'on-surface-variant', use: 'Secondary text, icons, labels' },
      { name: 'surface-container-lowest', use: 'Lowest-emphasis container' },
      { name: 'surface-container-low', use: 'Low-emphasis containers, e.g. elevated cards' },
      { name: 'surface-container', use: 'Default containers: navigation bar, menus' },
      { name: 'surface-container-high', use: 'High-emphasis containers: dialogs, filled cards' },
      { name: 'surface-container-highest', use: 'Highest-emphasis containers: filled text fields' },
      { name: 'surface-dim', use: 'The dimmest surface, the same in light and dark' },
      { name: 'surface-bright', use: 'The brightest surface, the same in light and dark' },
      { name: 'surface-variant', use: 'Older M3 role, kept for compatibility; prefer the containers' },
    ],
  },
  {
    group: 'Outline',
    roles: [
      { name: 'outline', use: 'Important borders: outlined buttons and text fields' },
      { name: 'outline-variant', use: 'Decorative borders and dividers' },
    ],
  },
  {
    group: 'Inverse',
    roles: [
      { name: 'inverse-surface', use: 'Elements that contrast with the surface: snackbars, plain tooltips' },
      { name: 'inverse-on-surface', use: 'Text and icons on inverse-surface' },
      { name: 'inverse-primary', use: 'Actions on inverse-surface, e.g. a snackbar button' },
    ],
  },
  {
    group: 'Fixed',
    note: 'The same in light and dark, for elements that must not change color with the scheme',
    roles: [
      { name: 'primary-fixed', use: 'Fill' },
      { name: 'primary-fixed-dim', use: 'Stronger fill' },
      { name: 'on-primary-fixed', use: 'Text and icons on the fills' },
      { name: 'on-primary-fixed-variant', use: 'Lower-emphasis text and icons on the fills' },
      { name: 'secondary-fixed', use: 'Fill' },
      { name: 'secondary-fixed-dim', use: 'Stronger fill' },
      { name: 'on-secondary-fixed', use: 'Text and icons on the fills' },
      { name: 'on-secondary-fixed-variant', use: 'Lower-emphasis text and icons on the fills' },
      { name: 'tertiary-fixed', use: 'Fill' },
      { name: 'tertiary-fixed-dim', use: 'Stronger fill' },
      { name: 'on-tertiary-fixed', use: 'Text and icons on the fills' },
      { name: 'on-tertiary-fixed-variant', use: 'Lower-emphasis text and icons on the fills' },
    ],
  },
  {
    group: 'Other',
    roles: [
      { name: 'background', use: 'Older M3 role, the same as surface' },
      { name: 'on-background', use: 'Older M3 role, the same as on-surface' },
      { name: 'scrim', use: 'Overlay behind modal sheets and dialogs (used at 32% opacity)' },
      { name: 'shadow', use: 'Elevation shadows' },
    ],
  },
]

// Every role with its group, for the map's inspector
const allRoles = groups.flatMap((g) => g.roles.map((r) => ({ ...r, group: g.group })))

// The hero: four fills holding the text that belongs on them
const heroPairs = [
  { role: 'primary', shape: 'Circle', label: 'on-primary' },
  { role: 'secondary-container', shape: 'Square', label: 'on-secondary-container' },
  { role: 'tertiary', shape: 'Cookie4Sided', label: 'on-tertiary' },
  { role: 'error-container', shape: 'Pill', label: 'on-error-container' },
] as const

const utilities = ['bg', 'text', 'border', 'outline', 'ring', 'divide', 'fill', 'stroke', 'from / via / to', 'caret', 'accent', 'decoration', 'shadow']

const tailwindCode = `<div class="rounded-xl bg-primary-container p-4 text-on-primary-container">
  <p class="text-title-medium">Pairs: a fill and its on- color</p>
</div>

<div class="border border-outline-variant bg-surface-container-high">…</div>

<!-- opacity modifiers work too -->
<button class="hover:bg-on-surface/8 active:bg-on-surface/12">…</button>`

const cssCode = `.badge {
  background: var(--color-error);
  color: var(--color-on-error);
}

/* mix them like any CSS color */
.selected-row {
  background: color-mix(in srgb, var(--color-primary) 12%, transparent);
}`

const jsCode = `// the current value of a role, e.g. for a canvas or a chart
const primary = getComputedStyle(document.documentElement)
  .getPropertyValue('--color-primary')
  .trim()`
</script>

<template>
  <div>
    <StylesHero>
      <h1 class="mb-2 text-headline-large font-medium">Colors</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Every Material 3 color role is a CSS variable, <code>--color-&lt;role&gt;</code>, and a Tailwind color of the same
        name, so <code>bg-primary</code>, <code>text-on-surface-variant</code> or <code>border-outline</code> work in your
        own markup. They follow the active palette and dark mode by themselves.
      </p>
      <template #art>
        <div class="mx-auto grid w-full max-w-80 grid-cols-2 gap-2" aria-hidden="true">
          <MShape v-for="h in heroPairs" :key="h.role" :shape="h.shape" :animate="false" class="aspect-square w-full">
            <span
              class="grid h-full w-full place-items-center p-4 text-center text-label-medium font-medium [overflow-wrap:anywhere]"
              :style="{ background: `var(--color-${h.role})`, color: `var(--color-${h.label})` }"
            >{{ h.label }}</span>
          </MShape>
        </div>
      </template>
    </StylesHero>

    <StyleSection id="color-map" toc="Color map" n="01" overline="The scheme at a glance" shape="Clover4Leaf" tone="secondary">
      <h2>Color map</h2>
      <p>
        The roles of the active palette laid out by family: each accent over its container, the status colors, the
        surfaces from dim to bright and from the lowest container to the highest, then inverse, outline and fixed.
        Pick a block to see what it's for, the text that goes on it and its names.
      </p>
      <ColorMap :roles="allRoles" />
    </StyleSection>

    <StyleSection id="using-them" toc="Using them" n="02" overline="In your markup" shape="Cookie6Sided" tone="primary">
      <h2 class="mb-4 text-headline-small font-medium">Using them</h2>
      <div class="grid gap-4 lg:grid-cols-2">
        <div class="min-w-0">
          <h3 class="mb-2 text-title-medium font-medium">Tailwind utilities</h3>
          <GuideCode>
            <MCodeEditor variant="expressive" :model-value="tailwindCode" language="html" :readonly="true" :line-numbers="false" min-height="60px" max-height="260px" />
          </GuideCode>
        </div>
        <div class="min-w-0">
          <h3 class="mb-2 text-title-medium font-medium">Plain CSS</h3>
          <GuideCode>
            <MCodeEditor variant="expressive" :model-value="cssCode" language="css" :readonly="true" :line-numbers="false" min-height="60px" max-height="260px" />
          </GuideCode>
        </div>
      </div>
      <div class="mt-6 rounded-[2rem] bg-surface-container-low p-5 sm:p-6">
        <p class="mb-3 text-body-large text-on-surface-variant">
          Tailwind v4 makes each <code>--color-*</code> variable of the theme a color for every color utility:
        </p>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="u in utilities"
            :key="u"
            class="rounded-full bg-secondary-container px-3 py-1 font-mono text-label-large text-on-secondary-container"
          >{{ u }}-*</span>
        </div>
      </div>
      <GuideCallout tone="info" icon="info" class="mt-4">
        <p>
          <strong>Pair a fill with its on- role:</strong> text on <code>primary-container</code> is
          <code>on-primary-container</code>, text on any surface is <code>on-surface</code> or <code>on-surface-variant</code>.
          Every palette keeps those pairs readable, in light and dark.
        </p>
      </GuideCallout>
      <h3 class="mb-2 text-title-medium font-medium">From JavaScript</h3>
      <GuideCode>
        <MCodeEditor variant="expressive" :model-value="jsCode" language="typescript" :readonly="true" :line-numbers="false" min-height="60px" max-height="200px" />
      </GuideCode>
    </StyleSection>

    <StyleSection id="all-color-roles" toc="All color roles" n="03" overline="Reference" shape="PixelCircle" tone="tertiary">
      <h2 class="mb-4 text-headline-small font-medium">All color roles</h2>
      <p class="mb-4 text-body-medium text-on-surface-variant">
        The swatches show the active palette. Click a variable or a class to copy it.
      </p>

      <div class="flex flex-col gap-3">
        <div v-for="g in groups" :key="g.group" class="overflow-hidden rounded-[2rem] bg-surface-container-low">
          <div class="flex flex-col gap-1 px-5 pb-2 pt-4 sm:px-6">
            <span class="text-title-large font-medium text-on-surface">{{ g.group }}</span>
            <span v-if="g.note" class="max-w-[72ch] text-body-medium text-on-surface-variant">{{ g.note }}</span>
          </div>
          <div class="grid gap-1 p-2 md:grid-cols-2">
            <div
              v-for="r in g.roles"
              :key="r.name"
              class="flex min-w-0 items-start gap-3 rounded-[1.5rem] bg-surface px-4 py-3"
            >
              <span class="mt-0.5 h-11 w-11 shrink-0 rounded-[0.875rem] border border-outline-variant" :style="{ backgroundColor: `var(--color-${r.name})` }" />
              <div class="flex min-w-0 flex-1 flex-col gap-1.5">
                <div class="flex min-w-0 flex-col">
                  <span class="text-label-large [overflow-wrap:anywhere]">{{ r.name }}</span>
                  <span class="text-body-small text-on-surface-variant">{{ r.use }}</span>
                </div>
                <div class="flex min-w-0 flex-wrap gap-1.5">
                  <InlineCode :code="`--color-${r.name}`" />
                  <InlineCode :code="`bg-${r.name}`" />
                  <InlineCode :code="`text-${r.name}`" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <p class="mt-8 text-body-medium text-on-surface-variant">
        Picking or building a palette, and writing your own, is on the
        <RouterLink to="/styles/palettes" class="text-primary underline">Palettes</RouterLink> page.
      </p>
    </StyleSection>

    <StylesNext />
  </div>
</template>
