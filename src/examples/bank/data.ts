// Kestrel's made-up data: accounts, cards, people you send money to, categories, and three months of
// transactions generated from a seed (the same history on every visit, always ending today).
import type { TransactionCategory, WalletCard } from '@m3ui-vue/m3ui-vue'

export const CURRENCY = 'USD'
export const money = (n: number, opts: Intl.NumberFormatOptions = {}) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: CURRENCY, ...opts }).format(n)

export interface Account {
  id: string
  name: string
  kind: 'checking' | 'savings' | 'goal'
  icon: string
  /** Last four of the account number */
  number: string
  balance: number
  /** Goals only */
  goal?: number
  color: 'primary' | 'secondary' | 'tertiary'
}

export const accounts: Account[] = [
  { id: 'everyday', name: 'Everyday', kind: 'checking', icon: 'account_balance_wallet', number: '4407', balance: 4218.36, color: 'primary' },
  { id: 'rainy', name: 'Rainy day', kind: 'savings', icon: 'savings', number: '9120', balance: 12640.0, color: 'secondary' },
  { id: 'trip', name: 'Kyoto trip', kind: 'goal', icon: 'flight_takeoff', number: '3318', balance: 2310.5, goal: 5000, color: 'tertiary' },
]

export interface Card extends WalletCard {
  id: string
  account: string
  frozen: boolean
  online: boolean
  contactless: boolean
  abroad: boolean
  /** Monthly spending limit */
  limit: number
  virtual?: boolean
}

export const cards: Card[] = [
  { id: 'debit', label: 'Everyday debit', last4: '4407', brand: 'visa', holder: 'ALEX MORGAN', expiry: '08/29', color: 'primary', shape: 'Cookie9Sided', account: 'everyday', frozen: false, online: true, contactless: true, abroad: false, limit: 2500 },
  { id: 'credit', label: 'Kestrel credit', last4: '8812', brand: 'mastercard', holder: 'ALEX MORGAN', expiry: '02/28', color: 'tertiary', shape: 'Clover4Leaf', account: 'everyday', frozen: false, online: true, contactless: true, abroad: true, limit: 4000 },
  { id: 'virtual', label: 'Online shopping', last4: '2093', brand: 'visa', holder: 'ALEX MORGAN', expiry: '11/27', color: 'secondary', shape: 'Sunny', account: 'everyday', frozen: true, online: true, contactless: false, abroad: false, limit: 300, virtual: true },
]

export const categories: Record<string, TransactionCategory> = {
  groceries: { label: 'Groceries', icon: 'local_grocery_store', color: 'success' },
  dining: { label: 'Eating out', icon: 'restaurant', color: 'tertiary' },
  transport: { label: 'Transport', icon: 'directions_bus', color: 'info' },
  shopping: { label: 'Shopping', icon: 'shopping_bag', color: 'secondary' },
  bills: { label: 'Bills', icon: 'receipt_long', color: 'warning' },
  fun: { label: 'Entertainment', icon: 'theaters', color: 'primary' },
  health: { label: 'Health', icon: 'favorite', color: 'error' },
  income: { label: 'Income', icon: 'payments', color: 'success' },
  transfer: { label: 'Transfer', icon: 'sync_alt', color: 'secondary' },
}

/** What each category may spend a month */
export const budgets: Record<string, number> = {
  groceries: 520, dining: 260, transport: 140, shopping: 300, bills: 1650, fun: 120, health: 90,
}

export interface Contact {
  id: string
  name: string
  handle: string
  /** Two colors for the generated avatar */
  hue: number
}
export const contacts: Contact[] = [
  { id: 'sam', name: 'Sam Rivera', handle: '@samr', hue: 18 },
  { id: 'priya', name: 'Priya Nair', handle: '@priya.n', hue: 280 },
  { id: 'jonas', name: 'Jonas Becker', handle: '@jbecker', hue: 200 },
  { id: 'mei', name: 'Mei Tanaka', handle: '@meit', hue: 340 },
  { id: 'omar', name: 'Omar Haddad', handle: '@omarh', hue: 140 },
  { id: 'lucia', name: 'Lucía Romero', handle: '@lu.romero', hue: 45 },
]

