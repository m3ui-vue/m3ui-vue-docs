<script setup lang="ts">
import { ref } from 'vue'
import { MBetChip } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const values = [1, 5, 25, 100, 500, 1000, 5000]
const chosen = ref(25)

const props: PropDef[] = [
  { name: 'value', type: 'number', description: "The chip's value (its accessible name, and its color unless color is set)" },
  { name: 'color', type: 'string', description: 'An M3 role or any CSS color; unset, by denomination: 1 white, 5 red, 25 green, 100 black, 500 purple, 1000 orange, 5000 gray-blue' },
  { name: 'size', type: 'number', default: '48', description: 'Diameter in px' },
  { name: 'stack', type: 'number', default: '1', description: 'Chips piled up (up to 12 drawn)' },
  { name: 'selected', type: 'boolean', default: 'false', description: 'Lifted, with a primary ring' },
  { name: 'clickable', type: 'boolean', default: 'false', description: 'A button (also when it has a click listener)' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Dimmed and not clickable' },
  { name: 'text', type: 'string', description: 'Text on the chip; unset, the value in compact form for the locale (1K, 2,5 mil…)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MBetChip</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A casino chip with its value, colored by denomination like most casinos, or by a role or color of yours. Pile
        them with <code>stack</code>; as buttons with <code>selected</code> they make the rack where the player picks
        what one tap bets on MRouletteTable.
      </p>
    </PageHeader>

    <ComponentDemo title="Chip Rack" description="Pick the value to bet." :code="`<div class=&quot;flex w-full flex-col items-center gap-3&quot;>
  <div role=&quot;radiogroup&quot; aria-label=&quot;Chip value&quot; class=&quot;flex flex-wrap justify-center gap-2 pt-2&quot;>
    <MBetChip v-for=&quot;v in values&quot; :key=&quot;v&quot; :value=&quot;v&quot; :selected=&quot;chosen === v&quot; @click=&quot;chosen = v&quot; />
  </div>
  <span class=&quot;text-body-medium&quot;>Betting {{ chosen }} per tap</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MBetChip } from '@m3ui-vue/m3ui-vue'

const values = [1, 5, 25, 100, 500, 1000, 5000]
const chosen = ref(25)`">
      <div class="flex w-full flex-col items-center gap-3">
        <div role="radiogroup" aria-label="Chip value" class="flex flex-wrap justify-center gap-2 pt-2">
          <MBetChip v-for="v in values" :key="v" :value="v" :selected="chosen === v" @click="chosen = v" />
        </div>
        <span class="text-body-medium">Betting {{ chosen }} per tap</span>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Stacks, Colors and Text" :code="`<div class=&quot;flex w-full items-end justify-center gap-4&quot;>
  <MBetChip :value=&quot;25&quot; :stack=&quot;3&quot; />
  <MBetChip :value=&quot;100&quot; :stack=&quot;6&quot; />
  <MBetChip :value=&quot;1500&quot; :stack=&quot;10&quot; color=&quot;tertiary&quot; />
  <MBetChip :value=&quot;10&quot; text=&quot;VIP&quot; color=&quot;#00695c&quot; :size=&quot;64&quot; />
</div>`"
      :script="`import { MBetChip } from '@m3ui-vue/m3ui-vue'`">
      <div class="flex w-full items-end justify-center gap-4">
        <MBetChip :value="25" :stack="3" />
        <MBetChip :value="100" :stack="6" />
        <MBetChip :value="1500" :stack="10" color="tertiary" />
        <MBetChip :value="10" text="VIP" color="#00695c" :size="64" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code>click</code>: a clickable chip was pressed</li>
    </ul>

    <ComponentPager current="MBetChip" />
  </div>
</template>
