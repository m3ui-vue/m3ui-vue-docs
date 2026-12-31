<script setup lang="ts">
import { computed, ref } from 'vue'
import { MAnimatedNumber, MIconButton } from '@m3ui-vue/m3ui-vue'
import { MFlow, MFlowControls, type FlowContext, type FlowEdge, type FlowNode } from '@m3ui-vue/m3ui-vue/flow'

const flow = ref<FlowContext>()
const nodes = ref<FlowNode[]>([
  { id: 'web', type: 'input', position: { x: 0, y: 130 }, data: { label: 'Visitors', subtitle: 'nginx', icon: 'public' } },
  { id: 'shop', type: 'output', position: { x: 340, y: 0 }, data: { label: 'Shop', subtitle: 'shop.example', icon: 'storefront' } },
  { id: 'blog', type: 'output', position: { x: 340, y: 130 }, data: { label: 'Blog', subtitle: 'blog.example', icon: 'article' } },
  { id: 'docs', type: 'output', position: { x: 340, y: 260 }, data: { label: 'Docs', subtitle: 'docs.example', icon: 'menu_book' } },
])
const traffic: Record<string, number> = { shop: 840, blog: 260, docs: 70 }

// A hovered node (or edge) brings its edges forward and quiets the rest
const over = ref<string[] | null>(null)
const edges = computed<FlowEdge[]>(() =>
  Object.entries(traffic).map(([id, visits]) => ({
    id,
    source: 'web',
    target: id,
    label: `${visits}/min`,
    color: 'primary',
    animated: 'dots',
    flowSpeed: 30 + visits / 8,
    flowDensity: 1 + visits / 200,
    emphasis: !over.value ? 'normal' : over.value.includes(id) ? 'strong' : 'quiet',
  })))
const edgesOf = (id: string) => (id === 'web' ? Object.keys(traffic) : [id])

// The panel covers the right of the canvas: the node is centered in what's left
const picked = ref<FlowNode | null>(null)
function pick(node: FlowNode) {
  picked.value = node
  flow.value?.fitView({ nodes: [node.id], maxZoom: 1.2, padding: { right: '220px', left: 0.05 } })
}
function close() {
  picked.value = null
  flow.value?.fitView()
}
const visits = computed(() => (picked.value?.id === 'web' ? 1170 : traffic[picked.value?.id ?? ''] ?? 0))
</script>

<template>
  <MFlow
    ref="flow"
    v-model:nodes="nodes"
    :edges="edges"
    fit-view
    :nodes-connectable="false"
    class="h-[420px] rounded-xl border border-outline-variant"
    @node-pointerenter="(n) => (over = edgesOf(n.id))"
    @node-pointerleave="over = null"
    @edge-pointerenter="(e) => (over = [e.id])"
    @edge-pointerleave="over = null"
    @node-click="pick"
  >
    <MFlowControls :lock="false" />
    <div v-if="picked" class="absolute inset-y-3 end-3 flex w-[196px] flex-col gap-1 rounded-lg bg-surface-container-high p-4 shadow-elevation-2">
      <div class="flex items-center justify-between">
        <span class="text-title-medium">{{ picked.data.label }}</span>
        <MIconButton icon="close" label="Close" size="xs" @click="close" />
      </div>
      <span class="text-body-small text-on-surface-variant">{{ picked.data.subtitle }}</span>
      <MAnimatedNumber :value="visits" class="mt-3 text-headline-medium" />
      <span class="text-label-medium text-on-surface-variant">visits a minute</span>
    </div>
  </MFlow>
</template>
