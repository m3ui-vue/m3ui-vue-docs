<script setup lang="ts">
/*
 * Video poker, Jacks or Better: pick a bet in the chip rack and Deal. Five cards turn over one by
 * one; tap the ones to keep (MPlayingCard's `selected` lifts them), then Draw: the others flip back,
 * are replaced from the deck and turn over again. The paytable pays per chip bet and lights up the
 * hand you're holding. Rules in ../poker.ts.
 */
import { computed, onBeforeUnmount, ref } from 'vue'
import { MBetChip, MButton, MPlayingCard, useConfetti, useWindowSizeClass } from '@m3ui-vue/m3ui-vue'
import { newShoe, type Card } from '../blackjack'
import { PAYTABLE, evaluate, pokerPayout, winningCards, type PokerHand } from '../poker'
import { chips, sleep, useCasino } from '../useCasino'
import ChipRack from '../components/ChipRack.vue'

const { balance, chip, stake, pay, record } = useCasino()
const { fire } = useConfetti()
const { widthClass } = useWindowSizeClass()
const cardWidth = computed(() => (widthClass.value === 'compact' ? 56 : widthClass.value === 'medium' ? 96 : 124))

type Phase = 'betting' | 'dealing' | 'holding' | 'drawing' | 'done'
interface Slot { card: Card; down: boolean; held: boolean }

const FLIP = 380
const STAGGER = 110

let deck: Card[] = []
const slots = ref<Slot[]>(newShoe(1).slice(0, 5).map((card) => ({ card, down: true, held: false })))
const phase = ref<Phase>('betting')
const bet = ref(0)
const hand = ref<PokerHand | null>(null)
const won = ref(0)
let alive = true
onBeforeUnmount(() => (alive = false))

const cards = computed(() => slots.value.map((s) => s.card))
const faceUp = computed(() => slots.value.every((s) => !s.down))
// The hand on the table: what the cards make now while holding, what they made once settled
const showing = computed(() => (faceUp.value && (phase.value === 'holding' || phase.value === 'done') ? hand.value : null))
const winners = computed(() => (phase.value === 'done' ? winningCards(cards.value, hand.value) : slots.value.map(() => false)))
const betNow = computed(() => (phase.value === 'betting' || phase.value === 'done' ? chip.value : bet.value))

async function deal() {
  if (phase.value !== 'betting' && phase.value !== 'done') return
  if (!stake(chip.value)) return
  bet.value = chip.value
  hand.value = null
  won.value = 0
  phase.value = 'dealing'
  if (slots.value.some((s) => !s.down)) {
    slots.value = slots.value.map((s) => ({ ...s, down: true, held: false }))
    await sleep(FLIP)
    if (!alive) return
  }
  deck = newShoe(1)
  slots.value = slots.value.map(() => ({ card: deck.pop()!, down: true, held: false }))
  await turnOver([0, 1, 2, 3, 4])
  if (!alive) return
  hand.value = evaluate(cards.value)
  phase.value = 'holding'
}

function toggle(i: number) {
  if (phase.value !== 'holding') return
  slots.value[i]!.held = !slots.value[i]!.held
}

async function draw() {
  if (phase.value !== 'holding') return
  phase.value = 'drawing'
  const replace = slots.value.flatMap((s, i) => (s.held ? [] : [i]))
  if (replace.length) {
    for (const i of replace) slots.value[i]!.down = true
    await sleep(FLIP)
    if (!alive) return
    for (const i of replace) slots.value[i]!.card = deck.pop()!
    await turnOver(replace)
    if (!alive) return
  }
  hand.value = evaluate(cards.value)
  const back = pokerPayout(hand.value, bet.value)
  pay(back)
  won.value = back - bet.value
  const name = hand.value ? PAYTABLE.find((p) => p.hand === hand.value)!.name : 'No win'
  record('Poker', won.value, name)
  phase.value = 'done'
  if (hand.value && PAYTABLE.findIndex((p) => p.hand === hand.value) <= 4) fire({ from: 'top' })
}

/** Turns the given cards face up, one after another */
async function turnOver(indexes: number[]) {
  for (const i of indexes) {
    slots.value[i]!.down = false
    await sleep(STAGGER)
    if (!alive) return
  }
  await sleep(FLIP - STAGGER)
}

const status = computed(() => {
  if (phase.value === 'holding') return showing.value ? `${name(showing.value)}. Hold what you want and draw` : 'Tap the cards to hold, then draw'
  if (phase.value === 'done') return won.value > 0 ? `${name(hand.value!)} · +${chips(won.value)} chips` : hand.value ? `${name(hand.value)} · stake returned` : 'No win'
  if (phase.value === 'betting') return 'Pick a bet and deal'
  return ''
})
const name = (h: PokerHand) => PAYTABLE.find((p) => p.hand === h)!.name
</script>