// Merchants by category: [name, smallest, largest]
const merchants: Record<string, [string, number, number][]> = {
  groceries: [['Greenleaf Market', 18, 96], ['Corner Pantry', 6, 28], ['Harvest Co-op', 24, 120]],
  dining: [['Bluefin Sushi', 22, 64], ['Ember Pizza', 14, 38], ['Morning Ritual Café', 4, 12], ['Taquería Sol', 9, 26]],
  transport: [['Metro Transit', 2.75, 2.75], ['Zip Rides', 9, 31], ['Fuel Stop', 32, 58]],
  shopping: [['Threadline', 28, 140], ['Pageturn Books', 12, 44], ['Gadget Barn', 19, 210]],
  fun: [['Lumen Cinema', 13, 28], ['Streambox', 11.99, 11.99], ['Arcadia Games', 9, 59]],
  health: [['Pulse Gym', 39, 39], ['Wellspring Pharmacy', 7, 36]],
}
const bills: [string, number, number][] = [['Brightwire Internet', 4, 59.99], ['City Power & Water', 9, 84.2], ['Nestwell Rent', 1, 1350], ['Cellio Mobile', 15, 35]]

export interface Tx {
  id: string
  date: string
  amount: number
  title: string
  category: string
  account: string
  card?: string
  pending?: boolean
  note?: string
  hidden?: boolean
}

// A tiny seeded random, so the history is the same on every visit
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const atNoon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)

export function generateHistory(): Tx[] {
  const r = rng(7)
  const out: Tx[] = []
  const today = atNoon(new Date())
  // From the 1st of the month three months back, so whole months add up
  const first = new Date(today.getFullYear(), today.getMonth() - 3, 1, 12)
  const days = Math.round((today.getTime() - first.getTime()) / 86_400_000)
  let n = 0
  const add = (d: Date, t: Omit<Tx, 'id' | 'date'>) => out.push({ id: `t${++n}`, date: iso(d), ...t })
  for (let back = days; back >= 0; back--) {
    const d = new Date(today)
    d.setDate(d.getDate() - back)
    const dom = d.getDate()
    // Payday on the 1st and the 15th
    if (dom === 1 || dom === 15) add(d, { amount: 2840, title: 'Northwind Studio · Salary', category: 'income', account: 'everyday' })
    for (const [name, day, amt] of bills) if (dom === day) add(d, { amount: -amt, title: name, category: 'bills', account: 'everyday', card: 'debit' })
    if (dom === 2) add(d, { amount: -250, title: 'To Kyoto trip', category: 'transfer', account: 'everyday' })
    // Two or three purchases most days
    const count = Math.floor(r() * 3.4)
    for (let i = 0; i < count; i++) {
      const keys = ['groceries', 'dining', 'dining', 'transport', 'transport', 'shopping', 'fun', 'health', 'groceries']
      const cat = keys[Math.floor(r() * keys.length)]!
      const list = merchants[cat]!
      const [name, lo, hi] = list[Math.floor(r() * list.length)]!
      const amount = Math.round((lo + (hi - lo) * r() ** 1.6) * 100) / 100
      const card = cat === 'shopping' && r() < 0.4 ? 'virtual' : r() < 0.3 ? 'credit' : 'debit'
      add(d, { amount: -amount, title: name, category: cat, account: 'everyday', card, pending: back === 0 && i === 0 })
    }
    if (r() < 0.06) {
      const c = contacts[Math.floor(r() * contacts.length)]!
      add(d, { amount: Math.round(r() * 60 + 10), title: `${c.name}`, category: 'transfer', account: 'everyday', note: 'Paid you back' })
    }
  }
  return out
}

/** A generated avatar: initials on two hues of a person's own color (no photos in the examples) */
export function avatarSvg(c: Contact) {
  const initials = c.name.split(' ').map((p) => p[0]).join('').slice(0, 2)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${c.hue} 70% 72%)"/><stop offset="1" stop-color="hsl(${(c.hue + 40) % 360} 60% 48%)"/></linearGradient></defs><rect width="80" height="80" fill="url(#g)"/><circle cx="64" cy="14" r="22" fill="#fff" opacity=".18"/><text x="40" y="51" font-family="system-ui,sans-serif" font-size="28" font-weight="600" fill="#fff" text-anchor="middle">${initials}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
