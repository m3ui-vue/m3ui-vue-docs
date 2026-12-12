<script setup lang="ts">
// A pretend call with the courier: it rings, connects, counts the seconds; mute, speaker, hang up
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { MAvatar, MDialog, MIconButton } from '@m3ui-vue/m3ui-vue'
import type { Courier } from '../data'

defineProps<{ courier: Courier }>()
const open = defineModel<boolean>({ required: true })

const connectedAt = ref<number | null>(null)
const now = ref(Date.now())
const muted = ref(false)
const speaker = ref(false)
let ring: ReturnType<typeof setTimeout> | undefined
let clock: ReturnType<typeof setInterval> | undefined

watch(open, (o) => {
  clearTimeout(ring)
  clearInterval(clock)
  connectedAt.value = null
  muted.value = false
  speaker.value = false
  if (!o) return
  ring = setTimeout(() => (connectedAt.value = Date.now()), 2500)
  clock = setInterval(() => (now.value = Date.now()), 500)
}, { immediate: true })
onBeforeUnmount(() => {
  clearTimeout(ring)
  clearInterval(clock)
})

const status = computed(() => {
  if (connectedAt.value == null) return 'Calling…'
  const s = Math.max(0, Math.floor((now.value - connectedAt.value) / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
})
</script>

<template>
  <MDialog v-model="open" max-width="max-w-[340px]" :closable="false">
    <div class="flex flex-col items-center gap-2 pt-2 text-center">
      <span class="morsel-ripple relative grid place-items-center rounded-full p-2" :class="{ 'morsel-ripple-on': connectedAt == null }">
        <MAvatar :name="courier.name" :size="88" />
      </span>
      <p class="mt-2 text-headline-small text-on-surface">{{ courier.name }}</p>
      <p class="text-body-medium tabular-nums text-on-surface-variant" aria-live="polite">{{ status }}</p>
      <p class="text-body-small text-on-surface-variant">Your number stays private: the call goes through Morsel.</p>
      <div class="mt-4 flex items-center gap-4">
        <MIconButton v-model:checked="muted" icon="mic" checked-icon="mic_off" label="Mute" variant="tonal" size="md" />
        <MIconButton v-model:checked="speaker" icon="volume_down" checked-icon="volume_up" label="Speaker" variant="tonal" size="md" />
        <MIconButton icon="call_end" label="Hang up" variant="filled" color="error" size="md" width="wide" @click="open = false" />
      </div>
    </div>
  </MDialog>
</template>
