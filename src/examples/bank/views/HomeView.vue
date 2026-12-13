<script setup lang="ts">
// Home: the total as an MHeroStat, quick actions, the accounts, people to pay again, this month against the
// budget, and the latest movements
import { computed } from 'vue'
import { MAvatar, MBudgetBar, MButton, MHeroStat, MIcon, MProgressBar, MShape, MTransactionList, useToast } from '@m3ui-vue/m3ui-vue'
import type { BudgetSegment, ShapeName } from '@m3ui-vue/m3ui-vue'
import { avatarSvg, budgets, categories, contacts, CURRENCY, money } from '../data'
import { useBank } from '../useBank'
import TopBar from '../components/TopBar.vue'

const toast = useToast()
const { accounts, total, balanceTrend, history, hideBalances, spentBy, spentTotal, budgetTotal, toList, view, openTx, openTransfer } = useBank()

const hour = new Date().getHours()
const greeting = hour < 12 ? 'Good morning' : hour < 19 ? 'Good afternoon' : 'Good evening'
const mask = (n: number) => (hideBalances.value ? '••••' : money(n))

// The change against 30 days ago, from Everyday's balance curve
const trend = computed(() => {
  const s = balanceTrend.value
  const before = total.value - (s[s.length - 1]! - s[0]!)
  return Math.round(((total.value - before) / before) * 1000) / 10
})

const actions: { icon: string; label: string; shape: ShapeName; shapeCls: string; iconCls: string; run: () => void }[] = [
  { icon: 'send_money', label: 'Send', shape: 'Cookie9Sided', shapeCls: 'text-primary', iconCls: 'text-on-primary', run: () => openTransfer() },
  { icon: 'request_quote', label: 'Request', shape: 'Clover4Leaf', shapeCls: 'text-secondary-container', iconCls: 'text-on-secondary-container', run: () => toast.info('Request link copied', { icon: 'link' }) },
  { icon: 'add_card', label: 'Top up', shape: 'Sunny', shapeCls: 'text-tertiary-container', iconCls: 'text-on-tertiary-container', run: () => toast.success('Top up of $100 on its way', { icon: 'add_card' }) },
  { icon: 'receipt_long', label: 'Pay bills', shape: 'Pentagon', shapeCls: 'text-surface-container-highest', iconCls: 'text-on-surface', run: () => toast.info('No bills due this week', { icon: 'event_available' }) },
]

const segments = computed<BudgetSegment[]>(() =>
  Object.keys(budgets).filter((k) => spentBy.value[k]).map((k) => ({ label: categories[k]!.label, value: Math.round(spentBy.value[k]!), color: categories[k]!.color, icon: categories[k]!.icon })))

