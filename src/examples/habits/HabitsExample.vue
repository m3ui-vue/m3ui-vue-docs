<script setup lang="ts">
/*
 * Habits example (Pulse): a habit and fitness tracker in Material 3 Expressive, built only with m3ui-vue. Phone
 * first: an MScaffold with a short navigation bar and an FAB menu; a navigation rail on wide screens.
 * - views/TodayView.vue      greeting, the activity rings (wavy MGauge), today's habits (MSwipeActions rows)
 * - views/MoveView.vue       pick a workout from big shape buttons, log it or run it live
 * - views/StatsView.vue      streak, goals met, the rings day by day, each habit's rate, a year heatmap
 * - components/HabitDetail   a habit opened with MContainerTransform: streak, today's count, history, settings
 * - useHabits.ts             habits and activity, saved in localStorage, with made-up history on the first visit
 */
import { computed, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  MBottomSheet, MButton, MButtonGroup, MContainerTransform, MFabMenu, MIconButton, MNavigationRail, MScaffold, MShape,
  MShortNavigationBar, MSlider, MTextField, MTooltip, MTransition, useContainerTransform, useTheme, useWindowSizeClass,
} from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, FabMenuItem, NavRailItem, ShapeName, ShortNavBarItem } from '@m3ui-vue/m3ui-vue'
import { exampleSource } from '@/examples/registry'
import { habitIcons, habitShapes, type Habit, type HabitColor } from './data'
import { tones } from './tones'
import { useHabits } from './useHabits'
import { SNACKBAR } from './snackbar'
import TodayView from './views/TodayView.vue'
import MoveView from './views/MoveView.vue'
import StatsView from './views/StatsView.vue'
import HabitDetail from './components/HabitDetail.vue'

type Tab = 'today' | 'move' | 'stats'
const router = useRouter()
const { theme, cycle } = useTheme()
const themeIcon = computed(() => ({ light: 'light_mode', dark: 'dark_mode', system: 'brightness_auto' })[theme.value])
const { widthClass } = useWindowSizeClass()
const wide = computed(() => widthClass.value !== 'compact')

const habitsState = useHabits()
const { habits, allDone, addHabit, removeHabit, addActivity, log } = habitsState

const tab = ref<Tab>((sessionStorage.getItem('pulse-tab') as Tab) || 'today')
watch(tab, (t) => sessionStorage.setItem('pulse-tab', t))
const order: Tab[] = ['today', 'move', 'stats']
const back = ref(false)
watch(tab, (t, before) => { back.value = order.indexOf(t) < order.indexOf(before) })
const items = computed<(ShortNavBarItem & NavRailItem)[]>(() => [
  { value: 'today', label: 'Today', icon: 'today', badgeDot: !allDone.value || undefined },
  { value: 'move', label: 'Move', icon: 'directions_run' },
  { value: 'stats', label: 'Stats', icon: 'insights' },
])
const current = computed({ get: () => tab.value, set: (v: string | number) => { tab.value = v as Tab } })

// ── Snackbars, for every view ──
const scaffold = ref<InstanceType<typeof MScaffold>>()
const snackbar = (message: string, options?: Parameters<NonNullable<typeof scaffold.value>['showSnackbar']>[1]) =>
  scaffold.value?.showSnackbar(message, options) ?? Promise.resolve('dismissed' as const)
provide(SNACKBAR, snackbar)

// ── A habit, opened ──
const detail = useContainerTransform<Habit>()
function deleteHabit(h: Habit, close: () => void) {
  close()
  const restore = removeHabit(h)
  snackbar(`${h.name} deleted`, { actionLabel: 'Undo' }).then((r) => { if (r === 'action') restore() })
}

// ── FAB menu ──
const fabOpen = ref(false)
const fabItems = computed<FabMenuItem[]>(() => {
  const water = habits.value.find((h) => h.icon === 'water_drop')
  return [
    { icon: 'add_task', label: 'New habit', onClick: () => { sheet.value = true } },
    { icon: 'directions_run', label: 'Log a workout', onClick: () => { tab.value = 'move' } },
    ...(water ? [{ icon: 'water_drop', label: 'A glass of water', onClick: () => { log(water); snackbar('One more glass') } }] : []),
  ]
})

