// Notch's made-up data: the services, the barbers (with generated SVG portraits), opening hours, and the busy
// blocks of each day, generated from a seed so a day always looks the same.
import type { SlotInfo } from '@m3ui-vue/m3ui-vue'

export const money = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)

export interface Service { id: string; name: string; description: string; minutes: number; price: number; icon: string; popular?: boolean }
export const services: Service[] = [
  { id: 'cut', name: 'Classic cut', description: 'Scissors and clippers, washed and styled', minutes: 30, price: 32, icon: 'content_cut', popular: true },
  { id: 'fade', name: 'Skin fade', description: 'A fade down to the skin, sharp lines', minutes: 45, price: 38, icon: 'gradient' },
  { id: 'combo', name: 'Cut & beard', description: 'A full cut and a beard shaped to match', minutes: 60, price: 52, icon: 'face', popular: true },
  { id: 'beard', name: 'Beard trim', description: 'Shape, line up and a little oil', minutes: 20, price: 18, icon: 'face_retouching_natural' },
  { id: 'shave', name: 'Hot towel shave', description: 'Straight razor, hot towels, balm', minutes: 30, price: 30, icon: 'spa' },
  { id: 'kids', name: 'Kids cut', description: 'Under 12, with a lollipop', minutes: 25, price: 22, icon: 'child_care' },
]
export interface Extra { id: string; name: string; minutes: number; price: number; icon: string }
export const extras: Extra[] = [
  { id: 'wash', name: 'Wash & scalp massage', minutes: 10, price: 8, icon: 'shower' },
  { id: 'brows', name: 'Eyebrows', minutes: 5, price: 6, icon: 'visibility' },
  { id: 'color', name: 'Grey blending', minutes: 15, price: 20, icon: 'palette' },
]

export interface Barber {
  id: string
  name: string
  role: string
  rating: number
  reviews: number
  /** Weekdays off, 0 = Sunday */
  off: number[]
  specialties: string[]
  /** Portrait: background hue, skin tone, hair color, hair style */
  look: { hue: number; skin: string; hair: string; style: 0 | 1 | 2 | 3; beard?: boolean }
}
export const barbers: Barber[] = [
  { id: 'dani', name: 'Dani Okafor', role: 'Owner · 14 years', rating: 4.9, reviews: 412, off: [0, 1], specialties: ['Fades', 'Beards'], look: { hue: 28, skin: '#8d5a3b', hair: '#1f1712', style: 0, beard: true } },
  { id: 'marco', name: 'Marco Villa', role: 'Senior barber', rating: 4.8, reviews: 268, off: [0, 3], specialties: ['Classic cuts', 'Shaves'], look: { hue: 205, skin: '#e0b48f', hair: '#4a2f1d', style: 1 } },
  { id: 'ines', name: 'Inés Duarte', role: 'Barber · color', rating: 4.9, reviews: 187, off: [0, 2], specialties: ['Long hair', 'Grey blending'], look: { hue: 320, skin: '#c99272', hair: '#6b2c1c', style: 2 } },
  { id: 'theo', name: 'Theo Lind', role: 'Barber', rating: 4.7, reviews: 96, off: [0, 4], specialties: ['Kids', 'Textured crops'], look: { hue: 150, skin: '#f1cfb1', hair: '#d8b46a', style: 3, beard: true } },
]

/** Open 9:00–19:00 (Saturday 9:00–16:00), closed on Sunday; lunch 13:00–14:00 */
export function hoursOf(day: number): [number, number] | null {
  if (day === 0) return null
  return day === 6 ? [9 * 60, 16 * 60] : [9 * 60, 19 * 60]
}
export const SHOP = { name: 'Notch', tagline: 'Barbers since 2011', address: '214 Alder Street', phone: '(555) 014-2290' }

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
export { toMin, toTime }

// A seeded random per barber and day, so the same day always has the same bookings
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/** Taken blocks of a barber's day ([start, end) in minutes): other clients and lunch */
export function busyOf(barber: string, date: string): [number, number][] {
  const r = rng(hash(barber + date))
  const day = new Date(`${date}T12:00`).getDay()
  const h = hoursOf(day)
  if (!h) return []
  const out: [number, number][] = [[13 * 60, 14 * 60]]
  const n = 3 + Math.floor(r() * 5)
  for (let i = 0; i < n; i++) {
    const start = h[0] + Math.floor(r() * ((h[1] - h[0]) / 15)) * 15
    out.push([start, start + [30, 45, 60][Math.floor(r() * 3)]!])
  }
  return out
}

/** A barber's slots for a day: every half hour that fits `minutes`, booked when it overlaps anything taken */
export function slotsFor(barber: string, date: string, minutes: number, extraBusy: [number, number][] = []): SlotInfo[] {
  const day = new Date(`${date}T12:00`).getDay()
  const h = hoursOf(day)
  const b = barbers.find((x) => x.id === barber)
  if (!h || !b || b.off.includes(day)) return []
  const busy = [...busyOf(barber, date), ...extraBusy]
  const out: SlotInfo[] = []
  for (let t = h[0]; t + minutes <= h[1]; t += 30) {
    if (t < 14 * 60 && t + minutes > 13 * 60) continue // never across lunch
    const booked = busy.some(([s, e]) => t < e && t + minutes > s)
    out.push({ time: toTime(t), booked })
  }
  return out
}

/** A generated portrait (no photos in the examples): a head, a haircut, maybe a beard, on the barber's color */
export function portrait(b: Barber) {
  const { hue, skin, hair, style, beard } = b.look
  const hairs = [
    'M26 34c0-12 9-19 22-19s21 7 21 19c-4-6-11-8-21-8s-18 2-22 8z', // short crop
    'M24 38c-2-15 8-25 24-25 15 0 25 9 23 25-3-9-8-14-14-15-6 4-17 5-27 3-3 3-5 7-6 12z', // side part
    'M22 52c-4-24 6-39 26-39s30 15 26 39c-2-12-4-18-8-22-8 2-26 2-36 0-4 4-6 10-8 22z', // long
    'M27 30c2-11 11-16 21-16 11 0 19 5 21 16-3-2-5-2-7 0-2-3-5-4-8-2-3-3-8-3-11 0-3-2-6-2-9 0-3-2-5-1-7 2z', // textured
  ]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="hsl(${hue} 55% 82%)"/><circle cx="78" cy="16" r="26" fill="hsl(${hue} 60% 70%)"/><path d="M14 96c2-18 16-27 34-27s32 9 34 27z" fill="hsl(${hue} 35% 30%)"/><path d="M40 62h16v10c-4 3-12 3-16 0z" fill="${skin}"/><ellipse cx="48" cy="42" rx="19" ry="22" fill="${skin}"/>${beard ? `<path d="M30 46c2 14 9 20 18 20s16-6 18-20c-3 5-8 7-18 7s-15-2-18-7z" fill="${hair}" opacity=".92"/>` : ''}<path d="${hairs[style]}" fill="${hair}"/><circle cx="41" cy="43" r="1.8" fill="#2a1d16"/><circle cx="55" cy="43" r="1.8" fill="#2a1d16"/><path d="M43 53c3 2 7 2 10 0" stroke="#2a1d16" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
