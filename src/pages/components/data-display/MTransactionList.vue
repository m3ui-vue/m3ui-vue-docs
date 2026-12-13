<script setup lang="ts">
import { ref } from 'vue'
import { MTransactionList, MCard } from '@m3ui-vue/m3ui-vue'
import type { Transaction, TransactionCategory, SwipeAction } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

function daysAgo(n: number, h: number, m = 0) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(h, m, 0, 0)
  return d
}

const categories: Record<string, TransactionCategory> = {
  food: { label: 'Food & drink', icon: 'restaurant', color: 'tertiary' },
  groceries: { label: 'Groceries', icon: 'local_grocery_store', color: 'secondary' },
  transport: { label: 'Transport', icon: 'directions_bus', color: 'primary' },
  salary: { label: 'Salary', icon: 'payments', color: 'success' },
  subscriptions: { label: 'Subscriptions', icon: 'autorenew', color: 'secondary' },
  transfer: { label: 'Transfer', icon: 'swap_horiz', color: 'primary' },
}

const account: Transaction[] = [
  { id: 1, date: daysAgo(0, 9, 12), amount: -4.6, title: 'Blue Bottle Coffee', category: 'food' },
  { id: 2, date: daysAgo(0, 8, 30), amount: -2.9, title: 'City Metro', category: 'transport', pending: true },
  { id: 3, date: daysAgo(1, 19, 40), amount: -64.18, title: 'Green Market', category: 'groceries' },
  { id: 4, date: daysAgo(1, 13, 5), amount: 120, title: 'Maya Chen', subtitle: 'Dinner split', category: 'transfer' },
  { id: 5, date: daysAgo(1, 7, 0), amount: -11.99, title: 'Streamly', category: 'subscriptions' },
  { id: 6, date: daysAgo(3, 9, 0), amount: 3250, title: 'Acme Corp', category: 'salary' },
  { id: 7, date: daysAgo(3, 12, 20), amount: -18.5, title: 'Noodle Bar', category: 'food' },
  { id: 8, date: daysAgo(4, 18, 10), amount: -42, title: 'Hotel Arts', subtitle: 'Deposit', currency: 'EUR', icon: 'hotel', color: 'tertiary' },
]
const picked = ref<Transaction | null>(null)

const inbox = ref<Transaction[]>(account.map((t) => ({ ...t })))
const actions: SwipeAction[] = [
  { label: 'Split', icon: 'call_split', side: 'start', color: 'secondary' },
  { label: 'Delete', icon: 'delete', color: 'error' },
]
const log = ref<string[]>([])
function onAction(action: SwipeAction, tx: Transaction) {
  if (action.label === 'Delete') inbox.value = inbox.value.filter((t) => t.id !== tx.id)
  log.value = [`${action.label}: ${tx.title}`, ...log.value].slice(0, 3)
}

// Two years of movements, a dozen a day
const merchants = [
  ['Blue Bottle Coffee', 'food'], ['Green Market', 'groceries'], ['City Metro', 'transport'], ['Noodle Bar', 'food'],
  ['Streamly', 'subscriptions'], ['Maya Chen', 'transfer'],
] as const
const history: Transaction[] = Array.from({ length: 8000 }, (_, i) => {
  const [title, category] = merchants[(i * 7) % merchants.length]!
  const income = i % 97 === 0
  return {
    id: i,
    date: daysAgo(Math.floor(i / 12), 21 - (i % 12)),
    amount: income ? 3250 : -Math.round(((i * 37) % 9000) / 3) / 10 - 1,
    title: income ? 'Acme Corp' : title,
    category: income ? 'salary' : category,
  }
})

