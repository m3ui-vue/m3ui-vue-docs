<script setup lang="ts">
import ApiTable from './ApiTable.vue'

export interface TypeFieldDef {
  name: string
  type: string
  required?: boolean
  description: string
}

export interface TypeDef {
  name: string
  description?: string
  fields: TypeFieldDef[]
}

defineProps<{ types: TypeDef[] }>()
</script>

<template>
  <div class="flex flex-col gap-6">
    <div v-for="t in types" :key="t.name">
      <p class="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 px-1">
        <code class="type-name rounded-lg bg-primary-container px-2.5 py-1 text-title-small font-medium text-on-primary-container">{{ t.name }}</code>
        <span v-if="t.description" class="text-body-medium text-on-surface-variant">{{ t.description }}</span>
      </p>
      <ApiTable :rows="t.fields" />
    </div>
  </div>
</template>

<style scoped>
.type-name {
  font-family: var(--font-mono);
}
</style>
