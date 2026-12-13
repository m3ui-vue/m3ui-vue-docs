<script setup lang="ts">
// The porch camera, bigger, in an MDialog: talk, siren, unlock the door, and today's events
import { computed, ref } from 'vue'
import { MButton, MDialog, MIcon, MIconButton, useDevice, useToast } from '@m3ui-vue/m3ui-vue'
import { useHome } from '../useHome'
import CameraFeed from './CameraFeed.vue'

const toast = useToast()
const { cameraOpen, devices, setDevice } = useHome()
const { isMobile } = useDevice()
const camera = computed(() => devices.find((d) => d.id === 'x-camera')!)
const door = computed(() => devices.find((d) => d.id === 'x-door')!)
const talking = ref(false)

const events = [
  { at: '2:14 PM', text: 'Parcel delivered', icon: 'package_2' },
  { at: '11:02 AM', text: 'Person at the door', icon: 'directions_walk' },
  { at: '8:41 AM', text: 'Front door unlocked', icon: 'lock_open' },
  { at: '7:55 AM', text: 'Motion on the path', icon: 'motion_sensor_active' },
]
</script>

<template>
  <MDialog v-model="cameraOpen" :fullscreen="isMobile" bare max-width="760px">
    <div class="flex max-h-full flex-col overflow-y-auto bg-surface-container-high">
      <div class="relative">
        <CameraFeed :off="!camera.on" />
        <div class="absolute end-2 top-12">
          <MIconButton icon="close" label="Close" variant="filled" color="rgb(0 0 0 / 0.5)" content-color="#fff" @click="cameraOpen = false" />
        </div>
      </div>
      <div class="flex flex-wrap items-center gap-2 p-4">
        <MButton :variant="talking ? 'filled' : 'tonal'" :icon="talking ? 'mic' : 'mic_none'" @click="talking = !talking">{{ talking ? 'Talking…' : 'Talk' }}</MButton>
        <MButton variant="tonal" :icon="door.on ? 'lock_open' : 'lock'" @click="setDevice(door, !door.on); toast.info(door.on ? 'Front door locked' : 'Front door unlocked', { icon: door.on ? 'lock' : 'lock_open' })">{{ door.on ? 'Unlock door' : 'Lock door' }}</MButton>
        <MButton variant="outlined" icon="campaign" @click="toast.warning('Siren on for 10 seconds', { icon: 'campaign' })">Siren</MButton>
        <span class="flex-1" />
        <MButton variant="text" :icon="camera.on ? 'videocam_off' : 'videocam'" @click="setDevice(camera, !camera.on)">{{ camera.on ? 'Turn off' : 'Turn on' }}</MButton>
      </div>
      <section class="px-4 pb-5">
        <h3 class="mb-2 text-title-small text-on-surface-variant">Today</h3>
        <ol class="flex flex-col gap-1">
          <li v-for="e in events" :key="e.at" class="flex items-center gap-3 rounded-2xl bg-surface-container px-4 py-3">
            <MIcon :name="e.icon" :size="20" class="text-secondary" />
            <span class="min-w-0 flex-1 text-body-large">{{ e.text }}</span>
            <span class="text-label-large tabular-nums text-on-surface-variant">{{ e.at }}</span>
          </li>
        </ol>
      </section>
    </div>
  </MDialog>
</template>
