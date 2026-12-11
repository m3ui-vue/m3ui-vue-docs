<script setup lang="ts">
/**
 * Every locale key with its English default and the components that use it, grouped, with a filter (by key, text or
 * component). Rows lay out by the block's own width: three columns when there's room, stacked on phones.
 */
import { computed, ref } from 'vue'
import { MIcon, MTextField } from '@m3ui-vue/m3ui-vue'
import { localeKeyGroups } from './localeKeys'

const query = ref('')
const groups = computed(() => {
  const q = query.value.trim().toLowerCase()
  if (!q) return localeKeyGroups
  return localeKeyGroups
    .map((g) => ({ ...g, keys: g.keys.filter((k) => `${k.key} ${k.value} ${k.usedBy}`.toLowerCase().includes(q)) }))
    .filter((g) => g.keys.length)
})
const total = computed(() => groups.value.reduce((n, g) => n + g.keys.length, 0))
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <MTextField
        v-model="query"
        label="Filter keys"
        leading-icon="search"
        clearable
        class="min-w-0 flex-[1_1_16rem]"
      />
      <span class="shrink-0 rounded-full bg-secondary-container px-3 py-1.5 text-label-large font-medium text-on-secondary-container" aria-live="polite">
        {{ total }} {{ total === 1 ? 'key' : 'keys' }}
      </span>
    </div>

    <section
      v-for="g in groups"
      :key="g.group"
      class="@container min-w-0 overflow-hidden rounded-[1.75rem] bg-surface-container-low"
      :aria-label="g.group"
    >
      <h3 class="flex items-center justify-between gap-3 bg-surface-container px-5 py-3 text-title-medium font-medium text-on-surface">
        <span class="min-w-0">{{ g.group }}</span>
        <span class="text-label-large text-on-surface-variant">{{ g.keys.length }}</span>
      </h3>
      <div role="table" :aria-label="`${g.group} keys`" class="min-w-0">
        <div role="row" class="sr-only">
          <span role="columnheader">Key</span><span role="columnheader">Default</span><span role="columnheader">Used by</span>
        </div>
        <div
          v-for="k in g.keys"
          :key="k.key"
          role="row"
          class="grid min-w-0 grid-cols-1 gap-x-4 gap-y-0.5 border-t border-outline-variant/60 px-5 py-3 first:border-t-0 @xl:grid-cols-[minmax(0,11rem)_minmax(0,13rem)_minmax(0,1fr)] @xl:items-baseline"
        >
          <code role="cell" class="min-w-0 font-mono text-body-medium font-medium text-primary [overflow-wrap:anywhere]">{{ k.key }}</code>
          <span role="cell" class="min-w-0 text-body-medium text-on-surface [overflow-wrap:anywhere]">{{ k.value }}</span>
          <span role="cell" class="min-w-0 text-body-small text-on-surface-variant [overflow-wrap:anywhere]">{{ k.usedBy }}</span>
        </div>
      </div>
    </section>

    <p v-if="!groups.length" class="flex items-center gap-2 rounded-[1.75rem] bg-surface-container-low p-5 text-body-large text-on-surface-variant">
      <MIcon name="search_off" :size="22" />
      No keys match “{{ query }}”.
    </p>
  </div>
</template>
