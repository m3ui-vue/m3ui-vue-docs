<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSkillTree, MButton, MChip, MIcon, type SkillTreeNode } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Mage talents ──
const mage: SkillTreeNode[] = [
  { id: 'spark', label: 'Spark', icon: 'bolt', x: 2, y: 0, description: 'Your first spell. A small jolt of raw mana.' },
  { id: 'ember', label: 'Ember', icon: 'local_fire_department', x: 0.5, y: 1, requires: ['spark'], color: 'error', maxRank: 3, description: 'Fire spells deal 5% more damage per rank.' },
  { id: 'frost', label: 'Frostbite', icon: 'ac_unit', x: 2, y: 1, requires: ['spark'], color: 'info', maxRank: 3, description: 'Frost spells slow targets for 1s per rank.' },
  { id: 'focus', label: 'Focus', icon: 'center_focus_strong', x: 3.5, y: 1, requires: ['spark'], color: 'tertiary', maxRank: 2, description: 'Arcane spells cost 10% less mana per rank.' },
  { id: 'fireball', label: 'Fireball', icon: 'sunny', x: 0, y: 2, requires: ['ember'], color: 'error', cost: 2, shape: 'Sunny', description: 'Hurl a ball of fire that explodes on impact.' },
  { id: 'kindle', label: 'Kindle', icon: 'whatshot', x: 1, y: 2, requires: ['ember'], color: 'error', description: 'Burning enemies take extra damage.' },
  { id: 'lance', label: 'Ice Lance', icon: 'water_drop', x: 2, y: 2, requires: ['frost'], color: 'info', cost: 2, shape: 'Gem', description: 'A shard that pierces through two enemies.' },
  { id: 'blink', label: 'Blink', icon: 'flash_on', x: 3, y: 2, requires: ['focus'], color: 'tertiary', description: 'Teleport a short distance forward.' },
  { id: 'missiles', label: 'Missiles', icon: 'auto_awesome', x: 4, y: 2, requires: ['focus'], color: 'tertiary', maxRank: 2, description: 'Five homing bolts. More bolts per rank.' },
  { id: 'inferno', label: 'Inferno', icon: 'mode_heat', x: 0.5, y: 3, requires: ['fireball', 'kindle'], color: 'error', cost: 3, shape: 'SoftBurst', description: 'Ultimate. Set the ground ablaze for 8 seconds.' },
  { id: 'glacier', label: 'Glacier', icon: 'landscape', x: 2, y: 3, requires: ['lance'], color: 'info', cost: 3, shape: 'Cookie12Sided', description: 'Ultimate. Freeze everything in a wide circle.' },
  { id: 'rift', label: 'Rift', icon: 'cyclone', x: 3.5, y: 3, requires: ['blink', 'missiles'], color: 'tertiary', cost: 3, shape: 'Flower', description: 'Ultimate. Tear open a rift that pulls enemies in.' },
  { id: 'archmage', label: 'Archmage', icon: 'school', x: 2, y: 4, requires: ['inferno', 'glacier', 'rift'], cost: 5, shape: 'Cookie9Sided', description: 'Master of all schools. Every spell gains a second charge.' },
]
const mageRanks = ref<Record<string, number>>({ spark: 1, ember: 1 })
const magePoints = ref(9)
const mageLog = ref<string[]>([])
const spentTotal = computed(() => Object.entries(mageRanks.value).reduce((s, [id, r]) => s + r * (mage.find((n) => n.id === id)?.cost ?? 1), 0))
function respec() {
  magePoints.value += spentTotal.value - 1
  mageRanks.value = { spark: 1 }
  mageLog.value = ['Respec: all points back']
}

// ── Learning path ──
const course: SkillTreeNode[] = [
  { id: 'html', label: 'HTML', icon: 'code', x: 0, y: 0 },
  { id: 'css', label: 'CSS', icon: 'palette', x: 1, y: 0, requires: ['html'] },
  { id: 'js', label: 'JavaScript', icon: 'javascript', x: 2, y: 0, requires: ['html'] },
  { id: 'a11y', label: 'Accessibility', icon: 'accessibility_new', x: 1, y: 1, requires: ['css'] },
  { id: 'ts', label: 'TypeScript', icon: 'data_object', x: 3, y: 0, requires: ['js'] },
  { id: 'vue', label: 'Vue', icon: 'deployed_code', x: 2, y: 1, requires: ['js', 'css'] },
  { id: 'testing', label: 'Testing', icon: 'science', x: 3, y: 1, requires: ['ts', 'vue'] },
  { id: 'ship', label: 'Ship it', icon: 'rocket_launch', x: 2, y: 2, requires: ['vue', 'a11y', 'testing'] },
]
const courseDone = ref<Record<string, number>>({ html: 1, css: 1 })

// ── Shared build (read-only) ──
const shared = ref<Record<string, number>>({ spark: 1, frost: 3, lance: 1, glacier: 1, focus: 1, blink: 1 })

