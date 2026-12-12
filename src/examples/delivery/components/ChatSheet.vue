<script setup lang="ts">
// The chat with the courier, in a bottom sheet: bubbles, a typing indicator, quick replies and a composer
import { nextTick, ref, watch } from 'vue'
import { MBottomSheet, MChatBubble, MChip, MIconButton, MTextField } from '@m3ui-vue/m3ui-vue'
import { quickReplies } from '../data'
import { courierOf, send } from '../useDelivery'
import type { Order } from '../useDelivery'

const props = defineProps<{ order: Order }>()
const open = defineModel<boolean>({ required: true })

const draft = ref('')
const list = ref<HTMLElement | null>(null)
const timeFmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit' })

function submit(text = draft.value) {
  const t = text.trim()
  if (!t) return
  send(props.order, t)
  draft.value = ''
}

// Seen when open; keep the newest message in view
watch([open, () => props.order.messages.length, () => props.order.typing], async () => {
  if (!open.value) return
  props.order.unread = 0
  await nextTick()
  list.value?.scrollTo({ top: list.value.scrollHeight, behavior: 'smooth' })
}, { immediate: true })
</script>

<template>
  <MBottomSheet v-model="open" :title="courierOf(order).name">
    <div class="flex flex-col gap-3 px-4 pb-4">
      <div ref="list" class="flex max-h-[45dvh] min-h-40 flex-col gap-2 overflow-y-auto py-2">
        <p v-if="!order.messages.length" class="m-auto text-body-medium text-on-surface-variant">
          {{ order.stage < 2 ? 'You can write to your courier once they pick up the order.' : 'No messages yet.' }}
        </p>
        <MChatBubble
          v-for="(m, i) in order.messages"
          :key="i"
          :text="m.text"
          :time="timeFmt.format(m.at)"
          :side="m.from === 'me' ? 'right' : 'left'"
          :color="m.from === 'me' ? 'primary' : 'secondary'"
          :status="m.from === 'me' ? 'read' : undefined"
          size="small"
        />
        <MChatBubble v-if="order.typing" typing="text" side="left" color="secondary" size="small" />
      </div>
      <div class="flex gap-2 overflow-x-auto pb-1">
        <MChip v-for="q in quickReplies" :key="q" type="suggestion" clickable :disabled="order.stage < 2" @click="submit(q)">{{ q }}</MChip>
      </div>
      <form class="flex items-center gap-2" @submit.prevent="submit()">
        <MTextField v-model="draft" label="Message" class="flex-1" :disabled="order.stage < 2" density="compact" />
        <MIconButton icon="send" label="Send" variant="filled" :disabled="!draft.trim()" @click="submit()" />
      </form>
    </div>
  </MBottomSheet>
</template>
