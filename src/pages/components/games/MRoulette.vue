<script setup lang="ts">
import { ref } from 'vue'
import { MRoulette, MButton, MSegmentedButton, MChip, rouletteColor } from '@m3ui-vue/m3ui-vue'
import type { RouletteNumber } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const wheel = ref<InstanceType<typeof MRoulette>>()
const variant = ref<'european' | 'american'>('european')
const history = ref<RouletteNumber[]>([])
const spinning = ref(false)
async function spin() {
  spinning.value = true
  const n = await wheel.value!.spin()
  history.value = [n, ...history.value].slice(0, 10)
  spinning.value = false
}

const fixed = ref<InstanceType<typeof MRoulette>>()

const props: PropDef[] = [
  { name: 'variant', type: "'european' | 'american'", default: "'european'", description: 'Single zero (37 pockets) or double zero (38), in the real pocket order' },
  { name: 'size', type: 'number', description: 'Diameter in px; unset, 320px or the width a class gives it' },
  { name: 'duration', type: 'number', default: '7000', description: 'Milliseconds from the throw until the ball rests' },
  { name: 'colors', type: "Partial<Record<'red' | 'black' | 'green', string>>", description: 'Pocket colors; casino red, black and green by default' },
  { name: 'highlightResult', type: 'boolean', default: 'true', description: 'Keep the last number outlined on the wheel' },
  { name: 'label', type: 'string', description: "Accessible name (defaults to the locale's)" },
]
const events: EventDef[] = [
  { name: 'spin-start', payload: 'number: RouletteNumber', description: 'The ball is thrown, with the pocket it will land in' },
  { name: 'end', payload: "number: RouletteNumber, color: 'red' | 'black' | 'green'", description: 'The ball is at rest' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MRoulette</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A roulette wheel, European or American, with the pockets in the real order. The wheel turns one way and the ball
        the other; the ball drops off the track, bounces on the frets, lands in its pocket and rides it while the wheel
        slows down. <code>spin(number)</code> lands it where you say (from your server for real bets);
        <code>spin()</code> draws a pocket with <code>crypto.getRandomValues</code>. Pair it with MRouletteTable and
        <code>settleRoulette()</code>.
      </p>
    </PageHeader>

    <ComponentDemo title="Wheel and History" description="Switch variants; the last ten numbers show below." :code="`<div class=&quot;flex w-full flex-col items-center gap-4&quot;>
  <MSegmentedButton
    v-model=&quot;variant&quot;
    :options=&quot;[{ value: 'european', label: 'European', disabled: spinning }, { value: 'american', label: 'American', disabled: spinning }]&quot;
  />
  <MRoulette ref=&quot;wheel&quot; :variant=&quot;variant&quot; />
  <MButton icon=&quot;casino&quot; :disabled=&quot;spinning&quot; @click=&quot;spin&quot;>Spin</MButton>
  <div class=&quot;flex flex-wrap justify-center gap-1.5&quot;>
    <span
      v-for=&quot;(n, i) in history&quot;
      :key=&quot;i&quot;
      class=&quot;flex size-8 items-center justify-center rounded-full text-label-large font-medium text-white&quot;
      :style=&quot;{ background: { red: '#c62828', black: '#212121', green: '#1b7a3d' }[rouletteColor(n)] }&quot;
    >{{ n }}</span>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MRoulette, MButton, MSegmentedButton, rouletteColor } from '@m3ui-vue/m3ui-vue'
import type { RouletteNumber } from '@m3ui-vue/m3ui-vue'

const wheel = ref<InstanceType<typeof MRoulette>>()
const variant = ref<'european' | 'american'>('european')
const history = ref<RouletteNumber[]>([])
const spinning = ref(false)
async function spin() {
  spinning.value = true
  const n = await wheel.value!.spin()
  history.value = [n, ...history.value].slice(0, 10)
  spinning.value = false
}`">
      <div class="flex w-full flex-col items-center gap-4">
        <MSegmentedButton
          v-model="variant"
          :options="[{ value: 'european', label: 'European', disabled: spinning }, { value: 'american', label: 'American', disabled: spinning }]"
        />
        <MRoulette ref="wheel" :variant="variant" />
        <MButton icon="casino" :disabled="spinning" @click="spin">Spin</MButton>
        <div class="flex flex-wrap justify-center gap-1.5">
          <span
            v-for="(n, i) in history"
            :key="i"
            class="flex size-8 items-center justify-center rounded-full text-label-large font-medium text-white"
            :style="{ background: { red: '#c62828', black: '#212121', green: '#1b7a3d' }[rouletteColor(n)] }"
          >{{ n }}</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="A Number You Choose, Theme Colors" description="spin(17) always lands on 17. Pockets in the palette's error and tertiary." :code="`<div class=&quot;flex w-full flex-col items-center gap-4&quot;>
  <MRoulette ref=&quot;fixed&quot; :size=&quot;240&quot; :colors=&quot;{ red: 'var(--color-error)', green: 'var(--color-tertiary)' }&quot; />
  <div class=&quot;flex gap-2&quot;>
    <MButton variant=&quot;tonal&quot; @click=&quot;fixed?.spin(17)&quot;>Land on 17</MButton>
    <MButton variant=&quot;text&quot; @click=&quot;fixed?.reset()&quot;>Reset</MButton>
  </div>
  <MChip icon=&quot;hearing&quot;>Screen readers hear “17 Black”</MChip>
</div>`"
      :script="`import { ref } from 'vue'
import { MRoulette, MButton, MChip } from '@m3ui-vue/m3ui-vue'

const fixed = ref<InstanceType<typeof MRoulette>>()`">
      <div class="flex w-full flex-col items-center gap-4">
        <MRoulette ref="fixed" :size="240" :colors="{ red: 'var(--color-error)', green: 'var(--color-tertiary)' }" />
        <div class="flex gap-2">
          <MButton variant="tonal" @click="fixed?.spin(17)">Land on 17</MButton>
          <MButton variant="text" @click="fixed?.reset()">Reset</MButton>
        </div>
        <MChip icon="hearing">Screen readers hear “17 Black”</MChip>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Odds and Fairness</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li>Without a number, <code>spin()</code> draws every pocket with the same chance, as a fair wheel does: the house edge comes from the payouts (<code>settleRoulette()</code> pays 35 to 1 on 37 or 38 pockets), not from the wheel.</li>
      <li><b>Real money:</b> draw the result on your server (with a certified random number generator where the law asks for one) and pass it to the component, which only shows it. Nothing drawn in the browser can be trusted for a bet.</li>
    </ul>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots and Methods</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code>#center</code>: content over the wheel's center</li>
      <li><code>spin(number?)</code>: throws the ball and resolves with the number at rest</li>
      <li><code>reset()</code>: ball back on the track, no number marked</li>
      <li>Rules exported for both client and server: <code>EUROPEAN_WHEEL</code>, <code>AMERICAN_WHEEL</code>, <code>rouletteColor(n)</code>, <code>RED_NUMBERS</code></li>
    </ul>

    <ComponentPager current="MRoulette" />
  </div>
</template>
