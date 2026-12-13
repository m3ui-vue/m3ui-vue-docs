<script setup lang="ts">
/**
 * The preview art of one example app on /examples: a tiny drawing of the app (made of tokens, so it follows the
 * palette and dark mode) over the primary → tertiary container gradient, with the app's icon in the corner. The
 * root is the art's box: size it from outside (`class="aspect-[16/9]"`). Hover motion uses `group-hover`, so put
 * it inside an element with the `group` class. An id without its own drawing gets the desktop one.
 */
import { MBetChip, MIcon, MPlayingCard, MShape } from '@m3ui-vue/m3ui-vue'

withDefaults(defineProps<{ id: string; icon?: string; showIcon?: boolean }>(), { showIcon: true })
</script>

<template>
  <div class="relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-container via-secondary-container to-tertiary-container">
    <div v-if="id === 'store'" class="absolute inset-[12%] grid grid-cols-3 gap-[5%] rounded-2xl bg-surface p-[4%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <div v-for="n in 6" :key="n" class="flex flex-col gap-[8%]">
        <span class="flex-1 rounded-lg" :class="['bg-primary-container', 'bg-tertiary-container', 'bg-secondary-container'][n % 3]" />
        <span class="h-[10%] w-3/4 rounded-full bg-on-surface/15" />
      </div>
      <span class="absolute -top-[6%] -end-[4%] flex h-[16%] w-[11%] items-center justify-center rounded-full bg-primary text-[10px] font-medium text-on-primary shadow-elevation-1">3</span>
    </div>
    <!-- A tiny dashboard: stat cards over a bar chart -->
    <div v-else-if="id === 'dashboard'" class="absolute inset-[12%] flex flex-col gap-[6%] rounded-2xl bg-surface p-[4%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <div class="flex h-[22%] gap-[4%]">
        <span v-for="n in 3" :key="n" class="flex-1 rounded-lg" :class="['bg-primary-container', 'bg-secondary-container', 'bg-tertiary-container'][n - 1]" />
      </div>
      <div class="flex flex-1 items-end gap-[3%] rounded-lg bg-surface-container-low p-[3%]">
        <span v-for="(h, i) in [40, 65, 50, 80, 60, 95, 75]" :key="i" class="flex-1 rounded-t-sm" :class="i === 5 ? 'bg-primary' : 'bg-primary/40'" :style="{ height: `${h}%` }" />
      </div>
    </div>
    <!-- A tiny social feed: stories, then a post with a photo -->
    <div v-else-if="id === 'feed'" class="absolute inset-y-[12%] left-1/2 flex w-[42%] -translate-x-1/2 flex-col gap-[5%] rounded-2xl bg-surface p-[4%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="flex gap-[6%]">
        <span v-for="n in 4" :key="n" class="aspect-square flex-1 rounded-full bg-linear-to-tr from-tertiary to-primary p-[6%]"><span class="block h-full w-full rounded-full border-2 border-surface bg-secondary-container" /></span>
      </span>
      <span class="flex items-center gap-[5%]">
        <span class="aspect-square w-[14%] rounded-full bg-primary-container" />
        <span class="h-1.5 w-[40%] rounded-full bg-on-surface/30" />
      </span>
      <span class="flex-1 rounded-lg bg-linear-to-br from-tertiary-container via-primary-container to-secondary-container" />
      <span class="flex justify-between px-[4%]">
        <span v-for="n in 4" :key="n" class="h-2 w-2 rounded-full" :class="n === 3 ? 'bg-error' : 'bg-on-surface/25'" />
      </span>
    </div>
    <!-- A tiny code host: a file tree beside code lines -->
    <div v-else-if="id === 'forge'" class="absolute inset-[12%] flex flex-col gap-[4%] rounded-2xl bg-surface p-[3%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <div class="flex h-[10%] items-center gap-[3%]">
        <span class="aspect-square h-full rounded-md bg-primary" />
        <span class="h-[50%] w-[30%] rounded-full bg-on-surface/30" />
        <span class="ms-auto h-[60%] w-[14%] rounded-full bg-tertiary-container" />
      </div>
      <div class="flex min-h-0 flex-1 gap-[3%]">
        <div class="flex w-[26%] flex-col gap-[7%] rounded-lg bg-surface-container-low p-[4%]">
          <span v-for="n in 6" :key="n" class="h-[7%] rounded-full" :class="n === 3 ? 'bg-primary/60' : 'bg-on-surface/15'" :style="{ marginLeft: n > 1 && n < 5 ? '18%' : '0' }" />
        </div>
        <div class="flex flex-1 flex-col gap-[5%] rounded-lg bg-surface-container-lowest p-[4%]">
          <span v-for="(w, n) in [60, 80, 45, 70, 30, 55]" :key="n" class="flex h-[7%] gap-[3%]">
            <span class="w-[6%] rounded-full bg-on-surface/10" />
            <span class="rounded-full" :class="['bg-primary/50', 'bg-tertiary/50', 'bg-on-surface/25'][n % 3]" :style="{ width: `${w}%`, marginLeft: n % 3 ? '6%' : '0' }" />
          </span>
        </div>
      </div>
    </div>
    <!-- A tiny mail client: folders, a list with unread rows, an open message -->
    <div v-else-if="id === 'mail'" class="absolute inset-[12%] flex gap-[3%] rounded-2xl bg-surface p-[3%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <div class="flex w-[18%] flex-col gap-[8%]">
        <span class="h-[14%] rounded-lg bg-primary-container" />
        <span v-for="n in 4" :key="n" class="h-[6%] rounded-full" :class="n === 1 ? 'bg-secondary-container' : 'bg-on-surface/10'" />
      </div>
      <div class="flex w-[34%] flex-col gap-[4%]">
        <span v-for="n in 5" :key="n" class="flex flex-1 items-center gap-[8%] rounded-md px-[6%]" :class="n === 2 ? 'bg-secondary-container' : 'bg-surface-container-low'">
          <span class="aspect-square h-[45%] rounded-full" :class="n < 3 ? 'bg-primary' : 'bg-on-surface/20'" />
          <span class="h-[18%] flex-1 rounded-full" :class="n < 3 ? 'bg-on-surface/40' : 'bg-on-surface/15'" />
        </span>
      </div>
      <div class="flex flex-1 flex-col gap-[5%] rounded-lg bg-surface-container-lowest p-[4%]">
        <span class="h-[7%] w-3/4 rounded-full bg-on-surface/40" />
        <span v-for="n in 4" :key="n" class="h-[4%] rounded-full bg-on-surface/15" :class="{ 'w-2/3': n === 4 }" />
        <span class="mt-auto h-[16%] w-[40%] rounded-md bg-tertiary-container" />
      </div>
    </div>
    <!-- A tiny music player: a cover, frequency bars, a seek bar and a play button -->
    <div v-else-if="id === 'music'" class="absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col gap-[5%] rounded-2xl bg-surface p-[4%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="relative flex-1 overflow-hidden rounded-lg bg-tertiary-container">
        <span class="absolute -end-[10%] -bottom-[25%] h-[80%] w-[60%] rounded-full bg-primary/50" />
        <span class="absolute top-[15%] start-[15%] h-[35%] w-[30%] rounded-full bg-on-tertiary-container/30" />
      </span>
      <span class="flex h-[12%] items-end gap-[4%]">
        <span v-for="(h, i) in [50, 90, 70, 100, 60, 80, 40, 65, 30]" :key="i" class="flex-1 rounded-t-sm bg-primary/70" :style="{ height: `${h}%` }" />
      </span>
      <span class="relative h-1 rounded-full bg-on-surface/15"><span class="absolute inset-y-0 start-0 w-[40%] rounded-full bg-primary" /></span>
      <span class="flex items-center justify-center gap-[10%]">
        <span class="h-2 w-2 rounded-full bg-on-surface/30" />
        <span class="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-on-primary"><MIcon name="play_arrow" :size="18" /></span>
        <span class="h-2 w-2 rounded-full bg-on-surface/30" />
      </span>
    </div>
    <!-- A tiny photo editor: menu bar, tool rail, a picture, a side panel of sliders -->
    <div v-else-if="id === 'photo'" class="absolute inset-[12%] flex flex-col gap-[3%] rounded-2xl bg-surface p-[3%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="flex h-[8%] items-center gap-[3%]">
        <span class="aspect-square h-full rounded-md bg-gradient-to-br from-primary to-tertiary" />
        <span v-for="n in 4" :key="n" class="h-[45%] w-[9%] rounded-full bg-on-surface/20" />
      </span>
      <span class="flex flex-1 gap-[3%]">
        <span class="flex w-[7%] flex-col items-center gap-[12%] rounded-full bg-surface-container py-[4%]">
          <span v-for="n in 4" :key="n" class="aspect-square w-[60%] rounded-full" :class="n === 2 ? 'bg-primary' : 'bg-on-surface/20'" />
        </span>
        <span class="relative flex-1 overflow-hidden rounded-lg bg-gradient-to-b from-tertiary/60 via-primary/40 to-secondary-container">
          <span class="absolute top-[22%] end-[24%] aspect-square w-[14%] rounded-full bg-surface/80" />
          <span class="absolute bottom-0 start-0 h-[48%] w-full bg-primary/50 [clip-path:polygon(0_100%,0_55%,22%_15%,45%_60%,68%_5%,100%_50%,100%_100%)]" />
          <span class="absolute bottom-[8%] left-1/2 h-[12%] w-[46%] -translate-x-1/2 rounded-full bg-surface-container shadow-elevation-2" />
        </span>
        <span class="flex w-[26%] flex-col gap-[7%] rounded-lg bg-surface-container-low p-[4%]">
          <span class="h-[18%] rounded-md bg-on-surface/80" />
          <span v-for="n in 5" :key="n" class="relative h-[3%] rounded-full bg-on-surface/15"><span class="absolute inset-y-0 start-0 rounded-full bg-primary" :style="{ width: `${[60, 35, 75, 50, 20][n - 1]}%` }" /></span>
        </span>
      </span>
    </div>
    <div v-else-if="id === 'automations'" class="absolute inset-[12%] overflow-hidden rounded-2xl bg-surface shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <!-- A workflow: a trigger, a condition splitting in two, and the steps after it, joined by curves -->
      <span class="absolute inset-0 bg-[radial-gradient(var(--color-outline-variant)_1px,transparent_1px)] [background-size:10px_10px] opacity-60" />
      <svg viewBox="0 0 100 60" class="absolute inset-0 size-full" preserveAspectRatio="none" fill="none">
        <path d="M24 30 C30 30 30 30 36 30" class="stroke-outline" stroke-width="0.8" />
        <path d="M58 30 C64 30 62 16 68 16" class="stroke-primary" stroke-width="0.8" stroke-dasharray="2 1.5" />
        <path d="M58 30 C64 30 62 44 68 44" class="stroke-outline" stroke-width="0.8" />
      </svg>
      <span class="absolute top-[42%] start-[6%] h-[16%] w-[18%] rounded-md border border-outline-variant bg-surface p-[1.5%]"><span class="block aspect-square h-full rounded-sm bg-tertiary-container" /></span>
      <span class="absolute top-[42%] start-[36%] h-[16%] w-[22%] rounded-md border border-outline-variant bg-surface p-[1.5%]"><span class="block aspect-square h-full rounded-sm bg-secondary-container" /></span>
      <span class="absolute top-[19%] start-[68%] h-[16%] w-[24%] rounded-md border border-primary bg-surface p-[1.5%] transition-transform duration-300 group-hover:-translate-y-0.5"><span class="block aspect-square h-full rounded-sm bg-primary-container" /></span>
      <span class="absolute top-[65%] start-[68%] h-[16%] w-[24%] rounded-md border border-outline-variant bg-surface p-[1.5%] opacity-50"><span class="block aspect-square h-full rounded-sm bg-primary-container" /></span>
    </div>
    <div v-else-if="id === 'circuits'" class="absolute inset-[12%] overflow-hidden rounded-2xl bg-surface shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <!-- Two switches into an AND gate lighting an LED, one wire on -->
      <svg viewBox="0 0 100 60" class="absolute inset-0 size-full">
        <rect x="8" y="14" width="16" height="9" rx="4.5" class="fill-primary" />
        <circle cx="19.5" cy="18.5" r="3" class="fill-on-primary" />
        <rect x="8" y="37" width="16" height="9" rx="4.5" class="fill-surface-container-highest" />
        <circle cx="12.5" cy="41.5" r="3" class="fill-outline" />
        <path d="M24 18.5 H34 V24 H42" fill="none" stroke-width="1.6" class="stroke-primary" />
        <path d="M24 41.5 H34 V36 H42" fill="none" stroke-width="1.2" class="stroke-outline-variant" />
        <path d="M42 18 H52 A12 12 0 0 1 52 42 H42 Z" stroke-width="1.4" class="fill-surface-container-high stroke-on-surface-variant" />
        <path d="M64 30 H80" fill="none" stroke-width="1.2" class="stroke-outline-variant" />
        <circle cx="86" cy="30" r="6" class="fill-surface-container-highest transition-colors duration-300 group-hover:fill-primary" />
      </svg>
    </div>
    <div v-else-if="id === 'sketchbook'" class="absolute inset-[12%] overflow-hidden rounded-2xl bg-surface shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <!-- A ruled page with a heading, a highlighted line and a brush stroke being drawn -->
      <svg viewBox="0 0 100 60" class="absolute inset-0 size-full">
        <rect x="22" y="4" width="56" height="52" rx="2" fill="#fffdf8" />
        <path v-for="i in 6" :key="i" :d="`M26 ${14 + i * 6.5} H74`" stroke="rgba(30,90,200,.25)" stroke-width="0.4" />
        <rect x="26" y="7" width="22" height="3.5" rx="1.5" class="fill-primary" />
        <rect x="26" y="24" width="30" height="4" fill="#fdd835" opacity="0.5" />
        <path d="M27 25.5 q3 -2 6 0 t6 0 t6 0 t6 0" fill="none" stroke="#1d1b20" stroke-width="0.8" />
        <path d="M27 38 q3 -2 6 0 t6 0 t6 0 t6 0 t6 0 t6 0" fill="none" stroke="#1d1b20" stroke-width="0.8" />
        <path d="M30 50 C40 40 50 56 70 44" fill="none" stroke="#43a047" stroke-width="3" stroke-linecap="round" class="transition-[stroke-dashoffset] duration-500 [stroke-dasharray:60] [stroke-dashoffset:0] group-hover:[stroke-dashoffset:60]" />
      </svg>
    </div>
    <div v-else-if="id === 'floor'" class="absolute inset-[12%] overflow-hidden rounded-2xl bg-surface-container-low shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <!-- A room: round and square tables in their states, chairs around them, one turning seated on hover -->
      <svg viewBox="0 0 100 60" class="absolute inset-0 size-full">
        <rect x="4" y="4" width="92" height="52" rx="2" fill="none" stroke-width="1.4" class="stroke-on-surface-variant" />
        <g v-for="(tb, i) in [[22, 20, 'fill-primary-container'], [50, 20, 'fill-surface-container-highest'], [78, 20, 'fill-tertiary-container']]" :key="i">
          <circle v-for="a in 4" :key="a" :cx="(tb[0] as number) + Math.cos(a * 1.5708) * 9" :cy="(tb[1] as number) + Math.sin(a * 1.5708) * 9" r="2" class="fill-outline-variant" />
          <circle :cx="tb[0]" :cy="tb[1]" r="6" :class="tb[2]" />
        </g>
        <rect x="16" y="36" width="26" height="12" rx="2" class="fill-secondary-container" />
        <rect x="58" y="36" width="12" height="12" rx="2" class="fill-surface-container-highest transition-colors duration-300 group-hover:fill-primary-container" />
        <rect x="74" y="36" width="12" height="12" rx="2" class="fill-surface-container-highest" />
        <rect x="55" y="33" width="34" height="18" rx="3" fill="none" stroke-dasharray="2 1.5" stroke-width="0.8" class="stroke-primary" />
      </svg>
    </div>
    <div v-else-if="id === 'roadmap'" class="absolute inset-[12%] overflow-hidden rounded-2xl bg-surface shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <!-- A Gantt chart: a list on the left, bars stepping down to a milestone, today's line -->
      <span class="absolute inset-y-0 start-0 w-[24%] border-e border-outline-variant bg-surface-container-low" />
      <span v-for="i in 6" :key="i" class="absolute start-[4%] h-[3%] rounded-full bg-on-surface/20" :style="{ top: `${12 + i * 13}%`, width: `${10 + (i % 3) * 4}%` }" />
      <span class="absolute top-0 bottom-0 start-[52%] w-[0.6%] bg-primary" />
      <span class="absolute top-[22%] start-[28%] h-[7%] w-[22%] rounded-sm bg-tertiary-container" />
      <span class="absolute top-[35%] start-[42%] h-[7%] w-[26%] rounded-sm bg-error/80 transition-transform duration-300 group-hover:translate-x-1" />
      <span class="absolute top-[48%] start-[46%] h-[7%] w-[16%] rounded-sm bg-primary-container" />
      <span class="absolute top-[61%] start-[66%] h-[7%] w-[18%] rounded-sm bg-error/80 transition-transform duration-300 group-hover:translate-x-1" />
      <span class="absolute top-[73%] start-[86%] size-[5%] rotate-45 rounded-[1px] bg-error" />
    </div>
    <!-- A notebook page with a formula and a parabola, a flashcard turning beside it -->
    <div v-else-if="id === 'tutor'" class="absolute inset-[12%] flex items-center gap-[5%] rounded-2xl bg-surface p-[5%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="relative flex h-full flex-[1.4] flex-col gap-[7%] overflow-hidden rounded-xl bg-surface-container-lowest p-[6%]" style="background-image: repeating-linear-gradient(to bottom, transparent 0 13%, color-mix(in srgb, var(--color-primary) 14%, transparent) 13% 14%)">
        <span class="h-[9%] w-2/3 rounded-full bg-on-surface/70" />
        <span class="rounded-md bg-surface-container px-[6%] py-[3%] text-center font-serif text-[10px] italic text-on-surface">ax² + bx + c</span>
        <svg viewBox="0 0 100 50" class="w-full flex-1" aria-hidden="true">
          <path d="M5 45 Q50 -35 95 45" fill="none" stroke="var(--color-primary)" stroke-width="3" stroke-linecap="round" />
          <circle cx="50" cy="5" r="4" fill="var(--color-tertiary)" />
        </svg>
      </span>
      <span class="relative flex aspect-[3/4] flex-1 items-center justify-center rounded-xl bg-secondary-container text-on-secondary-container shadow-elevation-1 transition-transform duration-500 [transform:perspective(400px)_rotateY(-14deg)] group-hover:[transform:perspective(400px)_rotateY(14deg)]">
        <span class="text-[16px] font-semibold">Fe</span>
      </span>
    </div>
    <div v-else-if="id === 'casino'" class="absolute inset-[12%] flex items-center justify-center gap-[6%] rounded-2xl bg-[#0b3b2a] p-[5%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <!-- A felt table: a fan of cards and two chips -->
      <span class="flex transition-transform duration-500 group-hover:-rotate-3">
        <MPlayingCard rank="A" suit="spades" :width="44" class="-rotate-12" />
        <MPlayingCard rank="K" suit="hearts" :width="44" class="-ms-5 -translate-y-1" />
        <MPlayingCard rank="Q" suit="diamonds" :width="44" class="-ms-5 rotate-12" />
      </span>
      <span class="flex flex-col gap-1">
        <MBetChip :value="100" :stack="3" :size="30" />
        <MBetChip :value="500" :size="30" />
      </span>
    </div>
    <!-- Three dishes, each cut into a shape and wearing its own color -->
    <div v-else-if="id === 'recipes'" class="absolute inset-[12%] flex items-center justify-center gap-[4%] rounded-2xl bg-surface p-[5%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span v-for="(d, i) in [{ s: 'Cookie9Sided', c: '#c8432b', b: '#ffdad3' }, { s: 'Clover4Leaf', c: '#e5b92c', b: '#ffefc2' }, { s: 'Sunny', c: '#3b4ca0', b: '#dee0ff' }] as const" :key="i" class="relative flex aspect-[3/4] flex-1 flex-col items-center gap-[8%] rounded-xl p-[6%]" :style="{ background: d.b }">
        <MShape :shape="d.s" class="aspect-square w-full transition-transform duration-500 group-hover:rotate-12" :fill="d.c" />
        <span class="h-[6%] w-3/4 rounded-full" :style="{ background: d.c, opacity: 0.6 }" />
        <span class="h-[5%] w-1/2 rounded-full" :style="{ background: d.c, opacity: 0.3 }" />
      </span>
    </div>
    <div v-else-if="id === 'orvian'" class="absolute inset-[12%] overflow-hidden rounded-2xl bg-surface shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <!-- A town's blocks with a few lots in color, a layer card and the FABs -->
      <span class="absolute inset-0 grid grid-cols-6 gap-[3%] bg-surface-container p-[6%]">
        <span v-for="n in 24" :key="n" class="rounded-[2px]" :class="[3, 8, 9, 15].includes(n) ? 'bg-primary/45' : n === 14 ? 'bg-tertiary/50' : 'bg-on-surface/10'" />
      </span>
      <span class="absolute top-[8%] start-[6%] flex w-[38%] flex-col gap-[6%] rounded-lg bg-surface p-[3%] shadow-elevation-2">
        <span v-for="n in 4" :key="n" class="flex items-center gap-[8%]"><span class="aspect-square w-[14%] rounded-full" :class="n < 3 ? 'bg-primary' : 'bg-on-surface/20'" /><span class="h-[3px] flex-1 rounded-full bg-on-surface/20" /></span>
      </span>
      <span class="absolute bottom-[8%] start-[6%] flex gap-[4%]">
        <span class="aspect-square w-6 rounded-lg bg-primary-container shadow-elevation-2" />
        <span class="aspect-square w-6 rounded-lg bg-surface-container-high shadow-elevation-2" />
      </span>
    </div>
    <!-- A tiny delivery app: a route on a map, the courier on it, the tracking panel below -->
    <div v-else-if="id === 'delivery'" class="absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col overflow-hidden rounded-2xl bg-surface shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="relative h-[52%] bg-surface-container">
        <svg viewBox="0 0 100 60" preserveAspectRatio="none" class="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M0 20 H100 M0 44 H100 M30 0 V60 M70 0 V60" class="stroke-on-surface/10" stroke-width="4" fill="none" />
          <path d="M18 50 L30 44 L30 20 L70 20 L82 10" class="stroke-primary" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M50 20 L70 20 L82 10" class="stroke-surface" stroke-width="1.5" stroke-dasharray="2 3" fill="none" />
        </svg>
        <span class="absolute start-[46%] top-[27%] aspect-square w-[14%] rounded-full bg-primary ring-2 ring-surface" />
        <span class="absolute end-[12%] top-[10%] aspect-square w-[12%] rounded-full bg-tertiary ring-2 ring-surface" />
      </span>
      <span class="-mt-[8%] flex flex-1 flex-col gap-[7%] rounded-t-xl bg-surface p-[8%]">
        <span class="h-[12%] w-1/2 rounded-full bg-on-surface/25" />
        <span class="flex h-[8%] gap-[4%]"><span class="flex-[3] rounded-full bg-primary" /><span class="flex-[2] rounded-full bg-on-surface/10" /></span>
        <span class="flex flex-1 items-center gap-[6%] rounded-lg bg-surface-container p-[5%]">
          <span class="aspect-square h-full rounded-full bg-tertiary-container" />
          <span class="h-[30%] flex-1 rounded-full bg-on-surface/15" />
        </span>
      </span>
    </div>
    <!-- A tiny travel app: a hero carousel over a multi-browse row -->
    <div v-else-if="id === 'travel'" class="absolute inset-y-[12%] left-1/2 flex w-[44%] -translate-x-1/2 flex-col gap-[5%] overflow-hidden rounded-2xl bg-surface p-[4%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="flex h-[9%] gap-[5%]">
        <span v-for="n in 5" :key="n" class="aspect-square h-full rounded-full bg-gradient-to-tr from-primary to-tertiary" />
      </span>
      <span class="flex h-[44%] gap-[3%]">
        <span class="w-[9%] rounded-lg bg-tertiary/50" />
        <span class="relative flex-1 overflow-hidden rounded-xl bg-gradient-to-b from-secondary-container to-primary/60">
          <span class="absolute bottom-0 start-[12%] h-[45%] w-[76%] bg-primary/50 [clip-path:polygon(0_100%,35%_20%,55%_60%,75%_0,100%_100%)]" />
        </span>
        <span class="w-[9%] rounded-lg bg-tertiary/50" />
      </span>
      <span class="h-[6%] w-[50%] rounded-full bg-on-surface/15" />
      <span class="flex flex-1 gap-[3%]">
        <span class="w-[48%] rounded-xl bg-primary/40" />
        <span class="w-[30%] rounded-xl bg-secondary/40" />
        <span class="w-[14%] rounded-xl bg-tertiary/40" />
      </span>
    </div>
    <!-- A tiny chat: incoming and outgoing bubbles, one still typing -->
    <div v-else-if="id === 'chat'" class="absolute inset-y-[12%] left-1/2 flex w-[46%] -translate-x-1/2 flex-col justify-end gap-[5%] rounded-2xl bg-surface p-[4%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="h-[12%] w-[60%] rounded-2xl rounded-es-sm bg-surface-container-high" />
      <span class="h-[12%] w-[45%] self-end rounded-2xl rounded-ee-sm bg-primary" />
      <span class="h-[18%] w-[70%] rounded-2xl rounded-es-sm bg-surface-container-high" />
      <span class="flex h-[12%] w-[24%] items-center justify-center gap-[12%] rounded-2xl rounded-es-sm bg-surface-container-high">
        <span v-for="n in 3" :key="n" class="h-1.5 w-1.5 rounded-full bg-on-surface-variant/60" />
      </span>
    </div>
    <!-- A tiny video site: a player with its timeline over a row of thumbnails -->
    <div v-else-if="id === 'flick'" class="absolute inset-[12%] flex flex-col gap-[5%] rounded-2xl bg-surface p-[4%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="relative flex flex-[3] items-center justify-center overflow-hidden rounded-lg bg-linear-to-br from-primary/80 via-tertiary/60 to-secondary-container">
        <span class="flex h-7 w-7 items-center justify-center rounded-full bg-black/40 text-white"><MIcon name="play_arrow" :size="20" /></span>
        <span class="absolute inset-x-[4%] bottom-[8%] h-1 rounded-full bg-white/40"><span class="absolute inset-y-0 start-0 w-[35%] rounded-full bg-primary" /></span>
      </span>
      <span class="flex flex-1 gap-[4%]">
        <span v-for="n in 3" :key="n" class="flex-1 rounded-md" :class="['bg-primary-container', 'bg-tertiary-container', 'bg-secondary-container'][n - 1]" />
      </span>
    </div>
    <!-- A tiny clock: the time inside a turning cookie shape, over a row of alarms -->
    <div v-else-if="id === 'clock'" class="@container absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col items-center gap-[6%] rounded-2xl bg-surface p-[6%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="relative grid aspect-square w-[82%] place-items-center">
        <MShape shape="Cookie12Sided" class="absolute inset-0 h-full w-full text-primary-container transition-transform duration-700 group-hover:rotate-45" />
        <span class="relative text-[22cqw] font-bold leading-none tracking-[-0.06em] text-on-primary-container tabular-nums">7:30</span>
      </span>
      <span v-for="n in 2" :key="n" class="flex h-[11%] w-full items-center gap-[8%] rounded-full bg-surface-container-high px-[8%]">
        <span class="h-[30%] flex-1 rounded-full bg-on-surface/25" />
        <span class="relative h-[60%] w-[30%] rounded-full" :class="n === 1 ? 'bg-primary' : 'bg-on-surface/15'"><span class="absolute top-1/2 aspect-square h-[70%] -translate-y-1/2 rounded-full" :class="n === 1 ? 'end-[8%] bg-on-primary' : 'start-[8%] bg-outline'" /></span>
      </span>
    </div>
    <!-- Nimbus: a sun shape behind a big temperature, three hours and a range bar -->
    <div v-else-if="id === 'weather'" class="@container absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col gap-[5%] overflow-hidden rounded-2xl bg-surface p-[6%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <div class="relative flex h-[48%] flex-col justify-end overflow-hidden rounded-[18%] bg-primary-container px-[10%] pb-[8%]">
        <MShape shape="VerySunny" class="absolute -end-[25%] -top-[30%] aspect-square w-[85%] text-primary/60 transition-transform duration-1000 group-hover:rotate-90" />
        <span class="relative text-[26cqw] font-light leading-none tracking-[-0.05em] text-on-primary-container">24°</span>
      </div>
      <div class="flex justify-between px-[4%]">
        <span v-for="n in 4" :key="n" class="flex flex-col items-center gap-[20%]"><span class="aspect-square w-[9cqw] rounded-full" :class="n === 1 ? 'bg-primary' : 'bg-on-surface/20'" /><span class="h-[2cqw] w-[8cqw] rounded-full bg-on-surface/25" /></span>
      </div>
      <span v-for="n in 2" :key="'r' + n" class="flex h-[7%] items-center gap-[6%] px-[4%]"><span class="h-full w-[18%] rounded-full bg-on-surface/25" /><span class="relative h-[50%] flex-1 rounded-full bg-surface-container-highest"><span class="absolute inset-y-0 rounded-full bg-gradient-to-r from-tertiary to-primary" :class="n === 1 ? 'start-[10%] end-[25%]' : 'start-[30%] end-[8%]'" /></span></span>
    </div>
    <!-- Pulse: three activity rings and two habit rows -->
    <div v-else-if="id === 'habits'" class="@container absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col items-center gap-[6%] rounded-2xl bg-surface p-[6%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="relative grid aspect-square w-[78%] place-items-center">
        <svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full -rotate-90 transition-transform duration-700 group-hover:rotate-[0deg]">
          <circle v-for="(r, i) in [44, 32, 20]" :key="r" cx="50" cy="50" :r="r" fill="none" stroke-width="9" stroke-linecap="round" class="stroke-surface-container-highest" />
          <circle v-for="(r, i) in [44, 32, 20]" :key="'f' + r" cx="50" cy="50" :r="r" fill="none" stroke-width="9" stroke-linecap="round" :stroke-dasharray="`${2 * Math.PI * r * [0.78, 0.6, 0.9][i]} 999`" :class="['stroke-primary', 'stroke-tertiary', 'stroke-secondary'][i]" />
        </svg>
        <MShape shape="Heart" class="relative h-[18%] w-[18%] text-error" />
      </span>
      <span v-for="n in 2" :key="n" class="flex h-[12%] w-full items-center gap-[8%] rounded-full bg-surface-container-high px-[6%]">
        <MShape :shape="n === 1 ? 'SoftBurst' : 'Cookie4Sided'" class="h-[70%] w-auto shrink-0 aspect-square" :class="n === 1 ? 'text-primary' : 'text-tertiary-container'" />
        <span class="h-[30%] flex-1 rounded-full bg-on-surface/25" />
      </span>
    </div>
    <!-- Kestrel: a balance hero, a card peeking from the wallet, two movements -->
    <div v-else-if="id === 'bank'" class="@container absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col gap-[5%] overflow-hidden rounded-2xl bg-surface p-[6%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <div class="relative flex h-[34%] flex-col justify-end overflow-hidden rounded-[16%] bg-primary-container px-[9%] pb-[7%]">
        <MShape shape="Cookie12Sided" class="absolute -end-[18%] -top-[35%] aspect-square w-[70%] text-primary/25 transition-transform duration-1000 group-hover:rotate-45" />
        <span class="relative h-[14%] w-[40%] rounded-full bg-on-primary-container/30" />
        <span class="relative mt-[6%] text-[17cqw] font-semibold leading-none tracking-[-0.04em] text-on-primary-container">$19k</span>
      </div>
      <div class="relative h-[26%]">
        <span class="absolute inset-x-[10%] top-0 h-full rounded-[10%] bg-secondary-container" />
        <span class="absolute inset-x-0 top-[14%] flex h-full flex-col justify-between rounded-[10%] bg-tertiary-container p-[6%] transition-transform duration-500 group-hover:-translate-y-[6%]">
          <span class="h-[14%] w-[30%] rounded-full bg-on-tertiary-container/40" />
          <span class="h-[12%] w-[55%] rounded-full bg-on-tertiary-container/25" />
        </span>
      </div>
      <span v-for="n in 2" :key="n" class="mt-[2%] flex h-[9%] items-center gap-[6%]">
        <span class="aspect-square h-full rounded-full" :class="n === 1 ? 'bg-success-container' : 'bg-tertiary-container'" />
        <span class="h-[30%] flex-1 rounded-full bg-on-surface/20" />
        <span class="h-[30%] w-[20%] rounded-full" :class="n === 1 ? 'bg-success/60' : 'bg-on-surface/30'" />
      </span>
    </div>
    <!-- Hearth: a thermostat ring over a grid of device tiles, some on -->
    <div v-else-if="id === 'smarthome'" class="@container absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col items-center gap-[6%] overflow-hidden rounded-2xl bg-surface p-[6%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="relative grid aspect-square w-[62%] place-items-center">
        <svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full rotate-[135deg] transition-transform duration-700 group-hover:rotate-[160deg]" aria-hidden="true">
          <circle cx="50" cy="50" r="42" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="198 999" class="stroke-surface-container-highest" />
          <circle cx="50" cy="50" r="42" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="120 999" class="stroke-warning" />
        </svg>
        <MShape shape="Cookie9Sided" class="absolute inset-[22%] text-warning-container" />
        <span class="relative text-[11cqw] font-semibold leading-none text-on-warning-container">21°</span>
      </span>
      <span class="grid w-full flex-1 grid-cols-2 gap-[6%]">
        <span v-for="n in 4" :key="n" class="flex items-center gap-[8%] rounded-[22%] px-[8%]" :class="n === 1 || n === 4 ? 'bg-primary-container' : 'bg-surface-container-high'">
          <span class="aspect-square w-[26%] rounded-full" :class="n === 1 || n === 4 ? 'bg-primary' : 'bg-on-surface/20'" />
          <span class="h-[14%] flex-1 rounded-full bg-on-surface/20" />
        </span>
      </span>
    </div>
    <!-- Notch: a barber's portrait, a strip of days and a grid of times, one picked -->
    <div v-else-if="id === 'booking'" class="@container absolute inset-y-[12%] left-1/2 flex w-[40%] -translate-x-1/2 flex-col gap-[6%] overflow-hidden rounded-2xl bg-surface p-[6%] shadow-elevation-2 transition-transform duration-300 group-hover:-translate-y-1">
      <span class="flex h-[20%] items-center gap-[6%] rounded-[18%] bg-primary-container px-[6%]">
        <MShape shape="Clover4Leaf" class="aspect-square h-[70%] w-auto shrink-0 text-primary transition-transform duration-700 group-hover:rotate-45" />
        <span class="flex flex-1 flex-col gap-[14%]"><span class="h-[5cqw] w-[70%] rounded-full bg-on-primary-container/40" /><span class="h-[4cqw] w-[45%] rounded-full bg-on-primary-container/25" /></span>
      </span>
      <span class="flex justify-between">
        <span v-for="n in 5" :key="n" class="grid aspect-square w-[16%] place-items-center rounded-full" :class="n === 2 ? 'bg-primary' : 'bg-surface-container-high'"><span class="h-[2.5cqw] w-[45%] rounded-full" :class="n === 2 ? 'bg-on-primary' : 'bg-on-surface/25'" /></span>
      </span>
      <span class="grid flex-1 grid-cols-3 gap-[5%]">
        <span v-for="n in 9" :key="n" class="rounded-full" :class="n === 5 ? 'rounded-[30%] bg-secondary' : n === 3 || n === 7 ? 'bg-surface-container opacity-50' : 'bg-surface-container-high'" />
      </span>
    </div>
    <!-- A tiny desktop: two windows and a taskbar -->
    <template v-else>
    <div class="absolute top-[18%] start-[12%] h-[46%] w-[42%] rounded-lg bg-surface shadow-elevation-1 transition-transform duration-300 group-hover:-translate-y-1">
      <div class="h-[14%] rounded-t-lg bg-surface-container" />
    </div>
    <div class="absolute top-[30%] start-[40%] h-[46%] w-[46%] rounded-lg bg-surface shadow-elevation-3 transition-transform duration-300 group-hover:translate-y-1">
      <div class="h-[14%] rounded-t-lg bg-surface-container-high" />
    </div>
    <div class="absolute bottom-[5%] left-1/2 flex h-[10%] w-[44%] -translate-x-1/2 items-center justify-center gap-[6%] rounded-full bg-surface-container-high/90">
      <span v-for="n in 4" :key="n" class="h-[44%] w-[8%] rounded-md" :class="n === 2 ? 'bg-primary' : 'bg-on-surface/20'" />
    </div>
    </template>
    <MIcon v-if="showIcon && icon" :name="icon" :size="40" class="absolute top-4 start-4 text-on-primary-container/70" />
  </div>
</template>
