<script setup lang="ts">
// Activity: every movement, searchable and filtered by direction and category, grouped by day (or month) under
// sticky headers. Swipe a row: towards the end to split it with a friend, towards the start to hide it
// (a long swipe does it at once). The list is virtual, so three months of history stay light.
import { computed, ref } from 'vue'
import { MChip, MSearchField, MSegmentedButton, MTransactionList, useToast } from '@m3ui-vue/m3ui-vue'
import type { SegmentedOption, SwipeAction, Transaction } from '@m3ui-vue/m3ui-vue'
import { categories, CURRENCY, money } from '../data'
import { useBank } from '../useBank'
import TopBar from '../components/TopBar.vue'

const toast = useToast()
const { history, toList, openTx, hide, unhide, openTransfer, hideBalances } = useBank()

const query = ref('')
const direction = ref<'all' | 'in' | 'out'>('all')
const directions: SegmentedOption<'all' | 'in' | 'out'>[] = [
  { value: 'all', label: 'All' },
  { value: 'in', label: 'Money in', icon: 'south_west' },
  { value: 'out', label: 'Money out', icon: 'north_east' },
]
const groupBy = ref<'day' | 'month'>('day')
const groupings: SegmentedOption<'day' | 'month'>[] = [{ value: 'day', label: 'Days' }, { value: 'month', label: 'Months' }]
const picked = ref(new Set<string>())
function pick(key: string, on: boolean) {
  const s = new Set(picked.value)
  if (on) s.add(key); else s.delete(key)
  picked.value = s
}

const shown = computed(() => {
  const q = query.value.trim().toLowerCase()
  return toList(history.value.filter((t) => {
    if (t.hidden) return false
    if (direction.value === 'in' && t.amount < 0) return false
    if (direction.value === 'out' && t.amount > 0) return false
    if (picked.value.size && !picked.value.has(t.category)) return false
    return !q || t.title.toLowerCase().includes(q) || categories[t.category]?.label.toLowerCase().includes(q) || String(Math.abs(t.amount)).includes(q)
  }))
})
const sum = computed(() => shown.value.reduce((s, t) => s + t.amount, 0))

const actions = (t: Transaction): SwipeAction[] => [
  ...(t.amount < 0 ? [{
    label: 'Split', icon: 'call_split', color: 'tertiary', side: 'start' as const,
    onClick: () => { openTransfer(); toast.info(`Split ${money(-t.amount / 2)} of ${t.title}`, { icon: 'call_split' }) },
  }] : []),
  {
    label: 'Hide', icon: 'visibility_off', color: 'error', side: 'end' as const,
    onClick: () => {
      hide(String(t.id))
      toast.info(`${t.title} hidden`, { icon: 'visibility_off', action: { label: 'Undo', onClick: () => unhide(String(t.id)) } })
    },
  },
]
</script>

<template>
  <div class="flex h-full flex-col bg-surface">
    <TopBar title="Activity" />
    <div class="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pb-3">
      <MSearchField v-model="query" placeholder="Search merchants, categories, amounts" size="md" />
      <div class="flex flex-wrap items-center gap-2">
        <MSegmentedButton v-model="direction" :options="directions" density="compact" class="min-w-0 flex-1" />
        <MSegmentedButton v-model="groupBy" :options="groupings" density="compact" />
      </div>
      <div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Categories">
        <MChip
          v-for="(c, key) in categories"
          :key="key"
          type="filter"
          :icon="c.icon"
          :selected="picked.has(key)"
          class="shrink-0"
          @update:selected="(v) => pick(key, v)"
        >{{ c.label }}</MChip>
      </div>
      <p class="text-label-large text-on-surface-variant" aria-live="polite">
        {{ shown.length }} movements · net {{ hideBalances ? '••••' : money(sum) }}
      </p>
    </div>
    <MTransactionList
      :key="groupBy"
      class="mx-auto min-h-0 w-full max-w-3xl flex-1 pb-24"
      :transactions="shown"
      :categories="categories"
      :currency="CURRENCY"
      :group-by="groupBy"
      :swipe-actions="actions"
      full-swipe
      clickable
      virtual
      locale="en-US"
      @select="(t) => (openTx = String(t.id))"
    >
      <template #empty>
        <p class="px-6 py-10 text-center text-body-large text-on-surface-variant">Nothing matches. Try another search or clear the filters.</p>
      </template>
      <template v-if="hideBalances" #trailing><span class="text-body-large text-on-surface-variant">••••</span></template>
    </MTransactionList>
  </div>
</template>
