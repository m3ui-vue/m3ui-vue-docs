<script setup lang="ts">
import { msg } from '@/i18n'
import { computed } from 'vue'
import ApiTable from './ApiTable.vue'

export interface EventDef {
  name: string
  payload?: string
  description: string
}

const p = defineProps<{ events: EventDef[] }>()

const rows = computed(() => p.events.map((e) => ({ name: e.name, type: e.payload, typeLabel: msg('payload'), description: e.description })))
</script>

<template>
  <ApiTable :rows="rows" />
</template>
