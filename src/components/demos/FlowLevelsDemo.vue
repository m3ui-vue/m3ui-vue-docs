<script setup lang="ts">
import { ref } from 'vue'
import { MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, MFlowControls, type FlowContext, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const flow = ref<FlowContext>()
const zoom = ref('0.3')
const icons = ['storefront', 'article', 'mail', 'database', 'bolt', 'schedule', 'cloud', 'lock', 'image', 'search']
const names = ['Shop', 'Blog', 'Mail', 'Orders', 'Cache', 'Jobs', 'Backups', 'Auth', 'Images', 'Search']
const nodes = ref<FlowNode[]>(Array.from({ length: 20 }, (_, i) => ({
  id: `n${i}`,
  position: { x: (i % 5) * 260, y: Math.floor(i / 5) * 150 },
  data: {
    label: names[i % 10]!,
    subtitle: `Server ${1 + Math.floor(i / 5)}`,
    icon: icons[i % 10]!,
    status: i === 7 ? 'error' : i % 6 === 4 ? 'warning' : 'success',
    statusLabel: i === 7 ? 'Down' : i % 6 === 4 ? 'Slow' : 'Running',
  },
})))
const edges = ref<FlowEdge[]>(Array.from({ length: 20 }, (_, i) => i).filter((i) => i % 5 < 4).map((i) => ({ id: `e${i}`, source: `n${i}`, target: `n${i + 1}` })))
function go(z: string) {
  zoom.value = z
  flow.value?.setCenter(610, 260, { zoom: Number(z) })
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <MSegmentedButton :model-value="zoom" :options="[{ value: '0.3', label: 'Far' }, { value: '0.55', label: 'Midway' }, { value: '1', label: 'Near' }]" class="self-start" @update:model-value="(v: unknown) => go(String(v))" />
    <MFlow ref="flow" v-model:nodes="nodes" v-model:edges="edges" levels class="h-[420px] rounded-xl border border-outline-variant" @init="go('0.3')">
      <MFlowControls :lock="false" />
    </MFlow>
  </div>
</template>
