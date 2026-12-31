<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MSlider, MStatStrip, MStatStripItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const visits = ref(1170)
const loading = ref(false)
function refresh() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    visits.value = Math.round(900 + Math.random() * 900)
  }, 900)
}
const filter = ref('running')
const width = ref(100)

const stripProps: PropDef[] = [
  { name: 'minItemWidth', type: 'number', default: '176', description: 'The narrowest a piece gets before the strip takes fewer columns, px' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Placeholders in every piece' },
  { name: 'label', type: 'string', description: "The strip's name for screen readers" },
]
const itemProps: PropDef[] = [
  { name: 'value', type: 'string | number', description: 'The amount; text is shown as it is' },
  { name: 'label', type: 'string', description: 'What it is' },
  { name: 'sub', type: 'string', description: 'A little more, after the label ("of 12")' },
  { name: 'icon', type: 'string', description: 'Material Symbol' },
  { name: 'shape', type: 'ShapeName', default: "'Cookie7Sided'", description: "The icon's shape" },
  { name: 'activeShape', type: 'ShapeName | false', default: "'Sunny'", description: 'The shape it morphs into under the pointer and while selected; false keeps it still' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info' | 'neutral'", default: "'primary'", description: "The icon's color role" },
  { name: 'to', type: 'string | RouteLocation', description: 'Makes it a link' },
  { name: 'selected', type: 'boolean', default: 'false', description: 'Highlighted: the number a filter or a chart below is showing' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No clicks' },
  { name: 'animated', type: 'boolean', default: 'true', description: 'A numeric value rolls in from 0 and to each new value' },
  { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Format of a numeric value (currency, percent, compact…)' },
  { name: 'locale', type: 'string', description: "BCP-47 language for the value; default the app's" },
  { name: 'loading', type: 'boolean', default: 'false', description: 'A placeholder instead of the value' },
]
const itemEvents: EventDef[] = [{ name: 'click', payload: 'MouseEvent', description: 'It was clicked; listening makes it a button' }]
const itemSlots: SlotDef[] = [
  { name: '#value', scope: '{ value }', description: 'The value, drawn your way' },
  { name: '#trailing', description: 'At the end (a sparkline, a badge)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MStatStrip</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A few numbers in one low, connected strip: large corners outside, small ones between the pieces. It rearranges by
        its own width, down to two columns. For the one number a screen is about, see
        <router-link to="/components/data-display/mherostat">MHeroStat</router-link>. Not an M3 component: it follows the
        connected button group's corners.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Basic"
      description="Values roll to each new one. loading puts a placeholder in every piece, or in one."
      :code="`<MStatStrip label=&quot;Traffic today&quot; :loading=&quot;loading&quot; class=&quot;w-full&quot;>
  <MStatStripItem icon=&quot;visibility&quot; :value=&quot;visits&quot; label=&quot;Visits&quot; sub=&quot;last hour&quot; />
  <MStatStripItem icon=&quot;speed&quot; shape=&quot;Gem&quot; color=&quot;tertiary&quot; value=&quot;84 ms&quot; label=&quot;Response&quot; />
  <MStatStripItem icon=&quot;error&quot; shape=&quot;Pentagon&quot; color=&quot;error&quot; :value=&quot;0.012&quot; label=&quot;Errors&quot;
    :format=&quot;{ style: 'percent', maximumFractionDigits: 1 }&quot; />
  <MStatStripItem icon=&quot;dns&quot; shape=&quot;Clover4Leaf&quot; color=&quot;success&quot; :value=&quot;11&quot; label=&quot;Servers&quot; sub=&quot;of 12&quot; />
</MStatStrip>
<MButton variant=&quot;tonal&quot; icon=&quot;refresh&quot; @click=&quot;refresh&quot;>Refresh</MButton>`"
      :script="`import { ref } from 'vue'
import { MButton, MStatStrip, MStatStripItem } from '@m3ui-vue/m3ui-vue'

const visits = ref(1170)
const loading = ref(false)
function refresh() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    visits.value = Math.round(900 + Math.random() * 900)
  }, 900)
}`"
    >
      <div class="flex w-full flex-col items-start gap-4">
        <MStatStrip label="Traffic today" :loading="loading" class="w-full">
          <MStatStripItem icon="visibility" :value="visits" label="Visits" sub="last hour" />
          <MStatStripItem icon="speed" shape="Gem" color="tertiary" value="84 ms" label="Response" />
          <MStatStripItem icon="error" shape="Pentagon" color="error" :value="0.012" label="Errors" :format="{ style: 'percent', maximumFractionDigits: 1 }" />
          <MStatStripItem icon="dns" shape="Clover4Leaf" color="success" :value="11" label="Servers" sub="of 12" />
        </MStatStrip>
        <MButton variant="tonal" icon="refresh" @click="refresh">Refresh</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Pieces to Press"
      description="With a click listener (or a to) a piece is a button (or a link): its icon morphs on hover and its corners round while pressed or selected. Drag the slider to change the strip's width."
      :code="`<MSlider v-model=&quot;width&quot; :min=&quot;40&quot; :max=&quot;100&quot; aria-label=&quot;Width&quot; />
<MStatStrip label=&quot;Apps&quot; :style=&quot;{ width: width + '%' }&quot;>
  <MStatStripItem icon=&quot;check_circle&quot; color=&quot;success&quot; :value=&quot;42&quot; label=&quot;Running&quot; :selected=&quot;filter === 'running'&quot; @click=&quot;filter = 'running'&quot; />
  <MStatStripItem icon=&quot;hourglass_top&quot; shape=&quot;Pill&quot; color=&quot;warning&quot; :value=&quot;3&quot; label=&quot;Deploying&quot; :selected=&quot;filter === 'deploying'&quot; @click=&quot;filter = 'deploying'&quot; />
  <MStatStripItem icon=&quot;stop_circle&quot; shape=&quot;Pentagon&quot; color=&quot;error&quot; :value=&quot;1&quot; label=&quot;Down&quot; :selected=&quot;filter === 'down'&quot; @click=&quot;filter = 'down'&quot; />
</MStatStrip>`"
      :script="`import { ref } from 'vue'
import { MSlider, MStatStrip, MStatStripItem } from '@m3ui-vue/m3ui-vue'

const filter = ref('running')
const width = ref(100)`"
    >
      <div class="flex w-full flex-col gap-4">
        <MSlider v-model="width" :min="40" :max="100" aria-label="Width" class="max-w-xs" />
        <MStatStrip label="Apps" :style="{ width: width + '%' }">
          <MStatStripItem icon="check_circle" color="success" :value="42" label="Running" :selected="filter === 'running'" @click="filter = 'running'" />
          <MStatStripItem icon="hourglass_top" shape="Pill" color="warning" :value="3" label="Deploying" :selected="filter === 'deploying'" @click="filter = 'deploying'" />
          <MStatStripItem icon="stop_circle" shape="Pentagon" color="error" :value="1" label="Down" :selected="filter === 'down'" @click="filter = 'down'" />
        </MStatStrip>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">MStatStrip props</h3>
    <PropsTable :props="stripProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">MStatStripItem props</h3>
    <PropsTable :props="itemProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">MStatStripItem events</h3>
    <EventsTable :events="itemEvents" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">MStatStripItem slots</h3>
    <SlotsTable :slots="itemSlots" />
    <ComponentPager current="MStatStrip" />
  </div>
</template>
