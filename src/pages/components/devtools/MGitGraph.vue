<script setup lang="ts">
import { computed, ref } from 'vue'
import { MGitGraph, MCard, MChip, MIcon, MButton, gitGraphLayout } from '@m3ui-vue/m3ui-vue'
import type { GitCommit } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import { makeHistory } from '@/components/demos/devtoolsSamples'

// Demo 1: a long history with a details pane
const history = makeHistory(2000)
const byHash = new Map(history.map((c) => [c.hash, c]))
const selected = ref<string | null>(history[0]!.hash)
const graph = ref<InstanceType<typeof MGitGraph>>()
const current = computed(() => (selected.value ? byHash.get(selected.value) : undefined))
const opened = ref('')
function jump(hash: string) {
  selected.value = hash
  graph.value?.scrollToCommit(hash)
}
const fullDate = (c: GitCommit) => new Date(c.date as number).toLocaleString('en', { dateStyle: 'full', timeStyle: 'short' })

// Demo 2: conventional commits in the message slot, relative dates, a narrow column
const recent = makeHistory(60, 21)
const recentSelected = ref<string | null>(null)
const TYPE_COLORS: Record<string, string> = {
  feat: 'bg-primary-container text-on-primary-container',
  fix: 'bg-error-container text-on-error-container',
  perf: 'bg-tertiary-container text-on-tertiary-container',
}
function split(message: string) {
  const m = /^(\w+): (.*)$/.exec(message)
  return m ? { type: m[1]!, text: m[2]! } : { type: '', text: message }
}

// Demo 3: the layout on its own
const miniSeed = ref(3)
const miniLayout = computed(() => gitGraphLayout(makeHistory(24, miniSeed.value), { colors: 3 }))
const miniColors = ['var(--color-primary)', 'var(--color-tertiary)', 'var(--color-error)']

