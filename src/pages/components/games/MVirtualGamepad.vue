<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MVirtualGamepad, MIcon, type GamepadButton, type GamepadStick } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Ship ──
const pad = ref<InstanceType<typeof MVirtualGamepad> | null>(null)
const ship = ref({ x: 50, y: 50, angle: 0 })
const shots = ref<{ id: number; x: number; y: number; a: number; age: number }[]>([])
const readout = ref({ x: 0, y: 0, magnitude: 0, buttons: '' })
let raf = 0
let last = 0
let shotId = 0
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  const s = pad.value?.state()
  if (s) {
    const boost = s.buttons.has('b') ? 2 : 1
    const v = 38 * boost
    ship.value.x = Math.min(96, Math.max(4, ship.value.x + s.left.x * v * dt))
    ship.value.y = Math.min(92, Math.max(8, ship.value.y + s.left.y * v * dt))
    if (s.left.magnitude) ship.value.angle = s.left.angle
    readout.value = { x: s.left.x, y: s.left.y, magnitude: s.left.magnitude, buttons: [...s.buttons].join(' ') }
  }
  shots.value = shots.value
    .map((p) => ({ ...p, x: p.x + Math.cos((p.a * Math.PI) / 180) * 90 * dt, y: p.y + Math.sin((p.a * Math.PI) / 180) * 90 * dt, age: p.age + dt }))
    .filter((p) => p.age < 1.2)
  raf = requestAnimationFrame(frame)
}
function onShipPress(b: GamepadButton) {
  if (b === 'a') shots.value.push({ id: shotId++, x: ship.value.x, y: ship.value.y, a: ship.value.angle, age: 0 })
}
onMounted(() => { last = performance.now(); raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))

// ── Retro ──
const hero = ref({ col: 3, row: 2 })
const retroLog = ref<string[]>([])
function onRetro(b: GamepadButton) {
  const h = hero.value
  if (b === 'up') h.row = Math.max(0, h.row - 1)
  if (b === 'down') h.row = Math.min(4, h.row + 1)
  if (b === 'left') h.col = Math.max(0, h.col - 1)
  if (b === 'right') h.col = Math.min(6, h.col + 1)
  retroLog.value = [b, ...retroLog.value].slice(0, 8)
}

// ── Twin stick ──
const sticks = ref<Record<'left' | 'right', GamepadStick>>({
  left: { x: 0, y: 0, magnitude: 0, angle: 0 },
  right: { x: 0, y: 0, magnitude: 0, angle: 0 },
})
const held = ref<string[]>([])

