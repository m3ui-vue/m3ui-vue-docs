<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { MHealthBar, MButton, MAvatar, MIcon } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const boss = ref(6000)
const ward = ref(0)
const bossNote = ref('The Ashen Wyrm awakens.')

function strike(base: number) {
  const crit = Math.random() < 0.25
  const dmg = Math.round(base * (crit ? 2 : 1) * (0.85 + Math.random() * 0.3))
  // The ward soaks up damage before the health does
  const absorbed = Math.min(ward.value, dmg)
  ward.value -= absorbed
  boss.value = Math.max(0, boss.value - (dmg - absorbed))
  bossNote.value = boss.value === 0
    ? 'Victory! The Ashen Wyrm falls.'
    : `${crit ? 'Critical! ' : ''}${dmg} damage${absorbed ? `, ${absorbed} absorbed by the ward` : ''}`
}
function resetBoss() {
  boss.value = 6000
  ward.value = 0
  bossNote.value = 'The Ashen Wyrm awakens.'
}

const hp = ref(150)
const mp = ref(120)
const sp = ref(100)

// Mana and stamina regenerate
const regenTimer = setInterval(() => {
  mp.value = Math.min(120, mp.value + 2)
  sp.value = Math.min(100, sp.value + 4)
}, 400)
onBeforeUnmount(() => clearInterval(regenTimer))

const raid = ref([
  { name: 'Thorn', role: 'Tank', icon: 'shield', hp: 400, max: 400, shield: 0 },
  { name: 'Lyra', role: 'Healer', icon: 'healing', hp: 180, max: 180, shield: 0 },
  { name: 'Wren', role: 'Rogue', icon: 'swords', hp: 150, max: 200, shield: 0 },
  { name: 'Ivo', role: 'Mage', icon: 'local_fire_department', hp: 160, max: 160, shield: 0 },
  { name: 'Kestrel', role: 'Hunter', icon: 'target', hp: 120, max: 190, shield: 0 },
])

function flameBreath() {
  for (const m of raid.value) {
    const dmg = 50 + Math.round(Math.random() * 70)
    const absorbed = Math.min(m.shield, dmg)
    m.shield -= absorbed
    m.hp = Math.max(0, m.hp - (dmg - absorbed))
  }
}
function healingRain() {
  for (const m of raid.value) if (m.hp > 0) m.hp = Math.min(m.max, m.hp + 45)
}

const kai = ref(1000)
const rook = ref(1000)
const fightNote = ref('Round 1. Fight!')
const over = computed(() => kai.value === 0 || rook.value === 0)

// Three to five quick hits
function combo(target: 'kai' | 'rook') {
  const bar = target === 'kai' ? kai : rook
  const hits = 3 + Math.floor(Math.random() * 3)
  let total = 0
  for (let i = 0; i < hits; i++) {
    setTimeout(() => {
      const dmg = 40 + Math.round(Math.random() * 50)
      total += dmg
      bar.value = Math.max(0, bar.value - dmg)
      fightNote.value = bar.value === 0 ? 'K.O.!' : `${i + 1} hit combo, ${total} damage`
    }, i * 140)
  }
}
function rematch() {
  kai.value = rook.value = 1000
  fightNote.value = 'Round 2. Fight!'
}

