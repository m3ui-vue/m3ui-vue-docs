<script setup lang="ts">
import { computed, ref } from 'vue'
import { MChip, MSlider, createFormatter } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const langs = [
  { id: 'en', label: 'English' }, { id: 'es', label: 'Español' }, { id: 'fr', label: 'Français' },
  { id: 'de', label: 'Deutsch' }, { id: 'pt-BR', label: 'Português' }, { id: 'ja', label: '日本語' },
  { id: 'ar', label: 'العربية' }, { id: 'hi', label: 'हिन्दी' },
]
const lang = ref('es')
// One slider drives every value, so the same number shows in every shape
const scale = ref(40)
const f = computed(() => createFormatter(lang.value))
const n = computed(() => Math.round(1.18 ** scale.value * 10) / 10)
const when = computed(() => Date.now() - (scale.value - 30) * 3_600_000 * 2)

const rows = computed(() => {
  const v = n.value
  const x = f.value
  return [
    { call: `number(${v})`, out: x.number(v) },
    { call: `money(${v}, 'ARS')`, out: x.money(v, 'ARS') },
    { call: `money(${v}, 'EUR', { trimZeros: true })`, out: x.money(Math.round(v), 'EUR', { trimZeros: true }) },
    { call: `percent(${(scale.value / 100).toFixed(2)})`, out: x.percent(scale.value / 100) },
    { call: `compact(${v})`, out: x.compact(v) },
    { call: `compact(${v}, { display: 'long' })`, out: x.compact(v, { display: 'long' }) },
    { call: `bytes(${v})`, out: x.bytes(v) },
    { call: `unit(${scale.value}, 'kilometer-per-hour')`, out: x.unit(scale.value, 'kilometer-per-hour') },
    { call: `unit(${scale.value}, '°C')`, out: x.unit(scale.value, '°C') },
    { call: `date(when)`, out: x.date(when.value) },
    { call: `date(when, 'full')`, out: x.date(when.value, 'full') },
    { call: `date(when, 'datetime')`, out: x.date(when.value, 'datetime') },
    { call: `relative(when)`, out: x.relative(when.value) },
    { call: `duration(${scale.value * 97})`, out: x.duration(scale.value * 97) },
    { call: `duration(${scale.value * 97}, { style: 'long' })`, out: x.duration(scale.value * 97, { style: 'long' }) },
    { call: `duration(${scale.value * 97}, { style: 'digital' })`, out: x.duration(scale.value * 97, { style: 'digital' }) },
    { call: `list(['Ana', 'Bruno', 'Carla'])`, out: x.list(['Ana', 'Bruno', 'Carla']) },
    { call: `list(['tea', 'coffee'], { type: 'or' })`, out: x.list(['tea', 'coffee'], { type: 'or' }) },
    { call: `plural(${scale.value % 3}, files)`, out: x.plural(scale.value % 3, { zero: 'No files', one: '# file', other: '# files' }) },
  ]
})

const useCode = `<script setup lang="ts">
import { useFormat } from '@m3ui-vue/m3ui-vue'

// In the app's language (createM3UI({ locale })), following a change of it
const f = useFormat()
<\/script>

<template>
  <p>{{ f.money(order.total, order.currency) }} · {{ f.relative(order.createdAt) }}</p>
  <p>{{ f.plural(order.items.length, { one: '# item', other: '# items' }) }}</p>
  <p>{{ f.list(order.tags) }} · {{ f.bytes(order.attachment.size) }}</p>
</template>`

const outsideCode = `import { createFormatter } from '@m3ui-vue/m3ui-vue'

// Outside components: a store, a worker, the server
const f = createFormatter('es-AR')
f.money(15000, 'ARS') // "AR$ 15.000,00"
f.duration(5400) // "1 h y 30 min"`

