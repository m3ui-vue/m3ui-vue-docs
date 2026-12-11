<script setup lang="ts">
import { ref } from 'vue'
import { MAppBarColumn, MToolbar, MSlider } from '@m3ui-vue/m3ui-vue'
import type { AppBarRowItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const maxHeight = ref(300)

const tools: AppBarRowItem[] = [
  { icon: 'edit', label: 'Draw' },
  { icon: 'ink_eraser', label: 'Erase' },
  { icon: 'shapes', label: 'Shapes' },
  { icon: 'text_fields', label: 'Text' },
  { icon: 'image', label: 'Image' },
  { icon: 'undo', label: 'Undo' },
  { icon: 'redo', label: 'Redo' },
]

const columnProps: PropDef[] = [
  { name: 'items', type: 'AppBarRowItem[]', default: '—', description: 'The actions, most important first (same items as MAppBarRow)' },
  { name: 'maxItemCount', type: 'number', default: 'Infinity', description: 'Most items shown before the rest go into the menu (at most maxItemCount − 1 with more items than this)' },
  { name: 'overflowLabel', type: 'string', default: "locale 'moreOptions'", description: 'Accessible name and tooltip of the ⋯ button' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MAppBarColumn</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        <RouterLink to="/components/navigation/mappbarrow" class="text-primary underline">MAppBarRow</RouterLink> stacked
        top to bottom (M3 Expressive <code>AppBarColumn</code>), for a vertical toolbar: what doesn't fit the height goes
        into a ⋯ menu. Same items, slots and events as MAppBarRow.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Vertical floating toolbar"
      description="A vertical floating toolbar sizes to its content, so give the column a max-height: lower it and the last tools move into the ⋯ menu."
      :code="`<div class=&quot;flex w-full items-start gap-8&quot;>
  <MToolbar variant=&quot;floating&quot; orientation=&quot;vertical&quot;>
    <MAppBarColumn :items=&quot;tools&quot; :style=&quot;{ maxHeight: \`\${maxHeight}px\` }&quot; />
  </MToolbar>
  <div class=&quot;flex-1&quot;>
    <p class=&quot;mb-2 text-label-large&quot;>Max height: {{ maxHeight }}px</p>
    <MSlider v-model=&quot;maxHeight&quot; :min=&quot;96&quot; :max=&quot;320&quot; :step=&quot;8&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MToolbar, MAppBarColumn, MSlider, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const maxHeight = ref(300)
const tools: AppBarRowItem[] = [
  { icon: 'edit', label: 'Draw' },
  { icon: 'ink_eraser', label: 'Erase' },
  { icon: 'shapes', label: 'Shapes' },
  { icon: 'text_fields', label: 'Text' },
  { icon: 'image', label: 'Image' },
  { icon: 'undo', label: 'Undo' },
  { icon: 'redo', label: 'Redo' },
]`"
    >
      <div class="flex w-full items-start gap-8">
        <MToolbar variant="floating" orientation="vertical">
          <MAppBarColumn :items="tools" :style="{ maxHeight: `${maxHeight}px` }" />
        </MToolbar>
        <div class="flex-1">
          <p class="mb-2 text-label-large">Max height: {{ maxHeight }}px</p>
          <MSlider v-model="maxHeight" :min="96" :max="320" :step="8" />
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="columnProps" />

    <ComponentPager current="MAppBarColumn" />
  </div>
</template>
