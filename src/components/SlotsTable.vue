<script setup lang="ts">
import { computed } from 'vue'
import ApiTable from './ApiTable.vue'

export interface SlotDef {
  name: string
  description: string
  scope?: string  // optional: slot props exposed to the consumer
}

const p = defineProps<{ slots: SlotDef[] }>()

const rows = computed(() => p.slots.map((s) => ({ name: s.name, type: s.scope, typeLabel: 'scope', description: s.description })))
</script>

<template>
  <ApiTable :rows="rows" />
</template>
