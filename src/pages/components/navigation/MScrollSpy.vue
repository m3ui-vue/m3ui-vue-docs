<script setup lang="ts">
import { ref } from 'vue'
import { MScrollSpy, useScrollSpy } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// The demo article: a few sections of filler, shared by the demos (each one prefixes its own ids)
const sections = [
  { id: 'overview', label: 'Overview', icon: 'info', level: 1 },
  { id: 'install', label: 'Installation', icon: 'download', level: 1 },
  { id: 'npm', label: 'With npm', level: 2 },
  { id: 'cdn', label: 'From a CDN', level: 2 },
  { id: 'usage', label: 'Usage', icon: 'code', level: 1 },
  { id: 'theming', label: 'Theming', icon: 'palette', level: 1 },
  { id: 'faq', label: 'FAQ', icon: 'help', level: 1 },
]
const filler =
  'Scroll this box and watch the list follow along: the highlighted entry is the last section whose heading has passed the top of the box. Pick an entry to jump to its section.'
const items = (prefix: string) => sections.map((s) => ({ ...s, id: `${prefix}-${s.id}` }))

const lineItems = items('line')
const pillItems = items('pill')
const chipItems = sections.filter((s) => s.level === 1).map((s) => ({ id: `chip-${s.id}`, label: s.label }))
const lineActive = ref<string | null>(null)

// Auto-built from headings
const autoArticle = ref<HTMLElement | null>(null)

// useScrollSpy on its own
const dotsBox = ref<HTMLElement | null>(null)
const dotSections = ['Morning', 'Noon', 'Evening', 'Night']
const { activeIndex: dotIndex, scrollTo: dotScrollTo } = useScrollSpy({
  targets: () => (dotsBox.value ? Array.from(dotsBox.value.querySelectorAll<HTMLElement>('[data-day]')) : []),
  root: dotsBox,
  offset: 8,
})

const scrollSpyProps: PropDef[] = [
  { name: 'items', type: 'ScrollSpyItem[]', description: 'The sections to list: { id, label, level?, icon? }. Leave out to build them from the headings inside source' },
  { name: 'source', type: 'HTMLElement | string | null', description: 'Element (or CSS selector) whose headings make the list when items isn\'t given. Headings without an id get one from their text; existing ids are never changed. Headings added later are picked up' },
  { name: 'headings', type: 'string', default: "'h2, h3'", description: 'Which headings inside source become items; their level sets the indent' },
  { name: 'active', type: 'string | null', description: 'Id of the active section (v-model:active); setting it scrolls there' },
  { name: 'variant', type: "'line' | 'pill'", default: "'line'", description: 'line: a sliding line on the start edge. pill: a secondary-container pill behind the active item, as M3 drawer items' },
  { name: 'orientation', type: "'vertical' | 'horizontal'", default: "'vertical'", description: 'vertical list, or a horizontal row of chips that scrolls and keeps the active one in view (for narrow screens)' },
  { name: 'root', type: 'HTMLElement | Window | null', description: 'Scroll container of the sections (default: their nearest scrolling ancestor, or the window)' },
  { name: 'offset', type: 'number | (() => number)', default: '0', description: 'Top offset in px, e.g. a sticky header: where a section counts as reached and where a click stops it' },
  { name: 'hash', type: "'replace' | 'push' | false", default: 'false', description: "Keep the URL hash in step with the active section; 'push' adds a history entry per click (scrolling still replaces)" },
  { name: 'behavior', type: 'ScrollBehavior', default: "'smooth'", description: 'Scroll behavior on click; instant anyway under reduced motion' },
  { name: 'label', type: 'string', description: "Accessible name of the nav (default: the locale's \"On this page\", scrollSpyLabel)" },
]

const scrollSpyEvents: EventDef[] = [
  { name: 'update:active', payload: 'string | null', description: 'The section that became active (null above the first one); powers v-model:active' },
]

const scrollSpySlots: SlotDef[] = [
  { name: 'item', description: 'Custom content for each link instead of its icon and label, inside the link (which keeps its click, state layer and focus ring). Receives { item, index, active }' },
]

