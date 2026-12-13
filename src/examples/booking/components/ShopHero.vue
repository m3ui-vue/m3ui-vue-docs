<script setup lang="ts">
// The shop's header: a storefront drawn in SVG in the theme's colors (its barber pole turns), the name, the rating,
// and whether it's open right now
import { computed } from 'vue'
import { MIcon } from '@m3ui-vue/m3ui-vue'
import { hoursOf, SHOP } from '../data'

const open = computed(() => {
  const d = new Date()
  const h = hoursOf(d.getDay())
  const m = d.getHours() * 60 + d.getMinutes()
  if (h && m >= h[0] && m < h[1]) return { now: true, text: `Open until ${h[1] / 60 > 12 ? h[1] / 60 - 12 : h[1] / 60} PM` }
  return { now: false, text: 'Closed now · opens 9 AM' }
})
</script>

<template>
  <section class="@container relative overflow-hidden rounded-[32px] bg-primary-container text-on-primary-container">
    <svg viewBox="0 0 400 160" preserveAspectRatio="xMaxYMid slice" class="absolute inset-0 h-full w-full m3-rtl:-scale-x-100" aria-hidden="true">
      <defs>
        <clipPath id="notch-pole-clip"><rect width="12" height="76" rx="6" /></clipPath>
      </defs>
      <!-- The storefront: awning, window, door, the pole -->
      <rect x="230" y="20" width="170" height="140" class="fill-primary" opacity="0.18" />
      <path d="M222 30h178v22c-8 8-14 8-22 0-8 8-14 8-22 0-8 8-14 8-22 0-8 8-14 8-22 0-8 8-14 8-22 0-8 8-14 8-22 0-8 8-14 8-22 0-8 8-15 8-24 0z" class="fill-primary" opacity="0.55" />
      <rect x="246" y="70" width="86" height="70" rx="8" class="fill-surface" opacity="0.55" />
      <path d="M260 120c10-14 22-14 32 0m8 0c6-9 14-9 20 0" class="stroke-primary" stroke-width="3" fill="none" opacity="0.5" />
      <rect x="346" y="70" width="40" height="90" rx="6" class="fill-primary" opacity="0.4" />
      <circle cx="378" cy="116" r="3" class="fill-surface" />
      <g transform="translate(202 50)">
        <rect x="-3" y="-8" width="18" height="8" rx="3" class="fill-on-primary-container" opacity="0.7" />
        <g clip-path="url(#notch-pole-clip)">
          <rect width="12" height="76" class="fill-surface" />
          <g class="notch-pole">
            <path v-for="i in 9" :key="i" :d="`M-4 ${i * 12 - 24} l20 -12 v5 l-20 12z`" :class="i % 2 ? 'fill-error' : 'fill-primary'" />
          </g>
        </g>
        <rect x="-3" y="76" width="18" height="8" rx="3" class="fill-on-primary-container" opacity="0.7" />
      </g>
    </svg>
    <div class="relative flex flex-col gap-1 p-6 pe-[45%] @lg:pe-[50%]">
      <span class="text-label-large opacity-80">{{ SHOP.tagline }}</span>
      <h2 class="text-display-small font-bold tracking-tight">{{ SHOP.name }}</h2>
      <span class="flex flex-wrap items-center gap-x-3 gap-y-1 text-body-medium">
        <span class="flex items-center gap-1"><MIcon name="star" filled :size="18" /> 4.9 · 963 reviews</span>
        <span class="flex items-center gap-1"><MIcon name="location_on" :size="18" /> {{ SHOP.address }}</span>
      </span>
      <span class="mt-2 inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-label-large" :class="open.now ? 'bg-success-container text-on-success-container' : 'bg-surface-container-highest text-on-surface'">
        <span class="h-2 w-2 rounded-full" :class="open.now ? 'bg-success' : 'bg-outline'" /> {{ open.text }}
      </span>
    </div>
  </section>
</template>

<style>
.notch-pole {
  animation: notch-pole 2.4s linear infinite;
}
@keyframes notch-pole {
  from { transform: translateY(0); }
  to { transform: translateY(24px); }
}
@media (prefers-reduced-motion: reduce) {
  .notch-pole { animation: none; }
}
</style>