const props: PropDef[] = [
  { name: 'nodes', type: 'SkillTreeNode[]', description: '{ id, label, description?, icon?, x, y (grid units), requires? (ids), cost? (1), maxRank? (1), color?, shape? }' },
  { name: 'modelValue', type: 'Record<string, number>', default: '{}', description: 'Ranks bought by node id (v-model)' },
  { name: 'points', type: 'number', description: 'Points left to spend (v-model:points). Unset: unlimited' },
  { name: 'spacing', type: 'number', default: '96', description: 'Px between grid units' },
  { name: 'nodeSize', type: 'number', default: '56', description: 'Node size in px' },
  { name: 'color', type: 'string', default: "'primary'", description: 'Unlocked color for nodes without their own: an M3 role or any CSS color' },
  { name: 'shape', type: 'ShapeName', default: "'Cookie6Sided'", description: 'Node shape for nodes without their own (M3 expressive shapes)' },
  { name: 'refundable', type: 'boolean', default: 'false', description: 'Right click or Delete refunds a rank when no unlocked node depends on it' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'No buying or refunding (a shared build)' },
  { name: 'zoomable', type: 'boolean', default: 'true', description: 'Pan and zoom inside an MZoomable (fits the tree at first); off: drawn at its size' },
  { name: 'label', type: 'string', description: 'Accessible name (default: the locale\'s "Skill tree")' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'Record<string, number>', description: 'Ranks after an unlock or refund' },
  { name: 'update:points', payload: 'number', description: 'Points left' },
  { name: 'unlock', payload: '{ node, rank }', description: 'A rank was bought' },
  { name: 'refund', payload: '{ node, rank }', description: 'A rank was refunded' },
  { name: 'reject', payload: "{ node, reason: 'locked' | 'maxed' | 'points' }", description: 'A node that can\'t be bought was clicked (it shakes)' },
]
const slots: SlotDef[] = [
  { name: 'node', scope: '{ node, state, rank }', description: 'Content of a node instead of its icon' },
  { name: 'tooltip', scope: '{ node, state, rank, missing }', description: 'Tooltip content instead of the built-in one' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSkillTree</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A talent tree: nodes on a grid joined to their prerequisites. A node is locked until everything it requires is
        unlocked, then available (a breathing ring) while the points cover it, unlocked once bought, maxed at its last rank.
        Buying one springs the node on the Expressive FastSpatial spring, bursts it, and draws the line from its prerequisites
        in its color. Every node has a rich tooltip with its description, rank, cost and what's missing. Large trees pan and
        zoom (drag, pinch, Ctrl + wheel, the corner buttons) through MZoomable and start fitted to the view. Keyboard: Tab
        into the tree, arrows jump to the nearest node that way (the view follows), Enter or Space buys, Delete refunds with
        <code>refundable</code>. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo title="Mage Talents" description="Three schools that meet in one capstone. Ranks with v-model, points with v-model:points; right click (or Delete) refunds a rank nothing depends on." :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-2&quot;>
    <MChip tone=&quot;primary&quot; icon=&quot;stars&quot;>{{ magePoints }} points</MChip>
    <MChip icon=&quot;bar_chart&quot;>{{ spentTotal }} spent</MChip>
    <MButton variant=&quot;text&quot; icon=&quot;restart_alt&quot; @click=&quot;respec&quot;>Respec</MButton>
  </div>
  <MSkillTree
    v-model=&quot;mageRanks&quot;
    v-model:points=&quot;magePoints&quot;
    :nodes=&quot;mage&quot;
    refundable
    class=&quot;h-[460px] rounded-xl bg-surface-container-low&quot;
    @unlock=&quot;mageLog.unshift(\`\${$event.node.label} rank \${$event.rank}\`)&quot;
    @refund=&quot;mageLog.unshift(\`Refunded \${$event.node.label}\`)&quot;
  />
  <p class=&quot;text-body-small text-on-surface-variant&quot;>{{ mageLog.slice(0, 3).join(' · ') || 'Click a glowing node' }}</p>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MSkillTree, MButton, MChip, type SkillTreeNode } from '@m3ui-vue/m3ui-vue'

const mage: SkillTreeNode[] = [
  { id: 'spark', label: 'Spark', icon: 'bolt', x: 2, y: 0, description: 'Your first spell. A small jolt of raw mana.' },
  { id: 'ember', label: 'Ember', icon: 'local_fire_department', x: 0.5, y: 1, requires: ['spark'], color: 'error', maxRank: 3, description: 'Fire spells deal 5% more damage per rank.' },
  { id: 'frost', label: 'Frostbite', icon: 'ac_unit', x: 2, y: 1, requires: ['spark'], color: 'info', maxRank: 3, description: 'Frost spells slow targets for 1s per rank.' },
  // … fireball, kindle, ice lance, blink, missiles, three ultimates …
  { id: 'archmage', label: 'Archmage', icon: 'school', x: 2, y: 4, requires: ['inferno', 'glacier', 'rift'], cost: 5, shape: 'Cookie9Sided', description: 'Master of all schools.' },
]
const mageRanks = ref<Record<string, number>>({ spark: 1, ember: 1 })
const magePoints = ref(9)
const mageLog = ref<string[]>([])
const spentTotal = computed(() => Object.entries(mageRanks.value).reduce((s, [id, r]) => s + r * (mage.find((n) => n.id === id)?.cost ?? 1), 0))
function respec() {
  magePoints.value += spentTotal.value - 1
  mageRanks.value = { spark: 1 }
  mageLog.value = ['Respec: all points back']
}`">
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <MChip tone="primary" icon="stars">{{ magePoints }} points</MChip>
          <MChip icon="bar_chart">{{ spentTotal }} spent</MChip>
          <MButton variant="text" icon="restart_alt" @click="respec">Respec</MButton>
        </div>
        <MSkillTree
          v-model="mageRanks"
          v-model:points="magePoints"
          :nodes="mage"
          refundable
          class="h-[460px] rounded-xl bg-surface-container-low"
          @unlock="mageLog.unshift(`${$event.node.label} rank ${$event.rank}`)"
          @refund="mageLog.unshift(`Refunded ${$event.node.label}`)"
        />
        <p class="text-body-small text-on-surface-variant">{{ mageLog.slice(0, 3).join(' · ') || 'Click a glowing node' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo title="Learning Path" description="Gamification outside games: a course map without points (unlimited) or zoom, smaller nodes, and a custom tooltip from the tooltip slot." :code="`<MSkillTree v-model=&quot;courseDone&quot; :nodes=&quot;course&quot; :zoomable=&quot;false&quot; :spacing=&quot;84&quot; :node-size=&quot;48&quot; color=&quot;success&quot; shape=&quot;Circle&quot;>
  <template #tooltip=&quot;{ node, state, missing }&quot;>
    <p class=&quot;text-title-small&quot;>{{ node.label }}</p>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>
      {{ state === 'locked' ? \`Finish \${missing.map((m) => m.label).join(' and ')} first\` : state === 'available' ? 'Ready to start' : 'Completed' }}
    </p>
  </template>
</MSkillTree>`"
      :script="`import { ref } from 'vue'
import { MSkillTree, type SkillTreeNode } from '@m3ui-vue/m3ui-vue'

const course: SkillTreeNode[] = [
  { id: 'html', label: 'HTML', icon: 'code', x: 0, y: 0 },
  { id: 'css', label: 'CSS', icon: 'palette', x: 1, y: 0, requires: ['html'] },
  { id: 'js', label: 'JavaScript', icon: 'javascript', x: 2, y: 0, requires: ['html'] },
  { id: 'a11y', label: 'Accessibility', icon: 'accessibility_new', x: 1, y: 1, requires: ['css'] },
  { id: 'ts', label: 'TypeScript', icon: 'data_object', x: 3, y: 0, requires: ['js'] },
  { id: 'vue', label: 'Vue', icon: 'deployed_code', x: 2, y: 1, requires: ['js', 'css'] },
  { id: 'testing', label: 'Testing', icon: 'science', x: 3, y: 1, requires: ['ts', 'vue'] },
  { id: 'ship', label: 'Ship it', icon: 'rocket_launch', x: 2, y: 2, requires: ['vue', 'a11y', 'testing'] },
]
const courseDone = ref<Record<string, number>>({ html: 1, css: 1 })`">
      <MSkillTree v-model="courseDone" :nodes="course" :zoomable="false" :spacing="84" :node-size="48" color="success" shape="Circle">
        <template #tooltip="{ node, state, missing }">
          <p class="text-title-small">{{ node.label }}</p>
          <p class="text-body-medium text-on-surface-variant">
            {{ state === 'locked' ? `Finish ${missing.map((m) => m.label).join(' and ')} first` : state === 'available' ? 'Ready to start' : 'Completed' }}
          </p>
        </template>
      </MSkillTree>
    </ComponentDemo>

    <ComponentDemo title="Shared Build" description="readonly: someone else's build, to look at (tooltips and keyboard still work), with the node slot showing the rank on top of the icon." :code="`<MSkillTree :model-value=&quot;shared&quot; :nodes=&quot;mage&quot; readonly class=&quot;h-[380px] rounded-xl bg-surface-container-low&quot;>
  <template #node=&quot;{ node, rank }&quot;>
    <span class=&quot;relative grid place-items-center&quot;>
      <MIcon :name=&quot;node.icon!&quot; :size=&quot;24&quot; :filled=&quot;rank > 0&quot; />
    </span>
  </template>
</MSkillTree>`"
      :script="`import { ref } from 'vue'
import { MSkillTree, MIcon } from '@m3ui-vue/m3ui-vue'

// mage: the nodes of the first demo
const shared = ref<Record<string, number>>({ spark: 1, frost: 3, lance: 1, glacier: 1, focus: 1, blink: 1 })`">
      <MSkillTree :model-value="shared" :nodes="mage" readonly class="h-[380px] w-full rounded-xl bg-surface-container-low">
        <template #node="{ node, rank }">
          <span class="relative grid place-items-center">
            <MIcon :name="node.icon!" :size="24" :filled="rank > 0" />
          </span>
        </template>
      </MSkillTree>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MSkillTree" />
  </div>
</template>
