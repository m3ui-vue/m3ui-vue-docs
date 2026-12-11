<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MCooldown, MHealthBar, MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const abilities = [
  { label: 'Fireball', icon: 'local_fire_department', duration: 2500, cost: 15, color: 'error-container' },
  { label: 'Frost Nova', icon: 'ac_unit', duration: 8000, cost: 30, color: 'info-container' },
  { label: 'Chain Lightning', icon: 'bolt', duration: 6000, cost: 25, color: 'warning-container' },
  { label: 'Blink', icon: 'sprint', duration: 4000, cost: 10, color: 'secondary-container' },
  { label: 'Moon Ward', icon: 'shield_moon', duration: 20000, cost: 40, color: 'tertiary-container' },
  { label: 'Rejuvenate', icon: 'healing', duration: 12000, cost: 35, color: 'success-container' },
]
const mana = ref(100)
const combatLog = ref([{ id: 0, text: 'Your turn.' }])
let logId = 1

function say(text: string) {
  combatLog.value = [{ id: logId++, text }, ...combatLog.value].slice(0, 4)
}
function cast(a: (typeof abilities)[number]) {
  mana.value -= a.cost
  say(`${a.label}, −${a.cost} mana`)
}

const manaRegen = setInterval(() => (mana.value = Math.min(100, mana.value + 1)), 150)
onBeforeUnmount(() => clearInterval(manaRegen))

const chargeSkills = ref([
  { label: 'Dash', icon: 'sprint', max: 3, charges: 3, duration: 3000, color: 'secondary-container', key: 'Shift' },
  { label: 'Healing Flask', icon: 'local_drink', max: 2, charges: 2, duration: 10000, color: 'error-container', key: 'Q' },
  { label: 'Grenade', icon: 'bomb', max: 4, charges: 1, duration: 5000, color: 'warning-container', key: 'G' },
])

const ult = ref<InstanceType<typeof MCooldown>>()
const ultCooling = ref(false)

