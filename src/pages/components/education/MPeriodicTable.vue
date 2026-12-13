<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSegmentedButton, MButton, MIcon } from '@m3ui-vue/m3ui-vue'
import { MPeriodicTable, loadElements, type ChemicalElement, type ElementProperty } from '@m3ui-vue/m3ui-vue/science'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

// Explorer
const selected = ref<number | null>(26)
const colorBy = ref<'category' | ElementProperty>('category')

// Trends
const trend = ref<ElementProperty>('electronegativity')
const trends = [
  { value: 'electronegativity', label: 'Electronegativity' },
  { value: 'radius', label: 'Radius' },
  { value: 'ionization', label: 'Ionization' },
  { value: 'melting', label: 'Melting point' },
  { value: 'year', label: 'Discovered' },
]

// Quiz
const all = ref<ChemicalElement[]>([])
loadElements().then((e) => { all.value = e; nextQuestion() })
const target = ref<ChemicalElement | null>(null)
const guess = ref<number | null>(null)
const score = ref({ right: 0, tries: 0 })
const answered = computed(() => guess.value != null && target.value != null && guess.value === target.value.z)
const pool = [1, 2, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 26, 29, 30, 47, 50, 53, 74, 78, 79, 80, 82, 86, 92]
function nextQuestion() {
  const z = pool[Math.floor(Math.random() * pool.length)]!
  target.value = all.value.find((e) => e.z === z) ?? null
  guess.value = null
}
function onGuess(z: number | null) {
  if (z == null || !target.value || answered.value) return
  guess.value = z
  score.value = { right: score.value.right + (z === target.value.z ? 1 : 0), tries: score.value.tries + 1 }
}

