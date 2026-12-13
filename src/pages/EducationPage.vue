<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MFlashcard', description: 'A study card that turns over in 3D on a spring, with any content on each side; swipe it right when you know it, left when you don’t.' },
  { name: 'MFlashcardDeck', description: 'A study session: a stack of cards, Show answer, Again / Hard / Good / Easy for your spaced-repetition scheduler, shuffle, undo and a summary.' },
  { name: 'MPeriodicTable', description: 'All 118 elements, colored by category or as a heat map of a property, with search, a detail card and names in your language.', entry: '/science' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Education</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Pieces for study apps, course sites and classroom tools: flashcards that flip and swipe, a deck that hands every
        answer to your spaced-repetition scheduler, and the periodic table. Pair them with the
        <router-link to="/components/math">Math</router-link> family (plots, geometry, automata, calculators, proofs) and
        see them together in the <router-link to="/examples/tutor">Margin</router-link> example.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/education" />
  </div>
</template>
