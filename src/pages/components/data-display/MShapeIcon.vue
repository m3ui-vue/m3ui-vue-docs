<script setup lang="ts">
import { ref } from 'vue'
import { MShapeIcon, MList, MListItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const picked = ref('database')
const services = [
  { id: 'database', label: 'Database', icon: 'database', shape: 'Pentagon', color: 'tertiary' },
  { id: 'storage', label: 'Storage', icon: 'cloud', shape: 'Clover4Leaf', color: 'primary' },
  { id: 'queue', label: 'Queue', icon: 'schedule', shape: 'Gem', color: 'secondary' },
] as const

const props: PropDef[] = [
  { name: 'icon', type: 'string', description: 'Material Symbol' },
  { name: 'shape', type: 'ShapeName', default: "'Cookie7Sided'", description: "One of M3's 35 shapes" },
  { name: 'activeShape', type: 'ShapeName | false', default: "'Sunny'", description: 'The shape it morphs into on hover and while selected; false keeps it still' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error' | 'success' | 'warning' | 'info' | 'neutral'", default: "'primary'", description: 'The color role; neutral is a plain surface' },
  { name: 'variant', type: "'tonal' | 'filled'", default: "'tonal'", description: "tonal: the role's container color; filled: the role color itself" },
  { name: 'size', type: 'number', default: '44', description: 'Its width and height, px' },
  { name: 'iconSize', type: 'number', description: "The icon's size, px (default about half of size)" },
  { name: 'selected', type: 'boolean', default: 'false', description: 'Holds activeShape and fills the icon; also the way to morph it when the pointer is over what contains it' },
  { name: 'hover', type: 'boolean', default: 'true', description: 'Morphs while the pointer is over it' },
  { name: 'label', type: 'string', description: "Read by screen readers; without it it's hidden from them" },
]
const slots: SlotDef[] = [{ name: 'default', description: 'Instead of the icon: initials, an image, a number' }]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MShapeIcon</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        An icon on one of M3's expressive shapes, in one piece: the shape in a color role, the icon in its content color.
        It morphs under the pointer and while selected. Not an M3 component: it's built from
        <router-link to="/components/layout/mshape">MShape</router-link> and the color roles.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Shapes, Colors and Sizes"
      description="Hover them. tonal uses the role's container, filled the role itself."
      :code="`<MShapeIcon icon=&quot;database&quot; shape=&quot;Pentagon&quot; color=&quot;tertiary&quot; />
<MShapeIcon icon=&quot;cloud&quot; shape=&quot;Clover4Leaf&quot; />
<MShapeIcon icon=&quot;check&quot; shape=&quot;Cookie9Sided&quot; color=&quot;success&quot; variant=&quot;filled&quot; />
<MShapeIcon icon=&quot;favorite&quot; shape=&quot;Circle&quot; active-shape=&quot;Heart&quot; color=&quot;error&quot; variant=&quot;filled&quot; :size=&quot;64&quot; />
<MShapeIcon shape=&quot;Gem&quot; color=&quot;secondary&quot; :size=&quot;64&quot; label=&quot;Ana Ruiz&quot;>AR</MShapeIcon>`"
      :script="`import { MShapeIcon } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MShapeIcon icon="database" shape="Pentagon" color="tertiary" />
        <MShapeIcon icon="cloud" shape="Clover4Leaf" />
        <MShapeIcon icon="check" shape="Cookie9Sided" color="success" variant="filled" />
        <MShapeIcon icon="favorite" shape="Circle" active-shape="Heart" color="error" variant="filled" :size="64" />
        <MShapeIcon shape="Gem" color="secondary" :size="64" label="Ana Ruiz">AR</MShapeIcon>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Selected From Outside"
      description="In a row the pointer is over more than the icon, so the row says when: selected holds the active shape."
      :code="`<MList class=&quot;w-full max-w-sm&quot;>
  <MListItem v-for=&quot;s in services&quot; :key=&quot;s.id&quot; :title=&quot;s.label&quot; clickable :selected=&quot;picked === s.id&quot; @click=&quot;picked = s.id&quot;>
    <template #leading>
      <MShapeIcon :icon=&quot;s.icon&quot; :shape=&quot;s.shape&quot; :color=&quot;s.color&quot; :size=&quot;40&quot; :selected=&quot;picked === s.id&quot; />
    </template>
  </MListItem>
</MList>`"
      :script="`import { ref } from 'vue'
import { MShapeIcon, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const picked = ref('database')
const services = [
  { id: 'database', label: 'Database', icon: 'database', shape: 'Pentagon', color: 'tertiary' },
  { id: 'storage', label: 'Storage', icon: 'cloud', shape: 'Clover4Leaf', color: 'primary' },
  { id: 'queue', label: 'Queue', icon: 'schedule', shape: 'Gem', color: 'secondary' },
] as const`"
    >
      <MList class="w-full max-w-sm">
        <MListItem v-for="s in services" :key="s.id" :title="s.label" clickable :selected="picked === s.id" @click="picked = s.id">
          <template #leading>
            <MShapeIcon :icon="s.icon" :shape="s.shape" :color="s.color" :size="40" :selected="picked === s.id" />
          </template>
        </MListItem>
      </MList>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <ComponentPager current="MShapeIcon" />
  </div>
</template>
