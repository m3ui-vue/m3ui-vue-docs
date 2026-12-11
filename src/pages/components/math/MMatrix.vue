<script setup lang="ts">
import { ref } from 'vue'
import { MMatrix } from '@m3ui-vue/m3ui-vue/math'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const a = ref([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]])
const b = ref([[1, 2], [3, 4]])
const shown = [[1, 0.5, 0], [0, 1, -1 / 3], [0, 0, 1]]
const system = [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]]

const props: PropDef[] = [
  { name: 'modelValue', type: 'number[][]', description: 'The matrix, rows of numbers (v-model)' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Show it without editing' },
  { name: 'resizable', type: 'boolean', default: 'false', description: 'Buttons to add and remove rows and columns' },
  { name: 'minSize / maxSize', type: 'number', default: '1 / 8', description: 'Limits for resizing (and pasting)' },
  { name: 'brackets', type: "'square' | 'round' | 'bar' | 'none'", default: "'square'", description: 'The brackets around it (bar for a determinant)' },
  { name: 'fractions', type: 'boolean', default: 'true', description: 'Show values as fractions where they are (1/3), otherwise decimals' },
  { name: 'name', type: 'string', description: 'Name shown before it (A =), also its accessible name' },
  { name: 'augmented', type: 'number', description: 'A vertical line before this column, for [A | b]' },
  { name: 'tools', type: "boolean | ('det' | 'inverse' | 'transpose' | 'rank' | 'rref')[]", description: 'The operations offered under it, as filter chips' },
  { name: 'steps', type: 'boolean', default: 'true', description: 'List the row operations of the inverse, the rank and the echelon form' },
  { name: 'cellWidth', type: 'number', default: '4', description: 'Width of a cell, in characters (cells grow with what is typed)' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'number[][]', description: 'After each valid edit, paste or resize' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMatrix</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A matrix between brackets that people edit, with its algebra under it. Cells take numbers, fractions and
        expressions (<code>1/3</code>, <code>-2.5</code>, <code>√2</code>, <code>pi/4</code>); a cell that doesn't
        evaluate yet keeps its text and an error underline. Arrow keys move between cells, Enter goes down, and a block
        pasted from a spreadsheet fills from the cell it lands in. From <code>/math</code>; the arithmetic is exported
        too (<code>matrixDeterminant</code>, <code>matrixInverse</code>, <code>matrixRref</code>…).
      </p>
    </PageHeader>

    <ComponentDemo
      title="Editor with Tools"
      description="Pick an operation: the inverse and the echelon form list every row operation, worked in exact fractions."
      :code="`<MMatrix v-model=&quot;a&quot; name=&quot;A&quot; resizable tools />`"
      :script="`import { ref } from 'vue'
import { MMatrix } from '@m3ui-vue/m3ui-vue/math'

const a = ref([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]])`"
    >
      <MMatrix v-model="a" name="A" resizable tools />
    </ComponentDemo>

    <ComponentDemo
      title="Some Tools, Round Brackets"
      description="tools takes a list; brackets round, bar or none."
      :code="`<MMatrix v-model=&quot;b&quot; name=&quot;B&quot; brackets=&quot;round&quot; :tools=&quot;['det', 'inverse']&quot; />`"
      :script="`import { ref } from 'vue'
import { MMatrix } from '@m3ui-vue/m3ui-vue/math'

const b = ref([[1, 2], [3, 4]])`"
    >
      <MMatrix v-model="b" name="B" brackets="round" :tools="['det', 'inverse']" />
    </ComponentDemo>

    <ComponentDemo
      title="Read Only"
      description="To show a result. augmented draws the bar of a system's augmented matrix; fractions off shows decimals."
      :code="`<div class=&quot;flex flex-wrap items-start gap-8&quot;>
  <MMatrix :model-value=&quot;shown&quot; readonly />
  <MMatrix :model-value=&quot;system&quot; readonly :augmented=&quot;3&quot; :tools=&quot;['rref']&quot; />
  <MMatrix :model-value=&quot;shown&quot; readonly :fractions=&quot;false&quot; brackets=&quot;none&quot; />
</div>`"
      :script="`import { MMatrix } from '@m3ui-vue/m3ui-vue/math'

const shown = [[1, 0.5, 0], [0, 1, -1 / 3], [0, 0, 1]]
const system = [[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]]`"
    >
      <div class="flex flex-wrap items-start gap-8">
        <MMatrix :model-value="shown" readonly />
        <MMatrix :model-value="system" readonly :augmented="3" :tools="['rref']" />
        <MMatrix :model-value="shown" readonly :fractions="false" brackets="none" />
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MMatrix" />
  </div>
</template>
