<script setup lang="ts">
import { ref } from 'vue'
import { MMarquee, MCard, MIcon, MAvatar, MChip, MSlider } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const logos = [
  { icon: 'deployed_code', name: 'Cubeworks' },
  { icon: 'rocket_launch', name: 'Liftoff' },
  { icon: 'eco', name: 'Greenleaf' },
  { icon: 'bolt', name: 'Voltage' },
  { icon: 'diamond', name: 'Facet' },
  { icon: 'waves', name: 'Tideline' },
  { icon: 'forest', name: 'Timber' },
  { icon: 'token', name: 'Hexa' },
]

const tickers = [
  { sym: 'ACME', price: 182.34, change: 1.82 },
  { sym: 'GLBX', price: 47.1, change: -0.64 },
  { sym: 'NOVA', price: 912.5, change: 4.11 },
  { sym: 'ORBT', price: 23.87, change: -2.3 },
  { sym: 'PIXL', price: 301.02, change: 0.37 },
  { sym: 'QNTM', price: 66.45, change: 1.05 },
  { sym: 'RIVR', price: 12.9, change: -0.12 },
]

const reviews = [
  { name: 'Maya R.', text: 'Set up our design system in an afternoon. The springs feel right.', stars: 5 },
  { name: 'Daniel K.', text: 'Finally a Material 3 kit that plays well with Tailwind.', stars: 5 },
  { name: 'Priya S.', text: 'RTL worked out of the box for our Arabic launch.', stars: 4 },
  { name: 'Tom W.', text: 'The docs demos are the best way to learn the components.', stars: 5 },
  { name: 'Lena M.', text: 'Dark mode and 40 palettes, without writing a single token.', stars: 5 },
]

const headlines = [
  'Build 2.1 is rolling out to all regions',
  'Incident resolved: elevated latency in eu-west',
  'New: deploy previews for every pull request',
  'Scheduled maintenance Sunday 02:00 UTC',
]

const speed = ref(40)
const paused = ref(false)

