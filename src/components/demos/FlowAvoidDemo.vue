<script setup lang="ts">
import { computed, ref } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'
import { MFlow, MFlowControls, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const avoid = ref(true)
const bundled = ref(true)
const nodes = ref<FlowNode[]>([
  { id: 'nginx', type: 'input', position: { x: 0, y: 190 }, data: { label: 'nginx', subtitle: 'Reverse proxy', icon: 'dns' } },
  { id: 'cache', position: { x: 280, y: 190 }, data: { label: 'Cache', subtitle: 'Redis', icon: 'bolt' } },
  { id: 'one', type: 'group', position: { x: 600, y: 0 }, width: 260, height: 230, data: { label: 'Server 1', icon: 'dns' } },
  { id: 'shop', type: 'output', parentId: 'one', position: { x: 40, y: 48 }, data: { label: 'Shop', subtitle: '3 apps', icon: 'storefront' } },
  { id: 'blog', type: 'output', parentId: 'one', position: { x: 40, y: 140 }, data: { label: 'Blog', subtitle: '2 apps', icon: 'article' } },
  { id: 'two', type: 'group', position: { x: 600, y: 280 }, width: 260, height: 140, data: { label: 'Server 2', icon: 'dns' } },
  { id: 'jobs', type: 'output', parentId: 'two', position: { x: 40, y: 52 }, data: { label: 'Jobs', subtitle: '5 workers', icon: 'schedule' } },
])
const edges = computed<FlowEdge[]>(() => [
  ...['shop', 'blog', 'jobs'].map((id): FlowEdge => ({ id, source: 'nginx', target: id, type: 'smoothstep', color: 'primary', bundle: bundled.value ? 'proxy' : undefined })),
  { id: 'c', source: 'cache', target: 'jobs', type: 'smoothstep', color: 'tertiary' },
])
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap gap-x-6 gap-y-2">
      <MSwitch v-model="avoid" label="Go around nodes" />
      <MSwitch v-model="bundled" label="Share a trunk" :disabled="!avoid" />
    </div>
    <MFlow
      v-model:nodes="nodes"
      :edges="edges"
      :routing="avoid ? 'avoid' : 'direct'"
      :routing-margin="24"
      :insert-on-edge="false"
      fit-view
      class="h-[440px] rounded-xl border border-outline-variant"
    >
      <MFlowControls :lock="false" />
    </MFlow>
  </div>
</template>
