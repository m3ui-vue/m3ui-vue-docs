<script setup lang="ts">
import { MButton, MIcon, MShape, MSlider, MSwitch, MTextField, MBadge, MIconButton, MProgressBar, MCircleProgressBar, MLoadingIndicator } from '@m3ui-vue/m3ui-vue'
import { ref } from 'vue'
import { siteDirection, setSiteDirection } from '@/composables/useSiteDirection'
import PageHeader from '@/components/PageHeader.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import GuideBento from '@/components/guide/GuideBento.vue'
import GuideTile from '@/components/guide/GuideTile.vue'

const name = ref('')
const volume = ref(30)
const wifi = ref(true)

const htmlCode = `<!-- index.html: the whole app reads right to left -->
<html lang="ar" dir="rtl">`

const runtimeCode = `// Switching at runtime, e.g. with the language
import { watch } from 'vue'
import { currentLocale } from './locale'

watch(currentLocale, (locale) => {
  const rtl = ['ar', 'he', 'fa', 'ur'].includes(locale.lang)
  document.documentElement.dir = rtl ? 'rtl' : 'ltr'
  document.documentElement.lang = locale.lang
}, { immediate: true })`

const localeCode = `import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { arLocale } from '@m3ui-vue/m3ui-vue/locales'

app.use(createM3UI({ locale: arLocale }))`

const sectionCode = `<!-- Only part of the page: a quoted message, a preview pane -->
<div dir="rtl" lang="ar">
  <MTextField label="الاسم" />
</div>`

const ownCode = `<!-- Your own layout: logical utilities mirror by themselves -->
<div class="ms-4 ps-3 border-s text-start">…</div>   <!-- not ml-4 pl-3 border-l text-left -->
<div class="absolute end-2 top-2">…</div>          <!-- not right-2 -->
<MIcon name="arrow_forward" />                      <!-- mirrored automatically -->
<MIcon name="star" mirror />                        <!-- or on request -->
<div class="m3-rtl:-scale-x-100">…</div>            <!-- m3-rtl: for the rest -->`

const sideCode = `<!-- start / end follow the reading direction; left / right don't -->
<MNavigationDrawer v-model="open" side="start" />   <!-- the default -->
<MBadge position="top-end" :count="3" />            <!-- the default -->
<MMenu align="end" />                               <!-- the default -->`

// Logical utilities next to the physical ones they replace
const logical = [
  { use: 'ms-4', not: 'ml-4', what: 'margin' },
  { use: 'ps-3', not: 'pl-3', what: 'padding' },
  { use: 'border-s', not: 'border-l', what: 'border' },
  { use: 'text-start', not: 'text-left', what: 'alignment' },
  { use: 'end-2', not: 'right-2', what: 'position' },
  { use: 'rounded-s', not: 'rounded-l', what: 'corners' },
]