const scrollSpyTypes: TypeDef[] = [
  {
    name: 'ScrollSpyItem',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'Id of the section element' },
      { name: 'label', type: 'string', required: true, description: 'Text of the link' },
      { name: 'level', type: 'number', description: 'Nesting depth from 1 (default), indented 12px per level in the vertical list' },
      { name: 'icon', type: 'string', description: 'Material Symbols icon before the label' },
    ],
  },
  {
    name: 'Exposed',
    fields: [
      { name: 'scrollTo', type: '(id: string | number, options?: { behavior }) => void', description: 'Scrolls to a section by id or index' },
      { name: 'refresh', type: '() => void', description: 'Collects the headings and looks the sections up again' },
    ],
  },
]

const articleCode = `<div class="flex h-96 overflow-y-auto rounded-xl bg-surface-container-low">
  <article class="min-w-0 flex-1 p-6">
    <section v-for="s in items" :key="s.id" :id="s.id" class="mb-10">
      <component :is="s.level === 1 ? 'h2' : 'h3'" class="mb-2 text-title-large">{{ s.label }}</component>
      <p v-for="n in 3" :key="n" class="mb-3 text-body-medium text-on-surface-variant">…</p>
    </section>
  </article>
  <aside class="sticky top-0 hidden w-56 shrink-0 self-start p-4 sm:block">
    <p class="mb-2 text-label-large text-on-surface-variant">On this page</p>
    <MScrollSpy v-model:active="active" :items="items" :offset="24" />
  </aside>
</div>`

const articleScript = `import { ref } from 'vue'
import { MScrollSpy } from '@m3ui-vue/m3ui-vue'

const items = [
  { id: 'overview', label: 'Overview', level: 1 },
  { id: 'install', label: 'Installation', level: 1 },
  { id: 'npm', label: 'With npm', level: 2 },
  { id: 'cdn', label: 'From a CDN', level: 2 },
  { id: 'usage', label: 'Usage', level: 1 },
  { id: 'theming', label: 'Theming', level: 1 },
  { id: 'faq', label: 'FAQ', level: 1 },
]
const active = ref(null)`

const pillCode = `<div class="flex h-96 overflow-y-auto rounded-xl bg-surface-container-low">
  <aside class="sticky top-0 w-60 shrink-0 self-start p-3">
    <MScrollSpy variant="pill" :items="items" :offset="24" />
  </aside>
  <article class="min-w-0 flex-1 p-6">
    <section v-for="s in items" :key="s.id" :id="s.id" class="mb-10">…</section>
  </article>
</div>`

const pillScript = `import { MScrollSpy } from '@m3ui-vue/m3ui-vue'

// With icons on the top-level sections
const items = [
  { id: 'overview', label: 'Overview', icon: 'info' },
  { id: 'install', label: 'Installation', icon: 'download' },
  { id: 'npm', label: 'With npm', level: 2 },
  { id: 'cdn', label: 'From a CDN', level: 2 },
  { id: 'usage', label: 'Usage', icon: 'code' },
  { id: 'theming', label: 'Theming', icon: 'palette' },
  { id: 'faq', label: 'FAQ', icon: 'help' },
]`

const chipsCode = `<div class="mx-auto h-[28rem] w-80 overflow-y-auto rounded-[2rem] bg-surface-container-low">
  <div class="sticky top-0 z-10 bg-surface-container-low/95 px-3 backdrop-blur">
    <MScrollSpy orientation="horizontal" variant="pill" :items="items" :offset="64" />
  </div>
  <section v-for="s in items" :key="s.id" :id="s.id" class="px-5 pb-8">…</section>
</div>`

const chipsScript = `import { MScrollSpy } from '@m3ui-vue/m3ui-vue'

const items = [
  { id: 'overview', label: 'Overview' },
  { id: 'install', label: 'Installation' },
  { id: 'usage', label: 'Usage' },
  { id: 'theming', label: 'Theming' },
  { id: 'faq', label: 'FAQ' },
]`