// ── New habit ──
const sheet = ref(false)
const name = ref('')
const icon = ref(habitIcons[0]!)
const shape = ref<ShapeName>(habitShapes[0]!)
const color = ref<HabitColor>('primary')
const goal = ref(1)
const colors: ButtonGroupOption<HabitColor>[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'tertiary', label: 'Tertiary' },
]
watch(sheet, (open) => {
  if (!open) return
  name.value = ''
  icon.value = habitIcons[habits.value.length % habitIcons.length]!
  shape.value = habitShapes[habits.value.length % habitShapes.length]!
  goal.value = 1
})
function create() {
  if (!name.value.trim()) return
  addHabit({ name: name.value.trim(), icon: icon.value, shape: shape.value, color: color.value, goal: goal.value, unit: ['time', 'times'], step: 1, reminder: false })
  sheet.value = false
  tab.value = 'today'
  snackbar(`${name.value.trim()} added`)
}

// Steps trickle in while the app is open, as if you were walking around
let walker: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  walker = setInterval(() => {
    const steps = Math.floor(Math.random() * 18)
    if (steps) addActivity({ steps, move: Math.round(steps * 0.04) })
  }, 2500)
})
onBeforeUnmount(() => clearInterval(walker))

// Roboto Flex, a variable sans with wide and heavy cuts, for the big numbers. Fonts are the app's business
const FONT_ID = 'pulse-font'
onMounted(() => {
  if (document.getElementById(FONT_ID)) return
  const link = document.createElement('link')
  link.id = FONT_ID
  link.rel = 'stylesheet'
  link.href = 'https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&display=swap'
  document.head.appendChild(link)
})
const openSource = () => window.open(exampleSource('habits'), '_blank', 'noopener')
</script>

