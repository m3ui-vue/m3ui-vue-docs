<script setup lang="ts">
// At the end: rate the food and the courier, leave a tip and a note
import { ref } from 'vue'
import { MButton, MChip, MRating, MTextField, useConfetti, useToast } from '@m3ui-vue/m3ui-vue'
import { money, tips } from '../data'
import { courierOf, rate, restaurantOf } from '../useDelivery'
import type { Order } from '../useDelivery'

const props = defineProps<{ order: Order }>()

const food = ref(0)
const courier = ref(0)
const tip = ref(2)
const comment = ref('')
const toast = useToast()
const confetti = useConfetti()

function submit(e: MouseEvent) {
  rate(props.order, { food: food.value, courier: courier.value, tip: tip.value, comment: comment.value.trim() })
  if (food.value === 5 && courier.value === 5) confetti.fire(e)
  toast.success(tip.value ? `Thanks! ${courierOf(props.order).name.split(' ')[0]} gets the whole ${money(tip.value)} tip.` : 'Thanks for rating your order', { icon: 'favorite' })
}
</script>

<template>
  <section class="flex flex-col gap-4 rounded-[28px] bg-surface-container-high p-5 text-on-surface" aria-labelledby="morsel-rate">
    <div>
      <h2 id="morsel-rate" class="text-title-large">How was it?</h2>
      <p class="text-body-medium text-on-surface-variant">Your rating helps {{ restaurantOf(order).name }} and the couriers.</p>
    </div>
    <div class="flex flex-col gap-1">
      <span class="text-label-large">The food</span>
      <MRating v-model="food" :size="36" name="food" />
    </div>
    <div class="flex flex-col gap-1">
      <span class="text-label-large">{{ courierOf(order).name.split(' ')[0] }}, your courier</span>
      <MRating v-model="courier" :size="36" name="courier" />
    </div>
    <div class="flex flex-col gap-2">
      <span class="text-label-large">Add a tip</span>
      <div class="flex flex-wrap gap-2">
        <MChip v-for="t in tips" :key="t" type="filter" :selected="tip === t" @update:selected="tip = t">{{ t ? money(t) : 'No tip' }}</MChip>
      </div>
    </div>
    <MTextField v-model="comment" label="Anything to add? (optional)" multiline :rows="2" auto-grow />
    <MButton size="md" icon="send" :disabled="!food || !courier" class="self-start" @click="submit">Send rating</MButton>
  </section>
</template>