const autoCode = `<div class="flex h-96 overflow-y-auto rounded-xl bg-surface-container-low">
  <article ref="article" class="min-w-0 flex-1 p-6">
    <h2>Overview</h2>
    <p>…</p>
    <h2>Installation</h2>
    <h3>With npm</h3>
    <p>…</p>
    <h3>From a CDN</h3>
    <p>…</p>
    <h2 id="my-own-id">Usage</h2>
    <p>…</p>
  </article>
  <aside class="sticky top-0 w-52 shrink-0 self-start p-4">
    <MScrollSpy :source="article" headings="h2, h3" :offset="24" />
  </aside>
</div>`

const autoScript = `import { ref } from 'vue'
import { MScrollSpy } from '@m3ui-vue/m3ui-vue'

// Headings without an id get one from their text (overview, installation…); "my-own-id" stays
const article = ref(null)`

const dotsCode = `<div class="relative">
  <div ref="box" class="h-80 overflow-y-auto rounded-xl bg-surface-container-low">
    <section v-for="name in names" :key="name" data-day class="flex h-64 items-end p-6">
      <h3 class="text-display-small">{{ name }}</h3>
    </section>
  </div>
  <div class="absolute end-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
    <button
      v-for="(name, i) in names"
      :key="name"
      :aria-label="name"
      type="button"
      :aria-current="activeIndex === i ? 'true' : undefined"
      class="w-3 rounded-full transition-all"
      :class="activeIndex === i ? 'h-8 bg-primary' : 'h-3 bg-outline-variant'"
      @click="scrollTo(i)"
    />
  </div>
</div>`