<template>
  <div class="mx-auto grid w-full max-w-6xl gap-4 p-3 sm:p-6 lg:grid-cols-[1fr_20rem]">
    <!-- The machine: the cards on felt, holds and the status line -->
    <section class="cas-felt flex flex-col items-center justify-center gap-5 rounded-[2rem] px-2 py-8 sm:rounded-[3rem] sm:px-6 sm:py-12 lg:row-span-2">
      <p class="cas-display text-center text-[clamp(1.4rem,4vw,2.25rem)] leading-none text-white/90">Jacks or Better</p>

      <div class="flex justify-center gap-1.5 pt-3 sm:gap-3">
        <div v-for="(s, i) in slots" :key="i" class="flex flex-col items-center gap-2">
          <MPlayingCard
            :rank="s.card.rank"
            :suit="s.card.suit"
            :face-down="s.down"
            :width="cardWidth"
            back-color="tertiary"
            :selected="s.held"
            class="cas-poker-card"
            :class="winners[i] ? 'cas-poker-win' : phase === 'done' && hand && 'cas-poker-dim'"
            @click="toggle(i)"
          />
          <span
            class="rounded-full px-2.5 py-0.5 text-label-medium tracking-wider uppercase transition-opacity"
            :class="s.held ? 'bg-tertiary-container text-on-tertiary-container' : 'opacity-0'"
            aria-hidden="true"
          >Held</span>
        </div>
      </div>

      <p class="cas-score min-h-8 text-center" aria-live="polite">{{ status || '…' }}</p>
    </section>

    <!-- Paytable: per chip bet, and what it pays at the current bet -->
    <section class="rounded-[1.75rem] bg-surface-container-low p-3">
      <h2 class="mb-1 flex items-center gap-2 px-3 pt-1 text-title-medium">
        <span class="flex-1">Paytable</span>
        <span class="text-label-medium text-on-surface-variant">Bet {{ chips(betNow) }}</span>
      </h2>
      <ul class="flex flex-col">
        <li
          v-for="p in PAYTABLE"
          :key="p.hand"
          class="flex items-center gap-3 rounded-full px-3 py-1.5 transition-colors"
          :class="showing === p.hand ? (phase === 'done' ? 'bg-tertiary text-on-tertiary' : 'bg-secondary-container text-on-secondary-container') : ''"
        >
          <span class="flex-1 text-body-medium">{{ p.name }}</span>
          <span class="w-12 text-end text-label-medium tabular-nums opacity-70">{{ p.pays }}×</span>
          <span class="w-16 text-end text-title-small tabular-nums">{{ chips(p.pays * betNow) }}</span>
        </li>
      </ul>
      <p class="px-3 pt-2 text-body-small text-on-surface-variant">Pays include the stake. A pair needs jacks or better.</p>
    </section>

    <!-- Controls -->
    <section class="flex flex-col items-center gap-4 rounded-[1.75rem] bg-surface-container p-4">
      <template v-if="phase === 'betting' || phase === 'done'">
        <ChipRack :size="widthClass === 'compact' ? 44 : 52" />
        <MButton icon="playing_cards" size="md" :disabled="chip > balance" @click="deal">Deal · {{ chips(chip) }}</MButton>
      </template>
      <template v-else>
        <div class="flex items-center gap-2 text-label-large text-on-surface-variant">
          <MBetChip :value="bet" :size="32" /> In play
        </div>
        <MButton icon="swap_horiz" size="md" :disabled="phase !== 'holding'" @click="draw">
          {{ slots.every((s) => s.held) ? 'Stand' : 'Draw' }}
        </MButton>
      </template>
    </section>
  </div>
</template>

<style scoped>
.cas-poker-card {
  transition: translate 300ms cubic-bezier(0.34, 1.56, 0.64, 1), filter 300ms;
}
/* Once it's settled the cards that make the hand rise and glow gold, pulsing, and the rest dim */
.cas-poker-win {
  translate: 0 -10px;
  filter: drop-shadow(0 0 3px #ffe082) drop-shadow(0 0 14px rgb(255 202 40 / 0.85));
  animation: cas-poker-pulse 1.4s ease-in-out infinite alternate;
}
.cas-poker-dim {
  filter: brightness(0.55) saturate(0.6);
}
@keyframes cas-poker-pulse {
  to { filter: drop-shadow(0 0 5px #fff3c4) drop-shadow(0 0 26px rgb(255 202 40 / 1)); }
}
@media (prefers-reduced-motion: reduce) {
  .cas-poker-win { animation: none; }
}
</style>
