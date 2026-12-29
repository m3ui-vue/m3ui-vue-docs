<script setup lang="ts">
import { tr } from '@/i18n'
// About: a poster hero (the h1 + intro <p> pair stays first and plain: scripts/routes.mjs reads it for the meta
// description), the numbers, the principles, what comes from Material and what goes beyond it, Tailwind, the story,
// the license and FadelLabs (who makes it). Built from the same pieces as the home (HomeSectionHead, useInView) and
// the page headers (bold tone blocks, MShape marks, 40-48px corners).
import fadelLabsLogo from '@/assets/fadellabs.svg'
import fadelLabsLogoDark from '@/assets/fadellabs-dark.svg'
import { computed, defineAsyncComponent, onUnmounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { MAnimatedNumber, MButton, MChip, MIcon, MShape, vReveal } from '@m3ui-vue/m3ui-vue'
import type { ShapeName } from '@m3ui-vue/m3ui-vue'
import { sections, composableNames, directiveNames } from '@/nav/sections'
import { examples } from '@/examples/registry'
import HomeSectionHead from '@/components/home/HomeSectionHead.vue'
import { useInView, prefersReducedMotion } from '@/components/home/useInView'

// codemirror only loads once the Tailwind section gets near the screen
const MCodeEditor = defineAsyncComponent(() => import('@m3ui-vue/m3ui-vue/code-editor').then((m) => m.MCodeEditor))
const codeEl = ref<HTMLElement | null>(null)
const codeNear = useInView(codeEl, { rootMargin: '600px', once: true })

// ── Hero: four stickers (M3, Vue, Tailwind, a heart) that take turns morphing while on screen ──
const cycles: ShapeName[][] = [
  ['Cookie9Sided', 'Sunny', 'Flower', 'SoftBurst', 'Clover8Leaf'],
  ['Square', 'Cookie4Sided', 'Slanted', 'Diamond'],
  ['Cookie6Sided', 'Pill', 'Oval', 'Bun', 'Arch'],
  ['Heart', 'Circle', 'Puffy', 'Gem'],
]
const step = ref([0, 0, 0, 0])
const shapeOf = (i: number) => cycles[i]![step.value[i]! % cycles[i]!.length]!
const artEl = ref<HTMLElement | null>(null)
const artInView = useInView(artEl)
const reduced = prefersReducedMotion()
let timer = 0
let turn = 0
function startAuto() {
  stopAuto()
  if (reduced) return
  timer = window.setInterval(() => {
    if (document.hidden) return
    const next = [...step.value]
    next[turn++ % 4]!++
    step.value = next
  }, 2400)
}
function stopAuto() {
  if (timer) window.clearInterval(timer)
  timer = 0
}
watch(artInView, (v) => (v ? startAuto() : stopAuto()))
onUnmounted(stopAuto)
function morphAll() {
  step.value = step.value.map((s) => s + 1)
  startAuto()
}

// ── Numbers, from the same lists the drawer renders so they can't drift ──
const componentCount = sections.find((s) => s.title === 'Components')!.items.reduce((n, i) => n + (i.children?.length ?? 0), 0)
const numbersEl = ref<HTMLElement | null>(null)
const numbersSeen = useInView(numbersEl, { once: true })
const numbers = [
  { value: componentCount, label: tr('components'), to: '/components/buttons', cls: 'bg-primary text-on-primary rounded-[48px] col-span-2 sm:row-span-2', big: true },
  { value: 40, label: 'color palettes', to: '/styles/palettes', cls: 'bg-secondary-container text-on-secondary-container rounded-[20px]' },
  { value: 35, label: 'morphing shapes', to: '/styles/shapes', cls: 'bg-tertiary-container text-on-tertiary-container rounded-[48px]' },
  { value: composableNames.length, label: tr('composables'), to: '/composables', cls: 'bg-surface-container-high text-on-surface rounded-[48px]' },
  { value: directiveNames.length, label: tr('directives'), to: '/directives', cls: 'bg-surface-container-highest text-on-surface rounded-[20px]' },
  { value: examples.length, label: 'example apps', to: '/examples', cls: 'bg-tertiary text-on-tertiary rounded-[20px] col-span-2 sm:col-span-4' },
]
const shown = ref(numbers.map(() => 0))
watch(numbersSeen, (seen) => { if (seen) shown.value = numbers.map((n) => n.value) })

// ── Principles ──
const principles = [
  {
    shape: 'Cookie9Sided' as ShapeName, tone: 'primary', icon: 'verified',
    title: 'Ported, not eyeballed',
    text: "Anatomy and behavior follow Google's guidelines, and the exact values (dp sizes, color roles, elevation, spring stiffness and damping) come from the Jetpack Compose Material 3 source in androidx and its design tokens.",
  },
  {
    shape: 'Clover4Leaf' as ShapeName, tone: 'secondary', icon: 'air',
    title: 'Tailwind-native',
    text: 'The design tokens are Tailwind CSS v4 theme variables. Lay out and style with ordinary utilities, including new ones for every color role, the type scale, shapes, elevation and motion.',
  },
  {
    shape: 'Gem' as ShapeName, tone: 'tertiary', icon: 'account_tree',
    title: 'Only what you import',
    text: 'Every component is tree-shakeable, and heavy families (maps, charts, the code editor, PDF…) live in their own entry points with optional dependencies.',
  },
  {
    shape: 'Flower' as ShapeName, tone: 'primary', icon: 'palette',
    title: 'Your colors',
    text: '40 palettes, or a full scheme generated from your own seed color with Google\'s dynamic color, in light and dark and in three contrast levels.',
  },
  {
    shape: 'Heart' as ShapeName, tone: 'secondary', icon: 'volunteer_activism',
    title: 'Free, for everyone',
    text: 'MIT licensed: personal, commercial or professional projects, with no fees, no paid tier and no sign-up.',
  },
]
const toneBlock: Record<string, string> = {
  primary: 'bg-primary-container text-on-primary-container',
  secondary: 'bg-secondary-container text-on-secondary-container',
  tertiary: 'bg-tertiary-container text-on-tertiary-container',
}
const toneMark: Record<string, string> = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  tertiary: 'text-tertiary',
}
const toneOn: Record<string, string> = {
  primary: 'text-on-primary',
  secondary: 'text-on-secondary',
  tertiary: 'text-on-tertiary',
}

