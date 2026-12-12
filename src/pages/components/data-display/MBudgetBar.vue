<script setup lang="ts">
import { computed, ref } from 'vue'
import { MBudgetBar, MCard, MButton } from '@m3ui-vue/m3ui-vue'
import type { BudgetSegment } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const trip = ref<BudgetSegment[]>([
  { label: 'Flights', value: 640, icon: 'flight' },
  { label: 'Hotels', value: 520, icon: 'hotel' },
  { label: 'Food', value: 210, icon: 'restaurant' },
])
const spentOnTrip = computed(() => trip.value.reduce((s, x) => s + x.value, 0))
function spend() {
  const i = Math.floor(Math.random() * trip.value.length)
  trip.value = trip.value.map((s, k) => (k === i ? { ...s, value: s.value + 120 } : s))
}
function reset() {
  trip.value = [
    { label: 'Flights', value: 640, icon: 'flight' },
    { label: 'Hotels', value: 520, icon: 'hotel' },
    { label: 'Food', value: 210, icon: 'restaurant' },
  ]
}
const picked = ref('')

const props: PropDef[] = [
  { name: 'budget', type: 'number', description: 'The budget (required)' },
  { name: 'spent', type: 'number', default: 'sum of segments', description: "What's been spent" },
  { name: 'segments', type: 'BudgetSegment[]', description: '{ label, value, color?, icon? }: spending by category, drawn as parts of the fill and listed under it. color is an M3 role or CSS color (defaults cycle primary, tertiary, secondary…)' },
  { name: 'label', type: 'string', description: 'Title above the bar' },
  { name: 'currency', type: 'string', default: "'USD'", description: 'ISO 4217 code for the amounts' },
  { name: 'format', type: '(value: number) => string', description: 'Formats an amount; overrides currency' },
  { name: 'warnAt', type: 'number | false', default: '0.8', description: 'Share of the budget from which a plain fill turns to the warning color' },
  { name: 'color', type: 'string', default: "'primary'", description: "The plain fill's color under warnAt (role or CSS color)" },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Bar thickness: 4, 12 or 20px' },
  { name: 'summary', type: 'boolean', default: 'true', description: '“spent of budget” in the header' },
  { name: 'showRemaining', type: 'boolean', default: 'true', description: "What's left, or how far over, under the bar" },
  { name: 'legend', type: 'boolean', default: 'true', description: 'Lists the segments' },
  { name: 'animate', type: 'boolean', default: 'true', description: 'Grows the fill in on mount (off with reduced motion); changes always slide' },
  { name: 'locale', type: 'string', default: "the app's", description: 'BCP 47 language for amounts' },
]

const slots: SlotDef[] = [
  { name: 'label', description: 'The title on the left of the header' },
  { name: 'summary', description: '"spent of budget" on the right of the header', scope: '{ spent, budget, over }' },
  { name: 'footer', description: 'The line under the bar', scope: '{ spent, budget, remaining, over, percent }' },
]

const events: EventDef[] = [
  { name: 'select', payload: '(segment, index)', description: 'A segment or legend entry was clicked' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MBudgetBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Spending against a budget, as in a banking or budgeting app: the bar fills up to what's been spent (optionally
        split by category), "spent of budget" above it and what's left below. Nearing the limit the fill turns to the
        warning color; past it the bar fills completely, a tick marks where the budget ended, the overspent stretch is
        hatched and the text turns red. Built on the same geometry as M3's linear progress and MMeterGroup.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Monthly budgets"
      description="Under budget, past 80% (warning) and over budget."
      :code="`<MCard variant=&quot;filled&quot; class=&quot;flex w-full max-w-md flex-col gap-6 p-5&quot;>
  <MBudgetBar label=&quot;Groceries&quot; :budget=&quot;500&quot; :spent=&quot;212.4&quot; />
  <MBudgetBar label=&quot;Dining out&quot; :budget=&quot;200&quot; :spent=&quot;174&quot; />
  <MBudgetBar label=&quot;Shopping&quot; :budget=&quot;300&quot; :spent=&quot;386.9&quot; />
</MCard>`"
      script="import { MBudgetBar, MCard } from '@m3ui-vue/m3ui-vue'"
    >
      <MCard variant="filled" class="flex w-full max-w-md flex-col gap-6 p-5">
        <MBudgetBar label="Groceries" :budget="500" :spent="212.4" />
        <MBudgetBar label="Dining out" :budget="200" :spent="174" />
        <MBudgetBar label="Shopping" :budget="300" :spent="386.9" />
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Split by category"
      description="Segments add up to what's spent; click one to select it. Spend a few times to go over: the segments keep their colors and the overspent stretch is hatched."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-4&quot;>
  <MBudgetBar label=&quot;Japan trip&quot; :budget=&quot;2000&quot; :segments=&quot;trip&quot; currency=&quot;EUR&quot; size=&quot;lg&quot; @select=&quot;(s) => (picked = s.label)&quot; />
  <div class=&quot;flex gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;add&quot; @click=&quot;spend&quot;>Spend €120</MButton>
    <MButton variant=&quot;text&quot; @click=&quot;reset&quot;>Reset</MButton>
  </div>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MBudgetBar, MButton } from '@m3ui-vue/m3ui-vue'
import type { BudgetSegment } from '@m3ui-vue/m3ui-vue'

const initial: BudgetSegment[] = [
  { label: 'Flights', value: 640, icon: 'flight' },
  { label: 'Hotels', value: 520, icon: 'hotel' },
  { label: 'Food', value: 210, icon: 'restaurant' },
]
const trip = ref(initial)
function spend() {
  const i = Math.floor(Math.random() * trip.value.length)
  trip.value = trip.value.map((s, k) => (k === i ? { ...s, value: s.value + 120 } : s))
}
function reset() {
  trip.value = initial
}
const picked = ref('')`"
    >
      <div class="flex w-full max-w-md flex-col gap-4">
        <MBudgetBar label="Japan trip" :budget="2000" :segments="trip" currency="EUR" size="lg" @select="(s) => (picked = s.label)" />
        <div class="flex items-center gap-2">
          <MButton variant="tonal" icon="add" @click="spend">Spend €120</MButton>
          <MButton variant="text" @click="reset">Reset</MButton>
          <span class="ms-auto text-body-medium text-on-surface-variant">{{ picked ? `Selected: ${picked}` : `Spent €${spentOnTrip}` }}</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Thin bars and other units"
      description="size=&quot;sm&quot; for dense lists; format replaces the currency (here, hours of a weekly allowance) and warnAt moves the warning."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-5&quot;>
  <MBudgetBar label=&quot;Screen time&quot; :budget=&quot;14&quot; :spent=&quot;9.5&quot; size=&quot;sm&quot; :warn-at=&quot;0.6&quot; :format=&quot;(h) => \`\${h} h\`&quot; />
  <MBudgetBar label=&quot;Cloud credits&quot; :budget=&quot;100&quot; :spent=&quot;37&quot; size=&quot;sm&quot; color=&quot;tertiary&quot; :format=&quot;(n) => \`\${n} credits\`&quot; />
</div>`"
      script="import { MBudgetBar } from '@m3ui-vue/m3ui-vue'"
    >
      <div class="flex w-full max-w-md flex-col gap-5">
        <MBudgetBar label="Screen time" :budget="14" :spent="9.5" size="sm" :warn-at="0.6" :format="(h) => `${h} h`" />
        <MBudgetBar label="Cloud credits" :budget="100" :spent="37" size="sm" color="tertiary" :format="(n) => `${n} credits`" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MBudgetBar" />
  </div>
</template>
