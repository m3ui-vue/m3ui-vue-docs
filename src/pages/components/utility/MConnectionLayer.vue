<script setup lang="ts">
import { ref } from 'vue'
import { MCard, MConnectionLayer, MConnectionPort, MIcon, type PortConnection } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// ── Mapping fields ──────────────────────────────────────────────────────────────────────────────────────────
const columns = [
  { id: 'col-name', name: 'full_name', kind: 'text', icon: 'person' },
  { id: 'col-mail', name: 'e-mail', kind: 'text', icon: 'mail' },
  { id: 'col-born', name: 'birthday', kind: 'date', icon: 'cake' },
  { id: 'col-city', name: 'city', kind: 'text', icon: 'location_city' },
]
const fields = [
  { id: 'f-name', name: 'Name', kind: 'text' },
  { id: 'f-email', name: 'Email', kind: 'text' },
  { id: 'f-birth', name: 'Date of birth', kind: 'date' },
]
const mapping = ref<PortConnection[]>([{ source: 'col-name', target: 'f-name', color: 'primary' }])

// ── Cards of your own ───────────────────────────────────────────────────────────────────────────────────────
const blocks = [
  { id: 'trigger', title: 'New order', text: 'When a customer checks out', icon: 'shopping_bag', in: false, out: true },
  { id: 'filter', title: 'Over $100', text: 'Only big orders go on', icon: 'filter_alt', in: true, out: true },
  { id: 'notify', title: 'Ping #sales', text: 'Post the order to the team', icon: 'campaign', in: true, out: false },
]
const blockLinks = ref<PortConnection[]>([{ source: 'trigger:out', target: 'filter:in' }])

// ── Patch bay ───────────────────────────────────────────────────────────────────────────────────────────────
const modules = [
  { id: 'osc', name: 'Oscillator', jacks: [{ id: 'osc-saw', name: 'Saw', kind: 'audio' }, { id: 'osc-pitch', name: 'Pitch', kind: 'cv' }] },
  { id: 'vcf', name: 'Filter', jacks: [{ id: 'vcf-in', name: 'In', kind: 'audio' }, { id: 'vcf-cut', name: 'Cutoff', kind: 'cv' }, { id: 'vcf-out', name: 'Out', kind: 'audio' }] },
  { id: 'lfo', name: 'LFO', jacks: [{ id: 'lfo-out', name: 'Wave', kind: 'cv' }] },
  { id: 'scope', name: 'Scope', jacks: [{ id: 'scope-in', name: 'Probe', kind: 'any', accepts: '*' }] },
]
const cableColors = ['tertiary', 'primary', 'error', 'secondary']
const cables = ref<PortConnection[]>([{ source: 'osc-saw', target: 'vcf-in', color: 'tertiary' }])
let nextColor = 1
function paint(c: PortConnection) {
  const color = cableColors[nextColor++ % cableColors.length]
  cables.value = cables.value.map((x) => (x.id === c.id ? { ...x, color } : x))
}

// ── Drawing wires yourself ──────────────────────────────────────────────────────────────────────────────────
const hops = ['Sensor', 'Gateway', 'Cloud']
const hopLinks = ref<PortConnection[]>([
  { source: 'Sensor:out', target: 'Gateway:in', color: 'primary' },
  { source: 'Gateway:out', target: 'Cloud:in', color: 'tertiary' },
])

// ── Rules and events ────────────────────────────────────────────────────────────────────────────────────────
const stages = ['Draft', 'Review', 'Approved', 'Published']
const locked = ['Published-in']
const steps = ref<PortConnection[]>([{ source: 'Draft-out', target: 'Review-in' }])
const log = ref<string[]>([])
const notLocked = (c: PortConnection) => !locked.includes(c.target)