const props: PropDef[] = [
  { name: 'transactions', type: 'Transaction[]', description: '{ id, date, amount, title, subtitle?, category?, icon?, color?, pending?, currency? }. amount is signed (negative is money out); date is YYYY-MM-DD, an ISO date-time, a timestamp or a Date' },
  { name: 'currency', type: 'string', default: "'USD'", description: 'ISO 4217 code for amounts and totals; a row with its own currency is formatted in it and left out of the day total' },
  { name: 'categories', type: 'Record<string, TransactionCategory>', description: "{ label, icon?, color? } per category key: the row's second line, icon and circle color (a key role shows as its tonal container)" },
  { name: 'groupBy', type: "'day' | 'month'", default: "'day'", description: 'Headers per day (Today, Yesterday, then the date) or per month' },
  { name: 'sort', type: "'desc' | 'asc' | 'none'", default: "'desc'", description: 'Newest first, oldest first, or as given' },
  { name: 'amountColors', type: "'income' | 'both' | 'none'", default: "'income'", description: 'Income in the success color; both also colors expenses in error' },
  { name: 'showTotals', type: 'boolean', default: 'true', description: "Each group's total in its header" },
  { name: 'sticky', type: 'boolean', default: 'true', description: 'Headers stick to the top of the scrolling area' },
  { name: 'clickable', type: 'boolean', default: 'false', description: 'Rows are buttons that emit select' },
  { name: 'swipeActions', type: 'SwipeAction[] | (tx) => SwipeAction[]', description: "Actions revealed by swiping a row (MSwipeActions' actions)" },
  { name: 'fullSwipe', type: "boolean | 'start' | 'end'", default: 'false', description: "Swiping far enough commits the side's first action" },
  { name: 'virtual', type: 'boolean', default: 'false', description: 'Renders only the rows in view; the list scrolls itself, so give it a height' },
  { name: 'itemHeight', type: 'number', default: '72', description: 'Estimated row height before measuring (virtual)' },
  { name: 'locale', type: 'string', default: "the app's", description: 'BCP 47 language for dates and amounts' },
]

const slots: SlotDef[] = [
  { name: 'header', description: "A group header's content", scope: '{ group, formattedTotal }' },
  { name: 'leading', description: "A row's icon", scope: '{ transaction, category }' },
  { name: 'trailing', description: "A row's amount", scope: '{ transaction, formatted }' },
  { name: 'item', description: 'A whole row (the swipe actions stay)', scope: '{ transaction, category, formatted }' },
  { name: 'empty', description: 'Shown when there are no transactions' },
]

