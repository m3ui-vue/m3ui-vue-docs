<script setup lang="ts">
import { MDivider } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const dividerProps: PropDef[] = [
  { name: 'vertical', type: 'boolean', default: 'false', description: 'Render as a vertical divider (fills the height of a flex container)' },
  { name: 'label', type: 'string', description: 'Text label in the middle of the divider (horizontal only)' },
  { name: 'inset', type: 'boolean', default: 'false', description: "Add left margin (ml-16) to align with content that has a leading icon" },
  { name: 'thickness', type: 'number', default: '1', description: 'Line thickness in px (M3 DividerTokens.Thickness: 1dp)' },
  { name: 'color', type: 'string', default: "'outline-variant'", description: 'Line color: an M3 role (outline-variant, primary, …) or any CSS color' },
  { name: 'wavy', type: 'boolean', default: 'false', description: 'Draw the line as a wave, the one of the wavy progress indicators (a plus: M3 dividers are straight)' },
  { name: 'wavelength', type: 'number', default: '40', description: 'wavy: length of one wave in px' },
  { name: 'amplitude', type: 'number', default: '3', description: 'wavy: wave height from the middle of the line, in px' },
  { name: 'animated', type: 'boolean', default: 'false', description: 'wavy: the wave travels toward the start, one wavelength per second (stops under reduced motion)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDivider</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A thin separator line, horizontal or vertical, with an optional centered label.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Divider"
      description="Horizontal and vertical dividers with optional labels."
      :code="`<template>
  <div class=&quot;w-full space-y-6&quot;>
    <div>
      <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Default</p>
      <MDivider />
    </div>
    <div>
      <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>With label</p>
      <MDivider label=&quot;OR&quot; />
    </div>
    <div>
      <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Inset</p>
      <MDivider :inset=&quot;true&quot; />
    </div>
    <div>
      <p class=&quot;mb-2 text-label-medium text-on-surface-variant&quot;>Vertical</p>
      <div class=&quot;flex h-10 items-center gap-4&quot;>
        <span class=&quot;text-body-medium&quot;>Left</span>
        <MDivider :vertical=&quot;true&quot; />
        <span class=&quot;text-body-medium&quot;>Center</span>
        <MDivider :vertical=&quot;true&quot; />
        <span class=&quot;text-body-medium&quot;>Right</span>
      </div>
    </div>
  </div>
</template>`"
      :script="`import { MDivider } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-6">
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Default</p>
          <MDivider />
        </div>
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">With label</p>
          <MDivider label="OR" />
        </div>
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Inset</p>
          <MDivider :inset="true" />
        </div>
        <div>
          <p class="mb-2 text-label-medium text-on-surface-variant">Vertical</p>
          <div class="flex h-10 items-center gap-4">
            <span class="text-body-medium">Left</span>
            <MDivider :vertical="true" />
            <span class="text-body-medium">Center</span>
            <MDivider :vertical="true" />
            <span class="text-body-medium">Right</span>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Thickness and color"
      description="Compose's HorizontalDivider / VerticalDivider parameters: thickness in px and any M3 role or CSS color."
      :code="`<template>
  <div class=&quot;w-full space-y-6&quot;>
    <MDivider :thickness=&quot;2&quot; color=&quot;primary&quot; />
    <MDivider :thickness=&quot;4&quot; color=&quot;tertiary-container&quot; label=&quot;Section&quot; />
  </div>
</template>`"
      :script="`import { MDivider } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-6">
        <MDivider :thickness="2" color="primary" />
        <MDivider :thickness="4" color="tertiary-container" label="Section" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Wavy"
      description="Not in M3 (a plus): the line drawn as the wave of the wavy progress indicators. Works with a label, vertically, and can travel with animated."
      :code="`<template>
  <div class=&quot;w-full space-y-6&quot;>
    <MDivider wavy />
    <MDivider wavy label=&quot;OR&quot; color=&quot;primary&quot; :thickness=&quot;2&quot; />
    <MDivider wavy animated :wavelength=&quot;20&quot; :amplitude=&quot;2&quot; />
    <div class=&quot;flex h-16 items-center gap-4&quot;>
      <span class=&quot;text-body-medium&quot;>Left</span>
      <MDivider wavy vertical />
      <span class=&quot;text-body-medium&quot;>Right</span>
    </div>
  </div>
</template>`"
      :script="`import { MDivider } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-6">
        <MDivider wavy />
        <MDivider wavy label="OR" color="primary" :thickness="2" />
        <MDivider wavy animated :wavelength="20" :amplitude="2" />
        <div class="flex h-16 items-center gap-4">
          <span class="text-body-medium">Left</span>
          <MDivider wavy vertical />
          <span class="text-body-medium">Right</span>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="dividerProps" />

    <ComponentPager current="MDivider" />
  </div>
</template>
