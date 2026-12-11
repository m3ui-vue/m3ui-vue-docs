// What Bambo remembers between visits (localStorage): the days you've woken him, the corner you left him in, the
// palettes you've tried, his hidden achievements. One JSON key; a broken or missing value starts him fresh.
import { reactive } from 'vue'
import { trophyIds, type TrophyId } from './lines'

export type Corner = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'
export const corners: Corner[] = ['bottom-end', 'bottom-start', 'top-end', 'top-start']

interface Memory {
  /** Distinct days (local date) he's been woken on, and the last one */
  dayCount: number
  lastDay: string
  todayWakes: number
  totalWakes: number
  corner: Corner
  cornersVisited: Corner[]
  /** Palette ids picked while the site was open (not the random one it starts with) */
  palettes: string[]
  /** Demo interactions he reacted to, pages visited while he was out */
  demos: number
  pages: number
  /** Achievement id → when it was earned */
  trophies: Partial<Record<TrophyId, number>>
}

const KEY = 'm3ui-docs-bambo'

function fresh(): Memory {
  return { dayCount: 0, lastDay: '', todayWakes: 0, totalWakes: 0, corner: 'bottom-end', cornersVisited: ['bottom-end'], palettes: [], demos: 0, pages: 0, trophies: {} }
}

function load(): Memory {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Memory> | null
    if (saved && typeof saved === 'object') {
      const m = { ...fresh(), ...saved }
      if (!corners.includes(m.corner)) m.corner = 'bottom-end'
      return m
    }
  } catch { /* unavailable or broken: start fresh */ }
  return fresh()
}

export const memory = reactive(load())

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)) } catch { /* private mode, full storage: he forgets */ }
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** Counts a wake; says whether it's the first ever and whether it's a new day */
export function recordWake() {
  const day = today()
  const firstEver = memory.totalWakes === 0
  const newDay = memory.lastDay !== day
  if (newDay) {
    memory.dayCount++
    memory.lastDay = day
    memory.todayWakes = 0
  }
  memory.todayWakes++
  memory.totalWakes++
  save()
  return { firstEver, newDay }
}

export function setCorner(c: Corner) {
  memory.corner = c
  if (!memory.cornersVisited.includes(c)) memory.cornersVisited.push(c)
  save()
}

/** Earns an achievement; true only the first time */
export function earn(id: TrophyId): boolean {
  if (memory.trophies[id]) return false
  memory.trophies[id] = Date.now()
  save()
  return true
}

export const earned = () => trophyIds.filter((id) => memory.trophies[id]).sort((a, b) => memory.trophies[a]! - memory.trophies[b]!)