const props: PropDef[] = [
  { name: 'value', type: 'number', description: 'Current health, 0 to max' },
  { name: 'max', type: 'number', default: '100', description: 'Full health' },
  { name: 'shield', type: 'number', default: '0', description: 'Shield points, drawn striped after the health (pulled back over it when both don\'t fit)' },
  { name: 'segments', type: 'number', default: '0', description: 'Tick marks every this many points (e.g. 25 on a 100-point bar); 0 for none' },
  { name: 'lowAt', type: 'number', default: '0.5', description: 'Fraction of max at or below which the bar turns lowColor' },
  { name: 'criticalAt', type: 'number', default: '0.25', description: 'Fraction of max at or below which the bar turns criticalColor (and pulses)' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Healthy color: an M3 role or any CSS color' },
  { name: 'lowColor', type: 'string', default: "'tertiary'", description: 'Low-health color' },
  { name: 'criticalColor', type: 'string', default: "'error'", description: 'Critical-health color' },
  { name: 'shieldColor', type: 'string', default: "'secondary'", description: 'Shield color' },
  { name: 'trailColor', type: 'string', description: 'Color of the lost chunk while it lingers; unset, a lighter tone of the bar' },
  { name: 'healColor', type: 'string', description: 'Color of the gained chunk on a heal; unset, a lit-up tone of the bar' },
  { name: 'trailDelay', type: 'number', default: '450', description: 'Milliseconds the lost chunk stays before it drains' },
  { name: 'label', type: 'string', description: "Label above the bar (also the meter's accessible name)" },
  { name: 'showValue', type: 'boolean', default: 'false', description: 'Show value / max above the bar, rolling' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Bar thickness: 6, 12 or 20 px' },
  { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Vertical fills from the bottom; give the root a height' },
  { name: 'thresholds', type: 'boolean', default: 'true', description: 'Recolor at lowAt / criticalAt; false keeps color always (no pulse), for mana or stamina' },
  { name: 'pulseCritical', type: 'boolean', default: 'true', description: 'Pulse while critical (never under reduced motion)' },
]
const slots: SlotDef[] = [
  { name: 'label', scope: '{ value, max, state }', description: "Replaces the label; state is 'healthy', 'low' or 'critical'" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MHealthBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A game health bar for HP, shields, mana or stamina. Damage drops the bar at once and leaves the lost chunk behind in a
        lighter tone that drains away after a short pause (<code>trailDelay</code>), like a fighting game; a heal lights up the
        gained chunk and the bar springs into it. The color follows the health: primary while healthy, tertiary at or below
        <code>lowAt</code> (half), error at or below <code>criticalAt</code> (a quarter), where it also pulses. A
        <code>shield</code> sits after the health, and <code>segments</code> draws ticks like a raid frame. Screen readers get
        a meter with the values; under reduced motion it jumps. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Boss Fight" description="Hits land on the ward first. Below half the wyrm enrages, below a quarter the bar turns red and pulses." :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MHealthBar :value=&quot;boss&quot; :shield=&quot;ward&quot; :max=&quot;6000&quot; :segments=&quot;1000&quot; size=&quot;lg&quot; show-value>
    <template #label=&quot;{ state }&quot;>
      Ashen Wyrm
      <span v-if=&quot;state !== 'healthy'&quot; class=&quot;ms-1 text-label-small font-bold&quot; :class=&quot;state === 'critical' ? 'text-error' : 'text-tertiary'&quot;>
        {{ state === 'critical' ? 'FINAL PHASE' : 'ENRAGED' }}
      </span>
    </template>
  </MHealthBar>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;swords&quot; :disabled=&quot;boss === 0&quot; @click=&quot;strike(260)&quot;>Slash</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;local_fire_department&quot; :disabled=&quot;boss === 0&quot; @click=&quot;strike(820)&quot;>Fireball</MButton>
    <MButton variant=&quot;outlined&quot; icon=&quot;shield&quot; :disabled=&quot;boss === 0&quot; @click=&quot;ward = 1200&quot;>Wyrm casts Ward</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;replay&quot; @click=&quot;resetBoss&quot;>Reset</MButton>
  </div>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ bossNote }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MHealthBar, MButton } from '@m3ui-vue/m3ui-vue'

const boss = ref(6000)
const ward = ref(0)
const bossNote = ref('The Ashen Wyrm awakens.')

function strike(base: number) {
  const crit = Math.random() < 0.25
  const dmg = Math.round(base * (crit ? 2 : 1) * (0.85 + Math.random() * 0.3))
  // The ward soaks up damage before the health does
  const absorbed = Math.min(ward.value, dmg)
  ward.value -= absorbed
  boss.value = Math.max(0, boss.value - (dmg - absorbed))
  bossNote.value = boss.value === 0
    ? 'Victory! The Ashen Wyrm falls.'
    : \`\${crit ? 'Critical! ' : ''}\${dmg} damage\${absorbed ? \`, \${absorbed} absorbed by the ward\` : ''}\`
}
function resetBoss() {
  boss.value = 6000
  ward.value = 0
  bossNote.value = 'The Ashen Wyrm awakens.'
}`">
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MHealthBar :value="boss" :shield="ward" :max="6000" :segments="1000" size="lg" show-value>
          <template #label="{ state }">
            Ashen Wyrm
            <span v-if="state !== 'healthy'" class="ms-1 text-label-small font-bold" :class="state === 'critical' ? 'text-error' : 'text-tertiary'">
              {{ state === 'critical' ? 'FINAL PHASE' : 'ENRAGED' }}
            </span>
          </template>
        </MHealthBar>
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="swords" :disabled="boss === 0" @click="strike(260)">Slash</MButton>
          <MButton variant="tonal" icon="local_fire_department" :disabled="boss === 0" @click="strike(820)">Fireball</MButton>
          <MButton variant="outlined" icon="shield" :disabled="boss === 0" @click="ward = 1200">Wyrm casts Ward</MButton>
          <MButton variant="text" icon="replay" @click="resetBoss">Reset</MButton>
        </div>
        <p class="text-body-medium text-on-surface-variant">{{ bossNote }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Hero HUD" description="Health, mana and stamina. Mana and stamina keep one color (thresholds false: no low or critical recolor, no pulse) and come back over time." :code="`<div class=&quot;flex w-full max-w-md flex-col gap-4&quot;>
  <div class=&quot;flex items-center gap-4 rounded-3xl bg-surface-container-high p-4&quot;>
    <MAvatar name=&quot;Lyra Vale&quot; :size=&quot;56&quot; />
    <div class=&quot;flex min-w-0 flex-1 flex-col gap-2&quot;>
      <MHealthBar :value=&quot;hp&quot; :max=&quot;180&quot; label=&quot;Lyra Vale&quot; show-value />
      <MHealthBar :value=&quot;mp&quot; :max=&quot;120&quot; size=&quot;sm&quot; label=&quot;Mana&quot; show-value color=&quot;info&quot; :thresholds=&quot;false&quot; />
      <MHealthBar :value=&quot;sp&quot; :max=&quot;100&quot; size=&quot;sm&quot; label=&quot;Stamina&quot; color=&quot;success&quot; :thresholds=&quot;false&quot; />
    </div>
  </div>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;skull&quot; @click=&quot;hp = Math.max(0, hp - 35)&quot;>Take a hit</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;local_drink&quot; @click=&quot;hp = Math.min(180, hp + 60)&quot;>Potion</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;ac_unit&quot; :disabled=&quot;mp < 30&quot; @click=&quot;mp -= 30&quot;>Frostbolt</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;sprint&quot; :disabled=&quot;sp < 40&quot; @click=&quot;sp -= 40&quot;>Sprint</MButton>
  </div>
</div>`"
      :script="`import { onBeforeUnmount, ref } from 'vue'
import { MHealthBar, MButton, MAvatar } from '@m3ui-vue/m3ui-vue'

const hp = ref(150)
const mp = ref(120)
const sp = ref(100)

// Mana and stamina regenerate
const regenTimer = setInterval(() => {
  mp.value = Math.min(120, mp.value + 2)
  sp.value = Math.min(100, sp.value + 4)
}, 400)
onBeforeUnmount(() => clearInterval(regenTimer))`">
      <div class="flex w-full max-w-md flex-col gap-4">
        <div class="flex items-center gap-4 rounded-3xl bg-surface-container-high p-4">
          <MAvatar name="Lyra Vale" :size="56" />
          <div class="flex min-w-0 flex-1 flex-col gap-2">
            <MHealthBar :value="hp" :max="180" label="Lyra Vale" show-value />
            <MHealthBar :value="mp" :max="120" size="sm" label="Mana" show-value color="info" :thresholds="false" />
            <MHealthBar :value="sp" :max="100" size="sm" label="Stamina" color="success" :thresholds="false" />
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="skull" @click="hp = Math.max(0, hp - 35)">Take a hit</MButton>
          <MButton variant="tonal" icon="local_drink" @click="hp = Math.min(180, hp + 60)">Potion</MButton>
          <MButton variant="tonal" icon="ac_unit" :disabled="mp < 30" @click="mp -= 30">Frostbolt</MButton>
          <MButton variant="tonal" icon="sprint" :disabled="sp < 40" @click="sp -= 40">Sprint</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Raid Frames" description="Small bars with the label slot: it gets the state, so a frame can call for a heal. The tank shows ticks every 100 points." :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-3&quot;>
  <div class=&quot;grid gap-2 sm:grid-cols-2&quot;>
    <div v-for=&quot;m in raid&quot; :key=&quot;m.name&quot; class=&quot;flex items-center gap-3 rounded-xl bg-surface-container-high p-2.5&quot; :class=&quot;m.hp === 0 && 'opacity-50'&quot;>
      <MIcon :name=&quot;m.icon&quot; :size=&quot;20&quot; class=&quot;text-on-surface-variant&quot; />
      <MHealthBar class=&quot;flex-1&quot; :value=&quot;m.hp&quot; :max=&quot;m.max&quot; :shield=&quot;m.shield&quot; :segments=&quot;m.role === 'Tank' ? 100 : 0&quot; size=&quot;sm&quot;>
        <template #label=&quot;{ state, value }&quot;>
          {{ m.name }}
          <span v-if=&quot;value === 0&quot; class=&quot;text-on-surface-variant&quot;> · down</span>
          <span v-else-if=&quot;state === 'critical'&quot; class=&quot;text-error&quot;> · heal me!</span>
        </template>
      </MHealthBar>
    </div>
  </div>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;local_fire_department&quot; @click=&quot;flameBreath&quot;>Flame Breath</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;water_drop&quot; @click=&quot;healingRain&quot;>Healing Rain</MButton>
    <MButton variant=&quot;outlined&quot; icon=&quot;shield_with_heart&quot; @click=&quot;raid[0]!.shield = 150&quot;>Shield the tank</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MHealthBar, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const raid = ref([
  { name: 'Thorn', role: 'Tank', icon: 'shield', hp: 400, max: 400, shield: 0 },
  { name: 'Lyra', role: 'Healer', icon: 'healing', hp: 180, max: 180, shield: 0 },
  { name: 'Wren', role: 'Rogue', icon: 'swords', hp: 150, max: 200, shield: 0 },
  { name: 'Ivo', role: 'Mage', icon: 'local_fire_department', hp: 160, max: 160, shield: 0 },
  { name: 'Kestrel', role: 'Hunter', icon: 'target', hp: 120, max: 190, shield: 0 },
])

function flameBreath() {
  for (const m of raid.value) {
    const dmg = 50 + Math.round(Math.random() * 70)
    const absorbed = Math.min(m.shield, dmg)
    m.shield -= absorbed
    m.hp = Math.max(0, m.hp - (dmg - absorbed))
  }
}
function healingRain() {
  for (const m of raid.value) if (m.hp > 0) m.hp = Math.min(m.max, m.hp + 45)
}`">
      <div class="flex w-full max-w-xl flex-col gap-3">
        <div class="grid gap-2 sm:grid-cols-2">
          <div v-for="m in raid" :key="m.name" class="flex items-center gap-3 rounded-xl bg-surface-container-high p-2.5" :class="m.hp === 0 && 'opacity-50'">
            <MIcon :name="m.icon" :size="20" class="text-on-surface-variant" />
            <MHealthBar class="flex-1" :value="m.hp" :max="m.max" :shield="m.shield" :segments="m.role === 'Tank' ? 100 : 0" size="sm">
              <template #label="{ state, value }">
                {{ m.name }}
                <span v-if="value === 0" class="text-on-surface-variant"> · down</span>
                <span v-else-if="state === 'critical'" class="text-error"> · heal me!</span>
              </template>
            </MHealthBar>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="local_fire_department" @click="flameBreath">Flame Breath</MButton>
          <MButton variant="tonal" icon="water_drop" @click="healingRain">Healing Rain</MButton>
          <MButton variant="outlined" icon="shield_with_heart" @click="raid[0]!.shield = 150">Shield the tank</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Versus" description="Vertical bars (give them a height) with a fighting-game yellow trail that lingers longer: combos pile up before it drains." :code="`<div class=&quot;flex w-full flex-col items-center gap-4&quot;>
  <div class=&quot;flex items-end gap-8&quot;>
    <MHealthBar class=&quot;h-48&quot; orientation=&quot;vertical&quot; :value=&quot;kai&quot; :max=&quot;1000&quot; size=&quot;lg&quot; label=&quot;Kai&quot; trail-color=&quot;#ffca28&quot; :trail-delay=&quot;800&quot; />
    <span class=&quot;pb-24 text-headline-small font-bold text-on-surface-variant&quot;>VS</span>
    <MHealthBar class=&quot;h-48&quot; orientation=&quot;vertical&quot; :value=&quot;rook&quot; :max=&quot;1000&quot; size=&quot;lg&quot; label=&quot;Rook&quot; trail-color=&quot;#ffca28&quot; :trail-delay=&quot;800&quot; />
  </div>
  <p class=&quot;h-6 text-title-small&quot;>{{ fightNote }}</p>
  <div class=&quot;flex flex-wrap justify-center gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;sports_martial_arts&quot; :disabled=&quot;over&quot; @click=&quot;combo('rook')&quot;>Kai's combo</MButton>
    <MButton variant=&quot;tonal&quot; icon=&quot;sports_martial_arts&quot; :disabled=&quot;over&quot; @click=&quot;combo('kai')&quot;>Rook's combo</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;replay&quot; @click=&quot;rematch&quot;>Rematch</MButton>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MHealthBar, MButton } from '@m3ui-vue/m3ui-vue'

const kai = ref(1000)
const rook = ref(1000)
const fightNote = ref('Round 1. Fight!')
const over = computed(() => kai.value === 0 || rook.value === 0)

// Three to five quick hits
function combo(target: 'kai' | 'rook') {
  const bar = target === 'kai' ? kai : rook
  const hits = 3 + Math.floor(Math.random() * 3)
  let total = 0
  for (let i = 0; i < hits; i++) {
    setTimeout(() => {
      const dmg = 40 + Math.round(Math.random() * 50)
      total += dmg
      bar.value = Math.max(0, bar.value - dmg)
      fightNote.value = bar.value === 0 ? 'K.O.!' : \`\${i + 1} hit combo, \${total} damage\`
    }, i * 140)
  }
}
function rematch() {
  kai.value = rook.value = 1000
  fightNote.value = 'Round 2. Fight!'
}`">
      <div class="flex w-full flex-col items-center gap-4">
        <div class="flex items-end gap-8">
          <MHealthBar class="h-48" orientation="vertical" :value="kai" :max="1000" size="lg" label="Kai" trail-color="#ffca28" :trail-delay="800" />
          <span class="pb-24 text-headline-small font-bold text-on-surface-variant">VS</span>
          <MHealthBar class="h-48" orientation="vertical" :value="rook" :max="1000" size="lg" label="Rook" trail-color="#ffca28" :trail-delay="800" />
        </div>
        <p class="h-6 text-title-small">{{ fightNote }}</p>
        <div class="flex flex-wrap justify-center gap-2">
          <MButton variant="tonal" icon="sports_martial_arts" :disabled="over" @click="combo('rook')">Kai's combo</MButton>
          <MButton variant="tonal" icon="sports_martial_arts" :disabled="over" @click="combo('kai')">Rook's combo</MButton>
          <MButton variant="text" icon="replay" @click="rematch">Rematch</MButton>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <ul class="mb-6 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code>HealthBarState</code>: <code>'healthy' | 'low' | 'critical'</code>, also on the root as <code>data-state</code></li>
    </ul>

    <ComponentPager current="MHealthBar" />
  </div>
</template>
