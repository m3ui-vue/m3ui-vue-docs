<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MPrice } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const total = ref(1249.5)

const props: PropDef[] = [
  { name: "value", type: "number", description: "Required. The amount" },
  { name: "compareAt", type: "number", description: "The price before a discount: struck through, and the discount shown when it is higher than value" },
  { name: "currency", type: "string", default: "app default, else ''", description: "ISO 4217 code; '' for a plain number with two decimals. App-wide: createM3UI({ defaults: { MPrice: { currency } } })" },
  { name: "currencyDisplay", type: "'auto' | 'symbol' | 'narrowSymbol' | 'code' | 'name'", default: "'auto'", description: "auto: the dollar-sign currencies say their country (AR$, MX$); narrowSymbol: a plain $ for any dollar or peso" },
  { name: "trimZeros", type: "boolean", default: "false", description: "Drops the decimals of whole amounts (1,500 instead of 1,500.00)" },
  { name: "discount", type: "'percent' | 'amount' | 'none'", default: "'percent'", description: "The discount chip when compareAt is higher" },
  { name: "unit", type: "string", description: "After the amount, smaller: /kg, /month, per person" },
  { name: "superscript", type: "boolean", default: "false", description: "The cents raised and small, as price tags write them" },
  { name: "free", type: "boolean", default: "false", description: "Free (in the app language) for an amount of 0" },
  { name: "animated", type: "boolean", default: "false", description: "Rolls its digits to a new amount; the cents stay inline" },
  { name: "size", type: "'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: "Title small to headline medium" },
  { name: "layout", type: "'inline' | 'stacked'", default: "'inline'", description: "stacked puts the previous price above the amount" },
]
const slots: SlotDef[] = [
  { name: "start", description: "Before the amount (e.g. \"From\")" },
  { name: "end", description: "After everything (e.g. a tax note)" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPrice</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A price in the app's language and currency: the previous price struck through with the discount as a chip, a
        unit, the cents raised small, "Free" for 0, and a total that rolls to its new amount. Every commerce component
        draws its prices with it, so one app-wide default sets the currency of a whole store. Not an M3 spec component:
        built from the type scale and a tertiary chip.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Prices"
      description="A plain price, a sale with the discount as a percentage or an amount, the previous price above, a unit, raised cents and Free. Assistive technology reads each as one sentence: the price, the previous one and the discount."
      :code="`<div class=&quot;flex flex-col gap-4&quot;>
  <MPrice :value=&quot;18&quot; currency=&quot;USD&quot; />
  <MPrice :value=&quot;32&quot; :compare-at=&quot;40&quot; currency=&quot;USD&quot; />
  <MPrice :value=&quot;59&quot; :compare-at=&quot;79&quot; currency=&quot;EUR&quot; discount=&quot;amount&quot; />
  <MPrice :value=&quot;129&quot; :compare-at=&quot;159&quot; currency=&quot;EUR&quot; layout=&quot;stacked&quot; size=&quot;lg&quot; />
  <MPrice :value=&quot;4.2&quot; currency=&quot;EUR&quot; unit=&quot;/kg&quot; />
  <MPrice :value=&quot;19.99&quot; currency=&quot;USD&quot; superscript size=&quot;xl&quot; />
  <MPrice :value=&quot;0&quot; currency=&quot;USD&quot; free />
</div>`"
    >
      <div class="flex flex-col gap-4">
        <MPrice :value="18" currency="USD" />
        <MPrice :value="32" :compare-at="40" currency="USD" />
        <MPrice :value="59" :compare-at="79" currency="EUR" discount="amount" />
        <MPrice :value="129" :compare-at="159" currency="EUR" layout="stacked" size="lg" />
        <MPrice :value="4.2" currency="EUR" unit="/kg" />
        <MPrice :value="19.99" currency="USD" superscript size="xl" />
        <MPrice :value="0" currency="USD" free />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A Total That Rolls"
      description="animated rolls the digits to the new amount, for totals that change as the cart does."
      :code="`<div class=&quot;flex items-center gap-4&quot;>
  <MPrice :value=&quot;total&quot; currency=&quot;EUR&quot; size=&quot;xl&quot; animated />
  <MButton variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;total += 37.25&quot;>Add</MButton>
  <MButton variant=&quot;text&quot; icon=&quot;remove&quot; @click=&quot;total = Math.max(0, total - 37.25)&quot;>Take off</MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MPrice, MButton } from '@m3ui-vue/m3ui-vue'

const total = ref(1249.5)`"
    >
      <div class="flex items-center gap-4">
        <MPrice :value="total" currency="EUR" size="xl" animated />
        <MButton variant="tonal" icon="add" @click="total += 37.25">Add</MButton>
        <MButton variant="text" icon="remove" @click="total = Math.max(0, total - 37.25)">Take off</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Currencies and the Local $"
      description="Unless currencyDisplay is set, the dollar-sign currencies say their country (AR$, MX$, US$), so a price is never ambiguous. A store whose customers all pay in one currency sets narrowSymbol for a plain $, and trimZeros drops the decimals of whole amounts."
      :code="`<div class=&quot;flex flex-col gap-3&quot;>
  <MPrice :value=&quot;15000&quot; currency=&quot;ARS&quot; />
  <MPrice :value=&quot;15000&quot; currency=&quot;ARS&quot; currency-display=&quot;narrowSymbol&quot; trim-zeros />
  <MPrice :value=&quot;15000&quot; currency=&quot;MXN&quot; />
  <MPrice :value=&quot;15000&quot; currency=&quot;JPY&quot; />
</div>`"
    >
      <div class="flex flex-col gap-3">
        <MPrice :value="15000" currency="ARS" />
        <MPrice :value="15000" currency="ARS" currency-display="narrowSymbol" trim-zeros />
        <MPrice :value="15000" currency="MXN" />
        <MPrice :value="15000" currency="JPY" />
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">A Store's Currency</h3>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Set it once and every price follows, in product cards, cart lines and order summaries alike:
      <code>app.use(createM3UI({ defaults: { MPrice: { currency: 'ARS', currencyDisplay: 'narrowSymbol', trimZeros: true } } }))</code>.
      A <code>currency</code> prop on any of them still wins.
    </p>

    <ComponentPager current="MPrice" />
  </div>
</template>
