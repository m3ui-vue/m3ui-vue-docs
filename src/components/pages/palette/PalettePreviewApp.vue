<script setup lang="ts">
// A small app screen for the Palette Builder's stage: real library components plus M3 utility classes, so it shows
// the generated scheme the way an app would wear it. It paints nothing by itself: the stage puts the scheme's
// --color-* variables on an ancestor. No teleported pieces (menus, tooltips), which would leave that scope.
import { ref } from 'vue'
import { MButton, MChip, MFab, MIcon, MIconButton, MShape, MSlider, MSwitch } from '@m3ui-vue/m3ui-vue'

const filters = ref(['Easy'])
const allFilters = ['Easy', 'Forest', 'Lakes', 'Views']
function toggle(f: string, on: boolean) {
  filters.value = on ? [...filters.value, f] : filters.value.filter((x) => x !== f)
}
const offline = ref(true)
const distance = ref(14)
const tab = ref(0)
const tabs = [
  { icon: 'explore', label: 'Explore' },
  { icon: 'bookmark', label: 'Saved' },
  { icon: 'route', label: 'Trips' },
  { icon: 'person', label: 'You' },
]
const saved = ref(false)
</script>

<template>
  <div class="flex flex-col bg-surface text-on-surface">
    <!-- Top bar -->
    <div class="flex items-center gap-2 px-4 pb-2 pt-4">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tertiary-container text-label-large font-bold text-on-tertiary-container">AL</span>
      <div class="min-w-0 flex-1">
        <p class="text-label-medium text-on-surface-variant">Good morning</p>
        <p class="truncate text-title-large font-medium">Weekend trails</p>
      </div>
      <MIconButton icon="search" label="Search" />
    </div>

    <div class="flex flex-col gap-3 px-4 pb-4">
      <!-- Featured -->
      <article class="relative isolate overflow-hidden rounded-[28px] bg-primary-container p-5 text-on-primary-container">
        <MShape shape="SoftBurst" class="absolute -end-8 -top-8 -z-10 h-36 w-36 text-primary opacity-25" aria-hidden="true" />
        <p class="text-label-large opacity-80">Today's pick</p>
        <p class="mt-1 text-headline-small font-bold tracking-[-0.02em]">Ridge trail</p>
        <p class="text-body-medium opacity-80">{{ distance }} km · 4 h · 620 m up</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <MButton icon="play_arrow" size="sm">Start</MButton>
          <MButton
            :icon="saved ? 'bookmark_added' : 'bookmark'"
            variant="tonal"
            size="sm"
            @click="saved = !saved"
          >{{ saved ? 'Saved' : 'Save' }}</MButton>
        </div>
      </article>

      <!-- Filters -->
      <div class="flex gap-2 overflow-x-auto pb-1">
        <MChip
          v-for="f in allFilters"
          :key="f"
          type="filter"
          :selected="filters.includes(f)"
          class="shrink-0"
          @update:selected="toggle(f, $event)"
        >{{ f }}</MChip>
      </div>

      <!-- Numbers -->
      <div class="grid grid-cols-2 gap-2">
        <div class="rounded-[24px] bg-secondary-container p-4 text-on-secondary-container">
          <MIcon name="directions_walk" :size="22" />
          <p class="mt-3 text-headline-medium font-bold tracking-[-0.03em]">38</p>
          <p class="text-label-large">km this week</p>
        </div>
        <div class="rounded-[12px] bg-tertiary-container p-4 text-on-tertiary-container">
          <MIcon name="landscape" :size="22" />
          <p class="mt-3 text-headline-medium font-bold tracking-[-0.03em]">5</p>
          <p class="text-label-large">summits</p>
        </div>
      </div>

      <!-- Settings -->
      <div class="flex flex-col gap-3 rounded-[24px] bg-surface-container p-4">
        <MSwitch v-model="offline" label="Offline maps" />
        <div>
          <p class="text-label-large text-on-surface-variant">Max distance</p>
          <MSlider v-model="distance" :min="2" :max="30" label="Max distance" />
        </div>
      </div>

      <!-- A warning in the error roles -->
      <div class="flex items-start gap-3 rounded-[16px] bg-error-container p-3 text-on-error-container">
        <MIcon name="warning" :size="20" class="mt-0.5 shrink-0" />
        <p class="text-body-medium">The north path closes at 18:00.</p>
      </div>

      <!-- List -->
      <ul class="flex flex-col overflow-hidden rounded-[24px] bg-surface-container-low" role="list">
        <li v-for="(t, i) in ['Lake loop', 'Pine ridge']" :key="t" class="flex items-center gap-3 px-4 py-3" :class="i ? 'border-t border-outline-variant' : ''">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-[12px]" :class="i ? 'bg-tertiary text-on-tertiary' : 'bg-primary text-on-primary'">
            <MIcon :name="i ? 'forest' : 'water'" :size="20" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-body-large">{{ t }}</span>
            <span class="block text-body-small text-on-surface-variant">{{ i ? '9 km · Moderate' : '6 km · Easy' }}</span>
          </span>
          <MIcon name="chevron_right" :size="20" class="text-on-surface-variant m3-rtl:-scale-x-100" />
        </li>
      </ul>

      <div class="flex justify-end">
        <MFab icon="add" label="New trip" expanded color="primary" />
      </div>
    </div>

    <!-- Navigation bar -->
    <nav class="mt-auto grid grid-cols-4 bg-surface-container px-2 pb-3 pt-2" aria-label="Preview navigation">
      <button
        v-for="(t, i) in tabs"
        :key="t.label"
        type="button"
        class="flex flex-col items-center gap-1 rounded-full text-label-medium outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
        :class="tab === i ? 'text-on-surface' : 'text-on-surface-variant'"
        :aria-pressed="tab === i"
        @click="tab = i"
      >
        <span class="grid h-8 w-14 place-items-center rounded-full transition-colors duration-200" :class="tab === i ? 'bg-secondary-container text-on-secondary-container' : ''">
          <MIcon :name="t.icon" :size="22" :filled="tab === i" />
        </span>
        {{ t.label }}
      </button>
    </nav>
  </div>
</template>
