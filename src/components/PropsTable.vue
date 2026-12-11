<script setup lang="ts">
import { computed } from 'vue'
import ApiTable from './ApiTable.vue'

export interface PropDef {
  name: string
  type: string
  default?: string
  description: string
}

const p = defineProps<{
  props: PropDef[]
}>()

const rows = computed(() => p.props.map((d) => ({ name: d.name, type: d.type, default: d.default, description: d.description })))
</script>

<template>
  <ApiTable :rows="rows" />
</template>