const props: PropDef[] = [
  { name: 'direction', type: "'start' | 'end' | 'up' | 'down'", default: "'start'", description: 'Where the content moves: toward the reading direction\'s start (left in LTR, right in RTL), its end, up or down. Vertical needs a height on the marquee' },
  { name: 'speed', type: 'number', default: '40', description: 'Speed in px per second' },
  { name: 'gap', type: 'number', default: '32', description: 'Space between items, and between one copy and the next (px)' },
  { name: 'pauseOnHover', type: 'boolean', default: 'true', description: 'Stop while the mouse is over it' },
  { name: 'pauseOnFocus', type: 'boolean', default: 'true', description: 'Stop while something inside has keyboard focus' },
  { name: 'paused', type: 'boolean', default: 'false', description: 'Stopped (v-model:paused, also toggled by the pause button)' },
  { name: 'fade', type: 'boolean | string', default: 'true', description: 'Fade the content out toward both edges; a CSS length sets how far in (default 48px)' },
  { name: 'pauseButton', type: 'boolean', default: 'false', description: 'Show a small pause / play button at the end, so anyone can stop the motion (WCAG 2.2.2)' },
  { name: 'label', type: 'string', default: "'Scrolling content'", description: 'Accessible name of the region' },
]
const slots: SlotDef[] = [
  { name: 'default', description: 'The items, repeated end to end. Every copy after the first is hidden from assistive tech and inert, so links and buttons are reachable once' },
]
const events: EventDef[] = [
  { name: 'update:paused', payload: 'boolean', description: 'The pause button was pressed (or pause() / play() called)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMarquee</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An endless ticker for logo walls, stock prices, status headlines or review cards. The content is repeated
        just enough to fill the box and the strip moves by exactly one copy per loop, so there's no seam and no jump.
        It plays as a Web Animation that the compositor runs (no JavaScript per frame), pauses while hovered or focused,
        fades at the edges, and stops entirely, turning into a plain scrollable strip, when the user asks for reduced
        motion. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Logo wall"
      description="Hover to pause. The speed slider retargets the loop without a jump."
      :code="`<MMarquee :speed=&quot;speed&quot; :gap=&quot;48&quot;>
  <div v-for=&quot;l in logos&quot; :key=&quot;l.name&quot; class=&quot;flex items-center gap-2 text-title-large text-on-surface-variant&quot;>
    <MIcon :name=&quot;l.icon&quot; :size=&quot;28&quot; />{{ l.name }}
  </div>
</MMarquee>`"
    >
      <div class="flex w-full flex-col gap-4">
        <MMarquee :speed="speed" :gap="48" class="py-2">
          <div v-for="l in logos" :key="l.name" class="flex items-center gap-2 text-title-large font-medium text-on-surface-variant">
            <MIcon :name="l.icon" :size="28" />{{ l.name }}
          </div>
        </MMarquee>
        <div class="flex items-center gap-3 px-2 text-label-large text-on-surface-variant">
          Speed <MSlider v-model="speed" :min="10" :max="200" class="max-w-xs flex-1" /> {{ speed }} px/s
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Stock ticker"
      description="A dense strip running toward the end edge, with a pause button for anyone who wants it still."
      :code="`<MMarquee v-model:paused=&quot;paused&quot; direction=&quot;end&quot; :speed=&quot;60&quot; :gap=&quot;24&quot; pause-button fade=&quot;24px&quot;>
  <span v-for=&quot;t in tickers&quot; :key=&quot;t.sym&quot; class=&quot;flex items-center gap-2 font-mono text-label-large&quot;>
    <b>{{ t.sym }}</b> {{ t.price.toFixed(2) }}
    <span :class=&quot;t.change >= 0 ? 'text-success' : 'text-error'&quot;>{{ t.change >= 0 ? '▲' : '▼' }} {{ Math.abs(t.change).toFixed(2) }}%</span>
  </span>
</MMarquee>`"
    >
      <div class="w-full rounded-lg bg-surface-container-high px-2 py-1">
        <MMarquee v-model:paused="paused" direction="end" :speed="60" :gap="24" pause-button fade="24px">
          <span v-for="t in tickers" :key="t.sym" class="flex items-center gap-2 font-mono text-label-large text-on-surface">
            <b>{{ t.sym }}</b> {{ t.price.toFixed(2) }}
            <span :class="t.change >= 0 ? 'text-success' : 'text-error'">{{ t.change >= 0 ? '▲' : '▼' }} {{ Math.abs(t.change).toFixed(2) }}%</span>
          </span>
        </MMarquee>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Review cards, two rows"
      description="Cards with real content; the second row runs the other way, slower. Tab into it: focus pauses the row."
      :code="`<MMarquee :gap=&quot;16&quot; :speed=&quot;30&quot;>
  <MCard v-for=&quot;r in reviews&quot; :key=&quot;r.name&quot; variant=&quot;outlined&quot; class=&quot;w-72 p-4&quot;>…</MCard>
</MMarquee>
<MMarquee direction=&quot;end&quot; :gap=&quot;16&quot; :speed=&quot;22&quot;>…</MMarquee>`"
    >
      <div class="flex w-full flex-col gap-4">
        <MMarquee v-for="row in 2" :key="row" :direction="row === 1 ? 'start' : 'end'" :gap="16" :speed="row === 1 ? 30 : 22">
          <MCard v-for="r in (row === 1 ? reviews : [...reviews].reverse())" :key="r.name" variant="outlined" class="flex w-72 flex-col gap-2 p-4">
            <div class="flex items-center gap-2">
              <MAvatar :name="r.name" :size="32" />
              <span class="text-title-small">{{ r.name }}</span>
              <span class="ms-auto text-label-medium text-tertiary">{{ '★'.repeat(r.stars) }}</span>
            </div>
            <p class="text-body-medium text-on-surface-variant">{{ r.text }}</p>
          </MCard>
        </MMarquee>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical status feed"
      description="direction=&quot;up&quot; in a box with a height: a status board that keeps rolling."
      :code="`<MMarquee direction=&quot;up&quot; :speed=&quot;24&quot; :gap=&quot;12&quot; class=&quot;h-48&quot;>
  <MChip v-for=&quot;h in headlines&quot; :key=&quot;h&quot; icon=&quot;campaign&quot;>{{ h }}</MChip>
</MMarquee>`"
    >
      <MMarquee direction="up" :speed="24" :gap="12" class="h-48 w-full max-w-md">
        <MChip v-for="h in headlines" :key="h" icon="campaign" class="self-start">{{ h }}</MChip>
      </MMarquee>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <ComponentPager current="MMarquee" />
  </div>
</template>