// ── What comes from Material ──
const fromMaterial = [
  { icon: 'widgets', title: 'Core components', text: 'Buttons, FABs, cards, chips, dialogs, sheets, menus, navigation, pickers, text fields, sliders and the rest of the M3 catalog.', cls: 'bg-primary-container text-on-primary-container rounded-[40px] sm:col-span-2', shape: 'Cookie12Sided' as ShapeName },
  { icon: 'palette', title: 'Color system', text: 'Every color role, light and dark schemes, tonal palettes and dynamic color generated from a seed.', cls: 'bg-surface-container-high text-on-surface rounded-[20px]', shape: 'Flower' as ShapeName },
  { icon: 'text_fields', title: 'Typography', text: 'The full type scale, from display to label, with its sizes and line heights.', cls: 'bg-surface-container-high text-on-surface rounded-[40px]', shape: 'Slanted' as ShapeName },
  { icon: 'interests', title: 'Shape', text: 'The corner scale and the 35 expressive shapes, morphing with real springs.', cls: 'bg-tertiary-container text-on-tertiary-container rounded-[20px]', shape: 'SoftBurst' as ShapeName },
  { icon: 'animation', title: 'Motion', text: 'Spring parameters, easing curves and durations taken from the motion tokens.', cls: 'bg-surface-container-high text-on-surface rounded-[40px]', shape: 'Puffy' as ShapeName },
  { icon: 'layers', title: 'Elevation & states', text: 'Elevation levels, hover/focus/press state layers and disabled opacities.', cls: 'bg-secondary-container text-on-secondary-container rounded-[20px] sm:col-span-2', shape: 'Pentagon' as ShapeName },
]
const hoveredMaterial = ref(-1)
const materialShape = (i: number, shape: ShapeName) => (hoveredMaterial.value === i && !reduced ? 'Circle' : shape)

const beyondMaterial = [
  tr('Floating windows'), tr('Code editor'), 'Markdown', tr('Rich text editor'), tr('JSON editor & viewer'), 'Terminal',
  tr('Data tables'), 'Kanban', tr('Scheduler'), tr('Calendar'), tr('Command palette'), tr('Map layer switcher'), tr('Charts'),
  tr('QR & barcodes'), tr('Transfer list'), 'Tour', tr('Layout helpers'), tr('Toasts & notifications'),
]

