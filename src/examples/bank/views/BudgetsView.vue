<script setup lang="ts">
// Budgets: this month in numbers, where the money went (MMeterGroup), each category against its budget
// (MBudgetBar: warning near the limit, hatched past it), six months of spending, and how big purchases are
// (MHistogram, from the /math entry)
import { computed, ref } from 'vue'
import { MBudgetBar, MMeterGroup, MSparkline, MStatCard } from '@m3ui-vue/m3ui-vue'
import type { MeterItem } from '@m3ui-vue/m3ui-vue'
import { MHistogram } from '@m3ui-vue/m3ui-vue/math'
import { budgets, categories, CURRENCY, money } from '../data'
import { useBank } from '../useBank'
import TopBar from '../components/TopBar.vue'

const { spentBy, spentTotal, incomeTotal, budgetTotal, monthly, history } = useBank()
const cur = { style: 'currency', currency: CURRENCY, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 } as const

const rows = computed(() => Object.entries(budgets)
  .map(([k, budget]) => ({ key: k, budget, spent: Math.round((spentBy.value[k] ?? 0) * 100) / 100, ...categories[k]! }))
  .sort((a, b) => b.spent / b.budget - a.spent / a.budget))

const where = computed<MeterItem[]>(() => rows.value.filter((r) => r.spent > 0)
  .sort((a, b) => b.spent - a.spent)
  .map((r) => ({ label: r.label, value: Math.round(r.spent), color: r.color, icon: r.icon })))

const hovered = ref<number | null>(null)
const month = computed(() => monthly.value[hovered.value ?? monthly.value.length - 1]!)
const avg = computed(() => Math.round(monthly.value.reduce((s, m) => s + m.value, 0) / monthly.value.length))

const purchases = computed(() => history.value.filter((t) => t.amount < 0 && t.category in budgets && t.amount > -300).map((t) => -t.amount))
const daysLeft = (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1 })()
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="Budgets" />
    <main class="@container mx-auto w-full max-w-6xl flex-1 px-4 pb-28">
      <div class="grid grid-cols-1 gap-3 @lg:grid-cols-3">
        <MStatCard title="Spent this month" :value="Math.round(spentTotal)" :format="cur" locale="en-US" animated icon="shopping_cart" color="tertiary" />
        <MStatCard title="Money in" :value="Math.round(incomeTotal)" :format="cur" locale="en-US" animated icon="payments" color="success" />
        <MStatCard title="Left to spend" :value="Math.max(0, Math.round(budgetTotal - spentTotal))" :format="cur" locale="en-US" animated icon="savings" color="primary">
          <template #footer><span class="text-body-small text-on-surface-variant">{{ daysLeft }} days to go · about {{ money(Math.max(0, budgetTotal - spentTotal) / daysLeft, { maximumFractionDigits: 0 }) }} a day</span></template>
        </MStatCard>
      </div>

      <div class="mt-4 grid gap-4 @3xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div class="flex min-w-0 flex-col gap-4">
          <section class="rounded-[28px] bg-surface-container p-5">
            <MMeterGroup label="Where it went" :items="where" :number-format="cur" percent size="lg" locale="en-US" />
          </section>
          <section class="flex flex-col gap-5 rounded-[28px] bg-surface-container-low p-5">
            <h2 class="text-title-medium">By category</h2>
            <MBudgetBar
              v-for="r in rows"
              :key="r.key"
              :budget="r.budget"
              :spent="r.spent"
              :currency="CURRENCY"
              :legend="false"
              size="sm"
              locale="en-US"
            >
              <template #label>
                <span class="flex items-center gap-2 text-title-small"><span class="material-symbols-outlined text-[20px]" aria-hidden="true">{{ r.icon }}</span>{{ r.label }}</span>
              </template>
            </MBudgetBar>
          </section>
        </div>

        <div class="flex min-w-0 flex-col gap-4">
          <section class="rounded-[28px] bg-tertiary-container p-5 text-on-tertiary-container">
            <div class="flex items-baseline justify-between gap-2">
              <h2 class="text-title-medium">Six months</h2>
              <span class="text-label-large opacity-80">avg {{ money(avg, { maximumFractionDigits: 0 }) }}</span>
            </div>
            <p class="mt-3 text-display-small font-semibold tabular-nums tracking-tight">{{ money(month.value, { maximumFractionDigits: 0 }) }}</p>
            <p class="text-body-medium opacity-80">spent in {{ new Date(month.key + '-01T12:00').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) }}</p>
            <MSparkline
              :data="monthly.map((m) => m.value)"
              type="bar"
              color="tertiary"
              :min="0"
              :baseline="budgetTotal"
              interactive
              label="Spending per month for the last six months"
              class="mt-4 h-28 w-full"
              @hover="(i) => (hovered = i)"
            />
            <div class="mt-1 flex justify-around text-label-medium opacity-80" aria-hidden="true">
              <span v-for="m in monthly" :key="m.key">{{ m.label }}</span>
            </div>
            <p class="mt-2 text-body-small opacity-70">The dashed line is your monthly budget.</p>
          </section>

          <section class="rounded-[28px] bg-surface-container p-5">
            <h2 class="text-title-medium">Purchase sizes</h2>
            <p class="mb-3 text-body-medium text-on-surface-variant">Most of what you buy is small. The curve is the normal fit.</p>
            <MHistogram :data="purchases" :format="cur" color="primary" normal-curve show-median locale="en-US" class="h-56" />
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
