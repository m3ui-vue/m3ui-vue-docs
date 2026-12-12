<script setup lang="ts">
// The orders: the ones on their way as cards with a live progress bar, then the past ones (rate them, open them)
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { MChip, MIcon, MIconButton, MListItem, MProgressBar, MSegmentedButton, MShape, MTooltip, useTheme } from '@m3ui-vue/m3ui-vue'
import { exampleSource } from '@/examples/registry'
import { HOME, money } from '../data'
import { countOf, courierOf, overall, restaurantOf, secondsLeft, totalOf, useDelivery } from '../useDelivery'
import type { Order } from '../useDelivery'
import RestaurantBadge from '../components/RestaurantBadge.vue'

defineProps<{ twoPane: boolean }>()

const router = useRouter()
const { theme, cycle } = useTheme()
const themeIcon = computed(() => ({ light: 'light_mode', dark: 'dark_mode', system: 'brightness_auto' })[theme.value])
const { active, past, selectedId, speed, open } = useDelivery()

const hour = new Date().getHours()
const greeting = hour < 12 ? 'Good morning' : hour < 19 ? 'Good afternoon' : 'Good evening'

const minutes = (o: Order) => Math.max(1, Math.ceil(secondsLeft(o) / 60))
function line(o: Order) {
  const c = courierOf(o).name.split(' ')[0]
  if (o.stage === 0) return 'Waiting for the restaurant'
  if (o.stage === 1) return o.kitchen > 0.8 ? 'Almost ready' : 'Preparing your food'
  if (o.status === 'delayed') return `${c} is stuck in traffic`
  return o.progress > 0.85 ? `${c} is around the corner` : `${c} is on the way`
}
const dateFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const pastLine = (o: Order) =>
  `${o.status === 'canceled' ? 'Canceled' : 'Delivered'} · ${dateFmt.format(o.deliveredAt ?? o.placedAt)} · ${money(totalOf(o))}`

const speeds = [
  { value: 1, label: '1×' },
  { value: 10, label: '10×' },
  { value: 30, label: '30×' },
]
const openSource = () => window.open(exampleSource('delivery'), '_blank', 'noopener')
</script>

<template>
  <div class="flex h-full flex-col bg-surface">
    <header class="flex h-16 shrink-0 items-center gap-1 ps-4 pe-2">
      <span class="relative me-2 grid h-10 w-10 place-items-center text-on-primary">
        <MShape shape="Cookie12Sided" class="absolute inset-0 text-primary" />
        <span class="material-symbols-outlined relative text-[22px]" aria-hidden="true">takeout_dining</span>
      </span>
      <h1 class="text-title-large font-semibold tracking-tight text-on-surface">Morsel</h1>
      <span class="flex-1" />
      <MTooltip :text="`Theme: ${theme}`" placement="bottom"><MIconButton :icon="themeIcon" :label="`Theme: ${theme}`" @click="cycle" /></MTooltip>
      <MTooltip text="Back to the docs" placement="bottom"><MIconButton icon="menu_book" label="Back to the docs" @click="router.push('/examples')" /></MTooltip>
      <MTooltip text="View source on GitHub" placement="bottom"><MIconButton icon="code" label="View source on GitHub" @click="openSource" /></MTooltip>
    </header>

    <div class="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
      <p class="mt-2 text-headline-small text-on-surface">{{ greeting }}</p>
      <p class="mb-5 mt-1 flex items-center gap-1 text-body-medium text-on-surface-variant">
        <MIcon name="location_on" :size="18" /> {{ HOME.label }} · {{ HOME.address }}
      </p>

      <section v-if="active.length" aria-labelledby="morsel-active">
        <h2 id="morsel-active" class="mb-2 text-title-small text-on-surface-variant">On the way</h2>
        <div class="flex flex-col gap-3">
          <button
            v-for="o in active"
            :key="o.id"
            type="button"
            class="morsel-card relative flex flex-col gap-3 overflow-hidden rounded-[28px] p-4 text-start outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
            :class="twoPane && selectedId === o.id ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container text-on-surface'"
            @click="open(o.id)"
          >
            <span class="flex items-center gap-3">
              <RestaurantBadge :restaurant="restaurantOf(o)" />
              <span class="min-w-0 flex-1">
                <span class="block truncate text-title-medium">{{ restaurantOf(o).name }}</span>
                <span class="block truncate text-body-medium opacity-80">{{ line(o) }}</span>
              </span>
              <span class="text-end">
                <span class="block text-headline-small font-semibold tabular-nums leading-none">{{ minutes(o) }}</span>
                <span class="text-label-medium opacity-80">min</span>
              </span>
            </span>
            <MProgressBar :value="overall(o) * 100" :color="o.status === 'delayed' ? 'tertiary' : 'primary'" :variant="o.stage === 2 ? 'wavy' : 'linear'" hide-label :label="`${restaurantOf(o).name}: ${line(o)}`" />
            <span class="flex items-center gap-2 text-label-large opacity-80">
              <span>#{{ o.id }} · {{ countOf(o) }} items</span>
              <span class="flex-1" />
              <span v-if="o.unread" class="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-label-medium text-on-primary">
                <MIcon name="chat" :size="14" /> {{ o.unread }}
              </span>
            </span>
          </button>
        </div>
      </section>

      <section class="mt-6" aria-labelledby="morsel-past">
        <h2 id="morsel-past" class="mb-1 text-title-small text-on-surface-variant">Past orders</h2>
        <MListItem
          v-for="o in past"
          :key="o.id"
          :title="restaurantOf(o).name"
          :subtitle="pastLine(o)"
          :active="twoPane && selectedId === o.id"
          class="rounded-2xl"
          clickable
          @click="open(o.id)"
        >
          <template #leading><RestaurantBadge :restaurant="restaurantOf(o)" :size="40" /></template>
          <template #trailing>
            <span v-if="o.rating" class="flex items-center gap-0.5 text-label-large text-on-surface-variant" :aria-label="`You rated it ${o.rating.food} of 5`">
              <MIcon name="star" :size="16" filled class="text-primary" />{{ o.rating.food }}
            </span>
            <MChip v-else-if="o.status !== 'canceled'" icon="star" clickable @click="open(o.id)">Rate</MChip>
          </template>
        </MListItem>
      </section>

      <div class="mt-6 flex flex-col gap-2 rounded-[20px] border border-outline-variant p-4">
        <p class="flex items-center gap-2 text-title-small text-on-surface"><MIcon name="speed" :size="20" /> Demo speed</p>
        <p class="text-body-small text-on-surface-variant">The kitchens and couriers here are made up, and run faster than real time. The routes are real streets.</p>
        <MSegmentedButton v-model="speed" :options="speeds" density="compact" />
      </div>
    </div>
  </div>
</template>