<template>
  <div class="pulse flex h-dvh bg-surface text-on-surface">
    <MNavigationRail v-if="wide" v-model="current" :items="items" alignment="center" class="shrink-0">
      <template #fab>
        <MFabMenu v-model="fabOpen" icon="add" :items="fabItems" color="tertiary" direction="down" align="start" aria-label="Create" />
      </template>
    </MNavigationRail>

    <MScaffold ref="scaffold" class="min-w-0 flex-1" fab-position="end">
      <template #topBar>
        <header class="flex h-20 shrink-0 items-center gap-1 px-4 sm:px-6">
          <span class="relative me-2 grid h-11 w-11 place-items-center text-on-primary">
            <MShape shape="Heart" class="pulse-beat absolute inset-0 text-primary" />
            <span class="material-symbols-outlined relative text-[22px]" aria-hidden="true">ecg_heart</span>
          </span>
          <h1 class="pulse-display pulse-wide text-headline-large font-semibold text-on-surface">Pulse</h1>
          <span class="flex-1" />
          <MTooltip :text="`Theme: ${theme}`" placement="bottom"><MIconButton :icon="themeIcon" :label="`Theme: ${theme}`" @click="cycle" /></MTooltip>
          <MTooltip text="Back to the docs" placement="bottom"><MIconButton icon="menu_book" label="Back to the docs" @click="router.push('/examples')" /></MTooltip>
          <MTooltip text="View source on GitHub" placement="bottom"><MIconButton icon="code" label="View source on GitHub" @click="openSource" /></MTooltip>
        </header>
      </template>

      <MTransition type="shared-axis" :reverse="back">
        <TodayView v-if="tab === 'today'" key="today" :wide="wide" :detail="detail" />
        <MoveView v-else-if="tab === 'move'" key="move" :wide="wide" @done="tab = 'today'" />
        <StatsView v-else key="stats" :wide="wide" />
      </MTransition>

      <template v-if="!wide" #bottomBar>
        <MShortNavigationBar v-model="current" :items="items" fill-selected />
      </template>
      <template v-if="!wide && tab === 'today'" #fab>
        <MFabMenu v-model="fabOpen" icon="add" :items="fabItems" color="tertiary" size="medium" aria-label="Create" />
      </template>
    </MScaffold>

    <MContainerTransform :controller="detail" :mode="wide ? 'dialog' : 'fullscreen'" max-width="640px" label="Habit" class="pulse-detail">
      <template #expanded="{ close, item }">
        <HabitDetail v-if="item" :habit="item" @close="close" @delete="deleteHabit(item, close)" />
      </template>
    </MContainerTransform>

    <MBottomSheet v-model="sheet" title="New habit">
      <form class="flex flex-col gap-5 px-4 pb-6" @submit.prevent="create">
        <div class="flex items-center gap-4">
          <span class="relative grid size-20 shrink-0 place-items-center" :class="tones[color].onSoft">
            <MShape :shape="shape" class="absolute inset-0" :class="tones[color].soft" />
            <span class="material-symbols-outlined relative text-[36px]" aria-hidden="true">{{ icon }}</span>
          </span>
          <MTextField v-model="name" label="Name" placeholder="Walk the dog" class="flex-1" />
        </div>
        <div>
          <p class="mb-2 text-label-large text-on-surface-variant">Shape</p>
          <div class="flex flex-wrap gap-2">
            <button
              v-for="s in habitShapes"
              :key="s"
              type="button"
              class="relative grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-secondary"
              :aria-pressed="shape === s"
              :aria-label="s"
              @click="shape = s"
            >
              <MShape :shape="s" class="size-9 transition-colors" :class="shape === s ? tones[color].strong : 'text-outline-variant'" />
            </button>
          </div>
        </div>
        <div>
          <p class="mb-2 text-label-large text-on-surface-variant">Icon</p>
          <div class="flex flex-wrap gap-1">
            <MIconButton
              v-for="i in habitIcons"
              :key="i"
              :icon="i"
              :label="i.replace(/_/g, ' ')"
              :variant="icon === i ? 'filled' : 'standard'"
              :color="color"
              @click="icon = i"
            />
          </div>
        </div>
        <MButtonGroup v-model="color" :options="colors" variant="connected" selection-required />
        <MSlider v-model="goal" :min="1" :max="12" label="Times a day" show-value />
        <MButton type="submit" size="md" icon="add_task" :disabled="!name.trim()">Add habit</MButton>
      </form>
    </MBottomSheet>
  </div>
</template>

<style>
.pulse-display {
  font-family: 'Roboto Flex', var(--font-sans);
  font-optical-sizing: auto;
}
.pulse-wide {
  font-variation-settings: 'wdth' 125;
}
.pulse-filled {
  font-variation-settings: 'FILL' 1;
}
/* Shapes that turn: the streak's, a live workout's */
.pulse-spin {
  animation: pulse-spin 30s linear infinite;
  animation-play-state: paused;
}
.pulse-spin-on {
  animation-play-state: running;
}
@keyframes pulse-spin {
  to { transform: rotate(360deg); }
}
/* The logo's heart, and the rings' center, beat slowly */
.pulse-beat {
  animation: pulse-beat 1.6s cubic-bezier(0.34, 1.56, 0.64, 1) infinite;
}
@keyframes pulse-beat {
  0%, 60%, 100% { transform: scale(1); }
  20% { transform: scale(1.1); }
  40% { transform: scale(0.97); }
}
.pulse-row {
  --m3-swipe-actions-content-bg: transparent;
}
.pulse-list-enter-active,
.pulse-list-leave-active {
  transition: opacity 250ms ease, transform 400ms cubic-bezier(0.2, 0, 0, 1);
}
.pulse-list-enter-from,
.pulse-list-leave-to {
  opacity: 0;
  transform: scale(0.94);
}
.pulse-list-move {
  transition: transform 400ms cubic-bezier(0.2, 0, 0, 1);
}
@media (prefers-reduced-motion: reduce) {
  .pulse-spin,
  .pulse-beat {
    animation: none;
  }
}
</style>