const ssrCode = `// Server-side rendering: the server has no page to read the direction from
app.use(createM3UI({ dir: 'rtl', isHydrating: () => nuxtApp.isHydrating }))

// Nuxt (@m3ui-vue/nuxt): the module's dir option, or app.head.htmlAttrs.dir
export default defineNuxtConfig({
  modules: ['@m3ui-vue/nuxt'],
  m3ui: { dir: 'rtl' }, // also sets dir on <html>
})`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Right to left (RTL)</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        For Arabic, Hebrew, Persian or Urdu, the layout reads from the right. Set
        <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">dir="rtl"</code>
        and the components mirror: spacing, alignment, which edge a drawer or a menu opens from, directional icons,
        sliders, switches, swipes and arrow keys.
      </p>
    </PageHeader>

    <div class="flex flex-col gap-16">
      <!-- The whole site, flipped: the arrow points the way the page reads -->
      <section class="rtl-try relative isolate overflow-hidden rounded-[2.5rem] bg-tertiary-container p-6 text-on-tertiary-container sm:p-10" data-toc-title="Try it">
        <div class="grid min-w-0 items-center gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div class="flex min-w-0 flex-col items-start gap-5">
            <p class="flex items-center gap-2 text-label-large font-medium uppercase tracking-[0.08em]">
              <MIcon name="format_textdirection_r_to_l" :size="20" />
              Try it
            </p>
            <h2 class="text-headline-large font-medium tracking-[-0.02em] [overflow-wrap:anywhere] md:text-display-small md:tracking-[-0.025em]">
              Try the whole site right to left
            </h2>
            <p class="max-w-[60ch] text-body-large opacity-90">
              The direction button in the top bar flips every page and demo; picking العربية in the language menu
              does too. This page's own text stays in English.
            </p>
            <MButton
              size="md"
              :variant="siteDirection === 'rtl' ? 'tonal' : 'filled'"
              :icon="siteDirection === 'rtl' ? 'format_textdirection_l_to_r' : 'format_textdirection_r_to_l'"
              @click="setSiteDirection(siteDirection === 'rtl' ? 'ltr' : 'rtl')"
            >
              {{ siteDirection === 'rtl' ? 'Back to left to right' : 'Switch to right to left' }}
            </MButton>
          </div>
          <div class="relative hidden h-44 w-44 md:block lg:h-52 lg:w-52" aria-hidden="true">
            <MShape shape="Arrow" class="rtl-arrow h-full w-full text-tertiary" />
            <span class="absolute -bottom-2 -start-4 h-16 w-16 rounded-full bg-surface-container-lowest" />
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Turning it on" shape="Cookie9Sided" tone="primary">
          <p>
            The library reads the direction from the page, like the browser does: put <code>dir</code> on
            <code>&lt;html&gt;</code>. There's no option to pass in an app rendered in the browser (for server rendering,
            see below): menus, dialogs and drawers are rendered at the end of the body, so they pick it up from there.
          </p>
        </GuideSection>
        <div class="flex flex-col gap-4">
          <GuideStep :n="1" title="Set dir on &lt;html&gt;" :level="3">
            <GuideCode :code="htmlCode" language="html" label="index.html" icon="html" />
          </GuideStep>
          <GuideStep :n="2" title="Switch it with the language" :level="3">
            <p>
              To switch it with the language, set it from your locale. Components that decide something once (the edge
              a drawer sits on) follow the change on <code>&lt;html&gt;</code> and <code>&lt;body&gt;</code> live.
            </p>
            <GuideCode :code="runtimeCode" language="typescript" label="main.ts" icon="translate" />
          </GuideStep>
          <GuideStep :n="3" title="Strings from the locale" :level="3">
            <p>The direction and the language are separate: the strings come from the locale. There's an Arabic preset.</p>
            <GuideCode :code="localeCode" language="typescript" label="main.ts" icon="translate" />
          </GuideStep>
          <GuideStep :n="4" title="Or only part of the page" :level="3" last>
            <p>
              A <code>dir</code> on any element mirrors just what's inside it. Popups opened from there follow the
              page's direction, though, since they live outside it.
            </p>
            <GuideCode :code="sectionCode" language="html" label="A quoted message" icon="format_quote" />
          </GuideStep>
        </div>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Server-side rendering" shape="Clover4Leaf" tone="secondary">
          <p>
            Layout mirrors through CSS, so server-rendered HTML is right from the start. What a component decides by the
            direction while rendering (the edge <code>MNavigationDrawer</code> sits on) can't read the page on the
            server: pass the direction to <code>createM3UI({ dir })</code>, or it renders left to right there and jumps
            once hydrated.
          </p>
        </GuideSection>
        <GuideCode :code="ssrCode" language="typescript" label="SSR and Nuxt" icon="dns" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Side by side" shape="Sunny" tone="tertiary">
          <p>
            The same components left to right and right to left. Drag the slider, use its arrow keys, flip the switch.
            Linear progress fills from the start edge, as in Compose; circular indicators and the loading indicator keep
            turning clockwise, since Compose doesn't mirror them either.
          </p>
        </GuideSection>
        <div class="grid min-w-0 gap-4 md:grid-cols-2">
          <div
            v-for="dir in ['ltr', 'rtl']"
            :key="dir"
            :dir="dir"
            class="flex min-w-0 flex-col gap-4 rounded-[2rem] p-5 sm:p-6"
            :class="dir === 'rtl' ? 'bg-secondary-container/60' : 'bg-surface-container'"
          >
            <span
              class="self-start rounded-full px-3 py-1 font-mono text-label-large font-medium"
              :class="dir === 'rtl' ? 'bg-secondary text-on-secondary' : 'bg-surface-container-highest text-on-surface-variant'"
              dir="ltr"
            >{{ dir === 'rtl' ? 'dir="rtl"' : 'dir="ltr"' }}</span>
            <MTextField v-model="name" :label="dir === 'rtl' ? 'الاسم' : 'Name'" leading-icon="person" clearable />
            <MSlider v-model="volume" :label="dir === 'rtl' ? 'مستوى الصوت' : 'Volume'" show-value />
            <div class="flex items-center justify-between gap-3">
              <span class="text-body-large">{{ dir === 'rtl' ? 'واي فاي' : 'Wi-Fi' }}</span>
              <MSwitch v-model="wifi" />
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <MIconButton icon="arrow_back" :label="dir === 'rtl' ? 'رجوع' : 'Back'" />
              <MBadge :count="3"><MIcon name="mail" /></MBadge>
              <MButton class="ms-auto" icon="arrow_forward" icon-pos="trailing">{{ dir === 'rtl' ? 'التالي' : 'Next' }}</MButton>
            </div>
            <MProgressBar variant="linear" :value="volume" />
            <MProgressBar variant="wavy" :value="volume" />
            <MProgressBar variant="linear" indeterminate />
            <MProgressBar variant="wavy" indeterminate />
            <div class="flex flex-wrap items-center gap-4">
              <MCircleProgressBar variant="circle" :value="volume" />
              <MCircleProgressBar variant="wavy" :value="volume" />
              <MCircleProgressBar variant="wavy" indeterminate />
              <MLoadingIndicator />
            </div>
          </div>
        </div>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Start and end" shape="Arrow" tone="primary">
          <p>
            Props that pick an edge take <code>start</code>/<code>end</code>, which swap sides right to left, and their
            defaults use them, so nothing changes left to right. <code>left</code>/<code>right</code> still mean the
            physical edge, for the few places that need it.
          </p>
        </GuideSection>
        <!-- The same row twice: start and end trade places, left and right stay put -->
        <div class="grid min-w-0 gap-3" aria-hidden="true">
          <div v-for="dir in ['ltr', 'rtl']" :key="dir" :dir="dir" class="flex min-w-0 items-center gap-2 rounded-full bg-surface-container p-2">
            <span class="rounded-full bg-primary px-4 py-2 font-mono text-label-large font-medium text-on-primary">start</span>
            <span class="min-w-0 flex-1 truncate text-center font-mono text-label-large text-on-surface-variant" dir="ltr">dir="{{ dir }}"</span>
            <span class="rounded-full bg-tertiary px-4 py-2 font-mono text-label-large font-medium text-on-tertiary">end</span>
          </div>
        </div>
        <GuideCode :code="sideCode" language="html" label="Edges" icon="swap_horiz" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Your own layout" shape="Cookie6Sided" tone="secondary">
          <p>
            For what you build around the components, use Tailwind's logical utilities instead of the left/right ones,
            and the <code>m3-rtl:</code> variant for the rest (the theme adds it: unlike Tailwind's <code>rtl:</code>,
            it goes by the nearest <code>dir</code>, so a <code>dir="ltr"</code> block inside a right-to-left page stays
            as it is). <code>MIcon</code> mirrors the icons that point along the text (arrows, chevrons, send, undo…)
            and leaves the others alone; its <code>mirror</code> prop forces it either way.
          </p>
        </GuideSection>
        <ul class="grid min-w-0 grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-3" aria-label="Logical utilities">
          <li v-for="l in logical" :key="l.use" class="flex min-w-0 flex-col gap-2 rounded-[1.5rem] bg-surface-container-low p-4">
            <span class="text-label-medium uppercase tracking-[0.08em] text-on-surface-variant">{{ l.what }}</span>
            <span class="flex min-w-0 flex-wrap items-center gap-2">
              <code class="rounded-full bg-primary-container px-3 py-1 font-mono text-title-small font-medium text-on-primary-container">{{ l.use }}</code>
              <span class="text-body-medium text-on-surface-variant">not</span>
              <code class="rounded-full px-3 py-1 font-mono text-title-small text-on-surface-variant line-through decoration-error/70">{{ l.not }}</code>
            </span>
          </li>
        </ul>
        <GuideCode :code="ownCode" language="html" label="Your own layout" icon="dashboard_customize" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="What stays left to right" shape="Gem" tone="tertiary" />
        <GuideBento :cols="3">
          <GuideTile title="Code and data" icon="code" tone="high" shape="Cookie9Sided">
            <p>
              <code>MCodeEditor</code>, <code>MTerminal</code>, <code>MDiffViewer</code>, the JSON viewer and editor,
              and the boxes of <code>MPinInput</code>, as codes are typed.
            </p>
          </GuideTile>
          <GuideTile title="Media playback" icon="play_circle" tone="high" shape="Clover4Leaf">
            <p>The seek bar and player controls, which M3 never mirrors.</p>
          </GuideTile>
          <GuideTile title="Canvases" icon="draw" tone="high" shape="Sunny">
            <p>
              Canvases with their own coordinates: maps, charts, the Gantt and resource timelines, flow diagrams, floor
              plans, drawing, image cropping, PDFs and spreadsheets.
            </p>
          </GuideTile>
        </GuideBento>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* The arrow points the way the page reads; MShape's Arrow points up, so turn it a quarter towards the end edge */
.rtl-arrow {
  rotate: calc(var(--m3-dir, 1) * 90deg);
  transition: rotate 600ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
@media (prefers-reduced-motion: reduce) {
  .rtl-arrow {
    transition: none;
  }
}
</style>