const events: EventDef[] = [
  { name: 'select', payload: 'Transaction', description: 'A row was clicked (clickable)' },
  { name: 'action', payload: '(action, transaction, side)', description: 'A swipe action was used' },
  { name: 'end-reached', payload: '—', description: 'With virtual, the last rows came into view' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTransactionList</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A bank or wallet app's movements, grouped by day under sticky headers that carry the day's total. Rows show the
        category's icon on a tonal circle, the counterpart, the category and the signed amount formatted for the
        currency, income in green. Rows can be clickable, reveal swipe actions, and with <code>virtual</code> only the
        rows on screen are rendered, for years of history.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Account activity"
      description="Scroll the card: each day's header sticks until the next one takes its place. The pending ride is dimmed; the hotel deposit is in euros and stays out of its day's total."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;h-96 w-full max-w-md overflow-y-auto!&quot;>
  <MTransactionList :transactions=&quot;account&quot; :categories=&quot;categories&quot; clickable @select=&quot;picked = $event&quot; />
</MCard>
<p>{{ picked ? \`\${picked.title}: \${picked.amount}\` : 'Click a row' }}</p>`"
      :script="`import { ref } from 'vue'
import { MTransactionList, MCard } from '@m3ui-vue/m3ui-vue'
import type { Transaction, TransactionCategory } from '@m3ui-vue/m3ui-vue'

function daysAgo(n: number, h: number, m = 0) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  d.setHours(h, m, 0, 0)
  return d
}

const categories: Record<string, TransactionCategory> = {
  food: { label: 'Food & drink', icon: 'restaurant', color: 'tertiary' },
  groceries: { label: 'Groceries', icon: 'local_grocery_store', color: 'secondary' },
  transport: { label: 'Transport', icon: 'directions_bus', color: 'primary' },
  salary: { label: 'Salary', icon: 'payments', color: 'success' },
  subscriptions: { label: 'Subscriptions', icon: 'autorenew', color: 'secondary' },
  transfer: { label: 'Transfer', icon: 'swap_horiz', color: 'primary' },
}

const account: Transaction[] = [
  { id: 1, date: daysAgo(0, 9, 12), amount: -4.6, title: 'Blue Bottle Coffee', category: 'food' },
  { id: 2, date: daysAgo(0, 8, 30), amount: -2.9, title: 'City Metro', category: 'transport', pending: true },
  { id: 3, date: daysAgo(1, 19, 40), amount: -64.18, title: 'Green Market', category: 'groceries' },
  { id: 4, date: daysAgo(1, 13, 5), amount: 120, title: 'Maya Chen', subtitle: 'Dinner split', category: 'transfer' },
  { id: 5, date: daysAgo(1, 7, 0), amount: -11.99, title: 'Streamly', category: 'subscriptions' },
  { id: 6, date: daysAgo(3, 9, 0), amount: 3250, title: 'Acme Corp', category: 'salary' },
  { id: 7, date: daysAgo(3, 12, 20), amount: -18.5, title: 'Noodle Bar', category: 'food' },
  { id: 8, date: daysAgo(4, 18, 10), amount: -42, title: 'Hotel Arts', subtitle: 'Deposit', currency: 'EUR', icon: 'hotel', color: 'tertiary' },
]
const picked = ref<Transaction | null>(null)`"
    >
      <div class="flex w-full flex-col items-center gap-3">
        <MCard variant="outlined" class="h-96 w-full max-w-md overflow-y-auto!">
          <MTransactionList :transactions="account" :categories="categories" clickable @select="picked = $event" />
        </MCard>
        <p class="text-body-medium text-on-surface-variant">{{ picked ? `${picked.title}: ${picked.amount}` : 'Click a row' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Swipe actions"
      description="Swipe a row (or drag it with the mouse): Split on the start side, Delete on the end side; a long swipe commits either one (full-swipe; pass &quot;start&quot; or &quot;end&quot; for only one side). amountColors=&quot;both&quot; shows expenses in the error color."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-md&quot;>
  <MTransactionList
    :transactions=&quot;inbox&quot;
    :categories=&quot;categories&quot;
    :swipe-actions=&quot;actions&quot;
    full-swipe
    amount-colors=&quot;both&quot;
    @action=&quot;onAction&quot;
  />
</MCard>`"
      :script="`import { ref } from 'vue'
import { MTransactionList, MCard } from '@m3ui-vue/m3ui-vue'
import type { Transaction, SwipeAction } from '@m3ui-vue/m3ui-vue'

// categories and account: as in the first demo
const inbox = ref<Transaction[]>(account.map((t) => ({ ...t })))
const actions: SwipeAction[] = [
  { label: 'Split', icon: 'call_split', side: 'start', color: 'secondary' },
  { label: 'Delete', icon: 'delete', color: 'error' },
]
const log = ref<string[]>([])
function onAction(action: SwipeAction, tx: Transaction) {
  if (action.label === 'Delete') inbox.value = inbox.value.filter((t) => t.id !== tx.id)
  log.value = [\`\${action.label}: \${tx.title}\`, ...log.value].slice(0, 3)
}`"
    >
      <div class="flex w-full flex-col items-center gap-3">
        <MCard variant="outlined" class="w-full max-w-md">
          <MTransactionList
            :transactions="inbox"
            :categories="categories"
            :swipe-actions="actions"
            full-swipe
            amount-colors="both"
            @action="onAction"
          />
        </MCard>
        <p v-for="line in log" :key="line" class="font-mono text-body-small text-on-surface-variant">{{ line }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Years of history, virtualized"
      description="8,000 movements: with virtual only the rows in view exist, and the header of the day you're in stays pinned. The list scrolls itself, so it gets a height."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-md&quot;>
  <MTransactionList :transactions=&quot;history&quot; :categories=&quot;categories&quot; virtual class=&quot;h-[420px]&quot; />
</MCard>`"
      :script="`import { MTransactionList, MCard } from '@m3ui-vue/m3ui-vue'
import type { Transaction } from '@m3ui-vue/m3ui-vue'

// Two years of movements, a dozen a day (daysAgo and categories as in the first demo)
const merchants = [
  ['Blue Bottle Coffee', 'food'], ['Green Market', 'groceries'], ['City Metro', 'transport'], ['Noodle Bar', 'food'],
  ['Streamly', 'subscriptions'], ['Maya Chen', 'transfer'],
] as const
const history: Transaction[] = Array.from({ length: 8000 }, (_, i) => {
  const [title, category] = merchants[(i * 7) % merchants.length]!
  const income = i % 97 === 0
  return {
    id: i,
    date: daysAgo(Math.floor(i / 12), 21 - (i % 12)),
    amount: income ? 3250 : -Math.round(((i * 37) % 9000) / 3) / 10 - 1,
    title: income ? 'Acme Corp' : title,
    category: income ? 'salary' : category,
  }
})`"
    >
      <MCard variant="outlined" class="w-full max-w-md">
        <MTransactionList :transactions="history" :categories="categories" virtual class="h-[420px]" />
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MTransactionList" />
  </div>
</template>