const props: PropDef[] = [
  { name: 'left', type: "'joystick' | 'dpad' | 'none'", default: "'joystick'", description: 'The left cluster' },
  { name: 'right', type: "'abxy' | 'ab' | 'none'", default: "'abxy'", description: 'Face buttons' },
  { name: 'rightStick', type: 'boolean', default: 'false', description: 'A second analog stick beside the face buttons' },
  { name: 'shoulders', type: 'boolean', default: 'true', description: 'L and R shoulder buttons' },
  { name: 'menu', type: 'boolean', default: 'true', description: 'Select and start in the middle' },
  { name: 'deadZone', type: 'number', default: '0.15', description: 'Fraction of the stick radius that reads as 0 (values outside are rescaled to 0…1)' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size of the controls' },
  { name: 'haptics', type: 'boolean', default: 'true', description: 'A tap of haptic feedback per press (the library\'s haptic(), replaceable by a native shell)' },
  { name: 'label', type: 'string', description: 'Accessible name (default: the locale\'s "Gamepad")' },
]
const events: EventDef[] = [
  { name: 'stick', payload: "{ stick: 'left' | 'right', value: { x, y, magnitude, angle } }", description: 'A stick moved: x right / y down in -1…1 (like the Gamepad API), angle in degrees' },
  { name: 'press', payload: 'GamepadButton', description: "A button went down: 'a' 'b' 'x' 'y' 'l' 'r' 'start' 'select' 'up' 'down' 'left' 'right'" },
  { name: 'release', payload: 'GamepadButton', description: 'A button came up' },
]
const slots: SlotDef[] = [
  { name: 'button', scope: '{ button, pressed }', description: 'A face button\'s content instead of its letter' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MVirtualGamepad</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An on-screen touch gamepad for web games on phones and tablets: an analog joystick with a dead zone (or a D-pad),
        ABXY (or A / B) face buttons, shoulder buttons, select / start and an optional right stick. Made for several fingers
        at once: each cluster tracks its own pointer, a finger can slide across the face buttons or the D-pad (diagonals
        press two directions), and the stick springs back when let go. Read it with events (<code>stick</code>,
        <code>press</code>, <code>release</code>) or poll <code>state()</code> from your game loop. Haptic feedback on press.
        Every control is also a real button for keyboards and screen readers (Space / Enter hold it, arrows push a focused
        stick). Stays left-to-right in RTL pages. Not an M3 spec component. Best tried on a touch screen.
      </p>
    </PageHeader>

    <ComponentDemo title="Fly the Ship" description="The page polls state() every frame: the stick steers, hold B to boost, A fires. The readout shows the analog values after the dead zone." :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-3&quot;>
  <div class=&quot;relative h-56 overflow-hidden rounded-xl bg-[radial-gradient(circle_at_30%_20%,#2d3a66,#0d1226)]&quot;>
    <span v-for=&quot;p in shots&quot; :key=&quot;p.id&quot; class=&quot;absolute size-1.5 -translate-1/2 rounded-full bg-tertiary&quot; :style=&quot;{ left: \`\${p.x}%\`, top: \`\${p.y}%\` }&quot; />
    <span class=&quot;absolute grid size-8 place-items-center text-primary-container&quot; :style=&quot;{ left: \`\${ship.x}%\`, top: \`\${ship.y}%\`, transform: \`translate(-50%, -50%) rotate(\${ship.angle + 90}deg)\` }&quot;>
      <MIcon name=&quot;navigation&quot; :size=&quot;28&quot; filled />
    </span>
    <code class=&quot;absolute start-2 top-2 text-label-small text-white/80&quot;>x {{ readout.x }} · y {{ readout.y }} · |{{ readout.magnitude }}| {{ readout.buttons }}</code>
  </div>
  <MVirtualGamepad ref=&quot;pad&quot; :shoulders=&quot;false&quot; :menu=&quot;false&quot; @press=&quot;onShipPress&quot; />
</div>`"
      :script="`import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MVirtualGamepad, MIcon, type GamepadButton } from '@m3ui-vue/m3ui-vue'

const pad = ref<InstanceType<typeof MVirtualGamepad> | null>(null)
const ship = ref({ x: 50, y: 50, angle: 0 })
const shots = ref<{ id: number; x: number; y: number; a: number; age: number }[]>([])
const readout = ref({ x: 0, y: 0, magnitude: 0, buttons: '' })
let raf = 0
let last = 0
let shotId = 0

function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  const s = pad.value?.state()
  if (s) {
    const v = 38 * (s.buttons.has('b') ? 2 : 1)
    ship.value.x = Math.min(96, Math.max(4, ship.value.x + s.left.x * v * dt))
    ship.value.y = Math.min(92, Math.max(8, ship.value.y + s.left.y * v * dt))
    if (s.left.magnitude) ship.value.angle = s.left.angle
    readout.value = { x: s.left.x, y: s.left.y, magnitude: s.left.magnitude, buttons: [...s.buttons].join(' ') }
  }
  shots.value = shots.value
    .map((p) => ({ ...p, x: p.x + Math.cos((p.a * Math.PI) / 180) * 90 * dt, y: p.y + Math.sin((p.a * Math.PI) / 180) * 90 * dt, age: p.age + dt }))
    .filter((p) => p.age < 1.2)
  raf = requestAnimationFrame(frame)
}
function onShipPress(b: GamepadButton) {
  if (b === 'a') shots.value.push({ id: shotId++, x: ship.value.x, y: ship.value.y, a: ship.value.angle, age: 0 })
}
onMounted(() => { last = performance.now(); raf = requestAnimationFrame(frame) })
onBeforeUnmount(() => cancelAnimationFrame(raf))`">
      <div class="flex w-full max-w-xl flex-col gap-3">
        <div class="relative h-56 overflow-hidden rounded-xl bg-[radial-gradient(circle_at_30%_20%,#2d3a66,#0d1226)]">
          <span v-for="p in shots" :key="p.id" class="absolute size-1.5 -translate-1/2 rounded-full bg-tertiary" :style="{ left: `${p.x}%`, top: `${p.y}%` }" />
          <span class="absolute grid size-8 place-items-center text-primary-container" :style="{ left: `${ship.x}%`, top: `${ship.y}%`, transform: `translate(-50%, -50%) rotate(${ship.angle + 90}deg)` }">
            <MIcon name="navigation" :size="28" filled />
          </span>
          <code class="absolute start-2 top-2 text-label-small text-white/80">x {{ readout.x }} · y {{ readout.y }} · |{{ readout.magnitude }}| {{ readout.buttons }}</code>
        </div>
        <MVirtualGamepad ref="pad" :shoulders="false" :menu="false" @press="onShipPress" />
      </div>
    </ComponentDemo>

    <ComponentDemo title="Retro D-pad" description="left=&quot;dpad&quot; and right=&quot;ab&quot;, read through press events: each press steps the hero one tile (slide your thumb around the pad)." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <div class=&quot;grid grid-cols-7 gap-1 rounded-xl bg-surface-container p-2&quot;>
    <span v-for=&quot;i in 35&quot; :key=&quot;i&quot; class=&quot;grid aspect-square place-items-center rounded-sm&quot; :class=&quot;(i - 1) % 2 ? 'bg-surface-container-high' : 'bg-surface-container-highest'&quot;>
      <MIcon v-if=&quot;i - 1 === hero.row * 7 + hero.col&quot; name=&quot;person&quot; filled class=&quot;text-primary&quot; />
    </span>
  </div>
  <MVirtualGamepad left=&quot;dpad&quot; right=&quot;ab&quot; :shoulders=&quot;false&quot; size=&quot;sm&quot; @press=&quot;onRetro&quot; />
  <p class=&quot;text-body-small text-on-surface-variant&quot;>{{ retroLog.join(' · ') || 'Press something' }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MVirtualGamepad, MIcon, type GamepadButton } from '@m3ui-vue/m3ui-vue'

const hero = ref({ col: 3, row: 2 })
const retroLog = ref<string[]>([])
function onRetro(b: GamepadButton) {
  const h = hero.value
  if (b === 'up') h.row = Math.max(0, h.row - 1)
  if (b === 'down') h.row = Math.min(4, h.row + 1)
  if (b === 'left') h.col = Math.max(0, h.col - 1)
  if (b === 'right') h.col = Math.min(6, h.col + 1)
  retroLog.value = [b, ...retroLog.value].slice(0, 8)
}`">
      <div class="flex w-full max-w-md flex-col gap-3">
        <div class="grid grid-cols-7 gap-1 rounded-xl bg-surface-container p-2">
          <span v-for="i in 35" :key="i" class="grid aspect-square place-items-center rounded-sm" :class="(i - 1) % 2 ? 'bg-surface-container-high' : 'bg-surface-container-highest'">
            <MIcon v-if="i - 1 === hero.row * 7 + hero.col" name="person" filled class="text-primary" />
          </span>
        </div>
        <MVirtualGamepad left="dpad" right="ab" :shoulders="false" size="sm" @press="onRetro" />
        <p class="text-body-small text-on-surface-variant">{{ retroLog.join(' · ') || 'Press something' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Twin Stick" description="Both sticks, shoulders and menu buttons, read through events (try two thumbs at once)." :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-3&quot;>
  <MVirtualGamepad right-stick @stick=&quot;sticks[$event.stick] = $event.value&quot; @press=&quot;held.push($event)&quot; @release=&quot;held = held.filter((b) => b !== $event)&quot; />
  <code class=&quot;text-body-small text-on-surface-variant&quot;>
    L {{ sticks.left.x }}, {{ sticks.left.y }} · R {{ sticks.right.x }}, {{ sticks.right.y }} · held: {{ held.join(' ') || 'none' }}
  </code>
</div>`"
      :script="`import { ref } from 'vue'
import { MVirtualGamepad, type GamepadStick } from '@m3ui-vue/m3ui-vue'

const sticks = ref<Record<'left' | 'right', GamepadStick>>({
  left: { x: 0, y: 0, magnitude: 0, angle: 0 },
  right: { x: 0, y: 0, magnitude: 0, angle: 0 },
})
const held = ref<string[]>([])`">
      <div class="flex w-full max-w-xl flex-col gap-3">
        <MVirtualGamepad right-stick @stick="sticks[$event.stick] = $event.value" @press="held.push($event)" @release="held = held.filter((b) => b !== $event)" />
        <code class="text-body-small text-on-surface-variant">
          L {{ sticks.left.x }}, {{ sticks.left.y }} · R {{ sticks.right.x }}, {{ sticks.right.y }} · held: {{ held.join(' ') || 'none' }}
        </code>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Methods</h3>
    <p class="mb-4 text-body-medium text-on-surface-variant">
      Through a template ref: <code>state()</code> returns <code>{ left, right, buttons }</code> (the sticks and a Set of the
      buttons held) for a game loop, and <code>isPressed(button)</code>.
    </p>

    <ComponentPager current="MVirtualGamepad" />
  </div>
</template>
