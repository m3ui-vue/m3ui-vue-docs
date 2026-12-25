<script setup lang="ts">
import { ref } from 'vue'
import { MButton, MTour, vTourStep, type TourStep } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'

const open = ref(false)
const steps: TourStep[] = [{ target: '@directive-demo', title: 'Found by name', content: 'No CSS selector for a redesign to break.' }]
const code = `<MButton v-tour-step="'new-order'" icon="add">New order</MButton>
<MTour v-model="open" :steps="[{ target: '@new-order', title: 'Found by name' }]" />`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">v-tour-step</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Names an element for tours, so their steps point at it with <code>'@name'</code>. It's the same as writing
        <code>data-tour="name"</code>. Several elements can share a name, such as an action that's in the rail on a
        computer and in the bottom bar on a phone: the tour takes the one on screen.
        Vue only runs directives on components with a single root node: on one with more (MFab, MMenu, MRating,
        MSearchBar…) write <code>data-tour="name"</code>, which every component takes.
      </p>
    </PageHeader>
    <ComponentDemo
      title="Basic"
      description="Name the element, then target it by that name."
      :code="code"
      script="import { MButton, MTour, vTourStep } from '@m3ui-vue/m3ui-vue'"
    >
      <div class="flex flex-wrap gap-4">
        <MButton v-tour-step="'directive-demo'" icon="add">New order</MButton>
        <MButton variant="text" @click="open = true">Point at it</MButton>
        <MTour v-model="open" :steps="steps" />
      </div>
    </ComponentDemo>
    <ComponentPager current="v-tour-step" />
  </div>
</template>