// Generated artwork: a glowing rune on a radial gradient
const art = (hue: number, glyph: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs><radialGradient id='g'><stop offset='0' stop-color='hsl(${hue} 90% 70%)'/><stop offset='1' stop-color='hsl(${hue} 70% 22%)'/></radialGradient></defs><rect width='64' height='64' fill='url(#g)'/><text x='32' y='43' font-size='30' fill='white' text-anchor='middle'>${glyph}</text></svg>`)}`
const spells = [
  { label: 'Arcane Bolt', key: 'Q', duration: 3000, art: art(270, '✦') },
  { label: 'Thunder', key: 'W', duration: 6000, art: art(45, 'ϟ') },
  { label: 'Tidal Wave', key: 'E', duration: 9000, art: art(200, '≈') },
  { label: 'Verdant Bloom', key: 'R', duration: 15000, art: art(130, '❦') },
]

const props: PropDef[] = [
  { name: 'label', type: 'string', description: 'What the ability is, for screen readers and the ready announcement (required)' },
  { name: 'icon', type: 'string', description: 'Material Symbol name (or use the default slot)' },
  { name: 'duration', type: 'number', default: '5000', description: 'Cooldown of one charge, in ms' },
  { name: 'maxCharges', type: 'number', default: '1', description: 'Uses it holds when full; above 1 the count shows in a corner' },
  { name: 'charges', type: 'number', description: 'Uses it has now (v-model:charges); unset, it starts full' },
  { name: 'cooling', type: 'boolean', description: 'True while a charge recharges (v-model:cooling); setting it true starts a cooldown, false resets' },
  { name: 'hotkey', type: 'string', description: 'Key hint in the top corner (also aria-keyshortcuts)' },
  { name: 'size', type: 'number', default: '56', description: 'Edge in px' },
  { name: 'color', type: 'string', default: "'secondary-container'", description: 'Fill: an M3 role or any CSS color' },
  { name: 'shape', type: "'rounded' | 'circle'", default: "'rounded'", description: 'Corner shape' },
  { name: 'showTime', type: 'boolean', default: 'true', description: 'Show the time left in the middle while it can\'t be used' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Turns the button off entirely (not focusable), unlike a cooldown' },
  { name: 'listenHotkey', type: 'boolean', default: 'false', description: 'Press it when hotkey (e.g. Q, Shift+Q, mod+1) is pressed anywhere on the page; ignored while typing in a field unless Ctrl, Alt or Meta is held' },
  { name: 'beforeTrigger', type: '(charges: number) => boolean', description: 'Asked before each use that has a charge; false refuses it (a shake, an announcement and refuse), and the button keeps its place in the tab order' },
]
const events: EventDef[] = [
  { name: 'trigger', payload: 'charges: number', description: 'The ability was used (a press with a charge, or trigger()), with the charges left' },
  { name: 'ready', payload: 'charges: number', description: 'A charge came back, with the charges it now has' },
  { name: 'refuse', payload: 'charges: number', description: 'beforeTrigger refused a press, with the charges it has' },
  { name: 'update:charges', payload: 'charges: number', description: 'The charges changed (v-model:charges)' },
  { name: 'update:cooling', payload: 'cooling: boolean', description: 'A recharge started or the last one ended (v-model:cooling)' },
]
const slots: SlotDef[] = [
  { name: 'default', description: 'The icon or artwork; replaces icon' },
  { name: 'hotkey', description: 'The key hint in the top corner; replaces hotkey' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCooldown</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An ability button with a cooldown. Pressing it uses the ability (<code>trigger</code>); a shade then sweeps clockwise
        off the icon while the seconds left count down in the middle, and the button flashes when it's ready again. With
        <code>maxCharges</code> it holds several uses that recharge one at a time. While it can't be used it stays focusable
        with <code>aria-disabled</code>, and screen readers hear "Fireball ready" when it comes back. The sweep runs on the
        compositor; under reduced motion it steps once per second. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Action Bar" description="Tap a spell or press 1 to 6 anywhere on the page (listenHotkey). Spells cost mana, which comes back over time: beforeTrigger refuses one you can't afford, with a shake." :code="`<div class=&quot;flex w-full flex-col items-center gap-3&quot;>
  <div class=&quot;flex flex-wrap justify-center gap-1.5 rounded-2xl bg-surface-container-highest p-2&quot;>
    <MCooldown
      v-for=&quot;(a, i) in abilities&quot;
      :key=&quot;a.label&quot;
      :label=&quot;a.label&quot;
      :icon=&quot;a.icon&quot;
      :duration=&quot;a.duration&quot;
      :color=&quot;a.color&quot;
      :hotkey=&quot;String(i + 1)&quot;
      listen-hotkey
      :size=&quot;48&quot;
      :before-trigger=&quot;() => mana >= a.cost&quot;
      @trigger=&quot;cast(a)&quot;
      @refuse=&quot;say(\`Not enough mana for \${a.label}\`)&quot;
    />
  </div>
  <MHealthBar class=&quot;w-full max-w-xs&quot; :value=&quot;mana&quot; :max=&quot;100&quot; size=&quot;sm&quot; label=&quot;Mana&quot; show-value color=&quot;info&quot; :thresholds=&quot;false&quot; />
  <ul class=&quot;h-20 w-full max-w-xs space-y-0.5 text-body-small text-on-surface-variant&quot;>
    <li v-for=&quot;(line, i) in combatLog&quot; :key=&quot;line.id&quot; :class=&quot;i === 0 && 'text-on-surface'&quot;>{{ line.text }}</li>
  </ul>
</div>`"
      :script="`import { onBeforeUnmount, ref } from 'vue'
import { MCooldown, MHealthBar } from '@m3ui-vue/m3ui-vue'

const abilities = [
  { label: 'Fireball', icon: 'local_fire_department', duration: 2500, cost: 15, color: 'error-container' },
  { label: 'Frost Nova', icon: 'ac_unit', duration: 8000, cost: 30, color: 'info-container' },
  { label: 'Chain Lightning', icon: 'bolt', duration: 6000, cost: 25, color: 'warning-container' },
  { label: 'Blink', icon: 'sprint', duration: 4000, cost: 10, color: 'secondary-container' },
  { label: 'Moon Ward', icon: 'shield_moon', duration: 20000, cost: 40, color: 'tertiary-container' },
  { label: 'Rejuvenate', icon: 'healing', duration: 12000, cost: 35, color: 'success-container' },
]
const mana = ref(100)
const combatLog = ref([{ id: 0, text: 'Your turn.' }])
let logId = 1

function say(text: string) {
  combatLog.value = [{ id: logId++, text }, ...combatLog.value].slice(0, 4)
}
function cast(a: (typeof abilities)[number]) {
  mana.value -= a.cost
  say(\`\${a.label}, −\${a.cost} mana\`)
}

const manaRegen = setInterval(() => (mana.value = Math.min(100, mana.value + 1)), 150)
onBeforeUnmount(() => clearInterval(manaRegen))`">
      <div class="flex w-full flex-col items-center gap-3">
        <div class="flex flex-wrap justify-center gap-1.5 rounded-2xl bg-surface-container-highest p-2">
          <MCooldown
            v-for="(a, i) in abilities"
            :key="a.label"
            :label="a.label"
            :icon="a.icon"
            :duration="a.duration"
            :color="a.color"
            :hotkey="String(i + 1)"
            listen-hotkey
            :size="48"
            :before-trigger="() => mana >= a.cost"
            @trigger="cast(a)"
            @refuse="say(`Not enough mana for ${a.label}`)"
          />
        </div>
        <MHealthBar class="w-full max-w-xs" :value="mana" :max="100" size="sm" label="Mana" show-value color="info" :thresholds="false" />
        <ul class="h-20 w-full max-w-xs space-y-0.5 text-body-small text-on-surface-variant">
          <li v-for="(line, i) in combatLog" :key="line.id" :class="i === 0 && 'text-on-surface'">{{ line.text }}</li>
        </ul>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Charges" description="Several uses that come back one at a time (v-model:charges). The count sits in the corner; the shade is lighter while some are left." :code="`<div class=&quot;flex flex-wrap items-start justify-center gap-8&quot;>
  <div v-for=&quot;c in chargeSkills&quot; :key=&quot;c.label&quot; class=&quot;flex flex-col items-center gap-2&quot;>
    <MCooldown v-model:charges=&quot;c.charges&quot; :label=&quot;c.label&quot; :icon=&quot;c.icon&quot; :max-charges=&quot;c.max&quot; :duration=&quot;c.duration&quot; :color=&quot;c.color&quot; :hotkey=&quot;c.key&quot; :size=&quot;72&quot; />
    <div class=&quot;flex gap-1&quot; aria-hidden=&quot;true&quot;>
      <span v-for=&quot;n in c.max&quot; :key=&quot;n&quot; class=&quot;size-2 rounded-full transition-colors&quot; :class=&quot;n <= c.charges ? 'bg-primary' : 'bg-surface-container-highest'&quot; />
    </div>
    <span class=&quot;text-label-large&quot;>{{ c.label }}</span>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MCooldown } from '@m3ui-vue/m3ui-vue'

const chargeSkills = ref([
  { label: 'Dash', icon: 'sprint', max: 3, charges: 3, duration: 3000, color: 'secondary-container', key: 'Shift' },
  { label: 'Healing Flask', icon: 'local_drink', max: 2, charges: 2, duration: 10000, color: 'error-container', key: 'Q' },
  { label: 'Grenade', icon: 'bomb', max: 4, charges: 1, duration: 5000, color: 'warning-container', key: 'G' },
])`">
      <div class="flex flex-wrap items-start justify-center gap-8">
        <div v-for="c in chargeSkills" :key="c.label" class="flex flex-col items-center gap-2">
          <MCooldown v-model:charges="c.charges" :label="c.label" :icon="c.icon" :max-charges="c.max" :duration="c.duration" :color="c.color" :hotkey="c.key" :size="72" />
          <div class="flex gap-1" aria-hidden="true">
            <span v-for="n in c.max" :key="n" class="size-2 rounded-full transition-colors" :class="n <= c.charges ? 'bg-primary' : 'bg-surface-container-highest'" />
          </div>
          <span class="text-label-large">{{ c.label }}</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Ultimate, Synced From the Server" description="A 90 second ultimate: minutes, then seconds, then tenths. start(ms) puts it on cooldown without a trigger event, e.g. when the server says how long is left; reset() refills it." :code="`<div class=&quot;flex flex-col items-center gap-3&quot;>
  <MCooldown ref=&quot;ult&quot; v-model:cooling=&quot;ultCooling&quot; label=&quot;Meteor Storm&quot; icon=&quot;storm&quot; :duration=&quot;90000&quot; :size=&quot;88&quot; shape=&quot;circle&quot; color=&quot;inverse-surface&quot; />
  <span class=&quot;text-title-small&quot;>{{ ultCooling ? 'Meteor Storm is recharging' : 'Meteor Storm is ready' }}</span>
  <div class=&quot;flex flex-wrap justify-center gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;cloud_sync&quot; @click=&quot;ult?.start(75000)&quot;>Server: 75 s left</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;cloud_sync&quot; @click=&quot;ult?.start(6000)&quot;>Server: 6 s left</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;restart_alt&quot; @click=&quot;ult?.reset()&quot;>Reset</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MCooldown, MButton } from '@m3ui-vue/m3ui-vue'

const ult = ref<InstanceType<typeof MCooldown>>()
const ultCooling = ref(false)`">
      <div class="flex flex-col items-center gap-3">
        <MCooldown ref="ult" v-model:cooling="ultCooling" label="Meteor Storm" icon="storm" :duration="90000" :size="88" shape="circle" color="inverse-surface" />
        <span class="text-title-small">{{ ultCooling ? 'Meteor Storm is recharging' : 'Meteor Storm is ready' }}</span>
        <div class="flex flex-wrap justify-center gap-2">
          <MButton variant="tonal" icon="cloud_sync" @click="ult?.start(75000)">Server: 75 s left</MButton>
          <MButton variant="tonal" icon="cloud_sync" @click="ult?.start(6000)">Server: 6 s left</MButton>
          <MButton variant="text" icon="restart_alt" @click="ult?.reset()">Reset</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Your Own Art and Key Caps" description="The default slot takes your artwork, #hotkey your own key cap." :code="`<div class=&quot;flex flex-wrap justify-center gap-3&quot;>
  <MCooldown v-for=&quot;s in spells&quot; :key=&quot;s.label&quot; :label=&quot;s.label&quot; :duration=&quot;s.duration&quot; :size=&quot;64&quot; color=&quot;surface-container-highest&quot;>
    <img :src=&quot;s.art&quot; alt=&quot;&quot; class=&quot;size-full object-cover&quot; />
    <template #hotkey>
      <kbd class=&quot;rounded-sm bg-surface/85 px-1 font-sans text-label-small text-on-surface&quot;>{{ s.key }}</kbd>
    </template>
  </MCooldown>
</div>`"
      :script="`import { MCooldown } from '@m3ui-vue/m3ui-vue'

// Generated artwork: a glowing rune on a radial gradient
const art = (hue: number, glyph: string) =>
  \`data:image/svg+xml,\${encodeURIComponent(\`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><defs><radialGradient id='g'><stop offset='0' stop-color='hsl(\${hue} 90% 70%)'/><stop offset='1' stop-color='hsl(\${hue} 70% 22%)'/></radialGradient></defs><rect width='64' height='64' fill='url(#g)'/><text x='32' y='43' font-size='30' fill='white' text-anchor='middle'>\${glyph}</text></svg>\`)}\`
const spells = [
  { label: 'Arcane Bolt', key: 'Q', duration: 3000, art: art(270, '✦') },
  { label: 'Thunder', key: 'W', duration: 6000, art: art(45, 'ϟ') },
  { label: 'Tidal Wave', key: 'E', duration: 9000, art: art(200, '≈') },
  { label: 'Verdant Bloom', key: 'R', duration: 15000, art: art(130, '❦') },
]`">
      <div class="flex flex-wrap justify-center gap-3">
        <MCooldown v-for="s in spells" :key="s.label" :label="s.label" :duration="s.duration" :size="64" color="surface-container-highest">
          <img :src="s.art" alt="" class="size-full object-cover" />
          <template #hotkey>
            <kbd class="rounded-sm bg-surface/85 px-1 font-sans text-label-small text-on-surface">{{ s.key }}</kbd>
          </template>
        </MCooldown>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Methods</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code>trigger()</code>: uses the ability; returns <code>false</code> when it has no charge or <code>beforeTrigger</code> refuses</li>
      <li><code>start(remaining?)</code>: puts it on cooldown without a <code>trigger</code> event; with <code>remaining</code> (ms) the running recharge ends that far from now</li>
      <li><code>reset()</code>: ends any cooldown and fills every charge, without the ready flash</li>
    </ul>

    <ComponentPager current="MCooldown" />
  </div>
</template>
