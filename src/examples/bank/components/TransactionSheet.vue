<script setup lang="ts">
// One movement in an MBottomSheet: the amount, when and how it was paid, a category you can change (the budgets
// follow), and split / hide / report
import { computed } from 'vue'
import { MBottomSheet, MButton, MChip, MIcon, MShape, useToast } from '@m3ui-vue/m3ui-vue'
import { budgets, categories, money } from '../data'
import { useBank } from '../useBank'

const toast = useToast()
const { openTx, history, cards, setCategory, hide, unhide, openTransfer } = useBank()

const open = computed({ get: () => openTx.value !== null, set: (v) => { if (!v) openTx.value = null } })
const tx = computed(() => history.value.find((t) => t.id === openTx.value))
const cat = computed(() => (tx.value ? categories[tx.value.category] : undefined))
const card = computed(() => cards.find((c) => c.id === tx.value?.card))
const when = computed(() => tx.value ? new Date(`${tx.value.date}T12:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : '')
const tint = computed(() => {
  const c = cat.value?.color ?? 'secondary'
  return { bg: `var(--color-${c}-container)`, fg: `var(--color-on-${c}-container)` }
})

function recat(key: string) {
  if (!tx.value) return
  setCategory(tx.value.id, key)
  toast.info(`Moved to ${categories[key]!.label}`, { icon: categories[key]!.icon })
}
function doHide() {
  const id = tx.value!.id
  hide(id)
  openTx.value = null
  toast.info('Hidden from your activity', { icon: 'visibility_off', action: { label: 'Undo', onClick: () => unhide(id) } })
}
function split() {
  openTx.value = null
  openTransfer()
}
</script>

<template>
  <MBottomSheet v-model="open">
    <div v-if="tx" class="flex flex-col gap-5 px-6 pb-6">
      <div class="flex flex-col items-center gap-2 text-center">
        <span class="relative grid h-20 w-20 place-items-center" :style="{ color: tint.fg }">
          <MShape shape="Cookie12Sided" class="absolute inset-0" :style="{ color: tint.bg }" />
          <MIcon :name="cat?.icon ?? 'payments'" :size="36" class="relative" />
        </span>
        <h2 class="text-title-large">{{ tx.title }}</h2>
        <p class="text-display-small font-semibold tabular-nums" :class="tx.amount > 0 ? 'text-success' : 'text-on-surface'">
          {{ tx.amount > 0 ? '+' : '' }}{{ money(tx.amount) }}
        </p>
        <MChip v-if="tx.pending" icon="schedule" tone="warning">Pending</MChip>
      </div>

      <dl class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-[20px] bg-surface-container-high p-4 text-body-medium">
        <dt class="text-on-surface-variant">Date</dt><dd class="text-end">{{ when }}</dd>
        <dt class="text-on-surface-variant">Paid with</dt>
        <dd class="text-end">{{ card ? `${card.label} •• ${card.last4}` : tx.amount > 0 ? 'Into Everyday' : 'Bank transfer' }}</dd>
        <template v-if="tx.note"><dt class="text-on-surface-variant">Note</dt><dd class="text-end">{{ tx.note }}</dd></template>
        <dt class="text-on-surface-variant">Reference</dt><dd class="text-end font-mono text-body-small">KST-{{ tx.id.toUpperCase() }}-{{ tx.date.replaceAll('-', '') }}</dd>
      </dl>

      <section v-if="tx.amount < 0" aria-labelledby="k-cat">
        <h3 id="k-cat" class="mb-2 text-title-small text-on-surface-variant">Category</h3>
        <div class="flex flex-wrap gap-2">
          <MChip
            v-for="key in [...Object.keys(budgets), 'transfer']"
            :key="key"
            type="filter"
            :icon="categories[key]!.icon"
            :selected="tx.category === key"
            @update:selected="recat(key)"
          >{{ categories[key]!.label }}</MChip>
        </div>
      </section>

      <div class="flex flex-wrap gap-2">
        <MButton v-if="tx.amount < 0" variant="tonal" icon="call_split" @click="split">Split</MButton>
        <MButton variant="outlined" icon="visibility_off" @click="doHide">Hide</MButton>
        <MButton variant="text" icon="flag" @click="toast.info('We\'ll look into it within a day', { icon: 'support_agent' })">Report a problem</MButton>
      </div>
    </div>
  </MBottomSheet>
</template>
