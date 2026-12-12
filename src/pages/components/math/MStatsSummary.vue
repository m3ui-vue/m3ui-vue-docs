<script setup lang="ts">
import { ref } from 'vue'
import { MStatsSummary } from '@m3ui-vue/m3ui-vue/math'
import { MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// Minutes a table waited for its order, one lunch service
const waits = ref([4, 6, 6, 7, 8, 8, 8, 9, 10, 11, 12, 12, 13, 15, 18, 22, 31])
function another() {
  waits.value = Array.from({ length: 17 }, () => Math.round(4 + Math.random() * 16 + (Math.random() < 0.15 ? 15 : 0)))
}
const tickets = [18.5, 22.0, 24.75, 31.2, 19.9, 45.0, 27.3, 22.0, 38.6, 26.4]

const props: PropDef[] = [
  { name: 'data', type: 'number[]', description: 'The sample; non-finite values are ignored' },
  { name: 'stats', type: 'StatKey[]', default: "['n', 'mean', 'median', 'mode', 'sd', 'min', 'q1', 'q3', 'max']", description: 'Which statistics to show, in order. Also sum, variance, range and iqr' },
  { name: 'variant', type: "'grid' | 'list'", default: "'grid'", description: 'Tiles in a grid that fits the width, or label–value rows' },
  { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Intl.NumberFormat options for the values (the count always shows as a whole number)' },
  { name: 'locale', type: 'string', description: "BCP-47 language for the numbers; defaults to the app's locale" },
  { name: 'labels', type: 'Partial<Record<StatKey, string>>', description: "Your own labels for some statistics ({ sd: 'σ' })" },
]
const slots: SlotDef[] = [
  { name: '#stat', scope: '{ stat, label, value, text }', description: "One statistic, drawn your way: stat is its key (mean, sd…), value the number (or the modes' array), text it formatted" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MStatsSummary</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A sample's summary statistics at a glance: count, mean, median, mode, standard deviation, quartiles, min and
        max, formatted with <code>Intl.NumberFormat</code> in the app's language. Quartiles are computed the way
        spreadsheets do (<code>QUARTILE.INC</code>) and the standard deviation is the sample one (n − 1). From
        <code>/math</code>; the engine is exported too (<code>statsSummary</code>, <code>quantile</code>,
        <code>median</code>, <code>mode</code>…).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Summary Tiles"
      description="Minutes a table waited for its order. The tiles fill the width; a sample with no repeated value says it has no mode."
      :code="`<MStatsSummary :data=&quot;waits&quot; />
<MButton variant=&quot;tonal&quot; icon=&quot;refresh&quot; @click=&quot;another&quot;>Another service</MButton>`"
      :script="`import { ref } from 'vue'
import { MStatsSummary } from '@m3ui-vue/m3ui-vue/math'

const waits = ref([4, 6, 6, 7, 8, 8, 8, 9, 10, 11, 12, 12, 13, 15, 18, 22, 31])`"
    >
      <div class="flex w-full flex-col items-start gap-4">
        <MStatsSummary :data="waits" class="w-full" />
        <MButton variant="tonal" icon="refresh" @click="another">Another service</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Currency, as a List"
      description="format applies to every value but the count; stats picks which ones and in what order."
      :code="`<MStatsSummary
  :data=&quot;tickets&quot;
  variant=&quot;list&quot;
  :stats=&quot;['n', 'sum', 'mean', 'median', 'range', 'sd']&quot;
  :format=&quot;{ style: 'currency', currency: 'EUR' }&quot;
  locale=&quot;de-DE&quot;
  class=&quot;max-w-sm&quot;
/>`"
      :script="`import { MStatsSummary } from '@m3ui-vue/m3ui-vue/math'

const tickets = [18.5, 22.0, 24.75, 31.2, 19.9, 45.0, 27.3, 22.0, 38.6, 26.4]`"
    >
      <MStatsSummary
        :data="tickets"
        variant="list"
        :stats="['n', 'sum', 'mean', 'median', 'range', 'sd']"
        :format="{ style: 'currency', currency: 'EUR' }"
        locale="de-DE"
        class="w-full max-w-sm"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Custom Labels and Slot"
      description="labels renames statistics; #stat draws a value your way."
      :code="`<MStatsSummary :data=&quot;waits&quot; :stats=&quot;['mean', 'sd', 'iqr']&quot; :labels=&quot;{ mean: 'x̄', sd: 'σ' }&quot;>
  <template #stat=&quot;{ text }&quot;>{{ text }} <span class=&quot;text-body-medium text-on-surface-variant&quot;>min</span></template>
</MStatsSummary>`"
    >
      <MStatsSummary :data="waits" :stats="['mean', 'sd', 'iqr']" :labels="{ mean: 'x̄', sd: 'σ' }" class="w-full max-w-md">
        <template #stat="{ text }">{{ text }} <span class="text-body-medium text-on-surface-variant">min</span></template>
      </MStatsSummary>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MStatsSummary" />
  </div>
</template>
