<script setup lang="ts">
import { reactive, ref } from 'vue'
import { MDeviceTile } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// ── Small tiles in a grid ──
const home = reactive({ lamp: true, plug: false, door: true, camera: true, fan: false, tv: false })
const smallCode = `<template>
  <div class="grid w-full grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3">
    <MDeviceTile v-model="home.lamp" type="light" label="Desk lamp" />
    <MDeviceTile v-model="home.plug" type="plug" label="Kettle" />
    <MDeviceTile v-model="home.door" type="lock" label="Front door" />
    <MDeviceTile v-model="home.camera" type="camera" label="Garden" :status="home.camera ? 'Recording' : 'Paused'" />
    <MDeviceTile v-model="home.fan" type="fan" label="Bedroom fan" color="tertiary" />
    <MDeviceTile v-model="home.tv" type="tv" label="Living room TV" color="secondary" />
  </div>
</template>`
const smallScript = `import { reactive } from 'vue'
import { MDeviceTile } from '@m3ui-vue/m3ui-vue'

const home = reactive({ lamp: true, plug: false, door: true, camera: true, fan: false, tv: false })`

// ── Large tiles with a level ──
const ceiling = ref(true)
const ceilingLevel = ref(70)
const speaker = ref(false)
const volume = ref(35)
const blinds = ref(true)
const largeCode = `<template>
  <div class="grid w-full grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3">
    <MDeviceTile v-model="ceiling" v-model:level="ceilingLevel" type="light" label="Ceiling light" size="large" />
    <MDeviceTile v-model="speaker" v-model:level="volume" type="speaker" label="Kitchen speaker" size="large" color="tertiary" />
    <MDeviceTile v-model="blinds" type="blinds" label="Blinds" size="large" :status="blinds ? 'Closed' : 'Open'">
      <span class="text-body-small opacity-80">Opens at 7:30 AM</span>
    </MDeviceTile>
  </div>
</template>`
const largeScript = `import { ref } from 'vue'
import { MDeviceTile } from '@m3ui-vue/m3ui-vue'

const ceiling = ref(true)
const ceilingLevel = ref(70)
const speaker = ref(false)
const volume = ref(35)
const blinds = ref(true)`

const props: PropDef[] = [
  { name: 'modelValue', type: 'boolean', default: 'false', description: 'On (v-model).' },
  { name: 'label', type: 'string', description: 'The device\'s name (also the switch\'s accessible name).' },
  { name: 'type', type: "'light' | 'plug' | 'lock' | 'thermostat' | 'camera' | 'fan' | 'speaker' | 'tv' | 'blinds' | 'generic'", default: "'generic'", description: 'Picks the default icon, the shape behind it when on, and (for lock) Locked/Unlocked.' },
  { name: 'icon', type: 'string', description: 'Material Symbols icon; defaults to the type\'s.' },
  { name: 'iconOn', type: 'string', description: 'Icon when on; defaults to icon or the type\'s.' },
  { name: 'status', type: 'string', description: 'Status text; defaults to On/Off (Locked/Unlocked), with the level when there is one.' },
  { name: 'level', type: 'number | null', default: 'null', description: 'A level 0–100 (v-model:level): a slider in the large size, a percentage in the status.' },
  { name: 'size', type: "'small' | 'large'", default: "'small'", description: 'A 72dp row or a card.' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary'", default: "'primary'", description: 'The color role it fills with when on.' },
  { name: 'shape', type: 'ShapeName', description: 'The shape behind the icon when on; defaults to the type\'s.' },
  { name: 'offShape', type: 'ShapeName', default: "'Circle'", description: 'The shape behind the icon when off.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Greyed and not interactive.' },
]
const slots: SlotDef[] = [
  { name: 'icon', scope: '{ on }', description: 'Replaces the icon.' },
  { name: 'status', scope: '{ on, level }', description: 'Replaces the status text.' },
  { name: 'default', scope: '{ on }', description: 'Extra content under the status in the large size.' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'The new state when the tile is clicked (or Space / Enter).' },
  { name: 'update:level', payload: 'number', description: 'The level while the slider moves.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDeviceTile</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A smart-home tile for a light, a plug, a lock, a camera and so on. The whole tile is the on/off switch. When it
        turns on, it fills with color, its corners get rounder and the shape behind the icon morphs, all on the
        Expressive springs. Large tiles have room for a level slider (brightness, volume) and extra content. Tiles have
        no width of their own, so they fill a grid. Not an M3 component; built from M3 colors, shapes and the slider.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Small tiles in a grid"
      description="Tap anywhere on a tile. A lock reads Locked / Unlocked, and status takes your own words."
      :code="smallCode"
      :script="smallScript"
    >
      <div class="grid w-full grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-3">
        <MDeviceTile v-model="home.lamp" type="light" label="Desk lamp" />
        <MDeviceTile v-model="home.plug" type="plug" label="Kettle" />
        <MDeviceTile v-model="home.door" type="lock" label="Front door" />
        <MDeviceTile v-model="home.camera" type="camera" label="Garden" :status="home.camera ? 'Recording' : 'Paused'" />
        <MDeviceTile v-model="home.fan" type="fan" label="Bedroom fan" color="tertiary" />
        <MDeviceTile v-model="home.tv" type="tv" label="Living room TV" color="secondary" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Large tiles with a level"
      description="v-model:level adds a slider (enabled while the device is on) and the percentage to the status. Dragging the slider doesn't toggle the tile."
      :code="largeCode"
      :script="largeScript"
    >
      <div class="grid w-full grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3">
        <MDeviceTile v-model="ceiling" v-model:level="ceilingLevel" type="light" label="Ceiling light" size="large" />
        <MDeviceTile v-model="speaker" v-model:level="volume" type="speaker" label="Kitchen speaker" size="large" color="tertiary" />
        <MDeviceTile v-model="blinds" type="blinds" label="Blinds" size="large" :status="blinds ? 'Closed' : 'Open'">
          <span class="text-body-small opacity-80">Opens at 7:30 AM</span>
        </MDeviceTile>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MDeviceTile" />
  </div>
</template>
