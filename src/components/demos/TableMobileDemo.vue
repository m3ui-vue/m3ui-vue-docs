<script setup lang="ts">
// Docs-only: MTable / MDataTable's mobileLayout in a resizable frame, with a picker for the three layouts
import { ref } from 'vue'
import { MTable, MDataTable, MSegmentedButton, MIconButton, MChip } from '@m3ui-vue/m3ui-vue'
import type { TableMobileLayout } from '@m3ui-vue/m3ui-vue'
import AdaptiveFrame from './AdaptiveFrame.vue'

defineProps<{ component: 'table' | 'data' }>()

const layout = ref<TableMobileLayout>('priority')
const layouts = [
  { value: 'priority', label: 'priority', icon: 'unfold_more' },
  { value: 'list', label: 'list', icon: 'list' },
  { value: 'table', label: 'table', icon: 'table' },
]

const columns = [
  { key: 'name', label: 'Name', sortable: true, priority: 1 },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', priority: 2 },
  { key: 'status', label: 'Status', priority: 3 },
  { key: 'city', label: 'City' },
  { key: 'joined', label: 'Joined' },
]
const rows = [
  { id: 1, name: 'Alice Martin', email: 'alice@acme.dev', role: 'Admin', status: 'Active', city: 'Lyon', joined: '2023-04-11' },
  { id: 2, name: 'Bruno Silva', email: 'bruno@acme.dev', role: 'Editor', status: 'Away', city: 'Porto', joined: '2024-01-29' },
  { id: 3, name: 'Chen Wei', email: 'chen@acme.dev', role: 'Viewer', status: 'Active', city: 'Taipei', joined: '2022-09-03' },
  { id: 4, name: 'Dana Kowalski', email: 'dana@acme.dev', role: 'Editor', status: 'Invited', city: 'Kraków', joined: '2025-06-17' },
  { id: 5, name: 'Emeka Obi', email: 'emeka@acme.dev', role: 'Admin', status: 'Active', city: 'Lagos', joined: '2021-11-22' },
]
</script>

<template>
  <div class="flex w-full min-w-0 flex-col gap-3">
    <MSegmentedButton v-model="layout" :options="layouts" />
    <AdaptiveFrame height="520px" initial="phone">
      <div class="h-full overflow-y-auto bg-surface p-3">
        <component
          :is="component === 'data' ? MDataTable : MTable"
          :columns="columns"
          :rows="rows"
          :mobile-layout="layout"
          :per-page="5"
          :searchable="false"
          selectable
        >
          <template #cell-status="{ value }">
            <MChip>{{ value }}</MChip>
          </template>
          <template #row-actions>
            <MIconButton icon="edit" label="Edit" />
            <MIconButton icon="delete" label="Delete" />
          </template>
        </component>
      </div>
    </AdaptiveFrame>
  </div>
</template>
