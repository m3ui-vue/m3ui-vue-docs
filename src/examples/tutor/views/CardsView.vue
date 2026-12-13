<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MFlashcardDeck, MIcon, MSegmentedButton, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { FlashcardRateEvent, FlashcardRating } from '@m3ui-vue/m3ui-vue'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
import { decks, type Card } from '../data'
import { useStudy } from '../useStudy'

defineProps<{ wide?: boolean; lesson?: string | null }>()
const study = useStudy()

const deckId = ref(decks[0]!.id)
const deck = computed(() => decks.find((d) => d.id === deckId.value)!)
const options = decks.map((d) => ({ value: d.id, label: d.title, icon: d.icon }))
// Due cards only, or the whole deck to cram
const dueOnly = ref(true)
const cards = computed(() => {
  const all = deck.value.cards
  const due = all.filter((c) => study.isDue(c.id))
  return dueOnly.value ? due : all
})
const hint = (rating: FlashcardRating, card: Card) => study.preview(card.id, rating)
function onRate(e: FlashcardRateEvent<Card>) {
  study.rate(e.card.id, e.rating)
}
// The session takes its cards when the deck (or the mode) changes, not after every answer
const sessionKey = computed(() => `${deckId.value}:${dueOnly.value}`)
const sessionCards = ref<Card[]>([])
watch(sessionKey, () => { sessionCards.value = cards.value }, { immediate: true })
</script>

<template>
  <div class="mx-auto flex max-w-xl flex-col gap-5 pt-2">
    <div class="overflow-x-auto">
      <MSegmentedButton v-model="deckId" :options="options" />
    </div>
    <label class="flex items-center justify-between gap-3 rounded-2xl bg-surface-container-low px-4 py-2">
      <span>
        <span class="block text-body-large">Due cards only</span>
        <span class="block text-body-small text-on-surface-variant">Off to cram the whole deck</span>
      </span>
      <MSwitch v-model="dueOnly" />
    </label>

    <MFlashcardDeck
      v-if="sessionCards.length"
      :key="sessionKey"
      :cards="sessionCards"
      :hint="hint"
      :back-color="deck.color"
      @rate="onRate"
    >
      <template #front="{ card }">
        <span class="text-label-large text-on-surface-variant">{{ deck.title }}</span>
        <span class="margin-serif mt-2 text-display-small">{{ card.front }}</span>
      </template>
      <template #back="{ card }">
        <MMath v-if="card.tex" :tex="card.back" display class="text-headline-small" />
        <span v-else class="text-title-large">{{ card.back }}</span>
      </template>
    </MFlashcardDeck>

    <div v-else class="flex flex-col items-center gap-3 rounded-[28px] bg-surface-container-low px-6 py-12 text-center">
      <MIcon name="task_alt" :size="48" class="text-success" />
      <p class="text-title-large">Nothing due in {{ deck.title }}</p>
      <p class="text-body-medium text-on-surface-variant">Come back later, or turn off “Due cards only” to go through it again.</p>
    </div>
  </div>
</template>
