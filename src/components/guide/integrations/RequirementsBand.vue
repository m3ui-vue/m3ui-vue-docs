<script setup lang="ts">
/**
 * What an integration needs, under the page header: the versions as big figures on a tone block, and beside it where
 * the package lives (a link to its repository) with the text in the slot.
 */
import { MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import '../guide.css'

defineProps<{
  needs: { name: string; version: string }[]
  repo: { label: string; href: string }
}>()
</script>

<template>
  <div class="grid min-w-0 gap-4 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
    <div class="relative isolate flex min-w-0 flex-col justify-between gap-6 overflow-hidden rounded-[2rem] bg-tertiary-container p-6 text-on-tertiary-container sm:p-7">
      <MShape shape="Clover8Leaf" :animate="false" class="absolute -end-10 -top-10 -z-10 h-40 w-40 text-tertiary opacity-15" aria-hidden="true" />
      <p class="flex items-center gap-2 text-label-large font-medium uppercase tracking-[0.08em]" aria-hidden="true">
        <MIcon name="checklist" :size="20" />
        Needs
      </p>
      <div class="flex flex-wrap gap-x-8 gap-y-4" aria-hidden="true">
        <div v-for="n in needs" :key="n.name" class="min-w-0">
          <p class="text-headline-large sm:text-display-small font-medium tracking-[-0.025em] tabular-nums">{{ n.version }}</p>
          <p class="mt-1 text-title-small font-medium opacity-80 [overflow-wrap:anywhere]">{{ n.name }}</p>
        </div>
      </div>
    </div>
    <div class="flex min-w-0 flex-col gap-5 rounded-[2rem] bg-surface-container-high p-6 text-on-surface sm:p-7">
      <div class="guide-prose guide-stack">
        <slot />
      </div>
      <a
        :href="repo.href"
        target="_blank"
        rel="noopener"
        v-state-layer
        v-ripple
        class="relative mt-auto inline-flex min-h-12 max-w-full items-center gap-2 self-start overflow-hidden rounded-full bg-primary px-5 text-label-large font-medium text-on-primary no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
      >
        <MIcon name="code" :size="20" class="shrink-0" />
        <span class="min-w-0 truncate">{{ repo.label }}</span>
        <MIcon name="open_in_new" :size="18" class="shrink-0" />
      </a>
    </div>
  </div>
</template>
