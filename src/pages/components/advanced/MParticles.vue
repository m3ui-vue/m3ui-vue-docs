<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MCard, MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MParticles, useParticles } from '@m3ui-vue/m3ui-vue/particles'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const preset = ref<'links' | 'snow' | 'bubbles' | 'stars'>('links')
const presetOptions = [
  { value: 'links', label: 'Links' },
  { value: 'snow', label: 'Snow' },
  { value: 'bubbles', label: 'Bubbles' },
  { value: 'stars', label: 'Stars' },
]
const paused = ref(false)

// Leaves falling and turning: tsParticles' emoji shape, with rotation and a wobble
const leaves = {
  particles: {
    number: { value: 18 },
    shape: { type: 'emoji', options: { emoji: { value: ['🍂', '🍁', '🍃'] } } },
    size: { value: { min: 10, max: 18 } },
    opacity: { value: 1 },
    rotate: { value: { min: 0, max: 360 }, animation: { enable: true, speed: 8 } },
    move: { speed: { min: 0.8, max: 2 } },
    wobble: { enable: true, distance: 20, speed: 8 },
  },
}

// Particles flee the pointer and drift back
const repulse = {
  particles: { number: { value: 90 }, links: { enable: false }, move: { speed: 0.6 }, size: { value: { min: 2, max: 4 } } },
  interactivity: { events: { onHover: { enable: true, mode: 'repulse' }, onClick: { enable: false } }, modes: { repulse: { distance: 110, duration: 0.6 } } },
}

// Balls in the three accent colors, falling, bouncing off each other and the floor; a click drops more
const balls = {
  particles: {
    number: { value: 24 },
    links: { enable: false },
    size: { value: { min: 8, max: 18 } },
    opacity: { value: 1 },
    collisions: { enable: true, mode: 'bounce' },
    move: { speed: 4, gravity: { enable: true, acceleration: 9.8 }, outModes: { default: 'bounce', top: 'none' } },
  },
  interactivity: { events: { onHover: { enable: false }, onClick: { enable: true, mode: 'push' } }, modes: { push: { quantity: 4 } } },
}

// Stars at different depths sliding against the pointer
const parallax = {
  interactivity: { events: { onHover: { enable: true, mode: 'parallax', parallax: { enable: true, force: 40, smooth: 12 } } } },
}

const box = ref<HTMLElement>()
const { pause, play } = useParticles(box, () => ({ preset: 'bubbles', color: 'tertiary' }))