const roles = [
  { bg: 'bg-primary', fg: 'text-on-primary', name: 'primary' },
  { bg: 'bg-primary-container', fg: 'text-on-primary-container', name: 'primary-container' },
  { bg: 'bg-secondary', fg: 'text-on-secondary', name: 'secondary' },
  { bg: 'bg-secondary-container', fg: 'text-on-secondary-container', name: 'secondary-container' },
  { bg: 'bg-tertiary', fg: 'text-on-tertiary', name: 'tertiary' },
  { bg: 'bg-tertiary-container', fg: 'text-on-tertiary-container', name: 'tertiary-container' },
  { bg: 'bg-error', fg: 'text-on-error', name: 'error' },
  { bg: 'bg-surface-container-highest', fg: 'text-on-surface', name: 'surface-container-highest' },
]

const utilityFamilies = [
  { icon: 'format_color_fill', title: 'Color roles', classes: ['bg-primary', 'text-on-surface-variant', 'border-outline-variant', 'bg-tertiary-container'] },
  { icon: 'title', title: 'Type scale', classes: ['text-display-small', 'text-title-large', 'text-body-medium', 'text-label-small'] },
  { icon: 'rounded_corner', title: 'Shape', classes: ['rounded-xs', 'rounded-md', 'rounded-xl', 'rounded-xxl'] },
  { icon: 'layers', title: 'Elevation', classes: ['shadow-elevation-1', 'shadow-elevation-3', 'shadow-elevation-5'] },
  { icon: 'animation', title: 'Motion', classes: ['ease-emphasized', 'ease-standard', 'duration-(--duration-medium-2)'] },
]
const activeFamily = ref(0)
const family = computed(() => utilityFamilies[activeFamily.value]!)

const customCode = `<!-- No library component here: only Tailwind classes from the M3 tokens -->
<article class="group rounded-xl bg-surface-container-low p-5 shadow-elevation-1
                transition-all ease-emphasized duration-(--duration-medium-2)
                hover:-translate-y-1 hover:shadow-elevation-3">
  <div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg
              bg-tertiary-container text-on-tertiary-container">
    <span class="material-symbols-outlined">hiking</span>
  </div>
  <p class="text-label-medium text-primary">Weekend trip</p>
  <h3 class="text-title-large text-on-surface">Ridge trail, 14 km</h3>
  <p class="text-body-medium text-on-surface-variant">Follows the palette and dark mode.</p>
</article>`

// ── The story ──
const history = [
  { date: '2021', title: 'Material Design 3 comes out', description: 'I wanted it in my Vue projects, but couldn\'t find an implementation that matched what I was looking for.', icon: 'auto_awesome', shape: 'Sunny' as ShapeName, tone: 'primary' },
  { date: '2021 – 2026', title: 'Components scattered across apps', description: 'I kept building components locally for each app, and sometimes used Quasar because it was more mature.', icon: 'folder_copy', shape: 'Clover4Leaf' as ShapeName, tone: 'secondary' },
  { date: tr('June 2026'), title: 'One library instead of many copies', description: 'v0.1.0, born together with FadelLabs: the idea was to stop recreating the same components in every project and keep them in one place, to build its SaaS products on.', icon: 'rocket_launch', shape: 'Cookie6Sided' as ShapeName, tone: 'tertiary' },
  { date: '2026', title: 'Growing from real apps', description: 'Floating windows, map layer controls, editors and layout components came over from apps I had already built.', icon: 'construction', shape: 'Gem' as ShapeName, tone: 'secondary' },
  { date: tr('October 2026'), title: '1.0: all of M3 core', description: 'Every Material Design 3 core component in the library, reviewed against the official Compose source.', icon: 'verified', shape: 'Cookie9Sided' as ShapeName, tone: 'secondary' },
  { date: tr('December 2026'), title: '2.0: M3 Expressive', description: 'Everything new Google added in Material 3 Expressive: tonal fields, morphing buttons, the vibrant time picker, button groups that overflow into a menu, the determinate loading indicator, tooltip carets and more, ported from the Compose source.', icon: 'auto_awesome_motion', shape: 'SoftBurst' as ShapeName, tone: 'primary' },
]

// ── Community ──
const community = [
  { icon: 'code', title: 'Source on GitHub', text: 'Read the code, star the repo, follow the releases.', href: 'https://github.com/m3ui-vue/m3ui-vue', cls: 'bg-surface-container-highest text-on-surface rounded-[40px]' },
  { icon: 'bug_report', title: 'Issues & ideas', text: 'Bug reports and ideas are welcome.', href: 'https://github.com/m3ui-vue/m3ui-vue/issues', cls: 'bg-secondary-container text-on-secondary-container rounded-[20px]' },
  { icon: 'deployed_code', title: 'npm', text: '@m3ui-vue/m3ui-vue', href: 'https://www.npmjs.com/package/@m3ui-vue/m3ui-vue', cls: 'bg-surface-container-high text-on-surface rounded-[20px]' },
  { icon: 'favorite', title: 'Sponsor', text: 'Optional: helps me spend more time on it.', href: 'https://github.com/sponsors/SrWither', cls: 'bg-tertiary text-on-tertiary rounded-[40px]' },
]
</script>

