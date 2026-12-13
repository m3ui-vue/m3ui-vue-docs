<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MButton, MChip, MIcon, MListItem, MSlider } from '@m3ui-vue/m3ui-vue'
import { MFunctionPlot, MProofSteps, MUnitCircle } from '@m3ui-vue/m3ui-vue/math'
import { MMath } from '@m3ui-vue/m3ui-vue/math-tex'
import { MPeriodicTable } from '@m3ui-vue/m3ui-vue/science'
import { lessons, sqrt2Proof } from '../data'
import { useStudy } from '../useStudy'

const props = defineProps<{ wide?: boolean; lesson?: string | null }>()
const emit = defineEmits<{ 'update:lesson': [string | null]; go: [view: 'practice' | 'cards'] }>()
const study = useStudy()

const openId = ref<string | null>(props.lesson ?? null)
watch(() => props.lesson, (v) => { if (v) openId.value = v })
const open = computed(() => lessons.find((l) => l.id === openId.value) ?? null)
function pick(id: string | null) {
  openId.value = id
  emit('update:lesson', id)
}
const index = computed(() => lessons.findIndex((l) => l.id === openId.value))
const done = computed(() => !!open.value && study.state.lessons.includes(open.value.id))

// ── Parabola widget ──
const a = ref(1)
const b = ref(-2)
const c = ref(-3)
const fmt = (n: number) => (Math.round(n * 100) / 100).toString()
const expr = computed(() => `${a.value}*x^2 + ${b.value}*x + ${c.value}`)
const disc = computed(() => b.value * b.value - 4 * a.value * c.value)
const vertex = computed(() => { const h = -b.value / (2 * a.value); return { h, k: a.value * h * h + b.value * h + c.value } })
const tex = computed(() => `f(x) = ${a.value === 1 ? '' : a.value === -1 ? '-' : a.value}x^2 ${b.value < 0 ? '-' : '+'} ${Math.abs(b.value)}x ${c.value < 0 ? '-' : '+'} ${Math.abs(c.value)}`)

// ── Unit circle widget ──
const angle = ref(30)
</script>