const particlesProps: PropDef[] = [
  { name: 'preset', type: "'links' | 'snow' | 'bubbles' | 'stars' | 'none'", default: "'links'", description: "Starting look. 'none' draws only what options says" },
  { name: 'options', type: 'ISourceOptions', description: 'tsParticles options, deeply merged over the preset (objects merge, arrays and values replace)' },
  { name: 'color', type: 'string | string[]', default: "'primary'", description: 'Particle color: a --color-* token name (primary, on-surface, tertiary…) or any CSS color; a list gives each particle one of them. Tokens follow dark mode and palette changes' },
  { name: 'linkColor', type: 'string', default: "'primary'", description: 'Line color of the links preset, token name or CSS color' },
  { name: 'interactive', type: 'boolean', default: "true for 'links'", description: 'Grab (links) or bubble on hover, push more particles on click' },
  { name: 'fullScreen', type: 'boolean', default: 'false', description: 'Cover the whole page behind everything instead of this element' },
  { name: 'paused', type: 'boolean', default: 'false', description: 'Stop the animation. Reduced motion pauses it on a still frame too' },
]
const particlesSlots: SlotDef[] = [
  { name: 'default', description: 'Content shown above the particles' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MParticles</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Animated particles on <a class="text-primary underline" href="https://particles.js.org" target="_blank" rel="noopener">tsParticles</a>,
        drawn in the theme's colors: switch dark mode or the palette and they follow. It fills its own box (size it,
        or put it <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">absolute inset-0</code>
        behind your content), or the whole page with <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">full-screen</code>.
        The engine loads on mount from the <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">/particles</code>
        entry point, so it never runs on the server nor adds weight to the main bundle.
      </p>
    </PageHeader>

    <MCard variant="outlined" class="mb-6 p-4">
      <div class="flex items-start gap-3">
        <span class="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-tertiary-container text-on-tertiary-container text-label-small font-medium">!</span>
        <div>
          <p class="text-body-medium font-medium">Peer dependencies required</p>
          <p class="mt-1 text-body-medium text-on-surface-variant">
            <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">pnpm add @tsparticles/engine @tsparticles/slim</code>
          </p>
        </div>
      </div>
    </MCard>

    <ComponentDemo
      title="Presets"
      description="Four starting looks in the primary color. Links reacts to the pointer: lines reach for it on hover, a click adds particles."
      :code="`<div class=&quot;flex w-full flex-col gap-4&quot;>
  <div class=&quot;flex flex-wrap items-center gap-4&quot;>
    <MSegmentedButton v-model=&quot;preset&quot; :options=&quot;presetOptions&quot; />
    <MSwitch v-model=&quot;paused&quot; label=&quot;Paused&quot; />
  </div>
  <MParticles :preset=&quot;preset&quot; :paused=&quot;paused&quot; class=&quot;h-72 overflow-hidden rounded-xl bg-surface-container&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import { MParticles } from '@m3ui-vue/m3ui-vue/particles'

const preset = ref<'links' | 'snow' | 'bubbles' | 'stars'>('links')
const presetOptions = [
  { value: 'links', label: 'Links' },
  { value: 'snow', label: 'Snow' },
  { value: 'bubbles', label: 'Bubbles' },
  { value: 'stars', label: 'Stars' },
]
const paused = ref(false)`"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap items-center gap-4">
          <MSegmentedButton v-model="preset" :options="presetOptions" />
          <MSwitch v-model="paused" label="Paused" />
        </div>
        <MParticles :preset="preset" :paused="paused" class="h-72 overflow-hidden rounded-xl bg-surface-container" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Hero background"
      description="Content in the default slot sits above the particles; here the snow is drawn in on-primary over a primary container."
      :code="`<MParticles preset=&quot;snow&quot; color=&quot;on-primary&quot; class=&quot;overflow-hidden rounded-3xl bg-primary&quot;>
  <div class=&quot;flex flex-col items-center gap-4 px-6 py-16 text-center text-on-primary&quot;>
    <h2 class=&quot;text-display-small&quot;>Winter sale</h2>
    <p class=&quot;text-body-large opacity-90&quot;>Up to 40% off, this week only.</p>
    <MButton variant=&quot;tonal&quot;>Shop now</MButton>
  </div>
</MParticles>`"
      :script="`import { MButton } from '@m3ui-vue/m3ui-vue'
import { MParticles } from '@m3ui-vue/m3ui-vue/particles'`"
    >
      <MParticles preset="snow" color="on-primary" class="overflow-hidden rounded-3xl bg-primary">
        <div class="flex flex-col items-center gap-4 px-6 py-16 text-center text-on-primary">
          <h2 class="text-display-small">Winter sale</h2>
          <p class="text-body-large opacity-90">Up to 40% off, this week only.</p>
          <MButton variant="tonal">Shop now</MButton>
        </div>
      </MParticles>
    </ComponentDemo>

    <ComponentDemo
      title="Custom options"
      description="options is merged over the preset, so you only write what changes. preset 'none' starts from tsParticles' own defaults."
      :code="`<MParticles
  preset=&quot;links&quot;
  color=&quot;tertiary&quot;
  link-color=&quot;tertiary&quot;
  :options=&quot;{ particles: { number: { value: 30 }, links: { distance: 200 }, shape: { type: 'star' } } }&quot;
  class=&quot;h-64 overflow-hidden rounded-xl bg-surface-container-low&quot;
/>`"
      :script="`import { MParticles } from '@m3ui-vue/m3ui-vue/particles'`"
    >
      <MParticles
        preset="links"
        color="tertiary"
        link-color="tertiary"
        :options="{ particles: { number: { value: 30 }, links: { distance: 200 }, shape: { type: 'star' } } }"
        class="h-64 overflow-hidden rounded-xl bg-surface-container-low"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Autumn leaves"
      description="Particles can be emoji (tsParticles' emoji shape is in the slim bundle): leaves that turn and wobble as they fall, over a card."
      :code="`<MParticles preset=&quot;snow&quot; :options=&quot;leaves&quot; class=&quot;h-64 overflow-hidden rounded-xl bg-tertiary-container&quot;>
  <div class=&quot;flex h-64 flex-col justify-end p-6 text-on-tertiary-container&quot;>
    <p class=&quot;text-label-large opacity-80&quot;>Seasonal menu</p>
    <h3 class=&quot;text-headline-medium&quot;>Pumpkin & spice</h3>
  </div>
</MParticles>`"
      :script="`import { MParticles } from '@m3ui-vue/m3ui-vue/particles'

// Leaves falling and turning: tsParticles' emoji shape, with rotation and a wobble
const leaves = {
  particles: {
    number: { value: 18 },
    shape: { type: 'emoji', options: { emoji: { value: ['🍂', '🍁', '🍃'] } } },
    size: { value: { min: 10, max: 18 } },
    opacity: { value: 1 },
    rotate: { value: { min: 0, max: 360 }, animation: { enable: true, speed: 8 } },
    move: { speed: { min: 0.8, max: 2 } },
    wobble: { enable: true, distance: 20, speed: 8 },
  },
}`"
    >
      <MParticles preset="snow" :options="leaves" class="h-64 overflow-hidden rounded-xl bg-tertiary-container">
        <div class="flex h-64 flex-col justify-end p-6 text-on-tertiary-container">
          <p class="text-label-large opacity-80">Seasonal menu</p>
          <h3 class="text-headline-medium">Pumpkin & spice</h3>
        </div>
      </MParticles>
    </ComponentDemo>

    <ComponentDemo
      title="Make way"
      description="The repulse interaction: move the pointer through the field and the particles part around it, then drift back."
      :code="`<MParticles preset=&quot;stars&quot; color=&quot;secondary&quot; :options=&quot;repulse&quot; class=&quot;h-64 overflow-hidden rounded-xl bg-surface-container&quot; />`"
      :script="`import { MParticles } from '@m3ui-vue/m3ui-vue/particles'

// Particles flee the pointer and drift back
const repulse = {
  particles: { number: { value: 90 }, links: { enable: false }, move: { speed: 0.6 }, size: { value: { min: 2, max: 4 } } },
  interactivity: { events: { onHover: { enable: true, mode: 'repulse' }, onClick: { enable: false } }, modes: { repulse: { distance: 110, duration: 0.6 } } },
}`"
    >
      <MParticles preset="stars" color="secondary" :options="repulse" class="h-64 overflow-hidden rounded-xl bg-surface-container" />
    </ComponentDemo>

    <ComponentDemo
      title="Ball pit"
      description="color takes a list: each ball gets one of primary, secondary and tertiary. Gravity, collisions and bouncing walls do the rest; click to drop more."
      :code="`<MParticles
  preset=&quot;links&quot;
  :color=&quot;['primary', 'secondary', 'tertiary']&quot;
  :options=&quot;balls&quot;
  class=&quot;h-72 overflow-hidden rounded-xl bg-surface-container-low&quot;
/>`"
      :script="`import { MParticles } from '@m3ui-vue/m3ui-vue/particles'

// Balls in the three accent colors, falling, bouncing off each other and the floor; a click drops more
const balls = {
  particles: {
    number: { value: 24 },
    links: { enable: false },
    size: { value: { min: 8, max: 18 } },
    opacity: { value: 1 },
    collisions: { enable: true, mode: 'bounce' },
    move: { speed: 4, gravity: { enable: true, acceleration: 9.8 }, outModes: { default: 'bounce', top: 'none' } },
  },
  interactivity: { events: { onHover: { enable: false }, onClick: { enable: true, mode: 'push' } }, modes: { push: { quantity: 4 } } },
}`"
    >
      <MParticles
        preset="links"
        :color="['primary', 'secondary', 'tertiary']"
        :options="balls"
        class="h-72 overflow-hidden rounded-xl bg-surface-container-low"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Deep space"
      description="The parallax hover mode moves particles by their size, so the big ones feel closer: move the pointer around. Fixed tokens (primary-fixed…) keep the same tone in light and dark, right for a sky that's always night."
      :code="`<MParticles preset=&quot;stars&quot; :color=&quot;['primary-fixed', 'tertiary-fixed', '#ffffff']&quot; :options=&quot;parallax&quot; class=&quot;h-64 overflow-hidden rounded-xl bg-[radial-gradient(ellipse_at_bottom,#1b2440,#05060d)]&quot; />`"
      :script="`import { MParticles } from '@m3ui-vue/m3ui-vue/particles'

// Stars at different depths sliding against the pointer
const parallax = {
  interactivity: { events: { onHover: { enable: true, mode: 'parallax', parallax: { enable: true, force: 40, smooth: 12 } } } },
}`"
    >
      <MParticles preset="stars" :color="['primary-fixed', 'tertiary-fixed', '#ffffff']" :options="parallax" class="h-64 overflow-hidden rounded-xl bg-[radial-gradient(ellipse_at_bottom,#1b2440,#05060d)]" />
    </ComponentDemo>

    <ComponentDemo
      title="useParticles"
      description="The same thing as a composable, for an element you already have: it starts on mount, rebuilds when its options or the theme change, and cleans up on unmount."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div ref=&quot;box&quot; class=&quot;relative h-56 overflow-hidden rounded-xl bg-tertiary-container&quot; />
  <div class=&quot;flex gap-2&quot;>
    <MButton variant=&quot;text&quot; @click=&quot;pause&quot;>Pause</MButton>
    <MButton variant=&quot;text&quot; @click=&quot;play&quot;>Play</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton } from '@m3ui-vue/m3ui-vue'
import { useParticles } from '@m3ui-vue/m3ui-vue/particles'

// The particles on an element of your own
const box = ref<HTMLElement>()
const { pause, play } = useParticles(box, () => ({ preset: 'bubbles', color: 'tertiary' }))`"
    >
      <div class="flex w-full flex-col gap-3">
        <div ref="box" class="relative h-56 overflow-hidden rounded-xl bg-tertiary-container" />
        <div class="flex gap-2">
          <MButton variant="text" @click="pause">Pause</MButton>
          <MButton variant="text" @click="play">Play</MButton>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="particlesProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="particlesSlots" />

    <ComponentPager current="MParticles" />
  </div>
</template>
