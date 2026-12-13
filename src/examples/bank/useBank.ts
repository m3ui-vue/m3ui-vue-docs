// Kestrel's state, shared by every view: accounts, cards, the history, and what the views derive from it
// (this month's spending by category, the balance over time). Module-level, so it survives switching tabs.
import { computed, reactive, ref } from 'vue'
import type { Transaction } from '@m3ui-vue/m3ui-vue'
import { accounts as seedAccounts, budgets, cards as seedCards, categories, contacts, generateHistory, iso } from './data'
import type { Account, Card, Tx } from './data'

export type View = 'home' | 'cards' | 'activity' | 'budgets'

const view = ref<View>('home')
const accounts = reactive<Account[]>(seedAccounts.map((a) => ({ ...a })))
const cards = reactive<Card[]>(seedCards.map((c) => ({ ...c })))
const history = ref<Tx[]>(generateHistory())
const selectedCard = ref<string>('debit')
/** Which transaction's detail sheet is open */
const openTx = ref<string | null>(null)
const transferOpen = ref(false)
const transferTo = ref<string | null>(null)
const hideBalances = ref(false)

const total = computed(() => accounts.reduce((s, a) => s + a.balance, 0))

const monthKey = iso(new Date()).slice(0, 7)
const thisMonth = computed(() => history.value.filter((t) => t.date.startsWith(monthKey) && !t.hidden))

/** Spent this month per category (expenses only, transfers out of the list) */
const spentBy = computed(() => {
  const out: Record<string, number> = {}
  for (const t of thisMonth.value) if (t.amount < 0 && t.category in budgets) out[t.category] = (out[t.category] ?? 0) - t.amount
  return out
})
const spentTotal = computed(() => Object.values(spentBy.value).reduce((s, v) => s + v, 0))
const incomeTotal = computed(() => thisMonth.value.filter((t) => t.category === 'income').reduce((s, t) => s + t.amount, 0))
const budgetTotal = Object.values(budgets).reduce((s, v) => s + v, 0)

/** Everyday's balance at the end of each of the last `days` days, worked back from today's */
function balanceSeries(days = 30) {
  const byDay = new Map<string, number>()
  for (const t of history.value) if (t.account === 'everyday') byDay.set(t.date, (byDay.get(t.date) ?? 0) + t.amount)
  const out: number[] = []
  let bal = accounts[0]!.balance
  const d = new Date()
  for (let i = 0; i < days; i++) {
    out.unshift(Math.round(bal))
    bal -= byDay.get(iso(d)) ?? 0
    d.setDate(d.getDate() - 1)
  }
  return out
}
const balanceTrend = computed(() => balanceSeries(30))

/** Spending per month for the last six months (only three are in the history; older ones are made up to match) */
const monthly = computed(() => {
  const sums = new Map<string, number>()
  for (const t of history.value) if (t.amount < 0 && t.category in budgets) sums.set(t.date.slice(0, 7), (sums.get(t.date.slice(0, 7)) ?? 0) - t.amount)
  const d = new Date()
  d.setDate(1)
  const out: { key: string; label: string; value: number }[] = []
  const filler = [2710, 2940, 2580]
  for (let i = 5; i >= 0; i--) {
    const m = new Date(d.getFullYear(), d.getMonth() - i, 1)
    const key = iso(m).slice(0, 7)
    out.push({ key, label: m.toLocaleDateString('en-US', { month: 'short' }), value: Math.round(sums.get(key) ?? filler[i % 3]!) })
  }
  return out
})

/** The history as MTransactionList takes it */
const toList = (list: Tx[]): Transaction[] =>
  list.map((t) => ({ id: t.id, date: t.date, amount: t.amount, title: t.title, category: t.category, pending: t.pending, subtitle: t.note ? `${categories[t.category]?.label} · ${t.note}` : undefined }))

function send(to: string, amount: number, from: string, note: string) {
  const c = contacts.find((x) => x.id === to)!
  const acc = accounts.find((a) => a.id === from)!
  acc.balance = Math.round((acc.balance - amount) * 100) / 100
  const t: Tx = { id: `n${Date.now()}`, date: iso(new Date()), amount: -amount, title: c.name, category: 'transfer', account: from, note: note || undefined, pending: true }
  history.value = [...history.value, t]
  setTimeout(() => { t.pending = false; history.value = [...history.value] }, 4000)
  return t
}

function setCategory(id: string, category: string) {
  history.value = history.value.map((t) => (t.id === id ? { ...t, category } : t))
}
function hide(id: string) {
  history.value = history.value.map((t) => (t.id === id ? { ...t, hidden: true } : t))
}
function unhide(id: string) {
  history.value = history.value.map((t) => (t.id === id ? { ...t, hidden: false } : t))
}

export function useBank() {
  return {
    view, accounts, cards, history, selectedCard, openTx, transferOpen, transferTo, hideBalances,
    total, thisMonth, spentBy, spentTotal, incomeTotal, budgetTotal, balanceTrend, monthly,
    toList, send, setCategory, hide, unhide,
    openTransfer(to: string | null = null) { transferTo.value = to; transferOpen.value = true },
  }
}
