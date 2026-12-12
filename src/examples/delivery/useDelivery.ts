// Morsel's state, shared by every view: the orders, the story that moves them along (the kitchen, the ride),
// the chat with each courier. Module-level, so it survives going back and forth between the list and an order.
import { computed, ref } from 'vue'
import { couriers, restaurants, ROUTES } from './data'
import type { Courier, Restaurant } from './data'

export type Stage = 0 | 1 | 2 | 3 // placed, preparing, on the way, delivered
export interface Message { from: 'me' | 'courier'; text: string; at: number }
export interface Rating { food: number; courier: number; tip: number; comment: string }
export interface Order {
  id: number
  restaurant: string
  courier: string
  items: { name: string; qty: number; price: number }[]
  fee: number
  placedAt: number
  stage: Stage
  /** The kitchen's progress, 0–1 */
  kitchen: number
  /** The ride's, 0–1 of the route */
  progress: number
  status: 'active' | 'delayed' | 'canceled'
  acceptedAt?: number
  pickedAt?: number
  deliveredAt?: number
  rating?: Rating
  messages: Message[]
  unread: number
  typing: boolean
  /** How many of the courier's replies were used */
  replied: number
}

/** Story time the kitchen takes, in seconds */
export const PREP_S = 6 * 60
/** Seconds a new order waits for the restaurant to accept it */
const ACCEPT_S = 40
const MIN = 60_000

export const restaurantOf = (o: Order): Restaurant => restaurants.find((r) => r.id === o.restaurant)!
export const courierOf = (o: Order): Courier => couriers.find((c) => c.id === o.courier)!
export const routeOf = (o: Order) => ROUTES[restaurantOf(o).route]!
export const totalOf = (o: Order) => o.items.reduce((s, i) => s + i.qty * i.price, 0) + o.fee + (o.rating?.tip ?? 0)
export const countOf = (o: Order) => o.items.reduce((s, i) => s + i.qty, 0)
export const isActive = (o: Order) => o.stage < 3 && o.status !== 'canceled'

/** Story seconds left until it arrives */
export function secondsLeft(o: Order) {
  const ride = routeOf(o).duration
  if (o.stage === 0) return ACCEPT_S + PREP_S + ride
  if (o.stage === 1) return (1 - o.kitchen) * PREP_S + ride
  if (o.stage === 2) return (1 - o.progress) * ride * (o.status === 'delayed' ? 1.5 : 1)
  return 0
}
/** 0–1 of the whole thing, for the list's progress bars */
export function overall(o: Order) {
  if (o.stage === 0) return 0.04
  if (o.stage === 1) return 0.05 + o.kitchen * 0.4
  if (o.stage === 2) return 0.45 + o.progress * 0.55
  return 1
}

const pick = (r: Restaurant, n: number[]) => r.menu.map((m, i) => ({ ...m, qty: n[i] ?? 0 })).filter((m) => m.qty > 0)
const now = Date.now()
const orders = ref<Order[]>([
  {
    id: 4821, restaurant: 'fuego', courier: 'martina', items: pick(restaurants[0]!, [2, 1, 1]), fee: 1.99,
    placedAt: now - 14 * MIN, acceptedAt: now - 13 * MIN, pickedAt: now - 2 * MIN, stage: 2, kitchen: 1, progress: 0.12, status: 'active',
    messages: [{ from: 'courier', text: 'Hi! I picked up your order, on my way 🛵', at: now - 2 * MIN }], unread: 1, typing: false, replied: 0,
  },
  {
    id: 4822, restaurant: 'tio', courier: 'joaquin', items: pick(restaurants[1]!, [1, 1, 2]), fee: 2.49,
    placedAt: now - 5 * MIN, acceptedAt: now - 4 * MIN, stage: 1, kitchen: 0.35, progress: 0, status: 'active',
    messages: [], unread: 0, typing: false, replied: 0,
  },
  {
    id: 4790, restaurant: 'horno', courier: 'sofia', items: pick(restaurants[2]!, [1, 1, 2]), fee: 0.99,
    placedAt: now - 26 * 60 * MIN, deliveredAt: now - 25.5 * 60 * MIN, stage: 3, kitchen: 1, progress: 1, status: 'active',
    rating: { food: 5, courier: 5, tip: 2, comment: 'Still warm!' }, messages: [], unread: 0, typing: false, replied: 0,
  },
  {
    id: 4766, restaurant: 'huerta', courier: 'martina', items: pick(restaurants[3]!, [1, 1, 1]), fee: 1.49,
    placedAt: now - 3 * 24 * 60 * MIN, deliveredAt: now - (3 * 24 * 60 - 35) * MIN, stage: 3, kitchen: 1, progress: 1, status: 'active',
    messages: [], unread: 0, typing: false, replied: 0,
  },
])