const recent = computed(() => toList(history.value.filter((t) => !t.hidden).slice(-6).reverse()))
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="Kestrel" />
    <main class="@container mx-auto w-full max-w-6xl flex-1 px-4 pb-28">
      <p class="mb-4 mt-1 text-title-medium text-on-surface-variant">{{ greeting }}, Alex</p>

      <div class="grid gap-4 @3xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div class="flex min-w-0 flex-col gap-4">
          <MHeroStat
            title="Total balance"
            :value="total"
            :format="{ style: 'currency', currency: CURRENCY, currencyDisplay: 'narrowSymbol' }"
            icon="account_balance"
            :trend="trend"
            trend-label="vs 30 days ago"
            :sparkline="balanceTrend"
            size="lg"
            :shapes="['Cookie12Sided', 'Slanted']"
            locale="en-US"
          >
            <template v-if="hideBalances" #value><span class="tracking-[0.2em]">••••••</span></template>
          </MHeroStat>

          <!-- Quick actions -->
          <div class="grid grid-cols-4 gap-2">
            <button
              v-for="a in actions"
              :key="a.label"
              type="button"
              class="kestrel-action group flex flex-col items-center gap-2 rounded-[20px] py-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
              @click="a.run"
            >
              <span class="relative grid h-14 w-14 place-items-center">
                <MShape :shape="a.shape" class="kestrel-action-shape absolute inset-0" :class="a.shapeCls" />
                <MIcon :name="a.icon" :size="24" class="relative" :class="a.iconCls" />
              </span>
              <span class="text-label-large text-on-surface">{{ a.label }}</span>
            </button>
          </div>

          <!-- Accounts -->
          <section aria-labelledby="k-accounts">
            <h2 id="k-accounts" class="mb-2 text-title-small text-on-surface-variant">Accounts</h2>
            <div class="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-1 @xl:mx-0 @xl:grid @xl:grid-cols-3 @xl:overflow-visible @xl:px-0">
              <article
                v-for="a in accounts"
                :key="a.id"
                class="flex w-60 shrink-0 snap-start flex-col gap-3 rounded-[24px] p-4 @xl:w-auto"
                :class="{ primary: 'bg-primary-container text-on-primary-container', secondary: 'bg-secondary-container text-on-secondary-container', tertiary: 'bg-tertiary-container text-on-tertiary-container' }[a.color]"
              >
                <span class="flex items-center gap-2">
                  <MIcon :name="a.icon" :size="20" />
                  <span class="min-w-0 flex-1 truncate text-title-small">{{ a.name }}</span>
                  <span class="text-label-medium opacity-70">•• {{ a.number }}</span>
                </span>
                <span class="text-headline-small font-semibold tabular-nums">{{ mask(a.balance) }}</span>
                <template v-if="a.goal">
                  <MProgressBar :value="(a.balance / a.goal) * 100" :color="a.color" hide-label :label="`${a.name}: ${Math.round((a.balance / a.goal) * 100)}% of the goal`" />
                  <span class="text-label-medium opacity-80">{{ Math.round((a.balance / a.goal) * 100) }}% of {{ money(a.goal, { maximumFractionDigits: 0 }) }}</span>
                </template>
                <span v-else class="text-label-medium opacity-80">{{ a.kind === 'savings' ? '3.1% APY' : 'Main account' }}</span>
              </article>
            </div>
          </section>

          <!-- Send again -->
          <section aria-labelledby="k-people">
            <h2 id="k-people" class="mb-2 text-title-small text-on-surface-variant">Send again</h2>
            <div class="-mx-4 flex gap-1 overflow-x-auto px-3 pb-1">
              <button
                v-for="c in contacts"
                :key="c.id"
                type="button"
                class="flex w-[72px] shrink-0 flex-col items-center gap-1.5 rounded-2xl py-2 outline-offset-2 transition-colors hover:bg-on-surface/8 focus-visible:outline-2 focus-visible:outline-primary"
                :aria-label="`Send money to ${c.name}`"
                @click="openTransfer(c.id)"
              >
                <MAvatar :name="c.name" :src="avatarSvg(c)" :size="52" />
                <span class="w-full truncate text-center text-label-medium">{{ c.name.split(' ')[0] }}</span>
              </button>
            </div>
          </section>
        </div>

        <div class="flex min-w-0 flex-col gap-4">
          <section class="rounded-[28px] bg-surface-container p-5">
            <MBudgetBar
              label="This month"
              :budget="budgetTotal"
              :spent="Math.round(spentTotal)"
              :segments="segments"
              :currency="CURRENCY"
              :legend="false"
              locale="en-US"
              size="lg"
            >
              <template v-if="hideBalances" #summary>••••</template>
            </MBudgetBar>
            <MButton variant="text" icon="donut_large" class="-ms-3 mt-2" @click="view = 'budgets'">See budgets</MButton>
          </section>

          <section class="rounded-[28px] bg-surface-container-low py-3">
            <div class="flex items-center justify-between ps-5 pe-2">
              <h2 class="text-title-medium">Recent</h2>
              <MButton variant="text" @click="view = 'activity'">See all</MButton>
            </div>
            <MTransactionList
              :transactions="recent"
              :categories="categories"
              :currency="CURRENCY"
              :sticky="false"
              :show-totals="false"
              clickable
              locale="en-US"
              @select="(t) => (openTx = String(t.id))"
            >
              <template v-if="hideBalances" #trailing><span class="text-body-large text-on-surface-variant">••••</span></template>
            </MTransactionList>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
