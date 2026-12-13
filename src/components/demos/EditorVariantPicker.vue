<script setup lang="ts">
// The editor family's expressive variants next to the standard look: a connected button group picks the variant and
// the slot renders the editor with it (`v-slot="{ variant }"`), so one demo per page shows all three.
import { ref } from 'vue'
import { MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { EditorVariant } from '@m3ui-vue/m3ui-vue'

const props = withDefaults(defineProps<{ initial?: EditorVariant }>(), { initial: 'expressive' })
const variant = ref<EditorVariant>(props.initial)
const variants = [
  { value: 'standard' as const, label: 'Standard' },
  { value: 'expressive' as const, label: 'Expressive' },
  { value: 'expressive-contained' as const, label: 'Contained' },
]
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <MButtonGroup
      :model-value="variant"
      :options="variants"
      variant="connected"
      size="sm"
      selection-required
      class="self-start"
      @update:model-value="(v: EditorVariant | null) => v && (variant = v)"
    />
    <slot :variant="variant" />
  </div>
</template>