const selectedId = ref<number | null>(4821)
const showDetail = ref(false)
/** How much faster than real time the story runs */
const speed = ref(10)
const chatOpen = ref(false)

function say(o: Order, text: string) {
  o.messages.push({ from: 'courier', text, at: Date.now() })
  if (!(chatOpen.value && selectedId.value === o.id)) o.unread++
}

// ── The story: one tick a second ──
function step(o: Order, dt: number) {
  if (!isActive(o)) return
  if (o.stage === 0) {
    if (Date.now() - o.placedAt >= (ACCEPT_S * 1000) / speed.value) {
      o.stage = 1
      o.acceptedAt = Date.now()
    }
  } else if (o.stage === 1) {
    o.kitchen = Math.min(1, o.kitchen + dt / PREP_S)
    if (o.kitchen >= 1) {
      o.stage = 2
      o.pickedAt = Date.now()
      say(o, courierOf(o).replies[0]!)
      o.replied = Math.max(o.replied, 1)
    }
  } else {
    // A stretch of slow traffic on the longer rides
    const slow = routeOf(o).distance > 4000 && o.progress > 0.35 && o.progress < 0.55
    o.status = slow ? 'delayed' : 'active'
    o.progress = Math.min(1, o.progress + (dt / routeOf(o).duration) * (slow ? 0.45 : 1))
    // MMapRoute's `arrive` ends the ride when the map is open; this one ends it when it isn't
    if (o.progress >= 1 && !(selectedId.value === o.id && showDetail.value)) deliver(o)
  }
}

let timer: ReturnType<typeof setInterval> | undefined
let users = 0
export function startStory() {
  if (users++ === 0) timer = setInterval(() => orders.value.forEach((o) => step(o, speed.value)), 1000)
}
export function stopStory() {
  if (--users === 0) clearInterval(timer)
}

export function deliver(o: Order) {
  if (o.stage === 3) return
  o.stage = 3
  o.progress = 1
  o.status = 'active'
  o.deliveredAt = Date.now()
  say(o, courierOf(o).replies.at(-1)!)
}

export function cancel(o: Order) {
  o.status = 'canceled'
}

export function rate(o: Order, rating: Rating) {
  o.rating = rating
}

export function send(o: Order, text: string) {
  o.messages.push({ from: 'me', text, at: Date.now() })
  if (o.stage < 2 || o.status === 'canceled') return
  const c = courierOf(o)
  setTimeout(() => (o.typing = true), 700)
  setTimeout(() => {
    o.typing = false
    const i = Math.min(Math.max(o.replied, 1), c.replies.length - 2)
    o.replied = i + 1
    say(o, o.stage === 3 ? 'Enjoy! 🙌' : c.replies[i]!)
  }, 2400)
}

let nextId = 4823
/** The same order again, from the start */
export function reorder(o: Order) {
  const fresh: Order = {
    id: nextId++, restaurant: o.restaurant, courier: couriers[(nextId + 1) % couriers.length]!.id, items: o.items.map((i) => ({ ...i })), fee: o.fee,
    placedAt: Date.now(), stage: 0, kitchen: 0, progress: 0, status: 'active', messages: [], unread: 0, typing: false, replied: 0,
  }
  orders.value.unshift(fresh)
  return fresh
}

export function useDelivery() {
  const selected = computed(() => orders.value.find((o) => o.id === selectedId.value) ?? null)
  const active = computed(() => orders.value.filter(isActive))
  const past = computed(() => orders.value.filter((o) => !isActive(o)).sort((a, b) => (b.deliveredAt ?? b.placedAt) - (a.deliveredAt ?? a.placedAt)))
  function open(id: number) {
    selectedId.value = id
    showDetail.value = true
  }
  return { orders, selected, selectedId, showDetail, active, past, speed, chatOpen, open }
}
