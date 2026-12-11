<script setup lang="ts">
/**
 * The Motion page's springs, both schemes side by side: Play sends one dot per spatial spring across its lane
 * (useSpring, the library's own integrator), and each scheme's step response is drawn beside them, simulated once
 * up front with the same integration so the overshoot you see in the lanes is the curve you read.
 */
import { ref } from 'vue'
import { MButton, motionSprings, useSpring } from '@m3ui-vue/m3ui-vue'

const schemes = ['standard', 'expressive'] as const
const names = ['fastSpatial', 'defaultSpatial', 'slowSpatial'] as const
const lineColor = { fastSpatial: 'var(--color-primary)', defaultSpatial: 'var(--color-secondary)', slowSpatial: 'var(--color-tertiary)' }

// The dots take their color from a class: their style belongs to the spring alone (a :style binding would be
// re-applied on every render, over the spring's frame)
const dotClass = { fastSpatial: 'bg-primary', defaultSpatial: 'bg-secondary', slowSpatial: 'bg-tertiary' }

const on = ref(false)

// One spring per lane, in percent of the lane (useSpring settles within 0.05 of a unit, so whole percents)
const dots: Record<string, HTMLElement | null> = {}
for (const scheme of schemes) {
  for (const name of names) {
    useSpring(
      () => [on.value ? 100 : 0],
      ([p]) => {
        const d = dots[`${scheme}.${name}`]
        if (d) d.style.left = `calc(${p}% - ${p! * 0.28}px)`
      },
      motionSprings[scheme][name],
    )
  }
}

// Step response from 0 to 1 over 1.2s, sampled at 60Hz: semi-implicit Euler in 4ms substeps, like useSpring
const W = 240
const H = 132
const TOP = 22
const BASE = 118
function curve(spec: { dampingRatio: number; stiffness: number }): string {
  const k = spec.stiffness
  const c = 2 * spec.dampingRatio * Math.sqrt(k)
  let x = 0
  let v = 0
  const pts: string[] = []
  for (let f = 0; f <= 72; f++) {
    pts.push(`${((f / 72) * W).toFixed(1)},${(BASE - x * (BASE - TOP - 18)).toFixed(1)}`)
    for (let s = 0; s < 4; s++) {
      v += (-k * (x - 1) - c * v) * (1 / 240)
      x += v * (1 / 240)
    }
  }
  return pts.join(' ')
}
const curves = Object.fromEntries(schemes.map((s) => [s, names.map((n) => ({ name: n, points: curve(motionSprings[s][n]) }))]))
const targetY = BASE - (BASE - TOP - 18)
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-3">
      <MButton :icon="on ? 'replay' : 'play_arrow'" @click="on = !on">{{ on ? 'Back' : 'Play both' }}</MButton>
      <span class="flex flex-wrap items-center gap-x-4 gap-y-1 text-label-large text-on-surface-variant">
        <span v-for="n in names" :key="n" class="flex items-center gap-1.5">
          <span class="h-2.5 w-2.5 rounded-full" :style="{ background: lineColor[n] }" />{{ n }}
        </span>
      </span>
    </div>
    <div class="grid gap-3 md:grid-cols-2">
      <div
        v-for="scheme in schemes"
        :key="scheme"
        class="flex min-w-0 flex-col gap-4 rounded-[2rem] p-4 sm:p-5"
        :class="scheme === 'expressive' ? 'bg-tertiary-container text-on-tertiary-container' : 'bg-surface-container-high text-on-surface'"
      >
        <div class="flex items-baseline justify-between gap-3 px-1">
          <span class="text-headline-small font-medium capitalize tracking-[-0.01em]">{{ scheme }}</span>
          <span class="text-label-large opacity-80">{{ scheme === 'expressive' ? 'Bounces' : 'Calm' }}</span>
        </div>
        <!-- Step response -->
        <svg :viewBox="`0 0 ${W} ${H}`" class="w-full rounded-[1.25rem] bg-surface" role="img" :aria-label="`Step response of the ${scheme} spatial springs`">
          <line :x1="0" :x2="W" :y1="targetY" :y2="targetY" stroke="var(--color-outline-variant)" stroke-dasharray="4 4" />
          <line :x1="0" :x2="W" :y1="BASE" :y2="BASE" stroke="var(--color-outline-variant)" />
          <polyline
            v-for="c in curves[scheme]"
            :key="c.name"
            :points="c.points"
            fill="none"
            :stroke="lineColor[c.name]"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <!-- Lanes -->
        <div v-for="name in names" :key="name" class="min-w-0">
          <div class="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 px-1">
            <code class="min-w-0 text-label-medium [overflow-wrap:anywhere]">motionSprings.{{ scheme }}.{{ name }}</code>
            <span class="text-label-small opacity-80">
              dampingRatio {{ motionSprings[scheme][name].dampingRatio }} · stiffness {{ motionSprings[scheme][name].stiffness }}
            </span>
          </div>
          <div class="relative h-7 rounded-full bg-surface">
            <div
              :ref="(el) => { dots[`${scheme}.${name}`] = el as HTMLElement | null }"
              class="absolute left-0 top-0 h-7 w-7 rounded-full"
              :class="dotClass[name]"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