const types: TypeDef[] = [
  {
    name: 'useFormat() / createFormatter(lang)',
    description: 'Formatters in the app\'s language (useFormat, from createM3UI({ locale })), or in one you name (createFormatter, no Vue needed). Built on Intl, with each formatter cached; a language Intl doesn\'t know falls back to English',
    fields: [
      { name: 'lang', type: 'string', required: true, description: 'The language it writes in' },
      { name: 'number(value, options?)', type: 'string', required: true, description: 'A number; Intl.NumberFormat\'s options pass through' },
      { name: 'money(value, currency?, { display?, trimZeros? })', type: 'string', required: true, description: 'An amount: the dollar-sign currencies say their country (AR$, MX$, US$) unless display is set (narrowSymbol: a plain $); without a currency, two decimals. trimZeros drops the decimals of a whole amount. The same rule as MPrice' },
      { name: 'percent(fraction, { digits? })', type: 'string', required: true, description: '0.2 → 20 %, with digits decimals (0)' },
      { name: 'compact(value, { display? })', type: 'string', required: true, description: '1.3M; display long: 1.3 million' },
      { name: 'bytes(bytes)', type: 'string', required: true, description: 'In the largest unit that keeps it ≥ 1: 5.3 MB' },
      { name: 'unit(value, unit, { display?, digits? })', type: 'string', required: true, description: 'A unit of the units helpers (km, °C, m²…) or an Intl unit name (kilometer-per-hour, liter); display short, long or narrow' },
      { name: 'date(value, format?)', type: 'string', required: true, description: 'A Date, epoch ms or ISO string, by preset (short, medium (default), long, full, time, datetime) or Intl.DateTimeFormat options. An invalid date gives an empty string' },
      { name: 'relative(value, { now?, numeric?, style? })', type: 'string', required: true, description: 'In the unit a person would use: 3 minutes ago, tomorrow, in 2 weeks. numeric always: in 1 day' },
      { name: 'duration(seconds, { style? })', type: 'string', required: true, description: 'short (default), long, narrow or digital (1:30:00); zero parts left out' },
      { name: 'list(items, { type?, style? })', type: 'string', required: true, description: 'a, b and c; type or: a, b or c; type unit: a, b, c' },
      { name: 'plural(count, forms)', type: 'string', required: true, description: 'The form for the count by the language\'s plural rules ({ one, few, many, other… }); # is the count, written as the language writes it; zero, when given, is used for exactly 0' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useFormat</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Numbers, money, percentages, sizes, units, dates, relative times, durations, lists and plurals, written the way
        the app's language writes them. One place instead of an <code>Intl</code> formatter per component: each one is
        built once and reused, money follows the same rule as the library's price components (AR$, MX$, US$ instead of
        a bare $), and templates follow a change of language by themselves. <code>createFormatter(lang)</code> does the
        same outside Vue.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Every formatter, in any language"
      description="Pick a language and move the slider: one value runs through every formatter."
      :code="`<p v-for=&quot;row in rows&quot; :key=&quot;row.call&quot;>{{ row.out }}</p>`"
      :script="`import { computed, ref } from 'vue'
import { createFormatter } from '@m3ui-vue/m3ui-vue'

const lang = ref('es')
const f = computed(() => createFormatter(lang.value))
// f.value.number(1234.5), f.value.money(1500, 'ARS'), f.value.relative(date)…`"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap gap-2">
          <MChip v-for="l in langs" :key="l.id" type="filter" :selected="lang === l.id" @click="lang = l.id">{{ l.label }}</MChip>
        </div>
        <MSlider v-model="scale" :min="0" :max="100" label="Value" />
        <div class="overflow-hidden rounded-3xl border border-outline-variant">
          <div
            v-for="(row, i) in rows"
            :key="row.call"
            class="grid grid-cols-1 gap-1 px-4 py-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-4"
            :class="i % 2 ? 'bg-surface-container-low' : ''"
          >
            <code class="truncate font-mono text-label-large text-on-surface-variant">{{ row.call }}</code>
            <span class="text-body-large text-on-surface" :dir="lang === 'ar' ? 'rtl' : undefined">{{ row.out }}</span>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">In a component</h3>
    <div class="flex flex-col gap-4">
      <GuideCode label="OrderRow.vue" icon="code" :code="useCode" language="vue" />
      <GuideCode label="store.ts" icon="javascript" :code="outsideCode" language="typescript" />
    </div>

    <h3 class="mb-3 mt-8 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <ComponentPager current="useFormat" />
  </div>
</template>
