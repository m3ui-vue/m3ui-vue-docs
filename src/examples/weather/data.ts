// Nimbus' made-up weather: every city has a climate, and a seeded generator turns it into today's conditions,
// 24 hours and 10 days. Seeded by city and day, so the forecast doesn't change on every visit; a refresh nudges it.
import type { ShapeName } from '@m3ui-vue/m3ui-vue'

export type ConditionId = 'sunny' | 'clear' | 'partly' | 'cloudy' | 'rain' | 'storm' | 'snow' | 'fog' | 'wind'

export interface Condition {
  id: ConditionId
  label: string
  /** Material Symbols name */
  icon: string
  /** The hero's shape */
  shape: ShapeName
  /** The app's scheme seed while this is the weather */
  seed: string
  /** Seed at night (clear sky and friends turn deep blue) */
  nightSeed?: string
}

export const conditions: Record<ConditionId, Condition> = {
  sunny: { id: 'sunny', label: 'Sunny', icon: 'sunny', shape: 'VerySunny', seed: '#f2a91f' },
  clear: { id: 'clear', label: 'Clear', icon: 'bedtime', shape: 'Cookie12Sided', seed: '#3c4fb3' },
  partly: { id: 'partly', label: 'Partly cloudy', icon: 'partly_cloudy_day', shape: 'Sunny', seed: '#3d8bd9', nightSeed: '#41428f' },
  cloudy: { id: 'cloudy', label: 'Cloudy', icon: 'cloud', shape: 'Puffy', seed: '#7d8aa0', nightSeed: '#4d5466' },
  rain: { id: 'rain', label: 'Rain', icon: 'rainy', shape: 'PuffyDiamond', seed: '#2f6f9f', nightSeed: '#27476e' },
  storm: { id: 'storm', label: 'Thunderstorms', icon: 'thunderstorm', shape: 'Burst', seed: '#5b3f9e' },
  snow: { id: 'snow', label: 'Snow', icon: 'weather_snowy', shape: 'Flower', seed: '#5aa6c8' },
  fog: { id: 'fog', label: 'Fog', icon: 'foggy', shape: 'Pill', seed: '#8a8f86' },
  wind: { id: 'wind', label: 'Windy', icon: 'air', shape: 'Clover8Leaf', seed: '#2c9c8a' },
}

export interface City {
  id: string
  name: string
  country: string
  /** UTC offset in hours */
  tz: number
  /** Mean temperature in °C and its daily swing */
  mean: number
  swing: number
  /** Conditions it tends to get, most likely first */
  climate: ConditionId[]
  /** Sunrise / sunset in local hours */
  sunrise: number
  sunset: number
}

export const cities: City[] = [
  { id: 'bue', name: 'Buenos Aires', country: 'Argentina', tz: -3, mean: 26, swing: 9, climate: ['sunny', 'partly', 'storm', 'cloudy'], sunrise: 5.7, sunset: 20.1 },
  { id: 'lon', name: 'London', country: 'United Kingdom', tz: 0, mean: 7, swing: 5, climate: ['cloudy', 'rain', 'fog', 'partly'], sunrise: 8.0, sunset: 15.9 },
  { id: 'tyo', name: 'Tokyo', country: 'Japan', tz: 9, mean: 9, swing: 8, climate: ['sunny', 'partly', 'cloudy', 'wind'], sunrise: 6.7, sunset: 16.5 },
  { id: 'osl', name: 'Oslo', country: 'Norway', tz: 1, mean: -4, swing: 4, climate: ['snow', 'cloudy', 'fog', 'clear'], sunrise: 9.2, sunset: 15.2 },
  { id: 'syd', name: 'Sydney', country: 'Australia', tz: 11, mean: 24, swing: 8, climate: ['sunny', 'partly', 'wind', 'storm'], sunrise: 5.7, sunset: 20.0 },
  { id: 'mex', name: 'Mexico City', country: 'Mexico', tz: -6, mean: 15, swing: 12, climate: ['sunny', 'partly', 'clear', 'cloudy'], sunrise: 7.1, sunset: 18.1 },
  { id: 'sea', name: 'Seattle', country: 'United States', tz: -8, mean: 6, swing: 4, climate: ['rain', 'cloudy', 'fog', 'rain'], sunrise: 7.9, sunset: 16.3 },
]

export interface Hour {
  /** Local hour 0–23 (of today or tomorrow) */
  hour: number
  temp: number
  condition: ConditionId
  /** Chance of precipitation, 0–100 */
  precip: number
  night: boolean
}

export interface Day {
  date: Date
  hi: number
  lo: number
  condition: ConditionId
  precip: number
}