const props: PropDef[] = [
  { name: 'modelValue', type: 'number | null', default: 'null', description: 'The selected element\'s atomic number (v-model); a second click clears it' },
  { name: 'colorBy', type: "'category' | ElementProperty", default: "'category'", description: 'Category colors, or a heat map of mass, electronegativity, radius, ionization, affinity, melting, boiling, density or year (v-model:colorBy)' },
  { name: 'query', type: 'string', description: 'Search text (v-model:query): name in the app\'s language or English, symbol, or atomic number; the rest fades' },
  { name: 'categories', type: 'ElementCategory[]', description: 'Categories to show, the rest fade (v-model:categories; the legend chips toggle them)' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'Search field and color-by menu' },
  { name: 'legend', type: 'boolean', default: 'true', description: 'Category chips, or the heat map\'s scale' },
  { name: 'inset', type: 'boolean', default: 'true', description: 'The selected element large in the gap above the transition metals' },
  { name: 'details', type: 'boolean', default: 'true', description: 'A card with every property under the table (or the #detail slot)' },
  { name: 'cellSize', type: 'number', default: '44', description: 'Narrowest cell, px, before the table scrolls sideways' },
  { name: 'scale', type: "'linear' | 'log' | 'auto'", default: "'auto'", description: 'Heat map scale; auto is logarithmic for density' },
]
const types: TypeDef[] = [
  { name: 'ChemicalElement', description: 'What loadElements() resolves with, and select emits', fields: [
    { name: 'z / symbol / name', type: 'number / string / string', required: true, description: 'Atomic number, symbol, English name' },
    { name: 'mass', type: 'number | null', required: true, description: 'Standard atomic weight, u' },
    { name: 'category', type: 'ElementCategory', required: true, description: 'alkali-metal, alkaline-earth-metal, transition-metal, post-transition-metal, metalloid, nonmetal, halogen, noble-gas, lanthanide, actinide' },
    { name: 'group / period / block', type: 'number | null / number / string', required: true, description: 'Group is null in the f-block' },
    { name: 'configuration', type: 'string', required: true, description: 'Electron configuration, noble-gas shorthand' },
    { name: 'electronegativity, radius, ionization, affinity', type: 'number | null', required: true, description: 'Pauling; pm; eV; eV' },
    { name: 'melting, boiling, density', type: 'number | null', required: true, description: 'K; K; g/cm³' },
    { name: 'state / oxidationStates / year', type: 'string | null / string / number | null', required: true, description: 'At room temperature; common states; year discovered (0 = antiquity)' },
  ] },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number | null', description: 'The selected atomic number' },
  { name: 'update:colorBy', payload: "'category' | ElementProperty", description: 'Picked in the toolbar' },
  { name: 'update:query', payload: 'string', description: 'Typed in the search field' },
  { name: 'update:categories', payload: 'ElementCategory[]', description: 'Toggled in the legend' },
  { name: 'select', payload: 'ChemicalElement', description: 'An element was picked' },
]
const slots: SlotDef[] = [
  { name: 'cell', description: 'A cell\'s content: { element, name, selected }' },
  { name: 'detail', description: 'Replaces the card below the table: { element, name } (element is null until one is picked)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPeriodicTable</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The periodic table for chemistry lessons and reference apps: all 118 elements, the lanthanides and actinides in
        their own rows, colored by category or as a heat map of a property. Pick an element to see it large in the gap
        and every property below; search by name, symbol or number; the arrow keys walk the grid. Narrower than the
        table, it scrolls sideways. Names follow the app's language (all nine locales). The data (PubChem's table,
        about 5 KB gzipped) and the names load on demand. From the new <code>/science</code> entry, with
        <code>loadElements()</code>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Explorer"
      description="Search, color by any property from the menu, filter categories from the legend, select an element. Try “oxygen”, “Au” or “92”."
      :code="`<MPeriodicTable v-model=&quot;selected&quot; v-model:color-by=&quot;colorBy&quot; class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MPeriodicTable, type ElementProperty } from '@m3ui-vue/m3ui-vue/science'

const selected = ref<number | null>(26)
const colorBy = ref<'category' | ElementProperty>('category')`"
    >
      <MPeriodicTable v-model="selected" v-model:color-by="colorBy" class="w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Periodic Trends"
      description="A heat map on the primary color's ramp makes the trends obvious: electronegativity rises to the top right, atomic radius to the bottom left. Unknown values are dashed. No toolbar, no detail card."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MSegmentedButton v-model=&quot;trend&quot; :options=&quot;trends&quot; />
  <MPeriodicTable :color-by=&quot;trend&quot; :toolbar=&quot;false&quot; :details=&quot;false&quot; :inset=&quot;false&quot; class=&quot;w-full&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MPeriodicTable, type ElementProperty } from '@m3ui-vue/m3ui-vue/science'

const trend = ref<ElementProperty>('electronegativity')
const trends = [
  { value: 'electronegativity', label: 'Electronegativity' },
  { value: 'radius', label: 'Radius' },
  { value: 'ionization', label: 'Ionization' },
  { value: 'melting', label: 'Melting point' },
  { value: 'year', label: 'Discovered' },
]`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="overflow-x-auto"><MSegmentedButton v-model="trend" :options="trends" /></div>
        <MPeriodicTable :color-by="trend" :toolbar="false" :details="false" :inset="false" class="w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Find the Element"
      description="A quiz from the same component: the v-model is the guess, the detail slot shows the feedback, the legend and toolbar are off. loadElements() gives the data to ask about."
      :code="`<MPeriodicTable :model-value=&quot;guess&quot; :toolbar=&quot;false&quot; :legend=&quot;false&quot; :inset=&quot;false&quot; class=&quot;w-full&quot; @update:model-value=&quot;onGuess&quot;>
  <template #detail>
    <div class=&quot;flex flex-wrap items-center gap-3 rounded-xl bg-surface-container-low p-4&quot;>
      <MIcon :name=&quot;answered ? 'check_circle' : guess ? 'cancel' : 'help'&quot; :class=&quot;answered ? 'text-success' : guess ? 'text-error' : 'text-primary'&quot; />
      <span class=&quot;flex-1 text-title-medium&quot;>
        {{ answered ? \`Yes! \${target.symbol} is number \${target.z}.\` : guess ? 'Not that one, try again.' : \`Where is \${target?.name}?\` }}
      </span>
      <span class=&quot;text-label-large text-on-surface-variant&quot;>{{ score.right }} / {{ score.tries }}</span>
      <MButton v-if=&quot;answered&quot; variant=&quot;tonal&quot; icon=&quot;arrow_forward&quot; @click=&quot;nextQuestion&quot;>Next</MButton>
    </div>
  </template>
</MPeriodicTable>`"
      :script="`import { computed, ref } from 'vue'
import { MButton, MIcon } from '@m3ui-vue/m3ui-vue'
import { MPeriodicTable, loadElements, type ChemicalElement } from '@m3ui-vue/m3ui-vue/science'

const all = ref<ChemicalElement[]>([])
loadElements().then((e) => { all.value = e; nextQuestion() })
const target = ref<ChemicalElement | null>(null)
const guess = ref<number | null>(null)
const score = ref({ right: 0, tries: 0 })
const answered = computed(() => guess.value != null && guess.value === target.value?.z)
const pool = [1, 2, 6, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 26, 29, 30, 47, 50, 53, 74, 78, 79, 80, 82, 86, 92]
function nextQuestion() {
  const z = pool[Math.floor(Math.random() * pool.length)]
  target.value = all.value.find((e) => e.z === z) ?? null
  guess.value = null
}
function onGuess(z: number | null) {
  if (z == null || !target.value || answered.value) return
  guess.value = z
  score.value = { right: score.value.right + (z === target.value.z ? 1 : 0), tries: score.value.tries + 1 }
}`"
    >
      <MPeriodicTable :model-value="guess" :toolbar="false" :legend="false" :inset="false" class="w-full" @update:model-value="onGuess">
        <template #detail>
          <div class="flex flex-wrap items-center gap-3 rounded-xl bg-surface-container-low p-4">
            <MIcon :name="answered ? 'check_circle' : guess ? 'cancel' : 'help'" :class="answered ? 'text-success' : guess ? 'text-error' : 'text-primary'" />
            <span class="flex-1 text-title-medium">
              {{ answered ? `Yes! ${target!.symbol} is number ${target!.z}.` : guess ? 'Not that one, try again.' : `Where is ${target?.name ?? '…'}?` }}
            </span>
            <span class="text-label-large text-on-surface-variant">{{ score.right }} / {{ score.tries }}</span>
            <MButton v-if="answered" variant="tonal" icon="arrow_forward" @click="nextQuestion">Next</MButton>
          </div>
        </template>
      </MPeriodicTable>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Types</h3>
    <TypesTable :types="types" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Also from <code>/science</code>: <code>loadElements()</code> (all 118, cached), <code>loadElementNames(lang)</code>
      (names for a language, null for English), <code>elementPosition(z)</code> (period, group, block and grid cell from
      the atomic number alone), <code>ELEMENT_CATEGORIES</code>, <code>ELEMENT_PROPERTIES</code> and
      <code>ELEMENT_UNITS</code>. Data: PubChem's periodic table (public domain); names: Wikidata (CC0). Keyboard: arrows
      move between cells, Home / End along a row, Enter selects, Escape clears.
    </p>

    <ComponentPager current="MPeriodicTable" />
  </div>
</template>
