<script setup lang="ts">
// Home: what's going on at a glance, the weather outside (MWeatherStrip), scenes (MButtonGroup) that set many
// devices at once, the porch camera, and every device as an MDeviceTile, room by room
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { MButtonGroup, MChip, MDeviceTile, MIcon, MIconButton, MShape, MWeatherStrip, useToast } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption } from '@m3ui-vue/m3ui-vue'
import { rooms, scenes, useHome } from '../useHome'
import type { Device } from '../useHome'
import TopBar from '../components/TopBar.vue'
import CameraFeed from '../components/CameraFeed.vue'

const toast = useToast()
const { devices, zones, scene, applyScene, setDevice, weatherHours, outside, cameraOpen, view } = useHome()

const hour = new Date().getHours()
const greeting = hour < 12 ? 'Good morning' : hour < 19 ? 'Good afternoon' : 'Good evening'

const lightsOn = computed(() => devices.filter((d) => d.type === 'light' && d.on).length)
const door = computed(() => devices.find((d) => d.id === 'x-door')!)
const camera = computed(() => devices.find((d) => d.id === 'x-camera')!)
const inside = computed(() => zones[0]!)

const sceneOptions: ButtonGroupOption<string>[] = scenes.map((s) => ({ value: s.value, label: s.label, icon: s.icon }))
function pickScene(v: string | null) {
  applyScene(v)
  const s = scenes.find((x) => x.value === v)
  if (s) toast.success(`${s.label} scene on`, { icon: s.icon })
}

const room = ref<string>('all')
const shownRooms = computed(() => rooms.filter((r) => room.value === 'all' || r.id === room.value))
const roomDevices = (id: string) => devices.filter((d) => d.room === id && d.type !== 'camera')
const isLarge = (d: Device) => d.level !== undefined && d.level !== null
const onIn = (id: string) => devices.filter((d) => d.room === id && d.on && d.type !== 'lock' && d.type !== 'blinds').length

// Every now and then someone walks up to the door
const motion = ref(false)
let motionTimer = 0
onMounted(() => {
  motionTimer = window.setInterval(() => {
    if (!camera.value.on) return
    motion.value = true
    toast.info('Someone is at the front door', { icon: 'doorbell', action: { label: 'View', onClick: () => (cameraOpen.value = true) } })
    setTimeout(() => (motion.value = false), 7000)
  }, 45_000)
})
onBeforeUnmount(() => clearInterval(motionTimer))

const rainLine = computed(() => {
  const h = weatherHours.value.find((x) => (x.precip ?? 0) >= 30)
  return h ? `Rain from ${new Date(h.time as Date).toLocaleTimeString('en-US', { hour: 'numeric' })}` : 'Dry for the next day'
})

const statusLine = computed(() => [
  lightsOn.value ? `${lightsOn.value} light${lightsOn.value > 1 ? 's' : ''} on` : 'All lights off',
  door.value.on ? 'Front door locked' : 'Front door unlocked',
].join(' · '))
</script>