// ── API ─────────────────────────────────────────────────────────────────────────────────────────────────────
const layerProps: PropDef[] = [
  { name: 'modelValue (v-model)', type: 'PortConnection[]', description: 'The connections. Works unbound too (the layer keeps its own)' },
  { name: 'route', type: "'bezier' | 'smoothstep' | 'step' | 'straight'", default: "'bezier'", description: 'How wires are drawn: curves, right angles with rounded corners, right angles, or straight lines' },
  { name: 'isValidConnection', type: '(c: PortConnection, ports: { source, target }) => boolean', description: "Your own rule, checked after the ports' (types, kinds, max, groups, no duplicates)" },
  { name: 'connectionRadius', type: 'number', default: '24', description: 'How close to a port a dragged wire snaps to it, px' },
  { name: 'wires', type: "'above' | 'below'", default: "'above'", description: 'Wires over the content, or under it' },
  { name: 'wireWidth', type: 'number', default: '2', description: 'Wire width, px' },
  { name: 'live', type: 'boolean', default: 'false', description: 'Re-measures every frame, for ports that move by animation or transform (which no observer sees)' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No new wires, no deleting' },
]

const portProps: PropDef[] = [
  { name: 'id', type: 'string', description: 'Required. Unique in its layer: connections name their ends by it' },
  { name: 'type', type: "'source' | 'target' | 'both'", default: "'both'", description: 'source: wires leave it; target: they arrive; both: either way, like a patch-bay jack' },
  { name: 'position', type: "'start' | 'end' | 'top' | 'bottom' | 'left' | 'right' | 'auto'", default: 'end / start / auto', description: "The side of its nearest positioned ancestor it sits on, where wires leave or arrive. start and end follow the text direction. Default: end for a source, start for a target, auto (the side facing the other end) for both" },
  { name: 'kind', type: 'string', description: 'The kind of value it carries; a target takes wires of its own kind (or of any, without one)' },
  { name: 'accepts', type: 'string | string[]', description: "Kinds it takes besides its own; '*' for any" },
  { name: 'max', type: 'number', default: 'Infinity', description: 'The most wires it takes' },
  { name: 'group', type: 'string', description: 'Ports of one group (one card, one list) never connect to each other' },
  { name: 'connectable', type: 'boolean', default: 'true', description: "Off, no wire can be drawn to or from it (it's dimmed)" },
  { name: 'label', type: 'string', description: 'What screen readers call it (default: its id)' },
  { name: 'inline', type: 'boolean', default: 'false', description: "Sits in the text flow (a list row, a jack panel) instead of on its box's side" },
]

const layerEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'PortConnection[]', description: 'The connections after a wire was drawn or removed' },
  { name: 'connect', payload: 'PortConnection', description: 'A wire was drawn: the new connection (with an id, source->target), also added to the v-model' },
  { name: 'disconnect', payload: 'PortConnection', description: 'A wire was removed' },
  { name: 'connect-start', payload: '{ port }', description: 'A wire started being drawn from a port' },
  { name: 'connect-end', payload: '{ connection }', description: 'The wire was dropped: the connection, or null when it connected nothing' },
]

const layerSlots: SlotDef[] = [
  { name: 'default', description: 'The content, with MConnectionPorts anywhere in it' },
  { name: 'wire', scope: '{ connection, path, sourceX, sourceY, targetX, targetY, selected, color }', description: "Draws a wire yourself, inside the layer's SVG (path is the route's d; color is the resolved CSS color). Selecting, deleting and the keyboard keep working" },
]

const exposedRows: PropDef[] = [
  { name: 'update()', type: 'void', description: 'Re-measures the ports now, after moving them in a way no observer sees' },
  { name: 'cancel()', type: 'void', description: 'Cancels a wire being drawn or a picked port' },
]

