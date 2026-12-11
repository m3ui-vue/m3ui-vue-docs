<script setup lang="ts">
/**
 * Nimbus: a weather app where the weather is the theme. The whole app sits in an MScheme seeded by the current
 * condition (golden when sunny, slate when it rains, violet in a storm, deep blue at night), and the hero's MShape
 * morphs with it. Scrubbing the hourly strip re-themes the app for that hour. Pull down to refresh; the city
 * sheet shows every city in its own scheme.
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  MAnimatedNumber, MBottomSheet, MButton, MButtonGroup, MCircleProgressBar, MGauge, MIcon, MIconButton,
  MPullToRefresh, MScheme, MShape, MSparkline, MTooltip, useToast,
} from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption } from '@m3ui-vue/m3ui-vue'
import { exampleSource } from '@/examples/registry'
import { cities, compass, conditions, fmtHour, forecast, localNow, toF, type City, type Hour } from './data'
import SunPath from './components/SunPath.vue'

const router = useRouter()
const toast = useToast()
const openSource = () => window.open(exampleSource('weather'), '_blank', 'noopener')

// The city and the units survive a reload
const STORE = 'nimbus-v1'
const saved = (() => { try { return JSON.parse(localStorage.getItem(STORE) ?? '{}') } catch { return {} } })()
const cityId = ref<string>(saved.city ?? 'bue')
const unit = ref<'c' | 'f'>(saved.unit ?? 'c')
watch([cityId, unit], () => localStorage.setItem(STORE, JSON.stringify({ city: cityId.value, unit: unit.value })))

// A refresh nudges the seeded forecast; the clock ticks once a minute
const nudge = ref(0)
const tick = ref(Date.now())
let timer = 0
onMounted(() => { timer = window.setInterval(() => (tick.value = Date.now()), 60_000) })
onBeforeUnmount(() => clearInterval(timer))

const city = computed(() => cities.find((c) => c.id === cityId.value) ?? cities[0])
const weather = computed(() => forecast(city.value, nudge.value, new Date(tick.value)))

// Scrubbing: an hour of the strip picked (0 = now)
const picked = ref(0)
watch(cityId, () => (picked.value = 0))
const shown = computed<Hour>(() => weather.value.hours[picked.value])
const cond = computed(() => conditions[shown.value.condition])
const seed = computed(() => (shown.value.night && cond.value.nightSeed) || cond.value.seed)

const temp = (c: number) => (unit.value === 'c' ? c : toF(c))
const units: ButtonGroupOption<'c' | 'f'>[] = [{ value: 'c', label: '°C' }, { value: 'f', label: '°F' }]

const localTime = computed(() =>
  localNow(city.value, new Date(tick.value)).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }))
const dayName = (d: Date, i: number) => (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-US', { weekday: 'short' }))

// Ten-day ranges share one scale, like the weather apps do
const span = computed(() => {
  const lo = Math.min(...weather.value.days.map((d) => d.lo))
  const hi = Math.max(...weather.value.days.map((d) => d.hi))
  return { lo, hi, size: Math.max(1, hi - lo) }
})

const refreshing = ref(false)
function refresh() {
  refreshing.value = true
  setTimeout(() => {
    nudge.value++
    tick.value = Date.now()
    refreshing.value = false
    toast.success('Updated just now', { icon: 'cloud_done' })
  }, 1100)
}

const sheet = ref(false)
function choose(c: City) {
  cityId.value = c.id
  sheet.value = false
}
// Every city's weather for the sheet, in its own scheme
const others = computed(() => cities.map((c) => {
  const w = forecast(c, c.id === cityId.value ? nudge.value : 0, new Date(tick.value))
  const k = conditions[w.now.condition]
  return { city: c, w, cond: k, seed: (w.now.night && k.nightSeed) || k.seed }
}))

const uvLabel = (uv: number) => (uv <= 2 ? 'Low' : uv <= 5 ? 'Moderate' : uv <= 7 ? 'High' : 'Very high')
const nowHour = computed(() => { const d = localNow(city.value, new Date(tick.value)); return d.getHours() + d.getMinutes() / 60 })
</script>

<template>
  <MScheme :seed="seed" variant="vibrant" class="nimbus @container flex h-dvh flex-col overflow-hidden bg-surface text-on-surface">
    <!-- Top bar -->
    <header class="flex shrink-0 items-center gap-1 px-2 pt-2 pb-1 @3xl:px-6">
      <MButton variant="text" icon="location_on" class="min-w-0" @click="sheet = true">
        <span class="truncate">{{ city.name }}</span>
        <MIcon name="expand_more" :size="20" />
      </MButton>
      <span class="flex-1" />
      <MButtonGroup v-model="unit" :options="units" variant="connected" size="xs" aria-label="Units" />
      <MTooltip text="Back to the docs" placement="bottom"><MIconButton icon="menu_book" label="Back to the docs" @click="router.push('/examples')" /></MTooltip>
      <MTooltip text="View source on GitHub" placement="bottom"><MIconButton icon="code" label="View source on GitHub" @click="openSource" /></MTooltip>
    </header>

    <MPullToRefresh :refreshing="refreshing" class="min-h-0 flex-1" @refresh="refresh">
      <div class="mx-auto grid w-full max-w-6xl gap-4 px-4 pb-10 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @3xl:px-6">
        <div class="flex min-w-0 flex-col gap-4">
          <!-- Hero: the shape of the weather and the temperature over it -->
          <section class="relative overflow-hidden rounded-[48px] bg-primary-container px-6 pt-6 pb-7 text-on-primary-container" aria-live="polite">
            <MShape
              :shape="cond.shape"
              class="nimbus-hero-shape pointer-events-none absolute -top-[18%] -end-[22%] aspect-square h-auto w-[78%] text-primary"
              :class="{ 'nimbus-spin': cond.id === 'sunny' || cond.id === 'storm' || cond.id === 'wind' }"
            />
            <div class="relative flex flex-col">
              <span class="text-title-medium">{{ picked === 0 ? `Now · ${localTime}` : `At ${fmtHour(shown.hour)}` }}</span>
              <span class="nimbus-display -ms-1 flex items-start leading-none">
                <MAnimatedNumber :value="temp(shown.temp)" />
                <span class="nimbus-degree">°</span>
              </span>
              <span class="mt-1 flex items-center gap-2 text-headline-small">
                <MIcon :name="cond.icon" :size="28" filled />{{ cond.label }}
              </span>
              <span class="mt-3 text-body-large opacity-80">
                High {{ temp(weather.hi) }}° · Low {{ temp(weather.lo) }}° · Feels like {{ temp(weather.feels) }}°
              </span>
            </div>
          </section>

          <!-- Hourly: tap an hour to see (and wear) it -->
          <section class="rounded-[32px] bg-surface-container py-4">
            <div class="flex items-center justify-between px-5">
              <h2 class="text-title-medium">Next 24 hours</h2>
              <MButton v-if="picked !== 0" variant="text" size="xs" icon="undo" @click="picked = 0">Now</MButton>
            </div>
            <MSparkline
              :data="weather.hours.map((h) => temp(h.temp))" type="area" smooth color="primary" :stroke-width="2.5"
              label="Temperature over the next 24 hours" class="mt-2 h-14 w-full px-5"
            />
            <div class="nimbus-strip flex gap-1 overflow-x-auto px-4 pt-2" role="listbox" aria-label="Hours" aria-orientation="horizontal">
              <button
                v-for="(h, i) in weather.hours.slice(0, 24)" :key="i" type="button" role="option" :aria-selected="picked === i"
                class="flex w-16 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-full py-3 transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary"
                :class="picked === i ? 'bg-primary text-on-primary' : 'hover:bg-on-surface/8'"
                @click="picked = i"
              >
                <span class="text-label-medium">{{ i === 0 ? 'Now' : fmtHour(h.hour) }}</span>
                <MIcon :name="conditions[h.condition].icon" :size="24" :filled="picked === i" />
                <span class="text-title-medium tabular-nums">{{ temp(h.temp) }}°</span>
                <span class="text-label-small" :class="h.precip >= 30 ? (picked === i ? '' : 'text-primary') : 'invisible'">{{ h.precip }}%</span>
              </button>
            </div>
          </section>

          <!-- Ten days -->
          <section class="rounded-[32px] bg-surface-container px-2 py-3">
            <h2 class="px-3 pb-1 text-title-medium">10-day forecast</h2>
            <ul>
              <li v-for="(d, i) in weather.days" :key="i" class="grid grid-cols-[5.5rem_2rem_2.5rem_minmax(0,1fr)] items-center gap-2 rounded-full px-3 py-2.5 @md:grid-cols-[6.5rem_2rem_3rem_minmax(0,1fr)]">
                <span class="text-title-small">{{ dayName(d.date, i) }}</span>
                <MIcon :name="conditions[d.condition].icon" :size="22" class="text-on-surface-variant" :aria-label="conditions[d.condition].label" />
                <span class="text-label-medium text-primary">{{ d.precip >= 30 ? `${d.precip}%` : '' }}</span>
                <span class="flex items-center gap-2 text-body-medium tabular-nums">
                  <span class="w-8 text-end text-on-surface-variant">{{ temp(d.lo) }}°</span>
                  <span class="relative h-2 flex-1 rounded-full bg-surface-container-highest">
                    <span
                      class="nimbus-range absolute inset-y-0 rounded-full"
                      :style="{ insetInlineStart: `${((d.lo - span.lo) / span.size) * 100}%`, insetInlineEnd: `${((span.hi - d.hi) / span.size) * 100}%` }"
                    />
                    <span
                      v-if="i === 0" class="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface-container bg-on-surface"
                      :style="{ left: `${((weather.now.temp - span.lo) / span.size) * 100}%` }"
                    />
                  </span>
                  <span class="w-8">{{ temp(d.hi) }}°</span>
                </span>
              </li>
            </ul>
          </section>
        </div>

        <!-- Details -->
        <div class="grid min-w-0 grid-cols-2 content-start gap-4 @xl:grid-cols-3 @3xl:grid-cols-2 @5xl:grid-cols-3">
          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="light_mode" :size="18" />UV index</h3>
            <MGauge
              :value="weather.uv" :max="11" variant="semicircle" :thickness="10" size="fill" class="mx-auto max-w-40"
              :ranges="[{ to: 3, color: 'success', label: 'Low' }, { to: 6, color: 'tertiary', label: 'Moderate' }, { to: 8, color: 'warning', label: 'High' }, { color: 'error', label: 'Very high' }]"
              range-display="track" indicator="needle" motion-scheme="expressive" label="UV index" hide-label
            />
            <p class="nimbus-tile-text">{{ uvLabel(weather.uv) }}{{ weather.uv >= 6 ? ' · wear sunscreen' : '' }}</p>
          </section>

          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="air" :size="18" />Wind</h3>
            <MGauge
              :value="weather.windDir" :min="0" :max="360" variant="full" indicator="needle" :thickness="6" :ticks="4" tick-labels
              :tick-format="(v: number) => compass(v)" :show-value="false" motion-scheme="expressive" size="fill" class="mx-auto max-w-36"
              label="Wind direction" hide-label
            />
            <span class="text-title-large tabular-nums">{{ weather.wind }} <span class="text-label-medium text-on-surface-variant">km/h</span></span>
            <p class="nimbus-tile-text">From the {{ compass(weather.windDir) }} · gusts {{ weather.gust }} km/h</p>
          </section>

          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="humidity_percentage" :size="18" />Humidity</h3>
            <MCircleProgressBar :value="weather.humidity" variant="wavy" :size="112" :thickness="8" class="mx-auto" label="Humidity" hide-label>
              <span class="text-title-large tabular-nums">{{ weather.humidity }}%</span>
            </MCircleProgressBar>
            <p class="nimbus-tile-text">Dew point {{ temp(Math.round(weather.now.temp - (100 - weather.humidity) / 5)) }}°</p>
          </section>

          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="thermostat" :size="18" />Feels like</h3>
            <div class="flex flex-1 items-center gap-4">
              <MGauge
                :value="weather.feels" :min="-20" :max="45" variant="linear" orientation="vertical" bulb :thickness="10" :show-value="false"
                :ranges="[{ to: 0, color: 'secondary' }, { to: 25, color: 'primary' }, { color: 'error' }]" :size="104" class="shrink-0" label="Feels like" hide-label
              />
              <span class="text-display-small tabular-nums">{{ temp(weather.feels) }}°</span>
            </div>
            <p class="nimbus-tile-text">{{ weather.feels < weather.now.temp ? 'Wind makes it feel colder' : weather.feels > weather.now.temp ? 'Humidity makes it feel warmer' : 'Similar to the actual temperature' }}</p>
          </section>

          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="compress" :size="18" />Pressure</h3>
            <MGauge
              :value="weather.pressure" :min="980" :max="1040" variant="arc" indicator="needle" :thickness="8" unit="hPa"
              motion-scheme="expressive" size="fill" class="mx-auto max-w-36" label="Pressure" hide-label
            />
            <p class="nimbus-tile-text">{{ weather.pressure < 1005 ? 'Low: unsettled weather' : weather.pressure > 1020 ? 'High: settled weather' : 'Steady' }}</p>
          </section>

          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="masks" :size="18" />Air quality</h3>
            <span class="text-display-small tabular-nums">{{ weather.aqi }}</span>
            <MGauge
              :value="weather.aqi" :max="150" variant="linear" :thickness="8" :show-value="false" range-display="track"
              :ranges="[{ to: 50, color: 'success', label: 'Good' }, { to: 100, color: 'warning', label: 'Moderate' }, { color: 'error', label: 'Unhealthy' }]"
              size="fill" label="Air quality index" hide-label
            />
            <p class="nimbus-tile-text">{{ weather.aqi <= 50 ? 'Good' : weather.aqi <= 100 ? 'Moderate' : 'Unhealthy for some' }}</p>
          </section>

          <section class="nimbus-tile col-span-2 @xl:col-span-3 @3xl:col-span-2 @5xl:col-span-3">
            <h3 class="nimbus-tile-title"><MIcon name="wb_twilight" :size="18" />Sunrise & sunset</h3>
            <SunPath :sunrise="city.sunrise" :sunset="city.sunset" :now="nowHour" class="mx-auto w-full max-w-md" />
          </section>

          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="visibility" :size="18" />Visibility</h3>
            <span class="text-display-small tabular-nums">{{ weather.visibility }}<span class="text-title-medium"> km</span></span>
            <p class="nimbus-tile-text">{{ weather.visibility < 4 ? 'Fog is limiting visibility' : 'Perfectly clear view' }}</p>
          </section>

          <section class="nimbus-tile">
            <h3 class="nimbus-tile-title"><MIcon name="water_drop" :size="18" />Rain today</h3>
            <MCircleProgressBar :value="weather.days[0].precip" variant="wavy" :size="96" :thickness="8" color="tertiary" class="mx-auto" label="Chance of rain today" hide-label>
              <span class="text-title-medium tabular-nums">{{ weather.days[0].precip }}%</span>
            </MCircleProgressBar>
            <p class="nimbus-tile-text">{{ weather.days[0].precip >= 50 ? 'Take an umbrella' : 'Probably dry' }}</p>
          </section>
        </div>
      </div>
      <p class="pb-8 text-center text-label-small text-on-surface-variant">Made-up weather · updated {{ weather.updated.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }} · pull down to refresh</p>
    </MPullToRefresh>

    <!-- Cities, each in the scheme of its own weather -->
    <MBottomSheet v-model="sheet" title="Cities">
      <ul class="flex flex-col gap-2 px-4 pb-6">
        <li v-for="o in others" :key="o.city.id">
          <MScheme :seed="o.seed" variant="vibrant">
            <button
              type="button"
              class="relative flex w-full cursor-pointer items-center gap-4 overflow-hidden rounded-[28px] bg-primary-container px-5 py-4 text-start text-on-primary-container outline-none focus-visible:ring-2 focus-visible:ring-primary"
              :aria-current="o.city.id === cityId || undefined"
              @click="choose(o.city)"
            >
              <MShape :shape="o.cond.shape" class="pointer-events-none absolute -end-6 -top-8 size-28 text-primary/40" />
              <span class="relative flex min-w-0 flex-1 flex-col">
                <span class="flex items-center gap-1 text-title-medium">
                  {{ o.city.name }}<MIcon v-if="o.city.id === cityId" name="near_me" :size="16" filled />
                </span>
                <span class="text-body-medium opacity-80">{{ localNow(o.city, new Date(tick)).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }} · {{ o.cond.label }}</span>
              </span>
              <span class="relative text-display-small tabular-nums">{{ temp(o.w.now.temp) }}°</span>
            </button>
          </MScheme>
        </li>
      </ul>
    </MBottomSheet>
  </MScheme>
</template>

<style scoped>
.nimbus {
  --nimbus-font: 'Roboto Flex', var(--font-sans);
}
.nimbus-display {
  font-family: var(--nimbus-font);
  font-size: clamp(6rem, 30cqw, 10rem);
  font-weight: 300;
  letter-spacing: -0.04em;
  font-variation-settings: 'wdth' 120, 'opsz' 144;
}
.nimbus-degree {
  font-size: 0.5em;
  margin-top: 0.15em;
}
.nimbus-hero-shape {
  opacity: 0.55;
  transition: color 600ms ease;
}
.nimbus-spin {
  animation: nimbus-spin 24s linear infinite;
}
@keyframes nimbus-spin {
  to { rotate: 360deg; }
}
.nimbus-strip {
  scrollbar-width: none;
}
.nimbus-range {
  background: linear-gradient(to right, var(--color-tertiary), var(--color-primary));
}
.nimbus-tile {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  border-radius: 28px;
  background: var(--color-surface-container);
  padding: 1rem 1.25rem 1.25rem;
}
.nimbus-tile-title {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  color: var(--color-on-surface-variant);
}
.nimbus-tile-text {
  margin-top: auto;
  font-size: var(--text-body-small);
  line-height: var(--text-body-small--line-height);
  color: var(--color-on-surface-variant);
}
@media (prefers-reduced-motion: reduce) {
  .nimbus-spin { animation: none; }
}
</style>