<template>
  <div class="flex min-h-full flex-col bg-surface">
    <TopBar title="Hearth" subtitle="Maple Street home" />
    <main class="@container mx-auto w-full max-w-7xl flex-1 px-4 pb-10">
      <section class="mt-1 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-headline-medium text-on-surface">{{ greeting }}</p>
          <p class="mt-1 text-body-large text-on-surface-variant" aria-live="polite">{{ statusLine }}</p>
        </div>
        <button
          type="button"
          class="flex items-center gap-2 rounded-full bg-surface-container-high py-2 ps-3 pe-4 text-label-large outline-offset-2 hover:bg-surface-container-highest focus-visible:outline-2 focus-visible:outline-primary"
          @click="view = 'climate'"
        >
          <MIcon name="thermostat" :size="20" class="text-primary" />
          {{ inside.current.toFixed(1) }}° inside · set to {{ inside.target }}°
        </button>
      </section>

      <div class="mt-5 grid gap-4 @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <!-- Left: outside, scenes, camera -->
        <div class="flex min-w-0 flex-col gap-4">
          <section class="relative overflow-hidden rounded-[32px] bg-secondary-container py-5 text-on-secondary-container">
            <MShape shape="VerySunny" class="hearth-sun pointer-events-none absolute -end-12 -top-14 h-48 w-48 text-secondary opacity-20" />
            <div class="relative flex items-center gap-4 px-5">
              <span class="text-display-medium font-light tabular-nums leading-none">{{ outside.temp }}°</span>
              <span class="flex flex-col">
                <span class="flex items-center gap-1 text-title-medium"><MIcon :name="outside.icon" filled :size="22" />{{ outside.condition }}</span>
                <span class="text-body-medium opacity-80">Outside · {{ rainLine }}</span>
              </span>
            </div>
            <MWeatherStrip :hours="weatherHours.slice(0, 12)" class="relative mt-3" hours-label="Outside, the next 12 hours" />
          </section>

          <section aria-labelledby="hearth-scenes">
            <h2 id="hearth-scenes" class="mb-2 text-title-small text-on-surface-variant">Scenes</h2>
            <MButtonGroup
              :model-value="scene"
              :options="sceneOptions"
              size="md"
              fill
              button-variant="tonal"
              aria-label="Scenes"
              @update:model-value="pickScene"
            />
          </section>

          <section class="overflow-hidden rounded-[32px] bg-surface-container">
            <button type="button" class="block w-full text-start outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary" aria-label="Open the porch camera" @click="cameraOpen = true">
              <CameraFeed :off="!camera.on" :motion="motion" />
            </button>
            <div class="flex items-center gap-2 py-2 ps-5 pe-2">
              <span class="min-w-0 flex-1">
                <span class="block text-title-medium">Porch camera</span>
                <span class="block text-body-small text-on-surface-variant">{{ camera.on ? (motion ? 'Motion just now' : 'No motion for a while') : 'Off' }}</span>
              </span>
              <MIconButton icon="videocam_off" checked-icon="videocam" :label="camera.on ? 'Turn the camera off' : 'Turn the camera on'" variant="tonal" :checked="camera.on" @update:checked="(v) => setDevice(camera, v)" />
              <MIconButton icon="open_in_full" label="Full view" @click="cameraOpen = true" />
            </div>
          </section>
        </div>

        <!-- Right: devices by room -->
        <div class="flex min-w-0 flex-col gap-4">
          <div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Rooms">
            <MChip type="filter" :selected="room === 'all'" class="shrink-0" @update:selected="room = 'all'">All rooms</MChip>
            <MChip v-for="r in rooms" :key="r.id" type="filter" :icon="r.icon" :selected="room === r.id" class="shrink-0" @update:selected="(v) => (room = v ? r.id : 'all')">{{ r.name }}</MChip>
          </div>

          <TransitionGroup tag="div" name="hearth-room" class="flex flex-col gap-6">
            <section v-for="r in shownRooms" :key="r.id" :aria-labelledby="`hearth-room-${r.id}`">
              <h2 :id="`hearth-room-${r.id}`" class="mb-2 flex items-center gap-2 text-title-medium">
                <MIcon :name="r.icon" :size="20" class="text-on-surface-variant" /> {{ r.name }}
                <span class="text-body-medium text-on-surface-variant">{{ onIn(r.id) ? `· ${onIn(r.id)} on` : '' }}</span>
              </h2>
              <div v-if="roomDevices(r.id).some(isLarge)" class="mb-3 grid grid-cols-1 gap-3 @md:grid-cols-2 @6xl:grid-cols-3">
                <MDeviceTile
                  v-for="d in roomDevices(r.id).filter(isLarge)"
                  :key="d.id"
                  v-model:level="d.level"
                  :model-value="d.on"
                  :label="d.label"
                  :type="d.type"
                  :color="d.color ?? 'primary'"
                  :status="d.type === 'blinds' ? (d.on ? `Open ${d.level}%` : 'Closed') : undefined"
                  size="large"
                  @update:model-value="(v) => setDevice(d, v)"
                />
              </div>
              <div class="grid grid-cols-1 gap-3 @sm:grid-cols-2 @6xl:grid-cols-3">
                <MDeviceTile
                  v-for="d in roomDevices(r.id).filter((x) => !isLarge(x))"
                  :key="d.id"
                  :model-value="d.on"
                  :label="d.label"
                  :type="d.type"
                  :color="d.color ?? 'primary'"
                  :status="d.on && d.type === 'plug' ? `On · ${d.watts >= 1000 ? (d.watts / 1000).toFixed(1) + ' kW' : d.watts + ' W'}` : undefined"
                  @update:model-value="(v) => setDevice(d, v)"
                />
              </div>
            </section>
          </TransitionGroup>
        </div>
      </div>
    </main>
  </div>
</template>
