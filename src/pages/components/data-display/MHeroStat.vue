<script setup lang="ts">
import { ref } from 'vue'
import { MHeroStat, MIconButton, MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const sales = ref(1845320)
const salesTrend = ref(12.4)
const week = ref([1210000, 1380000, 1295000, 1520000, 1610000, 1490000, 1845320])
function newDay() {
  const next = Math.round(1200000 + Math.random() * 900000)
  salesTrend.value = Math.round(((next - sales.value) / sales.value) * 1000) / 10
  sales.value = next
  week.value = [...week.value.slice(1), next]
}

const loading = ref(false)
function reload() {
  loading.value = true
  setTimeout(() => (loading.value = false), 1200)
}

const props: PropDef[] = [
  { name: 'title', type: 'string', description: 'What the number is ("Sales today")' },
  { name: 'value', type: 'string | number', description: 'The amount' },
  { name: 'icon', type: 'string', description: 'A Material Symbol in an expressive shape before the title' },
  { name: 'trend', type: 'number', description: 'Percentage change, shown in a chip: positive up (success), negative down (error), 0 flat' },
  { name: 'trendLabel', type: 'string', description: 'Text next to the trend chip ("vs yesterday"); shown only with a trend' },
  { name: 'invertTrend', type: 'boolean', default: 'false', description: 'A down trend is the good one (costs, wait times): down gets the success color, up the error color' },
  { name: 'animated', type: 'boolean', default: 'true', description: 'A numeric value rolls in from 0 when it appears and rolls to each new value (MAnimatedNumber, with format and locale). Reduced motion shows it at once' },
  { name: 'format', type: 'Intl.NumberFormatOptions', description: 'Intl.NumberFormat options for a numeric value (currency, percent, compact…)' },
  { name: 'locale', type: 'string', description: "BCP-47 language for the value and the trend; defaults to the app's locale" },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info'", default: "'primary'", description: 'The color role: the container is its tonal container (or the role itself when filled)' },
  { name: 'variant', type: "'tonal' | 'filled'", default: "'tonal'", description: "tonal: the role's container color; filled: the role color itself, for the one card that must stand out" },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: "Small (a dashboard row), medium, large (a screen's headline)" },
  { name: 'sparkline', type: 'number[]', description: 'Values for a sparkline under the number, oldest first' },
  { name: 'sparklineType', type: "'line' | 'area' | 'bar'", default: "'area'", description: "The sparkline's kind" },
  { name: 'shapes', type: 'ShapeName[] | false', default: "['Cookie9Sided', 'Sunny']", description: 'The decorative M3 shapes in the background (one or two names, big first); false draws none' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show a skeleton placeholder instead of the value' },
]
const slots: SlotDef[] = [
  { name: '#value', scope: '{ value }', description: 'The value, drawn your way (replaces the rolling number)' },
  { name: '#actions', description: "Buttons at the top end (an icon button, a period menu); standard icon buttons take the card's content color" },
  { name: '#footer', description: 'Extra content under the trend row and the sparkline' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MHeroStat</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The one number a screen is about, big: an amount that rolls in (<router-link to="/components/data-display/manimatednumber">MAnimatedNumber</router-link>,
        with <code>format</code> and <code>locale</code>), its label, a trend chip, an optional sparkline and M3
        Expressive shapes in the background, on a tonal color container. It takes the same props as
        <router-link to="/components/data-display/mstatcard">MStatCard</router-link>, so a dashboard can lead with a
        hero and follow with stat cards. Not an M3 spec component: built from M3 Expressive pieces.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Headline Metric"
      description="Pesos with Argentine separators, a week's sparkline and a menu button. Start a new day to watch the amount roll and the trend chip change."
      :code="`<MHeroStat
  title=&quot;Sales today&quot;
  :value=&quot;sales&quot;
  icon=&quot;payments&quot;
  :format=&quot;{ style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }&quot;
  locale=&quot;es-AR&quot;
  :trend=&quot;salesTrend&quot;
  trend-label=&quot;vs yesterday&quot;
  :sparkline=&quot;week&quot;
  size=&quot;lg&quot;
>
  <template #actions>
    <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
  </template>
</MHeroStat>`"
      :script="`import { ref } from 'vue'
import { MHeroStat, MIconButton } from '@m3ui-vue/m3ui-vue'

const sales = ref(1845320)
const salesTrend = ref(12.4)
const week = ref([1210000, 1380000, 1295000, 1520000, 1610000, 1490000, 1845320])`"
    >
      <div class="flex w-full flex-col items-start gap-4">
        <MHeroStat
          title="Sales today"
          :value="sales"
          icon="payments"
          :format="{ style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }"
          locale="es-AR"
          :trend="salesTrend"
          trend-label="vs yesterday"
          :sparkline="week"
          size="lg"
          class="w-full"
        >
          <template #actions>
            <MIconButton icon="more_vert" label="More" />
          </template>
        </MHeroStat>
        <MButton variant="tonal" icon="today" @click="newDay">New day</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Colors and Filled"
      description="Any color role as a tonal container; filled uses the role itself for the card that must stand out. invertTrend is for numbers where down is good."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MHeroStat title=&quot;Covers&quot; :value=&quot;214&quot; icon=&quot;groups&quot; color=&quot;secondary&quot; :trend=&quot;4&quot; trend-label=&quot;vs last Friday&quot; />
  <MHeroStat title=&quot;Average ticket&quot; :value=&quot;23.8&quot; icon=&quot;receipt_long&quot; color=&quot;tertiary&quot;
    :format=&quot;{ style: 'currency', currency: 'USD' }&quot; :trend=&quot;0&quot; :shapes=&quot;['Flower', 'Pill']&quot; />
  <MHeroStat title=&quot;Food cost&quot; :value=&quot;0.284&quot; icon=&quot;inventory_2&quot; color=&quot;success&quot;
    :format=&quot;{ style: 'percent', maximumFractionDigits: 1 }&quot; :trend=&quot;-2.1&quot; invert-trend :shapes=&quot;['Clover8Leaf']&quot; />
  <MHeroStat title=&quot;Orders waiting&quot; :value=&quot;9&quot; icon=&quot;skillet&quot; color=&quot;error&quot; variant=&quot;filled&quot;
    :trend=&quot;50&quot; invert-trend :sparkline=&quot;[2, 3, 3, 5, 4, 6, 9]&quot; sparkline-type=&quot;bar&quot; :shapes=&quot;['Burst', 'SoftBoom']&quot; />
</div>`"
      :script="`import { MHeroStat } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MHeroStat title="Covers" :value="214" icon="groups" color="secondary" :trend="4" trend-label="vs last Friday" />
        <MHeroStat
          title="Average ticket"
          :value="23.8"
          icon="receipt_long"
          color="tertiary"
          :format="{ style: 'currency', currency: 'USD' }"
          :trend="0"
          :shapes="['Flower', 'Pill']"
        />
        <MHeroStat
          title="Food cost"
          :value="0.284"
          icon="inventory_2"
          color="success"
          :format="{ style: 'percent', maximumFractionDigits: 1 }"
          :trend="-2.1"
          invert-trend
          :shapes="['Clover8Leaf']"
        />
        <MHeroStat
          title="Orders waiting"
          :value="9"
          icon="skillet"
          color="error"
          variant="filled"
          :trend="50"
          invert-trend
          :sparkline="[2, 3, 3, 5, 4, 6, 9]"
          sparkline-type="bar"
          :shapes="['Burst', 'SoftBoom']"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="sm for a dashboard row, md (the default), lg for a screen's headline."
      :code="`<MHeroStat size=&quot;sm&quot; title=&quot;Visitors&quot; :value=&quot;8420&quot; icon=&quot;person&quot; :trend=&quot;3.2&quot; />
<MHeroStat size=&quot;md&quot; title=&quot;Visitors&quot; :value=&quot;8420&quot; icon=&quot;person&quot; :trend=&quot;3.2&quot; />
<MHeroStat size=&quot;lg&quot; title=&quot;Visitors&quot; :value=&quot;8420&quot; icon=&quot;person&quot; :trend=&quot;3.2&quot; />`"
      :script="`import { MHeroStat } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full items-start gap-4 lg:grid-cols-3">
        <MHeroStat size="sm" title="Visitors" :value="8420" icon="person" :trend="3.2" />
        <MHeroStat size="md" title="Visitors" :value="8420" icon="person" :trend="3.2" />
        <MHeroStat size="lg" title="Visitors" :value="8420" icon="person" :trend="3.2" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Loading, Footer and No Shapes"
      description="loading shows a skeleton in place of the amount; #footer adds anything under it; :shapes=&quot;false&quot; for a plain container."
      :code="`<MHeroStat title=&quot;Monthly revenue&quot; :value=&quot;48200&quot; :format=&quot;{ notation: 'compact', style: 'currency', currency: 'EUR' }&quot;
  color=&quot;info&quot; :shapes=&quot;false&quot; :loading=&quot;loading&quot;>
  <template #footer>
    <div><MButton variant=&quot;text&quot; icon=&quot;refresh&quot; @click=&quot;reload&quot;>Reload</MButton></div>
  </template>
</MHeroStat>`"
      :script="`import { ref } from 'vue'
import { MHeroStat, MButton } from '@m3ui-vue/m3ui-vue'

const loading = ref(false)
function reload() {
  loading.value = true
  setTimeout(() => (loading.value = false), 1200)
}`"
    >
      <MHeroStat
        title="Monthly revenue"
        :value="48200"
        :format="{ notation: 'compact', style: 'currency', currency: 'EUR' }"
        color="info"
        :shapes="false"
        :loading="loading"
        class="w-full max-w-sm"
      >
        <template #footer>
          <div><MButton variant="text" icon="refresh" @click="reload">Reload</MButton></div>
        </template>
      </MHeroStat>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MHeroStat" />
  </div>
</template>
