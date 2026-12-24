<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MButton, onTourEvent, useTour, vTourStep } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tour = useTour()
const log = ref<string[]>([])
onBeforeUnmount(onTourEvent((e) => { log.value = [`${e.type} · ${e.tour} · step ${e.index + 1}`, ...log.value].slice(0, 5) }))

const setupCode = `<!-- App.vue: one host, outside the router view -->
<MTourHost />
<RouterView />

<!-- Any component -->
<MButton @click="tour.start('welcome')">Show me around</MButton>`
const setupScript = `// tours.ts, imported once in main.ts
import { defineTour } from '@m3ui-vue/m3ui-vue'

defineTour({
  id: 'welcome',
  auto: true,   // once, on its own, for who hasn't seen it
  version: 1,   // change it to show the tour again
  steps: [
    { route: '/orders', target: '@new-order', title: 'New order', content: 'Everything starts here.' },
    { route: '/tables', target: '@floor', title: 'Your tables' },
  ],
})

// Any component
import { useTour } from '@m3ui-vue/m3ui-vue'
const tour = useTour()`
const storageCode = `// main.ts, before mounting
import { setTourStorage } from '@m3ui-vue/m3ui-vue'

setTourStorage({
  load: () => api.get('/me/tours'),
  save: (records) => api.put('/me/tours', records),
})`

const types: TypeDef[] = [
  {
    name: 'defineTour(definition)',
    description: 'Registers a tour',
    fields: [
      { name: 'id', type: 'string', required: true, description: 'What start() and the memory know it by' },
      { name: 'steps', type: 'TourStep[] | () => TourStep[]', required: true, description: 'As in MTour; a function for texts that follow the app\'s language' },
      { name: 'mode', type: "'tour' | 'tutorial'", description: 'As in MTour' },
      { name: 'auto', type: 'boolean | { delay?, when? }', description: 'Starts on its own, once. It waits until nothing is open, nobody is typing and the activity pauses, on its first step\'s page; one tour per visit at most' },
      { name: 'version', type: 'string | number', description: 'Change it to show the tour again to who has already seen it' },
      { name: 'snooze', type: 'number', default: 'a day', description: 'How long "Not now" puts an automatic tour off, in ms; the third time it isn\'t offered again' },
      { name: 'resume', type: 'boolean', default: 'true', description: 'After a page reload, goes on from the step it was on (within half an hour)' },
      { name: 'title', type: 'string', description: 'Its name, for lists of tours' },
      { name: 'props', type: 'object', description: 'Other MTour props for this tour: { mascot: true, onRouteLeave: \'follow\' }' },
    ],
  },
  {
    name: 'useTour()',
    fields: [
      { name: 'start(id, { step? })', type: 'boolean', description: 'Starts a tour, from its beginning or a step; one already on is left' },
      { name: 'next() / prev() / goTo(step)', type: 'void', description: 'Move the tour on' },
      { name: 'pause() / resume() / stop()', type: 'void', description: 'Put it away as a pill, bring it back, leave it' },
      { name: 'active / index / step / paused', type: 'Ref', description: 'What\'s on now' },
      { name: 'isSeen(id) / isDone(id)', type: 'boolean', description: 'Finished or skipped / finished, in its current version. Reactive' },
      { name: 'markDone(id)', type: 'void', description: 'Counts it as finished without showing it' },
      { name: 'reset(id?)', type: 'void', description: 'Forgets one tour, or all of them' },
      { name: 'tours / ready', type: 'ComputedRef', description: 'The registered tours; whether the memory has been read' },
    ],
  },
  {
    name: 'MTourHost',
    description: 'Shows the tours. Its other attributes are MTour props for every tour, and its slots are MTour\'s',
    fields: [
      { name: 'autoStart', type: 'boolean', default: 'true', description: 'Turn it off while the app shouldn\'t be interrupted' },
    ],
  },
  {
    name: 'onTourEvent(listener)',
    description: 'For analytics; returns a function to stop',
    fields: [
      { name: 'type', type: "'start' | 'step' | 'finish' | 'skip' | 'later' | 'missing'", description: 'What happened' },
      { name: 'tour / index / step', type: 'string / number / string', description: 'Where' },
      { name: 'reason / auto', type: 'TourSkipReason / boolean', description: 'How it was left; whether it started on its own' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 v-tour-step="'page-title'" class="mb-2 w-fit text-headline-large font-medium">useTour</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Tours the whole app shares: registered once, started from any component, shown by one MTourHost that outlives the
        pages they go through, and remembered, so nobody sees the same one twice.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Start, Pause, Remember"
      description="The buttons drive a tour that visits three pages of this site; the lines under them come from onTourEvent()."
      :code="setupCode"
      :script="setupScript"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <MButton icon="play_arrow" @click="tour.start('docs-pages')">Start</MButton>
          <MButton variant="tonal" icon="skip_next" @click="tour.start('docs-pages', { step: 3 })">Start at step 4</MButton>
          <MButton variant="outlined" icon="delete_history" @click="tour.reset('docs-pages')">Forget it</MButton>
        </div>
        <p class="text-body-medium text-on-surface-variant">
          Seen: {{ tour.isSeen('docs-pages') ? 'yes' : 'no' }} · Finished: {{ tour.isDone('docs-pages') ? 'yes' : 'no' }}
        </p>
        <ul class="font-mono text-body-small text-on-surface-variant">
          <li v-for="(l, i) in log" :key="i">{{ l }}</li>
        </ul>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Remember on Your Server"
      description="The memory is in localStorage. Give it your own storage and a tour seen on one device isn't shown on another; automatic tours wait for it to load."
      :code="storageCode"
    >
      <p class="text-body-medium text-on-surface-variant">Nothing to see here: it's one call.</p>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />
    <ComponentPager current="useTour" />
  </div>
</template>