export interface Weather {
  city: City
  now: Hour
  feels: number
  hi: number
  lo: number
  humidity: number
  /** km/h and degrees (where it blows from) */
  wind: number
  windDir: number
  gust: number
  uv: number
  /** hPa */
  pressure: number
  /** km */
  visibility: number
  aqi: number
  hours: Hour[]
  days: Day[]
  updated: Date
}

function seeded(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)

/** The city's local time now */
export function localNow(city: City, at = new Date()) {
  return new Date(at.getTime() + at.getTimezoneOffset() * 60_000 + city.tz * 3_600_000)
}

const isNight = (city: City, hour: number) => hour < city.sunrise || hour >= city.sunset

/** Night turns sunny into clear and partly cloudy keeps its name */
const atNight = (c: ConditionId, night: boolean): ConditionId => (night && c === 'sunny' ? 'clear' : !night && c === 'clear' ? 'sunny' : c)

export function forecast(city: City, nudge = 0, at = new Date()): Weather {
  const local = localNow(city, at)
  const day = Math.floor(local.getTime() / 86_400_000)
  const rnd = seeded(hash(city.id) + day * 7919 + nudge * 104729)
  const pick = () => city.climate[Math.min(city.climate.length - 1, Math.floor(rnd() ** 1.6 * city.climate.length))]

  // Today's weather drifts between two conditions through the day
  const morning = pick()
  const evening = rnd() < 0.6 ? morning : pick()
  const offset = (rnd() - 0.5) * 3
  const tempAt = (h: number, d = 0) => city.mean + offset + d * 0.8 + (city.swing / 2) * Math.sin(((h - 9) / 24) * Math.PI * 2) + (rnd() - 0.5)
  const wet = (c: ConditionId) => (c === 'rain' || c === 'storm' || c === 'snow' ? 55 + rnd() * 40 : c === 'cloudy' || c === 'fog' ? 10 + rnd() * 25 : rnd() * 10)

  const nowHour = local.getHours()
  const hours: Hour[] = Array.from({ length: 25 }, (_, i) => {
    const hour = (nowHour + i) % 24
    const base = nowHour + i < 15 ? morning : evening
    const night = isNight(city, hour)
    return { hour, temp: Math.round(tempAt(nowHour + i)), condition: atNight(base, night), precip: Math.round(wet(base) / 5) * 5, night }
  })
  const now = hours[0]

  const days: Day[] = Array.from({ length: 10 }, (_, d) => {
    const date = new Date(local)
    date.setDate(local.getDate() + d)
    const condition = d === 0 ? morning : pick()
    const lo = Math.round(tempAt(4, d) - (condition === 'storm' || condition === 'rain' ? 2 : 0))
    const hi = Math.max(lo + 2, Math.round(tempAt(15, d) - (condition === 'rain' ? 3 : 0) + (condition === 'sunny' ? 2 : 0)))
    return { date, hi, lo, condition, precip: Math.round(wet(condition) / 5) * 5 }
  })
  days[0].hi = Math.max(days[0].hi, ...hours.slice(0, 24 - nowHour).map((h) => h.temp))
  days[0].lo = Math.min(days[0].lo, now.temp)

  const wind = Math.round((now.condition === 'wind' ? 35 : now.condition === 'storm' ? 28 : 8) + rnd() * 14)
  const humidity = Math.round(Math.min(98, (now.condition === 'rain' || now.condition === 'fog' ? 82 : now.condition === 'sunny' ? 38 : 60) + rnd() * 14))
  const feels = Math.round(now.temp - (wind > 20 ? 3 : 0) + (humidity > 75 && now.temp > 22 ? 3 : 0))
  const uvPeak = now.condition === 'sunny' ? 10 : now.condition === 'partly' ? 6 : 2
  const uv = now.night ? 0 : Math.max(0, Math.round(uvPeak * Math.sin(((nowHour - city.sunrise) / (city.sunset - city.sunrise)) * Math.PI)))

  return {
    city, now, feels, hi: days[0].hi, lo: days[0].lo, humidity, wind, windDir: Math.round(rnd() * 360), gust: wind + Math.round(6 + rnd() * 12),
    uv, pressure: Math.round(now.condition === 'storm' || now.condition === 'rain' ? 998 + rnd() * 8 : 1012 + rnd() * 14),
    visibility: now.condition === 'fog' ? 1 + Math.round(rnd() * 2) : 10 + Math.round(rnd() * 20), aqi: Math.round(15 + rnd() * 70),
    hours, days, updated: at,
  }
}

export const toF = (c: number) => Math.round((c * 9) / 5 + 32)
export const compass = (deg: number) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8]
export const fmtHour = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? 'AM' : 'PM'}`
export const fmtClock = (h: number) => `${Math.floor(h) % 12 === 0 ? 12 : Math.floor(h) % 12}:${String(Math.round((h % 1) * 60)).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
