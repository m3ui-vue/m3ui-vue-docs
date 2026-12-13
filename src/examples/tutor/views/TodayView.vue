<script setup lang="ts">
import { computed } from 'vue'
import { MAnimatedNumber, MButton, MCalendarHeatmap, MCard, MCircleProgressBar, MIcon, MShape, MSparkline } from '@m3ui-vue/m3ui-vue'
import { decks, lessons } from '../data'
import { useStudy } from '../useStudy'

defineProps<{ wide?: boolean; lesson?: string | null }>()
const emit = defineEmits<{ go: [view: 'today' | 'lessons' | 'practice' | 'cards' | 'elements', lesson?: string] }>()

const study = useStudy()
const s = study.state
const nextLesson = computed(() => lessons.find((l) => !s.lessons.includes(l.id)) ?? null)
const rings = computed(() => [
  { label: 'Lessons', value: study.progress.value.lessons, color: 'primary', detail: `${s.lessons.length} of ${lessons.length}` },
  { label: 'Practice', value: study.progress.value.exercises, color: 'tertiary', detail: `${s.exercises.length} of 2` },
  { label: 'Cards learned', value: study.progress.value.cards, color: 'secondary', detail: `${s.reviews} reviews` },
])
const week = computed(() => study.weekMinutes.value)
const weekTotal = computed(() => week.value.reduce((a, b) => a + b, 0))
const hour = new Date().getHours()
const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
const TONES = { primary: 'bg-primary-container text-on-primary-container', secondary: 'bg-secondary-container text-on-secondary-container', tertiary: 'bg-tertiary-container text-on-tertiary-container' }
const dueByDeck = computed(() => decks.map((d) => ({ ...d, due: d.cards.filter((c) => study.isDue(c.id)).length })))
</script>

<template>
  <div class="flex flex-col gap-6 pt-2">
    <!-- Hero: greeting, streak, what's next -->
    <section class="relative overflow-hidden rounded-[32px] bg-primary-container p-6 text-on-primary-container sm:p-8">
      <MShape shape="Sunny" class="pointer-events-none absolute -end-10 -top-12 size-56 text-primary opacity-15" />
      <div class="relative flex flex-wrap items-end gap-6">
        <div class="min-w-0 flex-1">
          <p class="text-label-large opacity-80">{{ greeting }}</p>
          <h2 class="margin-serif mt-1 text-display-small">Ready for today’s page?</h2>
          <p class="mt-2 max-w-xl text-body-large opacity-90">
            {{ study.dueCount.value ? `${study.dueCount.value} cards are due for review` : 'No cards due right now' }}{{ nextLesson ? `, and “${nextLesson.title}” is next.` : '. Every lesson is done!' }}
          </p>
          <div class="mt-4 flex flex-wrap gap-2">
            <MButton v-if="nextLesson" icon="play_arrow" @click="emit('go', 'lessons', nextLesson.id)">Continue: {{ nextLesson.title }}</MButton>
            <MButton variant="tonal" icon="style" :disabled="!study.dueCount.value" @click="emit('go', 'cards')">Review cards</MButton>
          </div>
        </div>
        <div class="flex items-center gap-3 rounded-3xl bg-surface/60 px-5 py-3">
          <MIcon name="local_fire_department" :size="36" class="text-tertiary" filled />
          <div>
            <div class="text-display-small leading-none"><MAnimatedNumber :value="study.streak.value" /></div>
            <div class="text-label-medium opacity-80">day streak</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Progress rings -->
    <section class="grid gap-4 sm:grid-cols-3">
      <MCard v-for="r in rings" :key="r.label" variant="filled" class="flex items-center gap-4 p-5">
        <div class="relative grid place-items-center">
          <MCircleProgressBar :value="r.value * 100" :color="r.color" :size="72" :thickness="6" hide-label :label="r.label" />
          <span class="absolute text-title-medium tabular-nums">{{ Math.round(r.value * 100) }}%</span>
        </div>
        <div>
          <div class="text-title-medium">{{ r.label }}</div>
          <div class="text-body-medium text-on-surface-variant">{{ r.detail }}</div>
        </div>
      </MCard>
    </section>

    <div class="grid gap-4 lg:grid-cols-[1fr_20rem]">
      <!-- Study time -->
      <MCard variant="outlined" class="flex min-w-0 flex-col gap-4 p-5">
        <div class="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 class="text-title-medium">Study time</h3>
            <p class="text-body-medium text-on-surface-variant">{{ weekTotal }} minutes in the last 7 days</p>
          </div>
          <MSparkline :data="week" type="bar" class="h-12 w-40" label="Minutes per day this week" />
        </div>
        <div class="overflow-x-auto">
          <MCalendarHeatmap :data="s.days" :weeks="26" color="primary" label="Minutes studied per day" :format-tooltip="(c) => `${c.value} min · ${c.date}`" />
        </div>
      </MCard>

      <!-- Decks -->
      <MCard variant="outlined" class="flex flex-col gap-2 p-5">
        <h3 class="text-title-medium">Decks</h3>
        <button
          v-for="d in dueByDeck"
          :key="d.id"
          type="button"
          class="flex items-center gap-3 rounded-2xl p-2 text-start hover:bg-on-surface/8 focus-visible:outline-3 focus-visible:outline-secondary"
          @click="emit('go', 'cards')"
        >
          <span class="grid size-10 place-items-center rounded-xl" :class="TONES[d.color]">
            <MIcon :name="d.icon" />
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-body-large">{{ d.title }}</span>
            <span class="block text-body-small text-on-surface-variant">{{ d.cards.length }} cards</span>
          </span>
          <span v-if="d.due" class="rounded-full bg-error px-2 py-0.5 text-label-small text-on-error">{{ d.due }} due</span>
          <MIcon v-else name="check_circle" class="text-success" />
        </button>
      </MCard>
    </div>

    <!-- Lessons strip -->
    <section>
      <h3 class="mb-3 text-title-medium">Unit plan</h3>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MCard
          v-for="l in lessons"
          :key="l.id"
          variant="elevated"
          clickable
          class="flex flex-col gap-2 p-4"
          @click="emit('go', 'lessons', l.id)"
        >
          <div class="flex items-center justify-between">
            <span class="text-label-medium text-primary">{{ l.unit }}</span>
            <MIcon :name="s.lessons.includes(l.id) ? 'task_alt' : l.icon" :class="s.lessons.includes(l.id) ? 'text-success' : 'text-on-surface-variant'" />
          </div>
          <div class="margin-serif text-title-large">{{ l.title }}</div>
          <div class="text-body-small text-on-surface-variant">{{ l.minutes }} min</div>
        </MCard>
      </div>
    </section>
  </div>
</template>
