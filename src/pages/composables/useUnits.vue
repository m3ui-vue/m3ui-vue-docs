<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MSelect, MTextField } from '@m3ui-vue/m3ui-vue'
import { useUnits } from '@m3ui-vue/m3ui-vue/math'
import type { UnitCategory } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const { convert, format, formatAs, best, parse, unitsOf, categories } = useUnits()

const category = ref<UnitCategory>('length')
const from = ref('km')
const to = ref('mi')
const amount = ref('10')
const unitOptions = computed(() => unitsOf(category.value).map((u) => ({ label: u.symbol, value: u.id })))
watch(category, (c) => {
  const list = unitsOf(c)
  from.value = list[0]!.id
  to.value = list[1]!.id
})
const result = computed(() => {
  const v = Number(amount.value)
  if (!Number.isFinite(v)) return ''
  try { return formatAs(v, from.value, to.value, { unitDisplay: 'long' }) } catch { return '' }
})

const typed = ref('72 °F')
const parsed = computed(() => parse(typed.value))
const asC = computed(() => (parsed.value?.unit.category === 'temperature' ? formatAs(parsed.value.value, parsed.value.unit, 'degC') : ''))

const sizes = [512, 48_000, 3_500_000, 7.2e9, 1.5e12]

const api: PropDef[] = [
  { name: 'convert(value, from, to)', type: 'number', description: "Converts within a category; throws for unknown units or two categories" },
  { name: 'format(value, unit, options?) / format({ value, unit })', type: 'string', description: "In the app's language, with Intl's unit names where it has them (5 km, 5 kilómetros) and the symbol otherwise (12 m²)" },
  { name: 'formatAs(value, from, to, options?)', type: 'string', description: 'Converts and formats in one go' },
  { name: 'best(value, unit, { system? })', type: '{ value, unit }', description: 'The unit that reads best: 1500 m → 1.5 km, 0.02 m → 2 cm, 5e6 B → 5 MB; system picks metric, imperial or binary' },
  { name: 'parse(text)', type: '{ value, unit } | null', description: "Reads what people type: '5 km', '3.2kg', '72 °F', '1,5 l'" },
  { name: 'convertAll(value, from)', type: '{ unit, value }[]', description: 'The value in every other unit of its category' },
  { name: 'unitsOf(category) / categories / units / find(name)', type: '', description: 'The table: length, mass, volume, temperature, time, speed, area, data' },
  { name: 'lang', type: 'ComputedRef<string>', description: 'The language used (options.locale, else the app locale)' },
]
const options: PropDef[] = [
  { name: 'locale', type: 'MaybeRefOrGetter<string>', description: "BCP-47 language; defaults to the app's locale" },
  { name: 'unitDisplay', type: "'short' | 'long' | 'narrow'", default: "'short'", description: 'How units read by default' },
]
const unitTable: PropDef[] = [
  { name: 'length', type: 'mm cm m km in ft yd mi nmi', description: 'Base: meter' },
  { name: 'mass', type: 'mg g kg t oz lb st', description: 'Base: kilogram' },
  { name: 'volume', type: 'ml l m3 tsp tbsp floz cup pt qt gal', description: 'Base: liter (US customary measures)' },
  { name: 'temperature', type: 'degC degF K', description: 'Base: kelvin, with offsets' },
  { name: 'time', type: 'ns us ms s min h d wk mo yr', description: 'Base: second (a month is 1/12 of a mean year)' },
  { name: 'speed', type: 'm/s km/h mph ft/s kn', description: 'Base: meter per second' },
  { name: 'area', type: 'mm2 cm2 m2 ha km2 in2 ft2 yd2 ac mi2', description: 'Base: square meter' },
  { name: 'data', type: 'bit kbit Mbit Gbit B kB MB GB TB PB KiB MiB GiB TiB', description: 'Base: byte (kB = 1000 B, KiB = 1024 B)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useUnits</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Unit conversion with formatting in the app's language: lengths, masses, volumes, temperatures, times, speeds,
        areas and data sizes. It picks the unit that reads best and reads quantities people type. The engine is plain
        functions exported beside it (<code>convertUnit</code>, <code>formatUnit</code>, <code>bestUnit</code>,
        <code>parseQuantity</code>); the composable binds them to the app's locale. From <code>/math</code>, no
        dependencies.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Converter"
      description="Pick a category and two units; the result is formatted with Intl's long unit names."
      :code="`<MSelect v-model=&quot;category&quot; label=&quot;Category&quot; :options=&quot;categories.map((c) => ({ label: c, value: c }))&quot; />
<MTextField v-model=&quot;amount&quot; label=&quot;Amount&quot; type=&quot;number&quot; />
<MSelect v-model=&quot;from&quot; label=&quot;From&quot; :options=&quot;unitOptions&quot; />
<MSelect v-model=&quot;to&quot; label=&quot;To&quot; :options=&quot;unitOptions&quot; />
<p>{{ result }}</p>`"
      :script="`import { computed, ref } from 'vue'
import { MSelect, MTextField } from '@m3ui-vue/m3ui-vue'
import { useUnits } from '@m3ui-vue/m3ui-vue/math'

const { formatAs, unitsOf, categories } = useUnits()
const category = ref('length')
const from = ref('km')
const to = ref('mi')
const amount = ref('10')
const unitOptions = computed(() => unitsOf(category.value).map((u) => ({ label: u.symbol, value: u.id })))
const result = computed(() => formatAs(Number(amount.value), from.value, to.value, { unitDisplay: 'long' }))`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="grid gap-3 sm:grid-cols-4">
          <MSelect v-model="category" label="Category" :options="categories.map((c) => ({ label: c, value: c }))" />
          <MTextField v-model="amount" label="Amount" type="number" />
          <MSelect v-model="from" label="From" :options="unitOptions" />
          <MSelect v-model="to" label="To" :options="unitOptions" />
        </div>
        <p class="text-headline-small text-primary">{{ result }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Best Unit and Parsing"
      description="best() picks the unit that reads best for each size; parse() reads a typed quantity."
      :code="`<li v-for=&quot;b in sizes&quot;>{{ b }} B = {{ format(best(b, 'B')) }}</li>
<MTextField v-model=&quot;typed&quot; label=&quot;Temperature&quot; />
<p>{{ formatAs(parsed.value, parsed.unit, 'degC') }}</p>`"
      :script="`import { computed, ref } from 'vue'
import { MTextField } from '@m3ui-vue/m3ui-vue'
import { useUnits } from '@m3ui-vue/m3ui-vue/math'

const { format, formatAs, best, parse } = useUnits()
const sizes = [512, 48_000, 3_500_000, 7.2e9, 1.5e12]
const typed = ref('72 °F')
const parsed = computed(() => parse(typed.value))`"
    >
      <div class="grid w-full gap-6 sm:grid-cols-2">
        <ul class="text-body-large text-on-surface">
          <li v-for="b in sizes" :key="b" class="tabular-nums">{{ b.toLocaleString() }} B = <strong>{{ format(best(b, 'B')) }}</strong></li>
          <li class="mt-2 tabular-nums">1500 m = <strong>{{ format(best(1500, 'm')) }}</strong></li>
          <li class="tabular-nums">5 km ≈ <strong>{{ format(convert(5, 'km', 'mi'), 'mi') }}</strong></li>
        </ul>
        <div class="flex flex-col gap-2">
          <MTextField v-model="typed" label="Temperature" />
          <p class="text-title-large text-on-surface">{{ asC || (parsed ? format(parsed) : '—') }}</p>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Returns</h3>
    <PropsTable :props="api" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Options</h3>
    <PropsTable :props="options" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Units</h3>
    <PropsTable :props="unitTable" />

    <ComponentPager current="useUnits" />
  </div>
</template>
