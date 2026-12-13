<script setup lang="ts">
import { ref } from 'vue'
import { MPeriodicTable, type ElementProperty } from '@m3ui-vue/m3ui-vue/science'

defineProps<{ wide?: boolean; lesson?: string | null }>()
const selected = ref<number | null>(6)
const colorBy = ref<'category' | ElementProperty>('category')
</script>

<template>
  <div class="pt-2">
    <MPeriodicTable v-model="selected" v-model:color-by="colorBy" />
  </div>
</template>
