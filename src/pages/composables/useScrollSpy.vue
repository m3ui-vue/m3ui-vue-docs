<script setup lang="ts">
import { ref } from 'vue'
import { useScrollSpy } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const box = ref<HTMLElement | null>(null)
const chapters = ['Prologue', 'The harbor', 'Night train', 'Snow line', 'Epilogue']
const { activeIndex, activeId, scrollTo } = useScrollSpy({
  targets: chapters.map((_, i) => `spy-chapter-${i}`),
  root: box,
  offset: 56,
})

const types: TypeDef[] = [
  {
    name: 'useScrollSpy(options)',
    description: 'Tracks which section is being read; stops when the component unmounts. Does nothing on the server',
    fields: [
      { name: 'targets', type: 'MaybeRefOrGetter<string | (HTMLElement | string)[]>', required: true, description: 'A CSS selector (looked up inside root when it is an element), or an array of elements and/or ids, in document order' },
      { name: 'root', type: 'MaybeRefOrGetter<HTMLElement | Window | null>', description: 'The scroll container (default: the nearest scrolling ancestor of the first section, or the window)' },
      { name: 'offset', type: 'MaybeRefOrGetter<number>', description: 'Px from the top of the scroll area to the line a section has to pass, e.g. a sticky header; scrollTo stops sections there too (default 0)' },
      { name: 'hash', type: "'replace' | 'push' | false", description: "Keep the URL hash in step; 'push' adds a history entry per scrollTo, scrolling by hand replaces. A hash naming a section on start scrolls to it (default false)" },
    ],
  },
  {
    name: 'Returns',
    fields: [
      { name: 'activeId', type: 'ComputedRef<string | null>', description: 'Id of the active section, null above the first one' },
      { name: 'activeIndex', type: 'Ref<number>', description: 'Its index in targets, -1 above the first one' },
      { name: 'ids', type: 'Ref<string[]>', description: 'Ids of the sections found' },
      { name: 'scrollTo', type: "(target: string | number, options?: { behavior?: ScrollBehavior }) => void", description: 'Scrolls a section to the offset line (smooth by default, instant under reduced motion). It stays active until the scroll ends or the user scrolls, without flickering through the sections passed' },
      { name: 'refresh', type: '() => void', description: 'Looks the sections up again after the content changed' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useScrollSpy</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The engine behind MScrollSpy, for your own markup: which section of a page or a scrolling box is being read.
        The active one is the last section whose top has passed the offset line, and at the very bottom of the scroll
        the last section wins even when it's too short to get there. An IntersectionObserver watching that line finds
        the crossings and a passive scroll listener covers the rest. Not an M3 API (a plus).
      </p>
    </PageHeader>

    <ComponentDemo
      title="A chapter bar"
      description="A sticky bar inside the box shows the chapter being read; its buttons jump with scrollTo. The offset is the bar's height."
      :code="`<div ref=&quot;box&quot; class=&quot;h-96 overflow-y-auto rounded-xl bg-surface-container-low&quot;>
  <div class=&quot;sticky top-0 z-10 flex h-14 items-center gap-1 bg-surface-container px-3&quot;>
    <button
      v-for=&quot;(name, i) in chapters&quot;
      :key=&quot;name&quot;
      type=&quot;button&quot;
      class=&quot;h-8 rounded-full px-3 text-label-large&quot;
      :class=&quot;activeIndex === i ? 'bg-primary text-on-primary' : 'text-on-surface-variant'&quot;
      :aria-current=&quot;activeIndex === i ? 'location' : undefined&quot;
      @click=&quot;scrollTo(i)&quot;
    >{{ i + 1 }}</button>
    <span class=&quot;ms-auto text-title-small&quot;>{{ chapters[activeIndex] ?? 'Start' }}</span>
  </div>
  <section v-for=&quot;(name, i) in chapters&quot; :id=&quot;\`chapter-\${i}\`&quot; :key=&quot;name&quot; class=&quot;min-h-72 p-6&quot;>
    <h2 class=&quot;text-headline-small&quot;>{{ name }}</h2>
  </section>
</div>`"
      :script="`import { ref } from 'vue'
import { useScrollSpy } from '@m3ui-vue/m3ui-vue'

const box = ref<HTMLElement | null>(null)
const chapters = ['Prologue', 'The harbor', 'Night train', 'Snow line', 'Epilogue']
const { activeIndex, scrollTo } = useScrollSpy({
  targets: chapters.map((_, i) => \`chapter-\${i}\`),
  root: box,
  offset: 56,
})`"
    >
      <div class="w-full">
        <div ref="box" class="h-96 overflow-y-auto rounded-xl bg-surface-container-low">
          <div class="sticky top-0 z-10 flex h-14 items-center gap-1 bg-surface-container px-3">
            <button
              v-for="(name, i) in chapters"
              :key="name"
              type="button"
              class="h-8 rounded-full px-3 text-label-large"
              :class="activeIndex === i ? 'bg-primary text-on-primary' : 'text-on-surface-variant'"
              :aria-current="activeIndex === i ? 'location' : undefined"
              @click="scrollTo(i)"
            >{{ i + 1 }}</button>
            <span class="ms-auto text-title-small">{{ chapters[activeIndex] ?? 'Start' }}</span>
          </div>
          <section v-for="(name, i) in chapters" :id="`spy-chapter-${i}`" :key="name" class="min-h-72 p-6">
            <h2 class="text-headline-small">{{ name }}</h2>
            <p class="mt-2 text-body-medium text-on-surface-variant">Scroll on, or pick a number in the bar.</p>
          </section>
        </div>
        <p class="mt-3 text-body-small text-on-surface-variant">activeId: {{ activeId ?? 'null' }}</p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <ComponentPager current="useScrollSpy" />
  </div>
</template>
