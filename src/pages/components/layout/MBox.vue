<script setup lang="ts">
import { MBox, MGrid, MFlex } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const boxProps: PropDef[] = [
  { name: 'surface', type: "'default' | 'container' | 'container-low' | 'container-high' | 'container-highest' | 'primary-container' | 'secondary-container' | 'tertiary-container' | 'inverse'", description: 'Surface color variant' },
  { name: 'padding', type: "'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'none'", description: 'Padding size' },
  { name: 'rounded', type: "'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full'", default: "'none'", description: 'Border radius' },
  { name: 'elevation', type: '0 | 1 | 2 | 3 | 4 | 5', default: '0', description: 'Shadow elevation level (M3 levels 0–5)' },
  { name: 'border', type: 'boolean', default: 'false', description: 'Show border' },
  { name: 'tag', type: 'string', default: "'div'", description: 'HTML tag to render' },
]

const surfaceVariants = [
  'default', 'container', 'container-low', 'container-high', 'container-highest',
  'primary-container', 'secondary-container', 'tertiary-container', 'inverse',
] as const
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MBox</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Generic surface box with padding, radius, elevation, and border — a building block for ad-hoc layout that
        doesn't warrant a dedicated component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Surface Variants"
      description="All available surface color options."
      :code="`<template>
  <MGrid :cols=&quot;2&quot; :sm=&quot;3&quot; gap=&quot;md&quot; class=&quot;w-full&quot;>
    <MBox
      v-for=&quot;s in surfaceVariants&quot;
      :key=&quot;s&quot;
      :surface=&quot;s&quot;
      padding=&quot;md&quot;
      rounded=&quot;lg&quot;
      class=&quot;text-center text-body-small&quot;
    >
      {{ s }}
    </MBox>
  </MGrid>
</template>`"
      :script="`import { MBox, MGrid } from '@m3ui-vue/m3ui-vue'

const surfaceVariants = [
  'default', 'container', 'container-low', 'container-high', 'container-highest',
  'primary-container', 'secondary-container', 'tertiary-container', 'inverse',
] as const`"
    >
      <MGrid :cols="2" :sm="3" gap="md" class="w-full">
        <MBox
          v-for="s in surfaceVariants"
          :key="s"
          :surface="s"
          padding="md"
          rounded="lg"
          class="text-center text-body-small"
        >
          {{ s }}
        </MBox>
      </MGrid>
    </ComponentDemo>

    <ComponentDemo
      title="Elevation & Border"
      description="M3's elevation levels 0 to 5 (the shadow-elevation-1 … shadow-elevation-5 utilities) and the border option."
      :code="`<template>
  <MFlex direction=&quot;row&quot; gap=&quot;lg&quot; wrap class=&quot;w-full&quot;>
    <MBox v-for=&quot;e in [0, 1, 2, 3, 4, 5]&quot; :key=&quot;e&quot; :elevation=&quot;(e as 0 | 1 | 2 | 3 | 4 | 5)&quot; padding=&quot;md&quot; rounded=&quot;lg&quot; class=&quot;text-body-small&quot;>
      elevation={{ e }}
    </MBox>
    <MBox :border=&quot;true&quot; padding=&quot;md&quot; rounded=&quot;lg&quot; class=&quot;text-body-small&quot;>
      border
    </MBox>
  </MFlex>
</template>`"
      :script="`import { MBox, MFlex } from '@m3ui-vue/m3ui-vue'`"
    >
      <MFlex direction="row" gap="lg" wrap class="w-full">
        <MBox v-for="e in [0, 1, 2, 3, 4, 5]" :key="e" :elevation="(e as 0 | 1 | 2 | 3 | 4 | 5)" padding="md" rounded="lg" class="text-body-small">
          elevation={{ e }}
        </MBox>
        <MBox :border="true" padding="md" rounded="lg" class="text-body-small">
          border
        </MBox>
      </MFlex>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="boxProps" />

    <ComponentPager current="MBox" />
  </div>
</template>
