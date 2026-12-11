<script setup lang="ts">
import { onBeforeUnmount, ref, shallowRef } from 'vue'
import { MButton, MCard, MIcon, MScheme, MCheckbox, useConfetti } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const { fire } = useConfetti()

// A rain that lasts, or keeps going until it's stopped
const stopRain = shallowRef<(() => void) | null>(null)
function toggleRain() {
  if (stopRain.value) {
    stopRain.value()
    stopRain.value = null
  } else {
    stopRain.value = fire({ from: 'top', count: 60, duration: Infinity })
  }
}
onBeforeUnmount(() => stopRain.value?.())

// A checklist: finishing it celebrates from the card
const tasks = ref([
  { label: 'Water the plants', done: true },
  { label: 'Reply to Ana', done: true },
  { label: 'Book the dentist', done: false },
])
const card = ref<InstanceType<typeof MCard>>()
function toggle(i: number, value: boolean) {
  tasks.value[i]!.done = value
  if (tasks.value.every((t) => t.done)) fire(card.value?.$el as Element, { count: 120 })
}

const types: TypeDef[] = [
  {
    name: 'useConfetti()',
    description: 'Returns fire(). fireConfetti(origin?, options?) is the same as a plain function, outside components',
    fields: [
      { name: 'fire(origin?, options?)', type: '(origin?: MouseEvent | Element | { x, y } | ConfettiOptions, options?: ConfettiOptions) => StopConfetti', required: true, description: 'Returns a function that stops a confetti with a duration early. Bursts from the pointer of a click (from the element for a keyboard click), from an element\'s center, or from a point in viewport pixels; with only options (or nothing), from the lower middle of the screen. The colors are read from the origin, so a burst inside an MScheme takes its scheme' },
    ],
  },
  {
    name: 'ConfettiOptions',
    fields: [
      { name: 'count', type: 'number', description: 'How many pieces (80; 160 for from: \'top\')' },
      { name: 'shapes', type: 'ShapeName[]', description: 'MShape\'s shape names to pick from (Cookie4Sided, Sunny, Heart, Clover4Leaf…)' },
      { name: 'colors', type: 'string[]', description: 'Any CSS colors. Default: primary, secondary, tertiary and their containers, read at the origin' },
      { name: 'from', type: "'point' | 'top'", description: 'Burst from a point (default) or rain from the top of the screen' },
      { name: 'angle', type: 'number', description: 'Burst angle in degrees, 0 = up' },
      { name: 'spread', type: 'number', description: 'Cone the pieces leave in, in degrees (70)' },
      { name: 'velocity', type: 'number', description: 'Launch speed in px/s (950)' },
      { name: 'size', type: 'number', description: 'Piece size in px (14)' },
      { name: 'duration', type: 'number', description: 'Keep it going for this long, in ms: a rain that keeps falling (from: \'top\') or a fountain from the point, count then being pieces per second. Infinity runs until the returned stop(). Unset: one burst' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useConfetti</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A burst of confetti made of Material 3's expressive shapes, in your theme's colors, for the end of a flow: an
        order placed, a goal met, a list done. It draws on one canvas over the page that ignores clicks and screen
        readers and goes away when the last piece lands, and it does nothing when the system asks for reduced motion.
      </p>
    </PageHeader>

    <ComponentDemo
      title="From a Click"
      description="Pass the click event and the pieces fly from the pointer, in the theme's colors."
      :code="`<MButton size=&quot;md&quot; icon=&quot;celebration&quot; @click=&quot;fire($event)&quot;>Celebrate</MButton>`"
      :script="`import { MButton, useConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()`"
    >
      <MButton size="md" icon="celebration" @click="fire($event)">Celebrate</MButton>
    </ComponentDemo>

    <ComponentDemo
      title="When Something Is Done"
      description="Tick the last task: the burst comes from the card's center."
      :code="`<MCard ref=&quot;card&quot; variant=&quot;outlined&quot; class=&quot;w-full max-w-sm p-4&quot;>
  <p class=&quot;mb-2 text-title-medium&quot;>Today</p>
  <label v-for=&quot;(task, i) in tasks&quot; :key=&quot;task.label&quot; class=&quot;flex cursor-pointer items-center gap-3 py-1&quot;>
    <MCheckbox :model-value=&quot;task.done&quot; @update:model-value=&quot;(v: boolean) => toggle(i, v)&quot; />
    <span class=&quot;text-body-large&quot; :class=&quot;task.done && 'text-on-surface-variant line-through'&quot;>{{ task.label }}</span>
  </label>
</MCard>`"
      :script="`import { ref } from 'vue'
import { MCard, MCheckbox, useConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()

// Finishing the checklist celebrates from the card's center
const tasks = ref([
  { label: 'Water the plants', done: true },
  { label: 'Reply to Ana', done: true },
  { label: 'Book the dentist', done: false },
])
const card = ref<InstanceType<typeof MCard>>()
function toggle(i: number, value: boolean) {
  tasks.value[i]!.done = value
  if (tasks.value.every((t) => t.done)) fire(card.value?.$el as Element, { count: 120 })
}`"
    >
      <MCard ref="card" variant="outlined" class="w-full max-w-sm p-4">
        <p class="mb-2 text-title-medium">Today</p>
        <label v-for="(task, i) in tasks" :key="task.label" class="flex cursor-pointer items-center gap-3 py-1">
          <MCheckbox :model-value="task.done" @update:model-value="(v: boolean) => toggle(i, v)" />
          <span class="text-body-large" :class="task.done && 'text-on-surface-variant line-through'">{{ task.label }}</span>
        </label>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="In a Scheme's Colors"
      description="The colors are read where the burst starts: inside an MScheme, they're its scheme's."
      :code="`<div class=&quot;flex flex-wrap justify-center gap-3&quot;>
  <MScheme v-for=&quot;seed in ['#c8432b', '#e5b92c', '#3b8a5a', '#3b4ca0']&quot; :key=&quot;seed&quot; :seed=&quot;seed&quot; variant=&quot;content&quot;>
    <MButton icon=&quot;check&quot; @click=&quot;fire($event)&quot;>Order placed</MButton>
  </MScheme>
</div>`"
      :script="`import { MButton, MScheme, useConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()`"
    >
      <div class="flex flex-wrap justify-center gap-3">
        <MScheme v-for="seed in ['#c8432b', '#e5b92c', '#3b8a5a', '#3b4ca0']" :key="seed" :seed="seed" variant="content">
          <MButton icon="check" @click="fire($event)">Order placed</MButton>
        </MScheme>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Shapes and Rain"
      description="Pick the shapes, or let it rain from the top of the screen."
      :code="`<div class=&quot;flex flex-wrap justify-center gap-3&quot;>
  <MButton variant=&quot;tonal&quot; @click=&quot;fire($event, { shapes: ['Heart'], colors: ['#e91e63', '#ff80ab', '#f8bbd0'], count: 50 })&quot;>
    <MIcon name=&quot;favorite&quot; filled :size=&quot;18&quot; /> Love it
  </MButton>
  <MButton variant=&quot;tonal&quot; @click=&quot;fire($event, { shapes: ['Sunny', 'SoftBurst'], spread: 120, velocity: 700 })&quot;>Sunny burst</MButton>
  <MButton icon=&quot;water_drop&quot; @click=&quot;fire({ from: 'top' })&quot;>Let it rain</MButton>
</div>`"
      :script="`import { MButton, MIcon, useConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()`"
    >
      <div class="flex flex-wrap justify-center gap-3">
        <MButton variant="tonal" @click="fire($event, { shapes: ['Heart'], colors: ['#e91e63', '#ff80ab', '#f8bbd0'], count: 50 })">
          <MIcon name="favorite" filled :size="18" /> Love it
        </MButton>
        <MButton variant="tonal" @click="fire($event, { shapes: ['Sunny', 'SoftBurst'], spread: 120, velocity: 700 })">Sunny burst</MButton>
        <MButton icon="water_drop" @click="fire({ from: 'top' })">Let it rain</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A Rain That Lasts"
      description="With duration it keeps raining for that long, count being pieces per second; the last ones finish falling after it ends. Infinity rains until you call the function fire() returns. From a point, it's a fountain."
      :code="`<div class=&quot;flex flex-wrap justify-center gap-3&quot;>
  <MButton variant=&quot;tonal&quot; icon=&quot;timer&quot; @click=&quot;fire({ from: 'top', duration: 5000 })&quot;>Rain for 5 seconds</MButton>
  <MButton :icon=&quot;stopRain ? 'stop' : 'water_drop'&quot; @click=&quot;toggleRain&quot;>{{ stopRain ? 'Stop the rain' : 'Rain until stopped' }}</MButton>
  <MButton variant=&quot;tonal&quot; icon=&quot;celebration&quot; @click=&quot;fire($event, { duration: 2000, count: 40, velocity: 800, spread: 30 })&quot;>Fountain</MButton>
</div>`"
      :script="`import { onBeforeUnmount, shallowRef } from 'vue'
import { MButton, useConfetti } from '@m3ui-vue/m3ui-vue'

const { fire } = useConfetti()

// fire() returns a function that stops a rain that lasts
const stopRain = shallowRef<(() => void) | null>(null)
function toggleRain() {
  if (stopRain.value) {
    stopRain.value()
    stopRain.value = null
  } else {
    stopRain.value = fire({ from: 'top', count: 60, duration: Infinity })
  }
}
onBeforeUnmount(() => stopRain.value?.())`"
    >
      <div class="flex flex-wrap justify-center gap-3">
        <MButton variant="tonal" icon="timer" @click="fire({ from: 'top', duration: 5000 })">Rain for 5 seconds</MButton>
        <MButton :icon="stopRain ? 'stop' : 'water_drop'" @click="toggleRain">{{ stopRain ? 'Stop the rain' : 'Rain until stopped' }}</MButton>
        <MButton variant="tonal" icon="celebration" @click="fire($event, { duration: 2000, count: 40, velocity: 800, spread: 30 })">Fountain</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <ComponentPager current="useConfetti" />
  </div>
</template>