<template>
  <div class="@container">
  <div class="flex flex-col gap-16 @3xl:gap-24">
    <!-- Hero + numbers: the home's rhythm -->
    <div class="flex flex-col gap-3 @3xl:gap-4">
    <!-- ══ HERO ══════════════════════════════════════════════════ -->
    <section class="relative isolate overflow-hidden rounded-[48px] bg-primary-container text-on-primary-container">
      <MShape shape="SoftBurst" :animate="false" class="pointer-events-none absolute -bottom-40 -start-32 -z-10 h-96 w-96 text-primary opacity-[0.09]" aria-hidden="true" />
      <div class="grid items-center gap-10 px-6 pb-10 pt-10 @3xl:grid-cols-[1.15fr_1fr] @3xl:gap-6 @3xl:px-12 @3xl:py-16">
        <div class="flex min-w-0 flex-col items-start gap-6">
          <div class="flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-2 rounded-full bg-primary py-1 pe-3 ps-1 text-label-large text-on-primary">
              <span class="grid h-7 w-7 place-items-center rounded-full bg-on-primary text-primary"><MIcon name="info" :size="18" /></span>
              About
            </span>
            <span class="rounded-full border border-on-primary-container/30 px-3 py-1.5 text-label-large">Since June 2026</span>
          </div>
          <h1 class="about-title">Material Design 3, made for Vue.</h1>
          <p class="max-w-xl text-body-large text-on-primary-container/85 @3xl:text-title-medium @3xl:font-normal">
            Not a theme that looks like Material: an implementation of it, built from Google's guidelines and ported
            from the official Jetpack Compose source. Free for anyone, for anything.
          </p>
          <div class="flex flex-wrap gap-3">
            <MButton size="md" morph icon="rocket_launch" to="/getting-started/setup">Get started</MButton>
            <a href="https://github.com/m3ui-vue/m3ui-vue" target="_blank" rel="noopener" tabindex="-1">
              <MButton size="md" morph variant="tonal" icon="code">Source on GitHub</MButton>
            </a>
          </div>
        </div>

        <!-- The stickers: Material 3 + Vue + Tailwind, held together by a heart -->
        <div ref="artEl" class="@container relative mx-auto aspect-square w-full max-w-[320px] @3xl:max-w-[440px]">
          <button
            type="button"
            class="absolute inset-0 cursor-pointer rounded-[40px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"
            aria-label="Morph the shapes"
            @click="morphAll"
          >
            <span class="absolute start-0 top-0 h-[60%] w-[60%]">
              <MShape :shape="shapeOf(0)" class="h-full w-full text-primary" />
              <span class="absolute inset-0 grid place-items-center text-[18cqw] font-bold tracking-[-0.06em] text-on-primary">M3</span>
            </span>
            <span class="absolute end-0 top-[8%] h-[38%] w-[38%]">
              <MShape :shape="shapeOf(1)" class="h-full w-full text-tertiary" />
              <span class="absolute inset-0 grid place-items-center text-[9cqw] font-bold tracking-[-0.04em] text-on-tertiary">Vue</span>
            </span>
            <span class="absolute bottom-[2%] end-[4%] h-[38%] w-[38%]">
              <MShape :shape="shapeOf(2)" class="h-full w-full text-secondary" />
              <span class="absolute inset-0 grid place-items-center px-[5cqw] text-center text-[5.2cqw] font-bold leading-[1.05] tracking-[-0.02em] text-on-secondary">Tailwind<br />v4</span>
            </span>
            <span class="absolute bottom-[6%] start-[10%] h-[26%] w-[26%]">
              <MShape :shape="shapeOf(3)" class="h-full w-full text-surface" />
              <span class="absolute inset-0 grid place-items-center text-error"><MIcon name="favorite" filled :size="36" /></span>
            </span>
          </button>
        </div>
      </div>
    </section>

    <!-- ══ NUMBERS ═══════════════════════════════════════════════ -->
    <section ref="numbersEl" class="grid grid-cols-2 gap-3 sm:grid-cols-4 @3xl:gap-4">
      <RouterLink
        v-for="(n, i) in numbers"
        :key="n.label"
        :to="n.to"
        class="group flex min-h-36 min-w-0 flex-col justify-between gap-4 p-5 no-underline outline-offset-2 transition-[filter] duration-200 hover:brightness-[1.04] focus-visible:outline-2 focus-visible:outline-primary"
        :class="n.cls"
      >
        <MIcon name="arrow_outward" :size="20" class="self-end opacity-60 transition-opacity group-hover:opacity-100 m3-rtl:-scale-x-100" />
        <span>
          <span
            class="block font-bold tabular-nums"
            :class="n.big ? 'text-display-medium tracking-[-0.05em] @3xl:text-[6rem] @3xl:leading-none' : 'text-display-small tracking-[-0.04em]'"
          >
            <MAnimatedNumber :value="shown[i]!" />
          </span>
          <span class="block break-words" :class="n.big ? 'text-title-large' : 'text-title-medium'">{{ n.label }}</span>
        </span>
      </RouterLink>
    </section>

    </div>

    <!-- ══ PRINCIPLES ════════════════════════════════════════════ -->
    <section class="flex flex-col gap-8">
      <HomeSectionHead overline="Principles" title="Five promises the library keeps." shape="Cookie9Sided">
        What M3UI Vue is, in five lines. Everything else on this site follows from them.
      </HomeSectionHead>
      <ol class="flex flex-col gap-3">
        <li
          v-for="(p, i) in principles"
          :key="p.title"
          v-reveal
          class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5 p-5 @3xl:grid-cols-[7rem_auto_minmax(0,1fr)] @3xl:gap-8 @3xl:p-7"
          :class="[toneBlock[p.tone], i % 2 ? 'rounded-[24px] @3xl:ms-12' : 'rounded-[48px] @3xl:me-12']"
        >
          <span class="hidden text-[5.5rem] font-bold leading-none tracking-[-0.06em] tabular-nums opacity-25 @3xl:block" aria-hidden="true">
            {{ String(i + 1).padStart(2, '0') }}
          </span>
          <span class="relative grid h-16 w-16 shrink-0 place-items-center @3xl:h-20 @3xl:w-20">
            <MShape :shape="p.shape" class="absolute inset-0 h-full w-full" :class="toneMark[p.tone]" />
            <MIcon :name="p.icon" :size="30" class="relative" :class="toneOn[p.tone]" />
          </span>
          <div class="min-w-0">
            <h3 class="text-headline-small font-medium tracking-[-0.01em]">
              <span class="me-2 tabular-nums opacity-60 @3xl:hidden">{{ String(i + 1).padStart(2, '0') }}</span>{{ p.title }}
            </h3>
            <p class="mt-1 max-w-[62ch] text-body-large opacity-85">{{ p.text }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- ══ FROM MATERIAL ═════════════════════════════════════════ -->
    <section class="flex flex-col gap-8">
      <HomeSectionHead overline="From Material" title="What comes from Material." shape="Flower" color="text-secondary">
        The core of the library is Material Design 3 itself. Anatomy and behavior follow the guidelines, and the exact
        values (dp sizes, color roles, elevation, spring stiffness and damping) are ported from Google's Kotlin
        implementation in androidx and its design tokens, not eyeballed from screenshots.
      </HomeSectionHead>

      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article
          v-for="(f, i) in fromMaterial"
          :key="f.title"
          class="relative isolate flex flex-col justify-between gap-8 overflow-hidden p-6"
          :class="f.cls"
          @pointerenter="hoveredMaterial = i"
          @pointerleave="hoveredMaterial = -1"
        >
          <MShape :shape="materialShape(i, f.shape)" class="h-14 w-14 shrink-0 opacity-90" aria-hidden="true">
            <span class="grid h-full w-full place-items-center bg-current">
              <MIcon :name="f.icon" :size="26" class="text-surface" />
            </span>
          </MShape>
          <div>
            <h3 class="text-title-large font-medium">{{ f.title }}</h3>
            <p class="mt-1 text-body-medium opacity-80">{{ f.text }}</p>
          </div>
        </article>
      </div>

      <!-- Color roles: react to the palette and theme picked in the top bar -->
      <div>
        <div class="grid grid-cols-2 overflow-hidden rounded-[32px] sm:grid-cols-4 lg:grid-cols-8">
          <div v-for="r in roles" :key="r.name" class="flex h-28 items-end p-3 lg:h-40" :class="[r.bg, r.fg]">
            <span class="text-label-small break-all">{{ r.name }}</span>
          </div>
        </div>
        <p class="mt-3 flex items-center gap-2 text-body-small text-on-surface-variant">
          <MIcon name="palette" :size="18" class="text-primary" />
          Try another palette or dark mode from the top bar: every color on this page is a Material color role.
        </p>
      </div>
    </section>

    <!-- ══ BEYOND MATERIAL ═══════════════════════════════════════ -->
    <section class="relative isolate overflow-hidden rounded-[48px] bg-tertiary-container px-6 py-10 text-on-tertiary-container @3xl:px-12 @3xl:py-14">
      <MShape shape="Clover8Leaf" :animate="false" class="pointer-events-none absolute -end-24 -top-24 -z-10 h-80 w-80 text-tertiary opacity-15" aria-hidden="true" />
      <div class="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] @3xl:gap-12">
        <div class="flex flex-col gap-4">
          <p class="flex items-center gap-2 text-title-medium opacity-80">
            <MIcon name="extension" :size="22" /> Beyond Material
          </p>
          <h2 class="text-display-small font-medium tracking-[-0.025em]">What goes beyond it.</h2>
          <p class="text-body-large opacity-90">
            Real apps need things Material doesn't define. Those components are my own design, built from the same
            pieces: the same color roles, type scale, shapes, elevation and motion, so they sit next to the official
            ones without looking out of place.
          </p>
          <p class="text-body-medium opacity-80">
            Their pages say when a component isn't part of the M3 spec. Many came from apps I had already built.
          </p>
        </div>
        <div class="flex flex-wrap content-center gap-2 rounded-[32px] bg-surface-container-lowest p-5 @3xl:p-7">
          <MChip v-for="b in beyondMaterial" :key="b">{{ b }}</MChip>
        </div>
      </div>
    </section>

    <!-- ══ TAILWIND ══════════════════════════════════════════════ -->
    <section ref="codeEl" class="flex flex-col gap-8">
      <HomeSectionHead overline="Tailwind CSS v4" title="Not limited to the components." shape="Clover4Leaf" color="text-tertiary">
        The library is built on Tailwind CSS v4, and its design tokens are Tailwind theme variables. That gives you
        new utility classes for every Material color role, the type scale, shapes, elevation and motion, so you can
        build your own UI with the same system the components use, and it follows the palette and dark mode too.
      </HomeSectionHead>

      <!-- Families: pick one, its classes show at poster size -->
      <div class="grid gap-3 @3xl:grid-cols-[16rem_minmax(0,1fr)]">
        <div class="flex gap-2 overflow-x-auto pb-1 @3xl:flex-col @3xl:overflow-visible @3xl:pb-0" aria-label="Utility families">
          <button
            v-for="(u, i) in utilityFamilies"
            :key="u.title"
            type="button"
            :aria-pressed="activeFamily === i"
            v-state-layer
            class="relative flex shrink-0 items-center gap-3 overflow-hidden px-4 py-3 text-start text-title-small font-medium outline-offset-2 transition-[border-radius,background-color] duration-300 focus-visible:outline-2 focus-visible:outline-primary"
            :class="activeFamily === i ? 'rounded-[16px] bg-secondary-container text-on-secondary-container' : 'rounded-full bg-surface-container text-on-surface-variant'"
            @click="activeFamily = i"
          >
            <MIcon :name="u.icon" :size="20" />
            {{ u.title }}
          </button>
        </div>
        <div class="flex min-h-48 flex-col justify-center gap-2 rounded-[32px] bg-surface-container-low p-6 @3xl:p-8">
          <code
            v-for="c in family.classes"
            :key="c"
            class="break-all font-mono text-title-medium text-on-surface @3xl:text-headline-small"
          >{{ c }}</code>
        </div>
      </div>

      <div class="grid items-stretch gap-3 lg:grid-cols-2">
        <div class="min-w-0 overflow-hidden rounded-[32px]">
          <MCodeEditor v-if="codeNear" :model-value="customCode" variant="expressive" language="html" :readonly="true" :line-numbers="false" min-height="60px" max-height="360px" />
          <div v-else class="h-[320px] bg-surface-container" aria-hidden="true" />
        </div>
        <div class="relative isolate flex items-center justify-center overflow-hidden rounded-[32px] bg-surface-container-lowest p-8">
          <MShape shape="Cookie12Sided" :animate="false" class="pointer-events-none absolute -bottom-16 -end-16 -z-10 h-56 w-56 text-primary-container" aria-hidden="true" />
          <article
            class="group w-full max-w-xs rounded-xl bg-surface-container-low p-5 shadow-elevation-1 transition-all ease-emphasized duration-(--duration-medium-2) hover:-translate-y-1 hover:shadow-elevation-3"
          >
            <div class="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-tertiary-container text-on-tertiary-container">
              <span class="material-symbols-outlined">hiking</span>
            </div>
            <p class="text-label-medium text-primary">Weekend trip</p>
            <h3 class="text-title-large text-on-surface">Ridge trail, 14 km</h3>
            <p class="text-body-medium text-on-surface-variant">Follows the palette and dark mode.</p>
          </article>
        </div>
      </div>
      <p class="text-body-medium text-on-surface-variant">
        See <RouterLink to="/styles/colors" class="text-primary underline">Colors</RouterLink>,
        <RouterLink to="/styles/typography" class="text-primary underline">Typography</RouterLink>,
        <RouterLink to="/styles/shapes" class="text-primary underline">Shapes</RouterLink> and
        <RouterLink to="/styles/motion" class="text-primary underline">Motion</RouterLink> for every class.
      </p>
    </section>

    <!-- ══ THE STORY ═════════════════════════════════════════════ -->
    <section class="grid grid-cols-1 gap-8 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] @3xl:gap-10">
      <div class="flex flex-col gap-4 @3xl:sticky @3xl:top-8 @3xl:self-start">
        <MShape shape="Sunny" class="h-20 w-20 text-primary @3xl:h-28 @3xl:w-28" aria-hidden="true" />
        <h2 class="text-display-small font-medium tracking-[-0.025em] text-on-surface">How it started.</h2>
        <p class="text-body-large text-on-surface-variant">
          I've always liked Material Design. M3UI Vue started as a way to stop rebuilding the same components in
          every project.
        </p>
        <p class="text-body-medium text-on-surface-variant">
          I use it in my own applications, including projects I work on professionally, so I keep finding things
          to fix and refine. It isn't perfect, and some parts are more mature than others. I don't work on it
          full-time, but I'll keep improving it, especially since I use it myself.
        </p>
        <MButton variant="tonal" morph icon="history" to="/changelog" class="self-start">Every release since</MButton>
      </div>

      <ol class="relative flex flex-col gap-3">
        <li v-for="(h, i) in history" :key="h.title" v-reveal class="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-4 @3xl:grid-cols-[4.5rem_minmax(0,1fr)]">
          <!-- The thread: each stop is a shape holding its icon -->
          <div class="relative flex flex-col items-center">
            <span class="relative z-10 grid h-14 w-14 place-items-center @3xl:h-[4.5rem] @3xl:w-[4.5rem]">
              <MShape :shape="h.shape" class="absolute inset-0 h-full w-full" :class="toneMark[h.tone]" />
              <MIcon :name="h.icon" :size="26" class="relative" :class="toneOn[h.tone]" />
            </span>
            <span v-if="i < history.length - 1" class="-mb-4 -mt-1 w-1 flex-1 rounded-full bg-outline-variant" aria-hidden="true" />
          </div>
          <article class="mb-2 rounded-[28px] p-5" :class="i === history.length - 1 ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-low text-on-surface'">
            <p class="text-headline-small font-bold tracking-[-0.02em]" :class="i === history.length - 1 ? '' : 'text-primary'">{{ h.date }}</p>
            <h3 class="mt-1 text-title-large font-medium">{{ h.title }}</h3>
            <p class="mt-1 text-body-large opacity-85">{{ h.description }}</p>
          </article>
        </li>
      </ol>
    </section>

    <!-- ══ FREE ══════════════════════════════════════════════════ -->
    <section class="flex flex-col gap-3">
      <div class="relative isolate overflow-hidden rounded-[48px] bg-tertiary-container px-6 py-10 text-on-tertiary-container @3xl:px-12 @3xl:py-14">
        <MShape shape="Heart" class="pointer-events-none absolute -bottom-16 -end-10 -z-10 h-72 w-72 text-tertiary opacity-15 @3xl:h-96 @3xl:w-96" aria-hidden="true" />
        <div class="max-w-2xl">
          <MIcon name="volunteer_activism" :size="40" class="mb-4" />
          <h2 class="mb-4 text-[clamp(2.25rem,6cqw,3.5rem)] font-bold leading-[1.02] tracking-[-0.04em]">Free, for everyone.</h2>
          <p class="mb-3 text-body-large opacity-90">
            M3UI Vue is open source under the
            <a href="https://github.com/m3ui-vue/m3ui-vue/blob/main/LICENSE" target="_blank" rel="noopener" class="underline">MIT license</a>.
            Use it in personal, commercial or professional projects without paying anything, without signing up and
            without owing anything back: no fees, no paid tier, no requirement to credit it in your app or to contribute.
          </p>
          <p class="mb-3 text-body-medium opacity-80">
            The only condition the MIT license sets is keeping its copyright and license notice with copies of the
            library's code, which installing it from npm already does.
          </p>
          <p class="text-body-medium opacity-80">
            It was born to build FadelLabs' products and it's public in case it's useful to others too; it doesn't try
            to compete with other UI libraries. Bug reports and ideas are welcome on
            <a href="https://github.com/m3ui-vue/m3ui-vue" target="_blank" rel="noopener" class="underline">GitHub</a>.
          </p>
        </div>
      </div>

      <!-- Optional support and the places to talk: kept next to "Free" on purpose, it changes nothing about the above -->
      <div class="grid gap-3 @3xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div class="flex flex-col items-start gap-4 rounded-[32px] bg-surface-container-low p-6 @3xl:p-8">
          <p class="text-headline-small font-medium text-on-surface">Want to support it?</p>
          <p class="text-body-large text-on-surface-variant">
            Completely optional. If M3UI Vue saves you time, you can sponsor its development on GitHub, which helps
            me spend more time on it. A star on the repo or sharing it with someone helps too.
          </p>
          <a href="https://github.com/sponsors/SrWither" target="_blank" rel="noopener" tabindex="-1">
            <MButton size="md" morph icon="favorite">Sponsor on GitHub</MButton>
          </a>
        </div>
        <ul class="grid grid-cols-2 gap-3" role="list">
          <li v-for="c in community" :key="c.title">
            <a
              :href="c.href"
              target="_blank"
              rel="noopener"
              v-state-layer
              v-ripple
              class="relative flex h-full min-h-36 min-w-0 flex-col justify-between gap-4 overflow-hidden p-5 no-underline outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
              :class="c.cls"
            >
              <span class="flex items-start justify-between gap-2">
                <MIcon :name="c.icon" :size="26" />
                <MIcon name="arrow_outward" :size="18" class="opacity-60 m3-rtl:-scale-x-100" />
              </span>
              <span>
                <span class="block text-title-medium font-medium">{{ c.title }}</span>
                <span class="block break-all text-body-small opacity-80">{{ c.text }}</span>
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>

    <!-- ══ FADELLABS ═════════════════════════════════════════════ -->
    <section
      v-reveal
      class="relative isolate flex flex-col gap-5 overflow-hidden rounded-[40px] bg-surface-container-high px-6 py-8 text-on-surface @3xl:flex-row @3xl:items-center @3xl:gap-8 @3xl:px-10"
      aria-labelledby="about-fadellabs"
    >
      <MShape shape="Clover8Leaf" class="pointer-events-none absolute -end-12 -top-14 -z-10 h-56 w-56 text-primary opacity-10" aria-hidden="true" />
      <div class="min-w-0">
        <p class="mb-3 text-label-large font-medium uppercase tracking-[0.12em] text-primary">Powered by</p>
        <h2 id="about-fadellabs">
          <img :src="fadelLabsLogo" alt="FadelLabs" width="463" height="72" class="h-auto w-[clamp(13rem,34cqw,19rem)] dark:hidden" />
          <img :src="fadelLabsLogoDark" alt="FadelLabs" width="463" height="72" class="hidden h-auto w-[clamp(13rem,34cqw,19rem)] dark:block" />
        </h2>
        <p class="mt-4 max-w-2xl text-body-large text-on-surface-variant">
          FadelLabs is the company where I build SaaS products, and M3UI Vue was born alongside it: I started the
          library to build FadelLabs' apps, and they still run on it every day. That's where it comes from, and it
          changes nothing about how it works: it stays open source, MIT and free for everyone.
        </p>
      </div>
    </section>

    <p class="text-body-small text-on-surface-variant">
      Material Design is a design system by Google. M3UI Vue is an independent project and isn't affiliated with or
      endorsed by Google.
    </p>
  </div>
  </div>
</template>

<style scoped>
.about-title {
  font-size: clamp(2.75rem, 8cqw, 5rem);
  font-weight: 700;
  line-height: 0.95;
  letter-spacing: -0.045em;
  text-wrap: balance;
}
</style>
