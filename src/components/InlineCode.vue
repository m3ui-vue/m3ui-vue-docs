<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { MIcon } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ code: string }>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.code)
  } catch {
    return
  }
  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => { copied.value = false }, 1500)
}

onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <!-- A real button: copies with Enter/Space too, and says so to screen readers -->
  <button
    type="button"
    v-state-layer
    class="inline-code relative inline-flex max-w-full cursor-pointer items-center gap-1.5 overflow-hidden rounded-lg bg-surface-container-high px-2 py-0.5 text-start align-middle text-body-small focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-secondary"
    :aria-label="copied ? `Copied ${code}` : `Copy ${code}`"
    @click="copy"
  >
    <code class="min-w-0 overflow-x-auto whitespace-nowrap text-primary">{{ code }}</code>
    <MIcon
      :name="copied ? 'check' : 'content_copy'"
      :size="16"
      class="shrink-0"
      :class="copied ? 'text-primary' : 'text-on-surface-variant'"
    />
    <span class="sr-only" aria-live="polite">{{ copied ? 'Copied' : '' }}</span>
  </button>
</template>

<style scoped>
.inline-code code {
  font-family: var(--font-mono);
  scrollbar-width: none;
}
</style>