const connectionTypes: TypeDef[] = [
  {
    name: 'PortConnection',
    description: 'A wire between two ports, by their ids. Extra fields of yours are kept as they are',
    fields: [
      { name: 'source', type: 'string', required: true, description: 'The port it leaves from' },
      { name: 'target', type: 'string', required: true, description: 'The port it arrives at' },
      { name: 'id', type: 'string', description: 'Its id; drawn wires get source->target' },
      { name: 'color', type: 'string', description: 'An M3 role (primary, tertiary, …) or any CSS color; default outline' },
      { name: 'dashed', type: 'boolean', description: 'Drawn dashed' },
      { name: 'deletable', type: 'boolean', description: "false: it can't be selected and deleted" },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MConnectionLayer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Wires between ports placed anywhere: your own cards, the rows of two lists, a patch bay. Put MConnectionPorts
        in any content inside an MConnectionLayer and bind the connections with v-model. Wires follow the ports when
        the layout changes. Drag from a port to draw a wire (valid ports light up, it snaps to the nearest), or tap a
        port and then the other end (Enter from the keyboard); Escape cancels. Click or focus a wire to select it, then
        Delete or its delete button removes it. Not an M3 spec component; for a full node editor (zoom, pan, dragging
        nodes) use MFlow, whose MFlowHandle is built on the same port core.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Mapping fields"
      description="CSV columns on the left, contact fields on the right. Each field takes one column (max), the ports of one list never connect to each other (group), and kinds keep the date column out of a text field."
      :code="`<div class=&quot;w-full&quot;>
  <MConnectionLayer v-model=&quot;mapping&quot; class=&quot;grid grid-cols-[1fr_2.5rem_1fr] rounded-3xl bg-surface-container-low p-4 sm:grid-cols-[1fr_6rem_1fr] sm:p-6&quot;>
    <ul class=&quot;flex flex-col gap-2&quot;>
      <li v-for=&quot;c in columns&quot; :key=&quot;c.id&quot; class=&quot;relative flex items-center gap-3 rounded-xl bg-surface-container-highest px-3 py-3 sm:px-4&quot;>
        <MIcon :name=&quot;c.icon&quot; class=&quot;hidden text-on-surface-variant sm:block&quot; />
        <span class=&quot;truncate text-body-large text-on-surface&quot;>{{ c.name }}</span>
        <MConnectionPort :id=&quot;c.id&quot; type=&quot;source&quot; :kind=&quot;c.kind&quot; :label=&quot;c.name&quot; group=&quot;csv&quot; />
      </li>
    </ul>
    <div />
    <ul class=&quot;flex flex-col gap-2&quot;>
      <li v-for=&quot;f in fields&quot; :key=&quot;f.id&quot; class=&quot;relative flex items-center gap-3 rounded-xl bg-secondary-container px-3 py-3 sm:px-4&quot;>
        <MConnectionPort :id=&quot;f.id&quot; type=&quot;target&quot; :kind=&quot;f.kind&quot; :max=&quot;1&quot; :label=&quot;f.name&quot; group=&quot;contact&quot; />
        <span class=&quot;truncate text-body-large text-on-secondary-container&quot;>{{ f.name }}</span>
        <span class=&quot;ms-auto hidden text-label-small text-on-secondary-container/70 sm:inline&quot;>{{ f.kind }}</span>
      </li>
    </ul>
  </MConnectionLayer>
  <p class=&quot;mt-3 text-body-medium text-on-surface-variant&quot;>{{ mapping.length }} of {{ fields.length }} fields mapped</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MConnectionLayer, MConnectionPort, MIcon, type PortConnection } from '@m3ui-vue/m3ui-vue'

const columns = [
  { id: 'col-name', name: 'full_name', kind: 'text', icon: 'person' },
  { id: 'col-mail', name: 'e-mail', kind: 'text', icon: 'mail' },
  { id: 'col-born', name: 'birthday', kind: 'date', icon: 'cake' },
  { id: 'col-city', name: 'city', kind: 'text', icon: 'location_city' },
]
const fields = [
  { id: 'f-name', name: 'Name', kind: 'text' },
  { id: 'f-email', name: 'Email', kind: 'text' },
  { id: 'f-birth', name: 'Date of birth', kind: 'date' },
]
const mapping = ref<PortConnection[]>([{ source: 'col-name', target: 'f-name', color: 'primary' }])`"
    >
      <div class="w-full">
        <MConnectionLayer v-model="mapping" class="grid grid-cols-[1fr_2.5rem_1fr] rounded-3xl bg-surface-container-low p-4 sm:grid-cols-[1fr_6rem_1fr] sm:p-6">
          <ul class="flex min-w-0 flex-col gap-2">
            <li v-for="c in columns" :key="c.id" class="relative flex items-center gap-3 rounded-xl bg-surface-container-highest px-3 py-3 sm:px-4">
              <MIcon :name="c.icon" class="hidden text-on-surface-variant sm:block" />
              <span class="truncate text-body-large text-on-surface">{{ c.name }}</span>
              <MConnectionPort :id="c.id" type="source" :kind="c.kind" :label="c.name" group="csv" />
            </li>
          </ul>
          <div />
          <ul class="flex min-w-0 flex-col gap-2">
            <li v-for="f in fields" :key="f.id" class="relative flex items-center gap-3 rounded-xl bg-secondary-container px-3 py-3 sm:px-4">
              <MConnectionPort :id="f.id" type="target" :kind="f.kind" :max="1" :label="f.name" group="contact" />
              <span class="truncate text-body-large text-on-secondary-container">{{ f.name }}</span>
              <span class="ms-auto hidden text-label-small text-on-secondary-container/70 sm:inline">{{ f.kind }}</span>
            </li>
          </ul>
        </MConnectionLayer>
        <p class="mt-3 text-body-medium text-on-surface-variant">{{ mapping.length }} of {{ fields.length }} fields mapped</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Cards of your own"
      description="Automation blocks as plain MCards, with ports on their sides (position defaults to end for a source and start for a target, following the text direction). route=&quot;smoothstep&quot; draws right-angled wires. The cards wrap with the layout, and the wires follow them."
      :code="`<MConnectionLayer v-model=&quot;links&quot; route=&quot;smoothstep&quot; class=&quot;flex flex-wrap items-center justify-center gap-x-16 gap-y-10 rounded-3xl bg-surface-container p-8&quot;>
  <!-- overflow-visible!: MCard clips its content, and the ports sit half outside it -->
  <MCard v-for=&quot;b in blocks&quot; :key=&quot;b.id&quot; variant=&quot;elevated&quot; class=&quot;relative w-52 overflow-visible! p-4&quot;>
    <MConnectionPort v-if=&quot;b.in&quot; :id=&quot;\`\${b.id}:in\`&quot; type=&quot;target&quot; :label=&quot;\`\${b.title} input\`&quot; />
    <div class=&quot;flex items-center gap-2&quot;>
      <MIcon :name=&quot;b.icon&quot; class=&quot;text-primary&quot; />
      <span class=&quot;text-title-medium&quot;>{{ b.title }}</span>
    </div>
    <p class=&quot;mt-1 text-body-small text-on-surface-variant&quot;>{{ b.text }}</p>
    <MConnectionPort v-if=&quot;b.out&quot; :id=&quot;\`\${b.id}:out\`&quot; type=&quot;source&quot; :label=&quot;\`\${b.title} output\`&quot; />
  </MCard>
</MConnectionLayer>`"
      :script="`import { ref } from 'vue'
import { MCard, MConnectionLayer, MConnectionPort, MIcon, type PortConnection } from '@m3ui-vue/m3ui-vue'

const blocks = [
  { id: 'trigger', title: 'New order', text: 'When a customer checks out', icon: 'shopping_bag', in: false, out: true },
  { id: 'filter', title: 'Over $100', text: 'Only big orders go on', icon: 'filter_alt', in: true, out: true },
  { id: 'notify', title: 'Ping #sales', text: 'Post the order to the team', icon: 'campaign', in: true, out: false },
]
const links = ref<PortConnection[]>([{ source: 'trigger:out', target: 'filter:in' }])`"
    >
      <MConnectionLayer v-model="blockLinks" route="smoothstep" class="flex w-full flex-wrap items-center justify-center gap-x-16 gap-y-10 rounded-3xl bg-surface-container p-8">
        <MCard v-for="b in blocks" :key="b.id" variant="elevated" class="relative w-52 overflow-visible! p-4">
          <MConnectionPort v-if="b.in" :id="`${b.id}:in`" type="target" :label="`${b.title} input`" />
          <div class="flex items-center gap-2">
            <MIcon :name="b.icon" class="text-primary" />
            <span class="text-title-medium">{{ b.title }}</span>
          </div>
          <p class="mt-1 text-body-small text-on-surface-variant">{{ b.text }}</p>
          <MConnectionPort v-if="b.out" :id="`${b.id}:out`" type="source" :label="`${b.title} output`" />
        </MCard>
      </MConnectionLayer>
    </ComponentDemo>

    <ComponentDemo
      title="Patch bay"
      description="Jacks are type=&quot;both&quot;: either end can start the cable. kind keeps audio and control voltage apart (the scope's accepts=&quot;*&quot; takes anything), inline puts each jack in the text flow, and @connect paints every new cable in the next color."
      :code="`<MConnectionLayer v-model=&quot;cables&quot; class=&quot;grid w-full gap-4 rounded-3xl bg-inverse-surface p-4 text-inverse-on-surface sm:grid-cols-2 lg:grid-cols-4 sm:gap-6 sm:p-6&quot; @connect=&quot;paint&quot;>
  <section v-for=&quot;m in modules&quot; :key=&quot;m.id&quot; class=&quot;rounded-2xl bg-inverse-on-surface/10 p-4&quot;>
    <h3 class=&quot;mb-2 text-title-small&quot;>{{ m.name }}</h3>
    <div v-for=&quot;j in m.jacks&quot; :key=&quot;j.id&quot; class=&quot;flex items-center justify-between py-2&quot;>
      <span class=&quot;text-label-large&quot;>{{ j.name }} <span class=&quot;opacity-60&quot;>{{ j.kind }}</span></span>
      <MConnectionPort :id=&quot;j.id&quot; type=&quot;both&quot; inline :kind=&quot;j.kind&quot; :accepts=&quot;j.accepts&quot; :group=&quot;m.id&quot; :label=&quot;\`\${m.name} \${j.name}\`&quot; />
    </div>
  </section>
</MConnectionLayer>`"
      :script="`import { ref } from 'vue'
import { MConnectionLayer, MConnectionPort, type PortConnection } from '@m3ui-vue/m3ui-vue'

const modules = [
  { id: 'osc', name: 'Oscillator', jacks: [{ id: 'osc-saw', name: 'Saw', kind: 'audio' }, { id: 'osc-pitch', name: 'Pitch', kind: 'cv' }] },
  { id: 'vcf', name: 'Filter', jacks: [{ id: 'vcf-in', name: 'In', kind: 'audio' }, { id: 'vcf-cut', name: 'Cutoff', kind: 'cv' }, { id: 'vcf-out', name: 'Out', kind: 'audio' }] },
  { id: 'lfo', name: 'LFO', jacks: [{ id: 'lfo-out', name: 'Wave', kind: 'cv' }] },
  { id: 'scope', name: 'Scope', jacks: [{ id: 'scope-in', name: 'Probe', kind: 'any', accepts: '*' }] },
]
const colors = ['tertiary', 'primary', 'error', 'secondary']
const cables = ref<PortConnection[]>([{ source: 'osc-saw', target: 'vcf-in', color: 'tertiary' }])
// New cables come without a color: paint each in turn
let next = 1
function paint(c: PortConnection) {
  const color = colors[next++ % colors.length]
  cables.value = cables.value.map((x) => (x.id === c.id ? { ...x, color } : x))
}`"
    >
      <MConnectionLayer v-model="cables" class="grid w-full gap-4 rounded-3xl bg-inverse-surface p-4 text-inverse-on-surface sm:grid-cols-2 lg:grid-cols-4 sm:gap-6 sm:p-6" @connect="paint">
        <section v-for="m in modules" :key="m.id" class="rounded-2xl bg-inverse-on-surface/10 p-4">
          <h3 class="mb-2 text-title-small">{{ m.name }}</h3>
          <div v-for="j in m.jacks" :key="j.id" class="flex items-center justify-between py-2">
            <span class="text-label-large">{{ j.name }} <span class="opacity-60">{{ j.kind }}</span></span>
            <MConnectionPort :id="j.id" type="both" inline :kind="j.kind" :accepts="j.accepts" :group="m.id" :label="`${m.name} ${j.name}`" />
          </div>
        </section>
      </MConnectionLayer>
    </ComponentDemo>

    <ComponentDemo
      title="Drawing wires yourself"
      description="The #wire slot draws inside the layer's SVG with the wire's path, ends and color: here a flowing dashed line with a dot travelling along it (still under reduced motion). Selecting, deleting and the keyboard still work."
      :code="`<MConnectionLayer v-model=&quot;links&quot; class=&quot;flex w-full justify-between gap-4 rounded-3xl bg-surface-container-low p-4 sm:p-10&quot;>
  <MCard v-for=&quot;n in ['Sensor', 'Gateway', 'Cloud']&quot; :key=&quot;n&quot; variant=&quot;filled&quot; class=&quot;relative overflow-visible! px-3 py-4 sm:px-6&quot;>
    <MConnectionPort v-if=&quot;n !== 'Sensor'&quot; :id=&quot;\`\${n}:in\`&quot; type=&quot;target&quot; :label=&quot;n&quot; />
    <span class=&quot;text-title-medium&quot;>{{ n }}</span>
    <MConnectionPort v-if=&quot;n !== 'Cloud'&quot; :id=&quot;\`\${n}:out\`&quot; type=&quot;source&quot; :label=&quot;n&quot; />
  </MCard>
  <template #wire=&quot;{ path, color, selected }&quot;>
    <path :d=&quot;path&quot; fill=&quot;none&quot; :style=&quot;{ stroke: color }&quot; :stroke-width=&quot;selected ? 4 : 3&quot; stroke-dasharray=&quot;8 6&quot; class=&quot;flowing&quot; />
    <circle r=&quot;4&quot; class=&quot;fill-primary motion-reduce:hidden&quot;>
      <animateMotion :path=&quot;path&quot; dur=&quot;2s&quot; repeatCount=&quot;indefinite&quot; />
    </circle>
  </template>
</MConnectionLayer>`"
      :script="`import { ref } from 'vue'
import { MCard, MConnectionLayer, MConnectionPort, type PortConnection } from '@m3ui-vue/m3ui-vue'

const links = ref<PortConnection[]>([
  { source: 'Sensor:out', target: 'Gateway:in', color: 'primary' },
  { source: 'Gateway:out', target: 'Cloud:in', color: 'tertiary' },
])

// In the component's <style scoped>:
// .flowing { animation: flow 1s linear infinite; }
// @keyframes flow { to { stroke-dashoffset: -14; } }
// @media (prefers-reduced-motion: reduce) { .flowing { animation: none; } }`"
    >
      <MConnectionLayer v-model="hopLinks" class="flex w-full justify-between gap-4 rounded-3xl bg-surface-container-low p-4 sm:p-10">
        <MCard v-for="n in hops" :key="n" variant="filled" class="relative overflow-visible! px-3 py-4 sm:px-6">
          <MConnectionPort v-if="n !== 'Sensor'" :id="`${n}:in`" type="target" :label="n" />
          <span class="text-title-medium">{{ n }}</span>
          <MConnectionPort v-if="n !== 'Cloud'" :id="`${n}:out`" type="source" :label="n" />
        </MCard>
        <template #wire="{ path, color, selected }">
          <path :d="path" fill="none" :style="{ stroke: color }" :stroke-width="selected ? 4 : 3" stroke-dasharray="8 6" class="flowing" />
          <circle r="4" class="fill-primary motion-reduce:hidden">
            <animateMotion :path="path" dur="2s" repeatCount="indefinite" />
          </circle>
        </template>
      </MConnectionLayer>
    </ComponentDemo>

    <ComponentDemo
      title="Rules and events"
      description="isValidConnection adds your own rule after the ports' (here: nothing goes into the locked Published step), max=1 allows one wire per side, and @connect / @disconnect report each change. Try the keyboard: Tab to a port, Enter, Tab to another, Enter."
      :code="`<div class=&quot;w-full&quot;>
  <MConnectionLayer
    v-model=&quot;steps&quot;
    route=&quot;step&quot;
    :is-valid-connection=&quot;notLocked&quot;
    class=&quot;grid grid-cols-2 gap-x-12 gap-y-6 rounded-3xl bg-surface-container p-6 sm:flex sm:gap-12 sm:p-8&quot;
    @connect=&quot;(c) => log.unshift(\`Connected \${c.source} → \${c.target}\`)&quot;
    @disconnect=&quot;(c) => log.unshift(\`Removed \${c.source} → \${c.target}\`)&quot;
  >
    <div v-for=&quot;s in ['Draft', 'Review', 'Approved', 'Published']&quot; :key=&quot;s&quot; class=&quot;relative flex items-center gap-1 rounded-2xl bg-surface px-5 py-3 text-label-large&quot;>
      <MConnectionPort :id=&quot;\`\${s}-in\`&quot; type=&quot;target&quot; :label=&quot;\`\${s} in\`&quot; :max=&quot;1&quot; />
      {{ s }}
      <MIcon v-if=&quot;locked.includes(\`\${s}-in\`)&quot; name=&quot;lock&quot; :size=&quot;18&quot; class=&quot;text-on-surface-variant&quot; />
      <MConnectionPort :id=&quot;\`\${s}-out\`&quot; type=&quot;source&quot; :label=&quot;\`\${s} out\`&quot; :max=&quot;1&quot; />
    </div>
  </MConnectionLayer>
  <ul class=&quot;mt-4 text-body-small text-on-surface-variant&quot;>
    <li v-for=&quot;(l, i) in log.slice(0, 4)&quot; :key=&quot;i&quot;>{{ l }}</li>
  </ul>
</div>`"
      :script="`import { ref } from 'vue'
import { MConnectionLayer, MConnectionPort, MIcon, type PortConnection } from '@m3ui-vue/m3ui-vue'

const locked = ['Published-in']
const steps = ref<PortConnection[]>([{ source: 'Draft-out', target: 'Review-in' }])
const log = ref<string[]>([])
const notLocked = (c: PortConnection) => !locked.includes(c.target)`"
    >
      <div class="w-full">
        <MConnectionLayer
          v-model="steps"
          route="step"
          :is-valid-connection="notLocked"
          class="grid grid-cols-2 gap-x-12 gap-y-6 rounded-3xl bg-surface-container p-6 sm:flex sm:gap-12 sm:p-8"
          @connect="(c: PortConnection) => log.unshift(`Connected ${c.source} → ${c.target}`)"
          @disconnect="(c: PortConnection) => log.unshift(`Removed ${c.source} → ${c.target}`)"
        >
          <div v-for="s in stages" :key="s" class="relative flex items-center gap-1 rounded-2xl bg-surface px-5 py-3 text-label-large">
            <MConnectionPort :id="`${s}-in`" type="target" :label="`${s} in`" :max="1" />
            {{ s }}
            <MIcon v-if="locked.includes(`${s}-in`)" name="lock" :size="18" class="text-on-surface-variant" />
            <MConnectionPort :id="`${s}-out`" type="source" :label="`${s} out`" :max="1" />
          </div>
        </MConnectionLayer>
        <ul class="mt-4 min-h-16 text-body-small text-on-surface-variant">
          <li v-for="(l, i) in log.slice(0, 4)" :key="i">{{ l }}</li>
        </ul>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">MConnectionLayer props</h3>
    <PropsTable :props="layerProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">MConnectionPort props</h3>
    <PropsTable :props="portProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="layerEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="layerSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed methods</h3>
    <PropsTable :props="exposedRows" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="connectionTypes" />

    <ComponentPager current="MConnectionLayer" />
  </div>
</template>

<style scoped>
.flowing { animation: flow 1s linear infinite; }
@keyframes flow { to { stroke-dashoffset: -14; } }
@media (prefers-reduced-motion: reduce) { .flowing { animation: none; } }
</style>
