<script setup lang="ts">
import { MContainer } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const containerProps: PropDef[] = [
  { name: 'maxWidth', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'", default: "'lg'", description: 'Maximum width breakpoint' },
  { name: 'fluid', type: 'boolean', default: 'false', description: 'Full-width (no max constraint)' },
  { name: 'centered', type: 'boolean', default: 'true', description: 'Center horizontally with mx-auto' },
  { name: 'padding', type: 'boolean', default: 'true', description: 'Add responsive horizontal padding' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MContainer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Constrains content width with responsive horizontal padding.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Max Width Breakpoints"
      description="Constrains content width with responsive horizontal padding."
      :code="`<template>
  <div class=&quot;w-full space-y-3&quot;>
    <MContainer v-for=&quot;size in (['sm', 'md', 'lg', 'xl'] as const)&quot; :key=&quot;size&quot; :max-width=&quot;size&quot; class=&quot;rounded-lg bg-primary-container/30 py-3 text-center text-body-medium&quot;>
      max-width=&quot;{{ size }}&quot;
    </MContainer>
  </div>
</template>`"
      :script="`import { MContainer } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-3">
        <MContainer v-for="size in (['sm', 'md', 'lg', 'xl'] as const)" :key="size" :max-width="size" class="rounded-lg bg-primary-container/30 py-3 text-center text-body-medium">
          max-width="{{ size }}"
        </MContainer>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Fluid"
      description="Full-width container without max-width constraint."
      :code="`<template>
  <MContainer :fluid=&quot;true&quot; class=&quot;rounded-lg bg-tertiary-container/30 py-3 text-center text-body-medium&quot;>
    Fluid — stretches to full width
  </MContainer>
</template>`"
      :script="`import { MContainer } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full">
        <MContainer :fluid="true" class="rounded-lg bg-tertiary-container/30 py-3 text-center text-body-medium">
          Fluid — stretches to full width
        </MContainer>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="containerProps" />

    <ComponentPager current="MContainer" />
  </div>
</template>
