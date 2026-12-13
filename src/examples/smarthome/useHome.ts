// Hearth's state, shared by every view: rooms and their devices, scenes, the thermostat zones, the energy meter
// and the weather outside. Module-level, so it survives switching tabs. Everything is made up and runs in the page.
import { computed, reactive, ref } from 'vue'
import type { DeviceTileType, ThermostatMode, WeatherDay, WeatherHour } from '@m3ui-vue/m3ui-vue'

export type View = 'home' | 'climate' | 'energy'

export interface Room { id: string; name: string; icon: string }
export const rooms: Room[] = [
  { id: 'living', name: 'Living room', icon: 'weekend' },
  { id: 'kitchen', name: 'Kitchen', icon: 'countertops' },
  { id: 'bedroom', name: 'Bedroom', icon: 'bed' },
  { id: 'office', name: 'Office', icon: 'desk' },
  { id: 'outside', name: 'Outside', icon: 'yard' },
]

export interface Device {
  id: string
  room: string
  label: string
  type: DeviceTileType
  on: boolean
  /** Brightness, speed, volume or how open (0–100), for the devices that have one */
  level?: number | null
  /** Watts while on */
  watts: number
  color?: 'primary' | 'secondary' | 'tertiary'
}

const devices = reactive<Device[]>([
  { id: 'l-ceiling', room: 'living', label: 'Ceiling lights', type: 'light', on: true, level: 70, watts: 36 },
  { id: 'l-lamp', room: 'living', label: 'Reading lamp', type: 'light', on: false, level: 40, watts: 9 },
  { id: 'l-tv', room: 'living', label: 'TV', type: 'tv', on: false, watts: 110, color: 'tertiary' },
  { id: 'l-speaker', room: 'living', label: 'Speaker', type: 'speaker', on: true, level: 35, watts: 14, color: 'secondary' },
  { id: 'l-blinds', room: 'living', label: 'Blinds', type: 'blinds', on: true, level: 80, watts: 0, color: 'secondary' },
  { id: 'k-lights', room: 'kitchen', label: 'Pendants', type: 'light', on: true, level: 100, watts: 24 },
  { id: 'k-coffee', room: 'kitchen', label: 'Coffee maker', type: 'plug', on: false, watts: 900, color: 'tertiary' },
  { id: 'k-dish', room: 'kitchen', label: 'Dishwasher', type: 'plug', on: true, watts: 1200, color: 'tertiary' },
  { id: 'b-lights', room: 'bedroom', label: 'Bedside', type: 'light', on: false, level: 25, watts: 8 },
  { id: 'b-fan', room: 'bedroom', label: 'Ceiling fan', type: 'fan', on: false, level: 50, watts: 45, color: 'secondary' },
  { id: 'b-blinds', room: 'bedroom', label: 'Blinds', type: 'blinds', on: false, level: 0, watts: 0, color: 'secondary' },
  { id: 'o-lamp', room: 'office', label: 'Desk lamp', type: 'light', on: true, level: 85, watts: 11 },
  { id: 'o-monitor', room: 'office', label: 'Monitors', type: 'plug', on: true, watts: 65, color: 'tertiary' },
  { id: 'x-door', room: 'outside', label: 'Front door', type: 'lock', on: true, watts: 0, color: 'tertiary' },
  { id: 'x-garage', room: 'outside', label: 'Garage', type: 'lock', on: false, watts: 0, color: 'tertiary' },
  { id: 'x-porch', room: 'outside', label: 'Porch light', type: 'light', on: false, level: 100, watts: 12 },
  { id: 'x-camera', room: 'outside', label: 'Porch camera', type: 'camera', on: true, watts: 6, color: 'secondary' },
])

export interface Scene { value: string; label: string; icon: string; set: Record<string, [boolean, number?]>; temp?: number }
export const scenes: Scene[] = [
  { value: 'morning', label: 'Morning', icon: 'wb_twilight', temp: 21, set: { 'l-ceiling': [true, 80], 'l-blinds': [true, 100], 'b-blinds': [true, 100], 'k-lights': [true, 100], 'k-coffee': [true], 'l-speaker': [true, 30], 'x-porch': [false] } },
  { value: 'away', label: 'Away', icon: 'directions_walk', temp: 17, set: Object.fromEntries([['x-door', [true]], ['x-garage', [true]], ['x-camera', [true]], ...['l-ceiling', 'l-lamp', 'l-tv', 'l-speaker', 'k-lights', 'k-coffee', 'b-lights', 'b-fan', 'o-lamp', 'o-monitor', 'x-porch'].map((id) => [id, [false]])]) },
  { value: 'movie', label: 'Movie', icon: 'movie', set: { 'l-ceiling': [true, 12], 'l-lamp': [false], 'l-tv': [true], 'l-speaker': [true, 60], 'l-blinds': [false, 0], 'k-lights': [false] } },
  { value: 'night', label: 'Night', icon: 'bedtime', temp: 19, set: { 'l-ceiling': [false], 'l-lamp': [false], 'l-tv': [false], 'l-speaker': [false], 'k-lights': [false], 'b-lights': [true, 10], 'b-blinds': [false, 0], 'x-door': [true], 'x-garage': [true], 'x-porch': [true, 40], 'o-lamp': [false], 'o-monitor': [false] } },
]

