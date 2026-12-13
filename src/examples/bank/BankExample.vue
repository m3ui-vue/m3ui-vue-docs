<script setup lang="ts">
/*
 * Bank example (Kestrel): a personal banking app, built only with m3ui-vue. MNavigationSuite gives it a bottom bar
 * on phones and a rail from tablets up; the Send FAB floats over every view.
 * - views/HomeView.vue          MHeroStat total, quick actions, accounts, send again, this month, recent
 * - views/CardsView.vue         MCardWallet, card controls, monthly limit (MBudgetBar + MSlider)
 * - views/ActivityView.vue      MTransactionList: search, filters, swipe to split or hide, virtual
 * - views/BudgetsView.vue       MStatCard, MMeterGroup, MBudgetBar per category, MSparkline, MHistogram
 * - components/TransferDialog   send money: who, how much, review, done
 * - components/TransactionSheet one movement in an MBottomSheet, change its category
 * - useBank.ts / data.ts        the state every view shares; made-up accounts, cards and a seeded history
 */
import { ref } from 'vue'
import { MFab, MNavigationSuite } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem } from '@m3ui-vue/m3ui-vue'
import { useBank } from './useBank'
import type { View } from './useBank'
import HomeView from './views/HomeView.vue'
import CardsView from './views/CardsView.vue'
import ActivityView from './views/ActivityView.vue'
import BudgetsView from './views/BudgetsView.vue'
import TransferDialog from './components/TransferDialog.vue'
import TransactionSheet from './components/TransactionSheet.vue'

const { view, openTransfer } = useBank()
const items: NavigationSuiteItem[] = [
  { value: 'home', label: 'Home', icon: 'home' },
  { value: 'cards', label: 'Cards', icon: 'credit_card' },
  { value: 'activity', label: 'Activity', icon: 'receipt_long' },
  { value: 'budgets', label: 'Budgets', icon: 'donut_large' },
]
const views: Record<View, unknown> = { home: HomeView, cards: CardsView, activity: ActivityView, budgets: BudgetsView }

// Each view starts at the top: MNavigationSuite's content area is the scroller
const page = ref<HTMLElement>()
const toTop = () => page.value?.parentElement?.scrollTo({ top: 0 })
</script>

<template>
  <MNavigationSuite v-model="view" :items="items" fill-selected class="kestrel h-dvh bg-surface text-on-surface">
    <div ref="page" class="h-full">
      <Transition name="kestrel-page" mode="out-in" @after-leave="toTop">
        <component :is="views[view]" :key="view" />
      </Transition>
    </div>
    <template #fab="{ expanded }">
      <MFab icon="send_money" label="Send" :expanded="expanded || view === 'home'" color="primary" @click="openTransfer()" />
    </template>
  </MNavigationSuite>

  <TransferDialog />
  <TransactionSheet />
</template>

<style>
.kestrel-page-enter-active,
.kestrel-page-leave-active {
  transition: opacity 180ms cubic-bezier(0.2, 0, 0, 1), transform 260ms cubic-bezier(0.05, 0.7, 0.1, 1);
}
.kestrel-page-enter-from {
  opacity: 0;
  transform: translateY(12px);
}
.kestrel-page-leave-to {
  opacity: 0;
}
/* A quick action answers the press: its shape turns a little */
.kestrel-action-shape {
  transition: transform 450ms cubic-bezier(0.34, 1.5, 0.64, 1);
}
.kestrel-action:hover .kestrel-action-shape {
  transform: rotate(18deg);
}
.kestrel-action:active .kestrel-action-shape {
  transform: rotate(30deg) scale(0.92);
}
@media (prefers-reduced-motion: reduce) {
  .kestrel-page-enter-active,
  .kestrel-page-leave-active,
  .kestrel-action-shape { transition: none; }
}
</style>