const dotsScript = `import { ref } from 'vue'
import { useScrollSpy } from '@m3ui-vue/m3ui-vue'

const names = ['Morning', 'Noon', 'Evening', 'Night']
const box = ref<HTMLElement | null>(null)
const { activeIndex, scrollTo } = useScrollSpy({
  targets: () => (box.value ? [...box.value.querySelectorAll<HTMLElement>('[data-day]')] : []),
  root: box,
  offset: 8,
})`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MScrollSpy</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An "on this page" table of contents: it lists a page's sections, marks the one being read and scrolls to a
        section when you pick it. Not part of Material 3 (a plus), built from its pieces: the pill is a navigation
        drawer item's indicator, the line a tab indicator on the start edge, and either slides between items on M3's
        DefaultSpatial spring. It's a <code>&lt;nav&gt;</code> of plain <code>href="#id"</code> links with
        <code>aria-current="location"</code> on the active one. At the bottom of the scroll the last section wins even
        when it's too short to reach the top, and while a click scrolls the page the picked section stays marked
        instead of flickering through the ones passed. The spying is <code>useScrollSpy</code>, for your own markup.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Sticky table of contents"
      description="A long article in a scrolling box with the list sticky beside it (hidden on narrow screens). The line variant, indented by level; offset keeps a little room above each section."
      :code="articleCode"
      :script="articleScript"
    >
      <div class="w-full">
        <div class="flex h-96 overflow-y-auto rounded-xl bg-surface-container-low">
          <article class="min-w-0 flex-1 p-6">
            <section v-for="s in lineItems" :id="s.id" :key="s.id" class="mb-10">
              <component :is="s.level === 1 ? 'h2' : 'h3'" class="mb-2" :class="s.level === 1 ? 'text-title-large' : 'text-title-medium'">{{ s.label }}</component>
              <p v-for="n in 3" :key="n" class="mb-3 text-body-medium text-on-surface-variant">{{ filler }}</p>
            </section>
          </article>
          <aside class="sticky top-0 hidden w-56 shrink-0 self-start p-4 sm:block">
            <p class="mb-2 text-label-large text-on-surface-variant">On this page</p>
            <MScrollSpy v-model:active="lineActive" :items="lineItems" :offset="24" />
          </aside>
        </div>
        <p class="mt-3 text-body-small text-on-surface-variant">active: {{ lineActive ?? 'null' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Pill variant"
      description="variant=&quot;pill&quot;: a secondary-container pill slides behind the active item, as in an M3 navigation drawer. Items can carry icons."
      :code="pillCode"
      :script="pillScript"
    >
      <div class="flex h-96 w-full overflow-y-auto rounded-xl bg-surface-container-low">
        <aside class="sticky top-0 w-48 shrink-0 self-start p-3 sm:w-60">
          <MScrollSpy variant="pill" :items="pillItems" :offset="24" />
        </aside>
        <article class="min-w-0 flex-1 p-6">
          <section v-for="s in pillItems" :id="s.id" :key="s.id" class="mb-10">
            <component :is="s.level === 1 ? 'h2' : 'h3'" class="mb-2" :class="s.level === 1 ? 'text-title-large' : 'text-title-medium'">{{ s.label }}</component>
            <p v-for="n in 3" :key="n" class="mb-3 text-body-medium text-on-surface-variant">{{ filler }}</p>
          </section>
        </article>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Horizontal chips on mobile"
      description="orientation=&quot;horizontal&quot;: a row of chips under a sticky bar that scrolls on its own and keeps the active chip in view. The offset matches the bar's height."
      :code="chipsCode"
      :script="chipsScript"
    >
      <div class="mx-auto h-[28rem] w-80 overflow-y-auto rounded-[2rem] bg-surface-container-low">
        <div class="sticky top-0 z-10 bg-surface-container-low/95 px-3 backdrop-blur">
          <MScrollSpy orientation="horizontal" variant="pill" :items="chipItems" :offset="64" />
        </div>
        <section v-for="s in chipItems" :id="s.id" :key="s.id" class="px-5 pb-8">
          <h2 class="mb-2 pt-2 text-title-large">{{ s.label }}</h2>
          <p v-for="n in 3" :key="n" class="mb-3 text-body-medium text-on-surface-variant">{{ filler }}</p>
        </section>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Built from headings"
      description="Without items, it collects the headings inside source (headings=&quot;h2, h3&quot; by default). Headings without an id get one from their text; an id already there is left alone."
      :code="autoCode"
      :script="autoScript"
    >
      <div class="flex h-96 w-full overflow-y-auto rounded-xl bg-surface-container-low">
        <article ref="autoArticle" class="min-w-0 flex-1 p-6">
          <h2 class="mb-2 text-title-large">Overview</h2>
          <p v-for="n in 3" :key="`o${n}`" class="mb-3 text-body-medium text-on-surface-variant">{{ filler }}</p>
          <h2 class="mb-2 text-title-large">Installation</h2>
          <h3 class="mb-2 text-title-medium">With npm</h3>
          <p v-for="n in 2" :key="`n${n}`" class="mb-3 text-body-medium text-on-surface-variant">{{ filler }}</p>
          <h3 class="mb-2 text-title-medium">From a CDN</h3>
          <p v-for="n in 2" :key="`c${n}`" class="mb-3 text-body-medium text-on-surface-variant">{{ filler }}</p>
          <h2 id="my-own-id" class="mb-2 text-title-large">Usage</h2>
          <p v-for="n in 3" :key="`u${n}`" class="mb-3 text-body-medium text-on-surface-variant">{{ filler }}</p>
        </article>
        <aside class="sticky top-0 w-44 shrink-0 self-start p-4 sm:w-52">
          <MScrollSpy :source="autoArticle" headings="h2, h3" :offset="24" />
        </aside>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="useScrollSpy with your own markup"
      description="The composable alone: activeIndex and scrollTo drive a column of dots beside the box."
      :code="dotsCode"
      :script="dotsScript"
    >
      <div class="relative w-full">
        <div ref="dotsBox" class="h-80 overflow-y-auto rounded-xl bg-surface-container-low">
          <section v-for="name in dotSections" :key="name" data-day class="flex h-64 items-end p-6">
            <h3 class="text-display-small">{{ name }}</h3>
          </section>
        </div>
        <div class="absolute end-3 top-1/2 flex -translate-y-1/2 flex-col gap-2">
          <button
            v-for="(name, i) in dotSections"
            :key="name"
            type="button"
            :aria-label="name"
            :aria-current="dotIndex === i ? 'true' : undefined"
            class="w-3 rounded-full transition-all"
            :class="dotIndex === i ? 'h-8 bg-primary' : 'h-3 bg-outline-variant'"
            @click="dotScrollTo(i)"
          />
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="scrollSpyProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="scrollSpyEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="scrollSpySlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="scrollSpyTypes" />

    <ComponentPager current="MScrollSpy" />
  </div>
</template>