const props: PropDef[] = [
  { name: 'commits', type: 'GitCommit[]', description: '{ hash, parents?, message, author?, date?, refs? }, newest first in topological order (git log --topo-order). refs are GitRef { name, type?: head | branch | remote | tag } or plain names (branches)' },
  { name: 'modelValue (v-model)', type: 'string | null', default: 'null', description: 'The selected commit\'s hash' },
  { name: 'rowHeight', type: 'number', default: '36', description: 'Height of a row in px' },
  { name: 'laneWidth', type: 'number', default: '16', description: 'Width of a lane in px' },
  { name: 'laneColors', type: 'string[]', default: 'primary, tertiary, error, success, secondary, warning, info, outline', description: 'Branch colors, cycled (CSS colors)' },
  { name: 'hashLength', type: 'number', default: '7', description: 'Characters of the hash shown' },
  { name: 'dateFormat', type: "Intl.DateTimeFormatOptions | 'relative' | (date) => string", default: '{ year, month: short, day }', description: 'How dates are written, in the app\'s language' },
  { name: 'showAuthor / showDate / showHash', type: 'boolean', default: 'true', description: 'Columns; they also drop out as the component narrows (hash first, then author, then date)' },
  { name: 'overscan', type: 'number', default: '8', description: 'Rows rendered beyond each edge of the view' },
  { name: 'label', type: 'string', default: "locale 'Commit history'", description: 'Accessible name of the list' },
]
const slots: SlotDef[] = [
  { name: 'message', description: 'A row\'s message instead of its first line', scope: '{ commit, selected }' },
  { name: 'empty', description: 'Shown without commits' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | null', description: 'The selection changed' },
  { name: 'select', payload: 'GitCommit', description: 'A commit was selected (click or keys)' },
  { name: 'activate', payload: 'GitCommit', description: 'Double click or Enter on a commit' },
  { name: 'refClick', payload: '(ref: GitRef, commit)', description: 'A ref chip was clicked' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MGitGraph</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A commit history drawn like a Git client's: every commit on its lane, branches forking and merging as curves in
        the theme's accent colors, refs as chips (the checked-out branch, branches, remote branches, tags), then the
        message, author, date and short hash. Only the rows on screen render, so a history of tens of thousands of commits
        scrolls smoothly, and the lane layout is the exported <code>gitGraphLayout()</code>, a pure function you can use
        for your own drawing. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A repository's history"
      description="2,000 commits. Click a commit or move with ↑/↓, Page Up/Down, Home/End; Enter or a double click activates it. The details pane links to the parents: following one scrolls the graph to it. Narrow the window to see the columns drop out."
      flush
      :code="`<div class=&quot;flex h-[520px]&quot;>
  <MGitGraph ref=&quot;graph&quot; v-model=&quot;selected&quot; :commits=&quot;history&quot; class=&quot;min-w-0 flex-1&quot; @activate=&quot;(c) => (opened = c.hash)&quot; />
  <aside v-if=&quot;current&quot; class=&quot;w-72 border-s border-outline-variant p-4&quot;>
    <p class=&quot;text-title-medium&quot;>{{ current.message }}</p>
    <p class=&quot;text-body-small&quot;>{{ current.author }}</p>
    <MChip v-for=&quot;p in current.parents&quot; :key=&quot;p&quot; :label=&quot;p.slice(0, 7)&quot; icon=&quot;commit&quot; @click=&quot;jump(p)&quot; />
  </aside>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MGitGraph, MChip } from '@m3ui-vue/m3ui-vue'
import type { GitCommit } from '@m3ui-vue/m3ui-vue'

// From your API, e.g. git log --topo-order --format='%H %P%x09%an%x09%at%x09%D%x09%s'
const history: GitCommit[] = await fetchHistory()
const selected = ref<string | null>(history[0].hash)
const current = computed(() => history.find((c) => c.hash === selected.value))
const graph = ref()
function jump(hash: string) {
  selected.value = hash
  graph.value.scrollToCommit(hash)
}`"
    >
      <div class="flex h-[520px] w-full">
        <MGitGraph ref="graph" v-model="selected" :commits="history" class="min-w-0 flex-1" @activate="(c) => (opened = c.hash)" />
        <aside v-if="current" class="hidden w-72 shrink-0 flex-col gap-3 overflow-auto border-s border-outline-variant bg-surface-container-low p-4 md:flex">
          <p class="text-title-medium">{{ current.message }}</p>
          <div class="flex items-center gap-2 text-body-medium text-on-surface-variant">
            <MIcon name="person" :size="18" /> {{ current.author }}
          </div>
          <div class="flex items-center gap-2 text-body-medium text-on-surface-variant">
            <MIcon name="schedule" :size="18" /> {{ fullDate(current) }}
          </div>
          <code class="break-all rounded-sm bg-surface-container-highest px-2 py-1 font-mono text-body-small">{{ current.hash }}</code>
          <div>
            <p class="mb-1 text-label-large text-on-surface-variant">{{ (current.parents?.length ?? 0) > 1 ? 'Parents (merge)' : 'Parent' }}</p>
            <div class="flex flex-wrap gap-2">
              <MChip v-for="p in current.parents" :key="p" :label="p.slice(0, 7)" icon="commit" @click="jump(p)" />
              <span v-if="!current.parents?.length" class="text-body-small text-on-surface-variant">Root commit</span>
            </div>
          </div>
          <p v-if="opened === current.hash" class="rounded-md bg-secondary-container px-3 py-2 text-body-small text-on-secondary-container">
            Activated: open the diff of {{ current.hash.slice(0, 7) }} here.
          </p>
        </aside>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Conventional commits, relative dates"
      description="The message slot turns feat:, fix: and perf: prefixes into small labels; dateFormat=&quot;relative&quot; writes dates as “3 days ago” (Intl.RelativeTimeFormat, in the app's language). In a column this narrow only the date column stays."
      :code="`<MGitGraph v-model=&quot;selected&quot; :commits=&quot;recent&quot; date-format=&quot;relative&quot; :row-height=&quot;40&quot; class=&quot;h-96 w-full max-w-md&quot;>
  <template #message=&quot;{ commit }&quot;>
    <span v-if=&quot;split(commit.message).type&quot; class=&quot;me-1.5 rounded-sm px-1.5 py-0.5 text-label-small&quot; :class=&quot;TYPE_COLORS[split(commit.message).type] ?? 'bg-surface-container-highest'&quot;>
      {{ split(commit.message).type }}
    </span>
    {{ split(commit.message).text }}
  </template>
</MGitGraph>`"
      :script="`const TYPE_COLORS = {
  feat: 'bg-primary-container text-on-primary-container',
  fix: 'bg-error-container text-on-error-container',
  perf: 'bg-tertiary-container text-on-tertiary-container',
}
function split(message: string) {
  const m = /^(\\w+): (.*)$/.exec(message)
  return m ? { type: m[1], text: m[2] } : { type: '', text: message }
}`"
    >
      <MCard variant="outlined" class="w-full max-w-md overflow-hidden">
        <MGitGraph v-model="recentSelected" :commits="recent" date-format="relative" :row-height="40" class="h-96">
          <template #message="{ commit }">
            <span
              v-if="split(commit.message).type"
              class="me-1.5 rounded-sm px-1.5 py-0.5 text-label-small"
              :class="TYPE_COLORS[split(commit.message).type] ?? 'bg-surface-container-highest text-on-surface-variant'"
            >{{ split(commit.message).type }}</span>{{ split(commit.message).text }}
          </template>
        </MGitGraph>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Just the layout"
      description="gitGraphLayout(commits) gives each commit its lane and the line segments of its row (top: into the node, bottom: down to each parent, full: a branch passing by), plus the widest row's lane count. Here it's drawn with straight lines instead of the component's curves."
      :code="`<svg :width=&quot;layout.lanes * 14&quot; :height=&quot;layout.rows.length * 14&quot;>
  <template v-for=&quot;(row, i) in layout.rows&quot; :key=&quot;i&quot;>
    <line
      v-for=&quot;(s, k) in row.segments&quot; :key=&quot;k&quot;
      :x1=&quot;s.from * 14 + 7&quot; :y1=&quot;i * 14 + (s.part === 'bottom' ? 7 : 0)&quot;
      :x2=&quot;s.to * 14 + 7&quot; :y2=&quot;i * 14 + (s.part === 'top' ? 7 : 14)&quot;
      :stroke=&quot;colors[s.color % colors.length]&quot;
    />
  </template>
  <circle v-for=&quot;(row, i) in layout.rows&quot; :key=&quot;i&quot; :cx=&quot;row.lane * 14 + 7&quot; :cy=&quot;i * 14 + 7&quot; r=&quot;4&quot; :fill=&quot;colors[row.color % colors.length]&quot; />
</svg>`"
      :script="`import { gitGraphLayout } from '@m3ui-vue/m3ui-vue'

const layout = gitGraphLayout(commits, { colors: 3 })
const colors = ['var(--color-primary)', 'var(--color-tertiary)', 'var(--color-error)']`"
    >
      <div class="flex items-center gap-6">
        <svg :width="miniLayout.lanes * 14" :height="miniLayout.rows.length * 14" aria-hidden="true">
          <template v-for="(row, i) in miniLayout.rows" :key="i">
            <line
              v-for="(sg, k) in row.segments"
              :key="k"
              :x1="sg.from * 14 + 7"
              :y1="i * 14 + (sg.part === 'bottom' ? 7 : 0)"
              :x2="sg.to * 14 + 7"
              :y2="i * 14 + (sg.part === 'top' ? 7 : 14)"
              :stroke="miniColors[sg.color % 3]"
              stroke-width="1.5"
            />
            <circle :cx="row.lane * 14 + 7" :cy="i * 14 + 7" r="4" :fill="miniColors[row.color % 3]" />
          </template>
        </svg>
        <MButton variant="tonal" icon="refresh" @click="miniSeed++">Another history</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed</h3>
    <p class="mb-6 text-body-medium text-on-surface-variant"><code>scrollToCommit(hash, align?)</code>: scrolls a commit into view (centered by default).</p>

    <ComponentPager current="MGitGraph" />
  </div>
</template>
