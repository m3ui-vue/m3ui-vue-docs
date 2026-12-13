<script setup lang="ts">
// Energy: the live draw as an MHeroStat (it follows whatever you switch on), today in numbers (MStatCard), today
// hour by hour (MSparkline bars), the draw by room (MMeterGroup) and the hungriest devices right now
import { computed } from 'vue'
import { MAnimatedNumber, MHeroStat, MListItem, MMeterGroup, MProgressBar, MSparkline, MStatCard } from '@m3ui-vue/m3ui-vue'
import type { MeterItem } from '@m3ui-vue/m3ui-vue'
import { PRICE, rooms, useHome } from '../useHome'
import TopBar from '../components/TopBar.vue'

const { devices, liveW, readings, todayHours, todayKwh, solarKwh } = useHome()

const avg = computed(() => readings.value.reduce((s, v) => s + v, 0) / readings.value.length)
const trend = computed(() => Math.round(((liveW.value / 1000 - avg.value) / avg.value) * 1000) / 10)
const kwh = { maximumFractionDigits: 1, minimumFractionDigits: 1 }
const usd = { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' } as const

const lightW = (d: (typeof devices)[number]) => d.watts * (d.level != null && d.type === 'light' ? d.level / 100 : 1)
const byRoom = computed<MeterItem[]>(() => [
  ...rooms.map((r, i) => ({
    label: r.name,
    value: Math.round(devices.filter((d) => d.room === r.id && d.on).reduce((s, d) => s + lightW(d), 0)),
    color: ['primary', 'tertiary', 'secondary', 'info', 'success'][i],
  })),
  { label: 'Always on', value: 180, color: 'outline' },
].filter((x) => x.value > 0))

const top = computed(() => devices.filter((d) => d.on && d.watts > 0).map((d) => ({ d, w: Math.round(lightW(d)) })).sort((a, b) => b.w - a.w).slice(0, 5))
const fmtW = (w: number) => (w >= 1000 ? `${(w / 1000).toFixed(1)} kW` : `${w} W`)
const hourLabels = ['12 AM', '6 AM', '12 PM', '6 PM', '11 PM']
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="Energy" subtitle="Updates every few seconds" />
    <main class="@container mx-auto w-full max-w-6xl flex-1 px-4 pb-10">
      <div class="grid gap-4 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div class="flex min-w-0 flex-col gap-4">
          <MHeroStat
            title="Using now"
            :value="liveW / 1000"
            icon="bolt"
            color="tertiary"
            :trend="trend"
            invert-trend
            trend-label="vs the last two minutes"
            :sparkline="readings"
            size="lg"
            :shapes="['Burst', 'Cookie7Sided']"
          >
            <template #value="{ value }">
              <span class="tabular-nums"><MAnimatedNumber :value="Number(value)" :format="{ maximumFractionDigits: 2, minimumFractionDigits: 2 }" locale="en-US" /></span><span class="ms-2 text-[0.45em] font-medium opacity-80">kW</span>
            </template>
          </MHeroStat>

          <div class="grid grid-cols-1 gap-3 @lg:grid-cols-3">
            <MStatCard title="Today" :value="todayKwh" :format="kwh" locale="en-US" animated icon="electric_meter" color="primary">
              <template #footer><span class="text-body-small text-on-surface-variant">kWh so far</span></template>
            </MStatCard>
            <MStatCard title="Cost today" :value="todayKwh * PRICE" :format="usd" locale="en-US" animated icon="payments" color="secondary">
              <template #footer><span class="text-body-small text-on-surface-variant">at ${{ PRICE }} per kWh</span></template>
            </MStatCard>
            <MStatCard title="Solar" :value="solarKwh" :format="kwh" locale="en-US" animated icon="solar_power" color="success" :trend="12" trend-label="vs yesterday" />
          </div>

          <section class="rounded-[28px] bg-surface-container p-5">
            <h2 class="text-title-medium">Today by the hour</h2>
            <p class="text-body-medium text-on-surface-variant">Breakfast and the evening are the peaks.</p>
            <MSparkline :data="todayHours" type="bar" color="primary" :min="0" label="Energy used each hour today" class="mt-4 h-32 w-full" />
            <div class="mt-1 flex justify-between text-label-small text-on-surface-variant" aria-hidden="true">
              <span v-for="h in hourLabels" :key="h">{{ h }}</span>
            </div>
          </section>
        </div>

        <div class="flex min-w-0 flex-col gap-4">
          <section class="rounded-[28px] bg-surface-container-low p-5">
            <MMeterGroup label="Right now, by room" :items="byRoom" unit="W" percent locale="en-US" />
          </section>
          <section class="rounded-[28px] bg-surface-container-low py-3">
            <h2 class="px-5 pb-1 text-title-medium">Using the most</h2>
            <MListItem v-for="t in top" :key="t.d.id" :title="t.d.label" :subtitle="rooms.find((r) => r.id === t.d.room)?.name" :trailing-text="fmtW(t.w)">
              <template #default>
                <span class="flex min-w-0 flex-col gap-1.5">
                  <span class="truncate text-body-large">{{ t.d.label }}</span>
                  <MProgressBar :value="(t.w / top[0]!.w) * 100" color="tertiary" hide-label :label="`${t.d.label}: ${fmtW(t.w)}`" />
                </span>
              </template>
            </MListItem>
            <p v-if="!top.length" class="px-5 py-4 text-body-medium text-on-surface-variant">Nothing is on.</p>
          </section>
          <section class="flex items-start gap-3 rounded-[28px] bg-tertiary-container p-5 text-on-tertiary-container">
            <span class="material-symbols-outlined" aria-hidden="true">tips_and_updates</span>
            <p class="text-body-medium">Running the dishwasher after 9 PM, when solar is gone but the off-peak rate starts, would save about $0.18 a load.</p>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
