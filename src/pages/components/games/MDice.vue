<script setup lang="ts">
import { computed, ref } from 'vue'
import { MDice, MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const pair = ref([3, 4])
const total = computed(() => pair.value.reduce((s, v) => s + v, 0))
const yahtzee = ref<InstanceType<typeof MDice>>()
const five = ref([1, 2, 3, 4, 5])

const props: PropDef[] = [
  { name: 'modelValue', type: 'number[]', description: 'The faces showing (v-model); its length is how many dice there are' },
  { name: 'count', type: 'number', default: '1', description: "How many dice when there's no v-model" },
  { name: 'size', type: 'number', default: '64', description: "A die's edge in px" },
  { name: 'color', type: 'string', default: "'#f7f4ec'", description: 'Body color: an M3 role or any CSS color (ivory by default, with a red single pip like real dice)' },
  { name: 'pipColor', type: 'string', description: "Pip color; unset, the body's on-color" },
  { name: 'duration', type: 'number', default: '1400', description: 'Milliseconds a roll lasts' },
  { name: 'rollOnClick', type: 'boolean', default: 'true', description: 'Tapping the dice rolls them (it is then a button)' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No rolling' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'values: number[]', description: 'The dice landed' },
  { name: 'roll-start', payload: 'values: number[]', description: 'A roll starts, with the values it will land on' },
  { name: 'end', payload: 'values: number[]', description: 'Every die has landed' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDice</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Six-sided dice in 3D that are thrown, bounce twice and settle on their faces, with opposite faces adding up to 7
        like real ones. <code>roll([3, 5])</code> lands on those values; <code>roll()</code> draws them with
        <code>crypto.getRandomValues</code>. The faces are a <code>v-model</code>, and screen readers hear the values and
        their total.
      </p>
    </PageHeader>

    <ComponentDemo title="A Pair" description="Tap the dice." :code="`<div class=&quot;flex w-full flex-col items-center gap-2&quot;>
  <MDice v-model=&quot;pair&quot; />
  <span class=&quot;text-title-medium&quot;>Total: {{ total }}</span>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MDice } from '@m3ui-vue/m3ui-vue'

const pair = ref([3, 4])
const total = computed(() => pair.value.reduce((s, v) => s + v, 0))`">
      <div class="flex w-full flex-col items-center gap-2">
        <MDice v-model="pair" />
        <span class="text-title-medium">Total: {{ total }}</span>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Five Dice, a Role Color, Rolled From Code" description="roll() with no values, or roll([6, 6, 6, 6, 6])." :code="`<div class=&quot;flex w-full flex-col items-center gap-3&quot;>
  <MDice ref=&quot;yahtzee&quot; v-model=&quot;five&quot; :size=&quot;48&quot; color=&quot;primary&quot; :roll-on-click=&quot;false&quot; />
  <div class=&quot;flex gap-2&quot;>
    <MButton icon=&quot;casino&quot; @click=&quot;yahtzee?.roll()&quot;>Roll</MButton>
    <MButton variant=&quot;tonal&quot; @click=&quot;yahtzee?.roll([6, 6, 6, 6, 6])&quot;>Five sixes</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MDice, MButton } from '@m3ui-vue/m3ui-vue'

const yahtzee = ref<InstanceType<typeof MDice>>()
const five = ref([1, 2, 3, 4, 5])`">
      <div class="flex w-full flex-col items-center gap-3">
        <MDice ref="yahtzee" v-model="five" :size="48" color="primary" :roll-on-click="false" />
        <div class="flex gap-2">
          <MButton icon="casino" @click="yahtzee?.roll()">Roll</MButton>
          <MButton variant="tonal" @click="yahtzee?.roll([6, 6, 6, 6, 6])">Five sixes</MButton>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Methods</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code>roll(values?)</code>: rolls and resolves with the values; while a roll runs, returns that roll</li>
    </ul>

    <ComponentPager current="MDice" />
  </div>
</template>