export interface Zone { id: string; name: string; target: number; current: number; mode: ThermostatMode; humidity: number }
const zones = reactive<Zone[]>([
  { id: 'living', name: 'Living room', target: 21.5, current: 20.4, mode: 'heat', humidity: 44 },
  { id: 'bedroom', name: 'Bedroom', target: 19, current: 19.6, mode: 'auto', humidity: 51 },
  { id: 'office', name: 'Office', target: 22, current: 23.8, mode: 'cool', humidity: 39 },
])

const view = ref<View>('home')
const scene = ref<string | null>(null)
const zoneId = ref('living')
const cameraOpen = ref(false)

function applyScene(id: string | null) {
  scene.value = id
  const s = scenes.find((x) => x.value === id)
  if (!s) return
  for (const d of devices) {
    const v = s.set[d.id]
    if (!v) continue
    d.on = v[0]
    if (v[1] !== undefined && d.level !== undefined) d.level = v[1]
  }
  if (s.temp) for (const z of zones) if (z.mode !== 'off') z.target = s.temp
}

/** A device changed by hand: no scene is active any more */
function setDevice(d: Device, on: boolean) {
  d.on = on
  scene.value = null
}

// ── The weather outside: a mild winter day, generated around the current hour ──
const conditions = [
  { icon: 'clear_night', label: 'Clear' }, { icon: 'partly_cloudy_day', label: 'Partly cloudy' },
  { icon: 'sunny', label: 'Sunny' }, { icon: 'cloud', label: 'Cloudy' }, { icon: 'rainy', label: 'Light rain' },
]
function hourly(): WeatherHour[] {
  const now = new Date()
  now.setMinutes(0, 0, 0)
  return Array.from({ length: 24 }, (_, i) => {
    const t = new Date(now.getTime() + i * 3_600_000)
    const h = t.getHours()
    const temp = Math.round(8 + 6 * Math.sin(((h - 9) / 24) * 2 * Math.PI) + (i > 14 ? -1 : 0))
    const night = h < 7 || h > 18
    const rain = i >= 15 && i <= 19
    const c = rain ? conditions[4]! : night ? conditions[0]! : h < 11 || h > 15 ? conditions[1]! : conditions[2]!
    return { time: t, icon: c.icon, condition: c.label, temp, precip: rain ? 40 + (i - 15) * 10 : i > 12 ? 10 : 0 }
  })
}
function daily(): WeatherDay[] {
  const d = new Date()
  const plan = [[4, 14, 2], [6, 12, 4], [3, 9, 3], [1, 8, 1], [2, 11, 2], [5, 13, 1], [6, 15, 2]]
  return plan.map(([lo, hi, c], i) => ({ date: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i), icon: conditions[c!]!.icon, condition: conditions[c!]!.label, min: lo!, max: hi!, precip: c === 4 ? 60 : 0 }))
}
const weatherHours = ref(hourly())
const weatherDays = ref(daily())
const outside = computed(() => weatherHours.value[0]!)

// ── Energy: the live draw is what's on, plus the fridge and the rest of the house in the background ──
const BASE_W = 180
const liveW = computed(() => BASE_W + devices.filter((d) => d.on).reduce((s, d) => s + d.watts * (d.level != null && d.type === 'light' ? d.level / 100 : 1), 0))
/** The last 40 readings (every 3s while the app is open), in kW */
const readings = ref<number[]>(Array.from({ length: 40 }, (_, i) => +(1.1 + Math.sin(i / 5) * 0.35 + (i % 7 === 0 ? 0.4 : 0)).toFixed(2)))
let timer = 0
function startMeter() {
  if (timer) return
  timer = window.setInterval(() => {
    const kw = +((liveW.value + Math.random() * 60 - 30) / 1000).toFixed(2)
    readings.value = [...readings.value.slice(1), kw]
  }, 3000)
}
function stopMeter() {
  clearInterval(timer)
  timer = 0
}
/** Today by hour, kWh: a morning and an evening peak; future hours are 0 */
const todayHours = computed(() => {
  const h = new Date().getHours()
  return Array.from({ length: 24 }, (_, i) => (i > h ? 0 : +(0.25 + 0.9 * Math.exp(-((i - 8) ** 2) / 4) + 1.4 * Math.exp(-((i - 19) ** 2) / 5) + (i === h ? liveW.value / 2000 : 0)).toFixed(2)))
})
const todayKwh = computed(() => todayHours.value.reduce((s, v) => s + v, 0))
const solarKwh = computed(() => {
  const h = new Date().getHours()
  return Array.from({ length: Math.min(h + 1, 24) }, (_, i) => Math.max(0, 1.6 * Math.sin(((i - 7) / 10) * Math.PI))).reduce((s, v) => s + v, 0)
})
export const PRICE = 0.21 // per kWh

export function useHome() {
  return {
    view, devices, zones, scene, zoneId, cameraOpen, weatherHours, weatherDays, outside,
    liveW, readings, todayHours, todayKwh, solarKwh,
    applyScene, setDevice, startMeter, stopMeter,
  }
}
