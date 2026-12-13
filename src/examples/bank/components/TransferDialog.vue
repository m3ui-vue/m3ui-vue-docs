<script setup lang="ts">
// Send money in three steps, in an MDialog (full screen on phones): who, how much (a keypad, or the keyboard),
// then review and send. The money leaves the account at once and the movement shows as pending for a moment.
import { computed, ref, watch } from 'vue'
import { MAvatar, MButton, MDialog, MIcon, MIconButton, MListItem, MLoadingIndicator, MResult, MSearchField, MSegmentedButton, MShape, MTextField, useConfetti, useDevice } from '@m3ui-vue/m3ui-vue'
import type { SegmentedOption } from '@m3ui-vue/m3ui-vue'
import { avatarSvg, contacts, money } from '../data'
import { useBank } from '../useBank'

const { transferOpen, transferTo, accounts, send, view } = useBank()
const { isMobile } = useDevice()
const { fire } = useConfetti()

type Step = 'who' | 'amount' | 'review' | 'sending' | 'done'
const step = ref<Step>('who')
const to = ref<string | null>(null)
const amount = ref('')
const from = ref('everyday')
const note = ref('')
const query = ref('')

watch(transferOpen, (open) => {
  if (!open) return
  to.value = transferTo.value
  step.value = transferTo.value ? 'amount' : 'who'
  amount.value = ''
  note.value = ''
  query.value = ''
  from.value = 'everyday'
})

const person = computed(() => contacts.find((c) => c.id === to.value))
const found = computed(() => contacts.filter((c) => `${c.name} ${c.handle}`.toLowerCase().includes(query.value.trim().toLowerCase())))
const value = computed(() => Number(amount.value || '0'))
const account = computed(() => accounts.find((a) => a.id === from.value)!)
const fromOptions = computed<SegmentedOption<string>[]>(() => accounts.filter((a) => a.kind !== 'goal').map((a) => ({ value: a.id, label: a.name, icon: a.icon })))
const tooMuch = computed(() => value.value > account.value.balance)

function choose(id: string) {
  to.value = id
  step.value = 'amount'
}
function press(k: string) {
  if (k === 'back') { amount.value = amount.value.slice(0, -1); return }
  if (k === '.' && (amount.value.includes('.') || !amount.value)) return
  const [, dec] = amount.value.split('.')
  if (dec !== undefined && dec.length >= 2) return
  if (amount.value.replace('.', '').length >= 7) return
  if (amount.value === '0' && k !== '.') amount.value = ''
  amount.value += k
}
function onKey(e: KeyboardEvent) {
  if (step.value !== 'amount' || (e.target as HTMLElement).closest('input, textarea')) return
  if (/^[0-9.]$/.test(e.key)) press(e.key)
  else if (e.key === 'Backspace') press('back')
  else if (e.key === 'Enter' && value.value > 0 && !tooMuch.value) step.value = 'review'
}
const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'back']

function confirm() {
  step.value = 'sending'
  setTimeout(() => {
    send(to.value!, value.value, from.value, note.value)
    step.value = 'done'
    fire()
  }, 1200)
}
const title = computed(() => ({ who: 'Send money', amount: 'How much?', review: 'Check and send', sending: '', done: '' })[step.value])
</script>

