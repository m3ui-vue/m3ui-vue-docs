<script setup lang="ts">
// Climate: one MThermostatDial per zone (drag the ring, wheel or arrow keys), the mode as an MButtonGroup, the room
// slowly heading to its target, a weekly schedule, and the week outside (MWeatherStrip's daily list)
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { MButtonGroup, MIcon, MList, MListItem, MSegmentedButton, MThermostatDial, MWeatherStrip, useToast } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, SegmentedOption, ThermostatMode } from '@m3ui-vue/m3ui-vue'
import { useHome } from '../useHome'
import TopBar from '../components/TopBar.vue'

const toast = useToast()
const { zones, zoneId, weatherDays, outside } = useHome()

const zone = computed(() => zones.find((z) => z.id === zoneId.value)!)
const zoneOptions: SegmentedOption<string>[] = zones.map((z) => ({ value: z.id, label: z.name }))
const modes: ButtonGroupOption<ThermostatMode>[] = [
  { value: 'heat', label: 'Heat', icon: 'local_fire_department' },
  { value: 'cool', label: 'Cool', icon: 'ac_unit' },
  { value: 'auto', label: 'Auto', icon: 'hdr_auto' },
  { value: 'off', label: 'Off', icon: 'power_settings_new' },
]

// What the system is doing right now, from the mode and the gap to the target
const action = computed(() => {
  const z = zone.value
  const gap = z.target - z.current
  if (z.mode === 'off') return { text: 'Off', icon: 'power_settings_new' }
  if (Math.abs(gap) < 0.3) return { text: `Holding ${z.target}°`, icon: 'check_circle' }
  const heating = gap > 0 && (z.mode === 'heat' || z.mode === 'auto')
  const cooling = gap < 0 && (z.mode === 'cool' || z.mode === 'auto')
  if (!heating && !cooling) return { text: `Idle · ${z.mode === 'heat' ? 'warmer than the target' : 'cooler than the target'}`, icon: 'pause_circle' }
  const mins = Math.max(5, Math.round(Math.abs(gap) * 18))
  return { text: `${heating ? 'Heating' : 'Cooling'} to ${z.target}° · about ${mins} min`, icon: heating ? 'local_fire_department' : 'ac_unit' }
})

// The rooms drift toward their targets (much faster than real life)
let timer = 0
onMounted(() => {
  timer = window.setInterval(() => {
    for (const z of zones) {
      if (z.mode === 'off') { z.current = +(z.current + (15 - z.current) * 0.01).toFixed(2); continue }
      const gap = z.target - z.current
      const can = z.mode === 'auto' || (z.mode === 'heat' && gap > 0) || (z.mode === 'cool' && gap < 0)
      if (can && Math.abs(gap) > 0.05) z.current = +(z.current + Math.sign(gap) * Math.min(0.1, Math.abs(gap))).toFixed(2)
    }
  }, 2000)
})
onBeforeUnmount(() => clearInterval(timer))

// The dial fits the screen
const width = ref(typeof window === 'undefined' ? 400 : window.innerWidth)
const onResize = () => (width.value = window.innerWidth)
onMounted(() => window.addEventListener('resize', onResize))
onBeforeUnmount(() => window.removeEventListener('resize', onResize))
const dialSize = computed(() => Math.max(220, Math.min(320, width.value - 72)))

const schedule = ref([
  { id: 1, time: '6:30 AM', label: 'Wake up', temp: 21, days: 'Weekdays', on: true },
  { id: 2, time: '8:30 AM', label: 'Away', temp: 17, days: 'Weekdays', on: true },
  { id: 3, time: '5:30 PM', label: 'Home', temp: 21.5, days: 'Every day', on: true },
  { id: 4, time: '10:30 PM', label: 'Sleep', temp: 18.5, days: 'Every day', on: false },
])
function setSchedule(id: number, on: boolean) {
  const s = schedule.value.find((x) => x.id === id)!
  s.on = on
  toast.info(`${s.label} at ${s.time} ${on ? 'on' : 'off'}`, { icon: 'schedule' })
}
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="Climate" :subtitle="`${outside.temp}° outside`" />
    <main class="@container mx-auto w-full max-w-6xl flex-1 px-4 pb-10">
      <MSegmentedButton v-model="zoneId" :options="zoneOptions" class="w-full" />

      <div class="mt-4 grid gap-4 @3xl:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <section class="flex flex-col items-center gap-5 rounded-[40px] bg-surface-container px-4 py-6">
          <MThermostatDial
            :key="zone.id"
            v-model="zone.target"
            :current="zone.current"
            :mode="zone.mode"
            :size="dialSize"
            :min="12"
            :max="30"
            locale="en-US"
            :label="`${zone.name} target temperature`"
          />
          <p class="flex items-center gap-2 text-title-medium" aria-live="polite">
            <MIcon :name="action.icon" :size="22" class="text-primary" /> {{ action.text }}
          </p>
          <MButtonGroup v-model="zone.mode" :options="modes" variant="connected" size="sm" selection-required aria-label="Mode" />
          <div class="grid w-full max-w-sm grid-cols-3 gap-2 text-center">
            <div class="rounded-[20px] bg-surface-container-high p-3">
              <p class="text-title-large tabular-nums">{{ zone.current.toFixed(1) }}°</p>
              <p class="text-label-medium text-on-surface-variant">Inside</p>
            </div>
            <div class="rounded-[20px] bg-surface-container-high p-3">
              <p class="text-title-large tabular-nums">{{ zone.humidity }}%</p>
              <p class="text-label-medium text-on-surface-variant">Humidity</p>
            </div>
            <div class="rounded-[20px] bg-surface-container-high p-3">
              <p class="text-title-large tabular-nums">{{ outside.temp }}°</p>
              <p class="text-label-medium text-on-surface-variant">Outside</p>
            </div>
          </div>
        </section>

        <div class="flex min-w-0 flex-col gap-4">
          <section class="rounded-[28px] bg-surface-container-low py-2">
            <h2 class="px-5 pb-1 pt-2 text-title-medium">Schedule</h2>
            <MList>
              <MListItem
                v-for="s in schedule"
                :key="s.id"
                :title="`${s.time} · ${s.label}`"
                :subtitle="`${s.temp}° · ${s.days}`"
                icon="schedule"
                trailing="switch"
                toggleable
                :trailing-value="s.on"
                @update:trailing-value="(v) => setSchedule(s.id, v)"
              />
            </MList>
          </section>
          <section class="rounded-[28px] bg-surface-container-low py-4">
            <h2 class="px-5 pb-2 text-title-medium">This week outside</h2>
            <MWeatherStrip :days="weatherDays" :current="outside.temp" class="px-2" days-label="Outside, the next seven days" />
          </section>
        </div>
      </div>
    </main>
  </div>
</template>
