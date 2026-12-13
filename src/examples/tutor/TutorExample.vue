<script setup lang="ts">
/*
 * Tutor example (Margin): a study notebook built only with m3ui-vue. An MNavigationSuite (bar on phones, rail on wide
 * screens) over five views, and a calculator that docks beside them on wide screens or rises as a sheet on phones.
 * - views/TodayView.vue      streak, progress rings, cards due, minutes studied (heatmap, sparkline), what's next
 * - views/LessonsView.vue    lessons with MMath formulas and an embedded interactive: MFunctionPlot, MUnitCircle,
 *                            MProofSteps, MPeriodicTable
 * - views/PracticeView.vue   a construction on MGeometryBoard checked by solveGeometry, and an automaton to build
 *                            with MAutomaton, checked against test words with acceptsAutomaton
 * - views/CardsView.vue      MFlashcardDeck over three decks, scheduled by a small SM-2 (useStudy.ts)
 * - views/ElementsView.vue   MPeriodicTable
 * - useStudy.ts              progress, card memory and study minutes, saved in localStorage
 */
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { MBottomSheet, MIconButton, MNavigationSuite, MShape, MTooltip, MTransition, useTheme, useWindowSizeClass } from '@m3ui-vue/m3ui-vue'
import type { NavigationSuiteItem } from '@m3ui-vue/m3ui-vue'
import { MCalculator } from '@m3ui-vue/m3ui-vue/math'
import type { CalculatorEntry } from '@m3ui-vue/m3ui-vue/math'
import { exampleSource } from '@/examples/registry'
import { useStudy } from './useStudy'
import TodayView from './views/TodayView.vue'
import LessonsView from './views/LessonsView.vue'
import PracticeView from './views/PracticeView.vue'
import CardsView from './views/CardsView.vue'
import ElementsView from './views/ElementsView.vue'

type View = 'today' | 'lessons' | 'practice' | 'cards' | 'elements'
const router = useRouter()
const { theme, cycle } = useTheme()
const themeIcon = computed(() => ({ light: 'light_mode', dark: 'dark_mode', system: 'brightness_auto' })[theme.value])
const { widthClass } = useWindowSizeClass()
const wide = computed(() => widthClass.value === 'expanded')
const study = useStudy()

const view = ref<View>((sessionStorage.getItem('margin-view') as View) || 'today')
watch(view, (v) => sessionStorage.setItem('margin-view', v))
const current = computed({ get: () => view.value, set: (v: string | number) => { view.value = v as View } })
const items = computed<NavigationSuiteItem[]>(() => [
  { value: 'today', label: 'Today', icon: 'wb_sunny' },
  { value: 'lessons', label: 'Lessons', icon: 'menu_book' },
  { value: 'practice', label: 'Practice', icon: 'architecture' },
  { value: 'cards', label: 'Cards', icon: 'style', badge: study.dueCount.value || undefined },
  { value: 'elements', label: 'Elements', icon: 'science' },
])
const views = { today: TodayView, lessons: LessonsView, practice: PracticeView, cards: CardsView, elements: ElementsView }
const titles: Record<View, string> = { today: 'Today', lessons: 'Lessons', practice: 'Practice', cards: 'Flashcards', elements: 'Periodic table' }

// The lesson a Today card opens
const openLesson = ref<string | null>(null)
function go(target: View, lesson?: string) {
  if (lesson) openLesson.value = lesson
  view.value = target
}

// ── Calculator: docked on wide screens, a sheet on phones; its history and angle mode survive closing it ──
const calcOpen = ref(localStorage.getItem('margin-calc') === '1')
watch(calcOpen, (v) => localStorage.setItem('margin-calc', v ? '1' : '0'))
const history = ref<CalculatorEntry[]>([])
const angle = ref<'deg' | 'rad'>('deg')

// Fraunces, a soft serif, for the notebook's headings. Fonts are the app's business, not the library's
const FONT_ID = 'margin-font'
onMounted(() => {
  if (document.getElementById(FONT_ID)) return
  const link = document.createElement('link')
  link.id = FONT_ID
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT@9..144,400..700,50&display=swap'
  document.head.appendChild(link)
})

const openSource = () => window.open(exampleSource('tutor'), '_blank', 'noopener')
</script>

<template>
  <MNavigationSuite v-model="current" :items="items" class="margin h-dvh">
    <div class="flex h-full min-h-0">
      <div class="flex min-w-0 flex-1 flex-col overflow-y-auto bg-surface">
        <header class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-1 bg-surface/90 px-3 backdrop-blur sm:px-6">
          <span class="relative me-2 grid size-10 shrink-0 place-items-center text-on-primary-container">
            <MShape shape="Clover4Leaf" class="absolute inset-0 text-primary-container" />
            <span class="material-symbols-outlined relative text-[22px]" aria-hidden="true">edit_note</span>
          </span>
          <div class="min-w-0">
            <div class="truncate text-label-medium text-on-surface-variant">Margin · Grade 11 notebook</div>
            <h1 class="margin-serif truncate text-title-large text-on-surface">{{ titles[view] }}</h1>
          </div>
          <span class="flex-1" />
          <MTooltip :text="calcOpen ? 'Hide calculator' : 'Calculator'" placement="bottom">
            <MIconButton icon="calculate" :checked="calcOpen" :label="calcOpen ? 'Hide calculator' : 'Calculator'" @update:checked="calcOpen = !calcOpen" />
          </MTooltip>
          <MTooltip :text="`Theme: ${theme}`" placement="bottom"><MIconButton :icon="themeIcon" :label="`Theme: ${theme}`" @click="cycle" /></MTooltip>
          <MTooltip text="Back to the docs" placement="bottom"><MIconButton icon="menu_book" label="Back to the docs" @click="router.push('/examples')" /></MTooltip>
          <MTooltip text="View source on GitHub" placement="bottom"><MIconButton icon="code" label="View source on GitHub" @click="openSource" /></MTooltip>
        </header>

        <main class="mx-auto w-full max-w-6xl flex-1 px-3 pb-10 sm:px-6">
          <MTransition type="fade-through">
            <component :is="views[view]" :key="view" v-model:lesson="openLesson" :wide="wide" @go="go" />
          </MTransition>
        </main>
      </div>

      <aside v-if="wide && calcOpen" class="flex w-[340px] shrink-0 flex-col gap-3 overflow-y-auto border-s border-outline-variant bg-surface-container-low p-4">
        <div class="flex items-center justify-between">
          <h2 class="text-title-medium">Calculator</h2>
          <MIconButton icon="close" label="Hide calculator" @click="calcOpen = false" />
        </div>
        <MCalculator v-model:history="history" v-model:angle="angle" />
      </aside>
    </div>
  </MNavigationSuite>

  <MBottomSheet v-if="!wide" v-model="calcOpen" title="Calculator">
    <div class="px-4 pb-4">
      <MCalculator v-model:history="history" v-model:angle="angle" :show-history="false" />
    </div>
  </MBottomSheet>
</template>

<style>
.margin-serif {
  font-family: 'Fraunces', Georgia, 'Times New Roman', serif;
  font-variation-settings: 'SOFT' 50, 'WONK' 0;
}
/* Ruled paper behind the lesson text, like a notebook page */
.margin-ruled {
  background-image: repeating-linear-gradient(to bottom, transparent 0 31px, color-mix(in srgb, var(--color-primary) 10%, transparent) 31px 32px);
  background-position: 0 14px;
}
</style>