<template>
  <div class="grid gap-4 pt-2" :class="wide || !open ? 'lg:grid-cols-[18rem_1fr]' : ''">
    <!-- Lesson list (on phones only while no lesson is open) -->
    <nav v-if="wide || !open" class="flex flex-col gap-1 self-start rounded-3xl bg-surface-container-low p-2" aria-label="Lessons">
      <MListItem
        v-for="l in lessons"
        :key="l.id"
        :title="l.title"
        :subtitle="`${l.unit} · ${l.minutes} min`"
        :icon="study.state.lessons.includes(l.id) ? 'task_alt' : l.icon"
        :active="openId === l.id"
        clickable
        class="rounded-2xl"
        @click="pick(l.id)"
      />
    </nav>

    <article v-if="open" :key="open.id" class="min-w-0 rounded-[28px] bg-surface-container-lowest p-5 shadow-elevation-1 sm:p-8">
      <div class="mb-4 flex items-center gap-2">
        <MButton v-if="!wide" variant="text" icon="arrow_back" @click="pick(null)">Lessons</MButton>
        <MChip type="assist" icon="schedule">{{ open.minutes }} min</MChip>
        <MChip type="assist">{{ open.unit }}</MChip>
      </div>
      <h2 class="margin-serif mb-6 text-display-small">{{ open.title }}</h2>

      <div class="margin-ruled flex flex-col gap-5 text-body-large leading-8">
        <template v-for="(blk, i) in open.blocks" :key="i">
          <p v-if="blk.kind === 'p'">{{ blk.text }}</p>

          <figure v-else-if="blk.kind === 'tex'" class="rounded-2xl bg-surface-container-low px-4 py-3 text-center">
            <MMath :tex="blk.tex" display />
            <figcaption v-if="blk.caption" class="text-label-medium text-on-surface-variant">{{ blk.caption }}</figcaption>
          </figure>

          <p v-else-if="blk.kind === 'tip'" class="flex gap-3 rounded-2xl bg-tertiary-container px-4 py-3 text-body-medium leading-6 text-on-tertiary-container">
            <MIcon name="lightbulb" class="shrink-0" />{{ blk.text }}
          </p>

          <!-- Interactive pieces -->
          <div v-else-if="blk.widget === 'parabola'" class="grid gap-4 rounded-3xl border border-outline-variant p-4 md:grid-cols-[1fr_15rem]">
            <MFunctionPlot
              :functions="[{ fn: expr, label: 'f(x)' }]"
              :points="[{ x: vertex.h, y: vertex.k, label: 'vertex' }]"
              :default-viewport="{ xMin: -6, xMax: 6, yMin: -8, yMax: 8 }"
              :equal-axes="false"
              key-points
              class="h-72"
            />
            <div class="flex flex-col gap-3">
              <MMath :tex="tex" />
              <MSlider v-model="a" :min="-3" :max="3" :step="0.5" label="a" show-value />
              <MSlider v-model="b" :min="-6" :max="6" :step="1" label="b" show-value />
              <MSlider v-model="c" :min="-6" :max="6" :step="1" label="c" show-value />
              <div class="text-body-medium leading-6">
                Vertex ({{ fmt(vertex.h) }}, {{ fmt(vertex.k) }})<br />
                b² − 4ac = {{ fmt(disc) }}: <strong>{{ a === 0 ? 'not a parabola' : disc > 0 ? 'two roots' : disc === 0 ? 'one root' : 'no real roots' }}</strong>
              </div>
            </div>
          </div>

          <div v-else-if="blk.widget === 'unit-circle'" class="flex flex-wrap items-center justify-center gap-6 rounded-3xl border border-outline-variant p-4">
            <MUnitCircle v-model="angle" :projections="['sin', 'cos', 'tan']" :size="300" />
            <div class="text-body-medium leading-7">
              <div>θ = {{ angle }}°</div>
              <MMath :tex="`\\sin^2 ${angle}^\\circ + \\cos^2 ${angle}^\\circ = ${fmt(Math.sin((angle * Math.PI) / 180) ** 2)} + ${fmt(Math.cos((angle * Math.PI) / 180) ** 2)} = 1`" />
            </div>
          </div>

          <div v-else-if="blk.widget === 'proof'" class="rounded-3xl border border-outline-variant p-4">
            <MProofSteps :steps="sqrt2Proof" stepwise>
              <template #expr="{ step }"><MMath v-if="step.tex" :tex="step.tex" /></template>
            </MProofSteps>
          </div>

          <div v-else-if="blk.widget === 'periodic'" class="rounded-3xl border border-outline-variant p-3">
            <MPeriodicTable :details="false" :cell-size="38" />
          </div>
        </template>
      </div>

      <div class="mt-8 flex flex-wrap items-center gap-2 border-t border-outline-variant pt-5">
        <MButton v-if="!done" icon="task_alt" @click="study.finishLesson(open.id)">Mark as done</MButton>
        <span v-else class="flex items-center gap-2 text-label-large text-success"><MIcon name="task_alt" /> Done</span>
        <span class="flex-1" />
        <MButton v-if="index > 0" variant="text" icon="chevron_left" @click="pick(lessons[index - 1]!.id)">Previous</MButton>
        <MButton v-if="index < lessons.length - 1" variant="tonal" icon="chevron_right" icon-pos="trailing" @click="pick(lessons[index + 1]!.id)">Next lesson</MButton>
        <MButton v-else variant="tonal" icon="architecture" @click="emit('go', 'practice')">Practice</MButton>
      </div>
    </article>

    <div v-else-if="wide" class="grid place-items-center rounded-[28px] bg-surface-container-low p-10 text-center text-on-surface-variant">
      <div>
        <MIcon name="menu_book" :size="48" />
        <p class="mt-2 text-body-large">Pick a lesson to open it.</p>
      </div>
    </div>
  </div>
</template>