<template>
  <MDialog v-model="transferOpen" :fullscreen="isMobile" bare max-width="440px" :persistent="step === 'sending'">
    <div class="flex h-full max-h-[min(720px,100dvh)] flex-col bg-surface-container-high" @keydown="onKey">
      <header v-if="title" class="flex h-16 shrink-0 items-center gap-1 px-2">
        <MIconButton
          :icon="step === 'who' ? 'close' : 'arrow_back'"
          :label="step === 'who' ? 'Close' : 'Back'"
          @click="step === 'who' ? (transferOpen = false) : (step = step === 'review' ? 'amount' : 'who')"
        />
        <h2 class="text-title-large">{{ title }}</h2>
      </header>

      <!-- Who -->
      <div v-if="step === 'who'" class="flex min-h-0 flex-1 flex-col">
        <div class="px-4 pb-2"><MSearchField v-model="query" placeholder="Name or @handle" size="md" /></div>
        <div class="min-h-0 flex-1 overflow-y-auto pb-4">
          <MListItem v-for="c in found" :key="c.id" :title="c.name" :subtitle="c.handle" clickable @click="choose(c.id)">
            <template #leading><MAvatar :name="c.name" :src="avatarSvg(c)" /></template>
            <template #trailing><MIcon name="chevron_right" class="text-on-surface-variant" /></template>
          </MListItem>
          <p v-if="!found.length" class="px-6 py-8 text-center text-body-medium text-on-surface-variant">No one called “{{ query }}” in your contacts.</p>
        </div>
      </div>

      <!-- How much -->
      <div v-else-if="step === 'amount' && person" class="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto px-5 pb-5" tabindex="-1">
        <span class="flex items-center gap-2 rounded-full bg-surface-container-highest py-1 ps-1 pe-3 text-label-large">
          <MAvatar :name="person.name" :src="avatarSvg(person)" :size="28" /> {{ person.name }}
        </span>
        <p
          class="mt-2 text-[clamp(2.75rem,14vw,4rem)] font-semibold leading-none tracking-tight tabular-nums"
          :class="tooMuch ? 'text-error' : value ? 'text-on-surface' : 'text-on-surface-variant'"
          aria-live="polite"
        >${{ amount || '0' }}</p>
        <p class="h-5 text-body-medium" :class="tooMuch ? 'text-error' : 'text-on-surface-variant'">
          {{ tooMuch ? `Only ${money(account.balance)} in ${account.name}` : `${money(account.balance)} available` }}
        </p>
        <MSegmentedButton v-model="from" :options="fromOptions" density="compact" class="w-full" />
        <div class="grid w-full max-w-xs grid-cols-3 gap-2">
          <button
            v-for="k in keys"
            :key="k"
            type="button"
            class="grid h-14 place-items-center rounded-full text-headline-small transition-[background-color,border-radius] duration-200 hover:bg-on-surface/8 active:rounded-2xl active:bg-on-surface/12 focus-visible:outline-2 focus-visible:outline-primary"
            :aria-label="k === 'back' ? 'Delete' : k === '.' ? 'Decimal point' : k"
            @click="press(k)"
          >
            <MIcon v-if="k === 'back'" name="backspace" />
            <template v-else>{{ k }}</template>
          </button>
        </div>
        <MButton class="w-full" size="md" :disabled="!value || tooMuch" @click="step = 'review'">Continue</MButton>
      </div>

      <!-- Review -->
      <div v-else-if="step === 'review' && person" class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5">
        <div class="relative flex flex-col items-center gap-2 overflow-hidden rounded-[28px] bg-primary-container px-4 py-6 text-on-primary-container">
          <MShape shape="Cookie9Sided" class="pointer-events-none absolute -end-10 -top-10 h-40 w-40 text-primary opacity-15" />
          <MAvatar :name="person.name" :src="avatarSvg(person)" :size="64" />
          <span class="text-title-medium">{{ person.name }}</span>
          <span class="text-display-small font-semibold tabular-nums">{{ money(value) }}</span>
          <span class="text-body-medium opacity-80">from {{ account.name }} •• {{ account.number }} · arrives instantly</span>
        </div>
        <MTextField v-model="note" label="What's it for?" placeholder="Dinner, rent, concert tickets…" leading-icon="edit_note" />
        <span class="flex-1" />
        <MButton class="w-full" size="md" icon="send" @click="confirm">Send {{ money(value) }}</MButton>
      </div>

      <!-- Sending / done -->
      <div v-else-if="step === 'sending'" class="grid flex-1 place-items-center py-16" role="status">
        <div class="flex flex-col items-center gap-4">
          <MLoadingIndicator contained />
          <p class="text-title-medium">Sending…</p>
        </div>
      </div>
      <div v-else-if="step === 'done' && person" class="flex flex-1 flex-col justify-center px-4 py-10">
        <MResult status="success" title="Money sent" :description="`${money(value)} is on its way to ${person.name.split(' ')[0]}.`">
          <template #actions>
            <MButton variant="tonal" @click="(transferOpen = false), (view = 'activity')">See activity</MButton>
            <MButton @click="transferOpen = false">Done</MButton>
          </template>
        </MResult>
      </div>
    </div>
  </MDialog>
</template>
