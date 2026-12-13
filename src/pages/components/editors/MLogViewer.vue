<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MButton, MLogViewer, type LogLevel, type LogLine } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import EditorVariantPicker from '@/components/demos/EditorVariantPicker.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const E = '\x1b['

// ── A live service log ────────────────────────────────────────────────────────────────────────────────────
const liveLines = ref<LogLine[]>([])
const sources = ['api', 'auth', 'billing', 'worker', 'cache']
const templates: [LogLevel, string, (() => unknown)?][] = [
  ['info', 'GET /v1/orders 200 in 42ms', () => ({ userId: 'u_8812', items: 3 })],
  ['debug', 'cache hit orders:page:1'],
  ['info', 'job sync-invoices finished in 1.8s', () => ({ processed: 128, skipped: 4 })],
  ['warn', 'slow query (812ms) on invoices_by_customer', () => ({ sql: 'SELECT * FROM invoices WHERE customer_id = $1', rows: 5210 })],
  ['error', 'payment provider timeout after 10000ms', () => ({ provider: 'card-gateway', attempt: 2, retryIn: '30s' })],
  ['trace', 'heartbeat ok'],
  ['info', 'user u_1043 signed in', () => ({ ip: '203.0.113.24', mfa: true })],
]
let liveTimer: ReturnType<typeof setInterval> | undefined
function tick() {
  const [level, message, data] = templates[Math.floor(Math.random() * templates.length)]!
  liveLines.value.push({ time: Date.now(), level, message, source: sources[Math.floor(Math.random() * sources.length)], data: data?.() })
}

// ── Build output with ANSI colors ─────────────────────────────────────────────────────────────────────────
const build = [
  `${E}1m> vite build${E}0m`,
  `${E}36mvite v7.1.0${E}39m ${E}32mbuilding for production...${E}39m`,
  `${E}32m✓${E}39m 1284 modules transformed.`,
  `${E}2mdist/${E}22m${E}36mindex.html${E}39m                 ${E}1;2m0.46 kB${E}0m`,
  `${E}2mdist/${E}22m${E}35massets/index-4f2a.css${E}39m      ${E}1;2m38.12 kB${E}0m`,
  `${E}2mdist/${E}22m${E}36massets/index-9b1c.js${E}39m       ${E}1;33m612.40 kB${E}0m`,
  `${E}33mWARN${E}39m Some chunks are larger than 500 kB after minification.`,
  `${E}33mWARN${E}39m Consider ${E}4mbuild.rollupOptions.output.manualChunks${E}24m.`,
  `${E}31mERROR${E}39m [vite:css] ${E}1msrc/theme.css${E}22m: Unknown at rule @tailwind`,
  `${E}32m✓ built in 4.81s${E}39m`,
]

// ── Search, regex and level filters ───────────────────────────────────────────────────────────────────────
const searchLevels = ref<LogLevel[]>(['info', 'warn', 'error', 'fatal'])
const search = ref('order_\\d+ failed')
const regex = ref(true)
const searchStart = Date.UTC(2026, 11, 11, 9, 0, 0)
const searchLines: LogLine[] = Array.from({ length: 5000 }, (_, i) => {
  const roll = i % 37
  const level: LogLevel = roll === 0 ? 'error' : roll < 4 ? 'warn' : roll < 20 ? 'info' : roll < 30 ? 'debug' : 'trace'
  return {
    time: searchStart + i * 731,
    level,
    source: ['checkout', 'inventory', 'mailer'][i % 3],
    message: level === 'error' ? `order_${1000 + i} failed: card declined` : `order_${1000 + i} step ${i % 5} ok`,
  }
})

// ── Streaming with append() ───────────────────────────────────────────────────────────────────────────────
const viewer = ref<InstanceType<typeof MLogViewer>>()
const running = ref(false)
let streamTimer: ReturnType<typeof setInterval> | undefined
let n = 0
function startStream() {
  running.value = true
  streamTimer = setInterval(() => {
    n++
    viewer.value?.append({
      time: new Date(),
      level: n % 15 === 0 ? 'warn' : 'info',
      source: 'ws',
      message: n % 15 === 0 ? `reconnecting (attempt ${n / 15})` : `frame #${n}: {"type":"price","symbol":"ACME","value":${(100 + Math.sin(n / 5) * 4).toFixed(2)}}`,
    })
  }, 120)
}
function stopStream() {
  running.value = false
  clearInterval(streamTimer)
}

// ── Times, compact mode and custom colors ─────────────────────────────────────────────────────────────────
const deployLines: LogLine[] = [
  { time: '2026-12-11T08:00:00Z', level: 'info', source: 'deploy', message: `${E}32m✔${E}0m release 2.0.3 rolled out to ${E}1meu-west${E}0m` },
  { time: '2026-12-11T08:00:04Z', level: 'info', source: 'deploy', message: `${E}35m◆${E}0m canary at 10% traffic` },
  { time: '2026-12-11T08:05:10Z', level: 'warn', source: 'deploy', message: 'p99 latency +18% on canary', data: { p99: '412ms', baseline: '349ms' } },
  { time: '2026-12-11T08:09:41Z', level: 'fatal', source: 'deploy', message: `${E}1;31mrollback triggered${E}0m: error budget exhausted` },
]

onMounted(() => {
  for (let i = 0; i < 300; i++) tick()
  liveTimer = setInterval(tick, 350)
})
onBeforeUnmount(() => {
  clearInterval(liveTimer)
  stopStream()
})

// ── API ───────────────────────────────────────────────────────────────────────────────────────────────────
const logViewerProps: PropDef[] = [
  { name: 'lines', type: '(string | LogLine)[]', default: '[]', description: 'The lines: plain strings or LogLine objects. Items appended to the array (pushed in place, or a new array that keeps the old ones, even trimmed from the front) are detected and parsed alone, so pushing is cheap' },
  { name: 'maxLines', type: 'number', default: '10000', description: 'How many lines are kept; older ones drop off as new ones arrive' },
  { name: 'levels (v-model)', type: 'LogLevel[]', default: 'all six', description: 'The levels shown. Lines without a level always are' },
  { name: 'search (v-model)', type: 'string', default: "''", description: 'The search text: matches are highlighted, not filtered' },
  { name: 'regex (v-model)', type: 'boolean', default: 'false', description: 'Treats the search as a regular expression' },
  { name: 'follow (v-model)', type: 'boolean', default: 'true', description: 'Keeps the newest line in view; scrolling up pauses it and a pill counts the lines that arrive meanwhile' },
  { name: 'wrap (v-model)', type: 'boolean', default: 'false', description: 'Wraps long lines instead of scrolling sideways' },
  { name: 'showTime', type: 'boolean', default: 'true', description: 'Shows the time column' },
  { name: 'timeFormat', type: 'Intl.DateTimeFormatOptions | ((time: Date) => string)', default: 'HH:mm:ss.SSS', description: "How times are written: Intl.DateTimeFormat options (in the app's language) or a function" },
  { name: 'lineNumbers', type: 'boolean', default: 'false', description: 'Shows line numbers, counted since the first line received (so they survive trimming)' },
  { name: 'detectLevel', type: 'boolean', default: 'true', description: 'Reads the level out of plain string lines (ERROR, [WARN], level=info near the start)' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'Shows the toolbar (level filters, search, wrap, follow, copy, clear); the v-models keep working without it' },
  { name: 'label', type: 'string', description: "The list's accessible name (default: the locale's)" },
  { name: 'itemHeight', type: 'number', default: '24', description: 'Estimated line height in px before a line is measured' },
  { name: 'overscan', type: 'number', default: '10', description: 'Lines rendered beyond each edge of the view' },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look: 'standard' is the outlined viewer; 'expressive' a tonal tile with level pills in their container colors, rounded lines and a SecondaryContainer active line, toolbar toggles that morph; 'expressive-contained' puts the lines in a surface tile inside a tonal frame. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default." },
]

// The Expressive demo
const xLines: LogLine[] = [
  { time: Date.now() - 9000, level: 'info', source: 'api', message: 'Server listening on :8080' },
  { time: Date.now() - 8000, level: 'debug', source: 'db', message: 'Pool ready (10 connections)' },
  { time: Date.now() - 6000, level: 'info', source: 'api', message: 'GET /users 200 12ms', data: { userAgent: 'Firefox', ip: '10.0.0.4' } },
  { time: Date.now() - 5000, level: 'warn', source: 'cache', message: 'Miss rate above 40%' },
  { time: Date.now() - 3000, level: 'error', source: 'api', message: 'POST /orders 500 Internal Server Error', data: { orderId: 1042, reason: 'timeout' } },
  { time: Date.now() - 2000, level: 'trace', source: 'db', message: 'SELECT * FROM orders WHERE id = $1' },
  { time: Date.now() - 1000, level: 'fatal', source: 'worker', message: 'Out of memory, restarting' },
  { time: Date.now(), level: 'info', source: 'worker', message: 'Worker back up' },
]

const logViewerEvents: EventDef[] = [
  { name: 'update:levels', payload: 'LogLevel[]', description: 'The level filter changed — powers v-model:levels' },
  { name: 'update:search', payload: 'string', description: 'The search text changed — powers v-model:search' },
  { name: 'update:regex', payload: 'boolean', description: 'The regex toggle changed — powers v-model:regex' },
  { name: 'update:follow', payload: 'boolean', description: 'Following started or paused — powers v-model:follow' },
  { name: 'update:wrap', payload: 'boolean', description: 'The wrap toggle changed — powers v-model:wrap' },
  { name: 'clear', description: 'The clear button (or clear()) emptied the view' },
]

const logViewerSlots: SlotDef[] = [
  { name: 'toolbar', description: 'Extra controls at the end of the toolbar' },
  { name: 'empty', scope: '{ filtered }', description: 'Shown when there are no lines; filtered is true when there are some but none pass the filters' },
]

const exposedRows: PropDef[] = [
  { name: 'append(...lines)', type: 'void', description: 'Adds lines at the end, for streams (sockets, SSE) you don\'t keep in an array' },
  { name: 'clear()', type: 'void', description: 'Empties the view; lines arriving later still show' },
  { name: 'scrollToBottom()', type: 'void', description: 'Jumps to the newest line and follows from there' },
]

const logViewerTypes: TypeDef[] = [
  {
    name: 'LogLine',
    description: 'One line; a plain string works too',
    fields: [
      { name: 'message', type: 'string', required: true, description: 'The text; ANSI escapes become colors and styles, never HTML' },
      { name: 'time', type: 'Date | number | string', description: 'When it happened: a Date, epoch ms or a date string (shown as given when it doesn\'t parse)' },
      { name: 'level', type: 'LogLevel | string', description: 'trace, debug, info, warn, error or fatal; warning, err, critical, verbose and the like are understood too' },
      { name: 'source', type: 'string', description: 'Where it came from (a service, logger or file), shown before the message' },
      { name: 'data', type: 'unknown', description: 'A structured payload, opened under the line as a JSON tree' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MLogViewer</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A log viewer for dev tools and admin panels. Thousands of lines scroll smoothly (only the ones on screen
        render), each with its time, level, source and message, an expandable JSON payload and ANSI colors. Filter by
        level, search with highlighted matches (plain or regex), wrap, copy, and follow the tail: scrolling up pauses
        following and a pill counts what arrives meanwhile. Only the last maxLines are kept, so it can stream for
        hours. Escapes are parsed into styled spans; text is never rendered as HTML. Keyboard: in the list ↑/↓, Page
        Up/Down and Home/End move (End resumes following), Enter or →/← open and close a line's data, Ctrl/⌘+C copies
        it; in the search field Enter and Shift+Enter step through the matches.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A live service log"
      description="Lines stream in every few hundred ms. Scroll up to read: following pauses and the pill counts new lines; click it (or press End in the list) to jump back. Lines with a chevron carry data you can open."
      :code="`<MLogViewer :lines=&quot;lines&quot; :max-lines=&quot;2000&quot; class=&quot;h-[420px] w-full&quot; />`"
      :script="`import { onBeforeUnmount, onMounted, ref } from 'vue'
import { MLogViewer, type LogLevel, type LogLine } from '@m3ui-vue/m3ui-vue'

const lines = ref<LogLine[]>([])
const sources = ['api', 'auth', 'billing', 'worker', 'cache']
const templates: [LogLevel, string, (() => unknown)?][] = [
  ['info', 'GET /v1/orders 200 in 42ms', () => ({ userId: 'u_8812', items: 3 })],
  ['debug', 'cache hit orders:page:1'],
  ['info', 'job sync-invoices finished in 1.8s', () => ({ processed: 128, skipped: 4 })],
  ['warn', 'slow query (812ms) on invoices_by_customer', () => ({ sql: 'SELECT * FROM invoices WHERE customer_id = $1', rows: 5210 })],
  ['error', 'payment provider timeout after 10000ms', () => ({ provider: 'card-gateway', attempt: 2, retryIn: '30s' })],
  ['trace', 'heartbeat ok'],
  ['info', 'user u_1043 signed in', () => ({ ip: '203.0.113.24', mfa: true })],
]
let timer: ReturnType<typeof setInterval> | undefined
function tick() {
  const [level, message, data] = templates[Math.floor(Math.random() * templates.length)]!
  lines.value.push({ time: Date.now(), level, message, source: sources[Math.floor(Math.random() * sources.length)], data: data?.() })
}
onMounted(() => {
  for (let i = 0; i < 300; i++) tick()
  timer = setInterval(tick, 350)
})
onBeforeUnmount(() => clearInterval(timer))`"
    >
      <MLogViewer :lines="liveLines" :max-lines="2000" class="h-[420px] w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Build output with ANSI colors"
      description="Plain strings straight from a terminal: the 16 basic colors, bold, dim, italic and underline become styled spans, and any other escape (cursor moves, clearing) is dropped. Levels are read from the text (ERROR, [WARN], level=info)."
      :code="`<MLogViewer :lines=&quot;build&quot; :follow=&quot;false&quot; line-numbers class=&quot;h-80 w-full&quot; />`"
      :script="`import { MLogViewer } from '@m3ui-vue/m3ui-vue'

const E = '\\x1b['
const build = [
  \`\${E}1m> vite build\${E}0m\`,
  \`\${E}36mvite v7.1.0\${E}39m \${E}32mbuilding for production...\${E}39m\`,
  \`\${E}32m✓\${E}39m 1284 modules transformed.\`,
  \`\${E}2mdist/\${E}22m\${E}36mindex.html\${E}39m                 \${E}1;2m0.46 kB\${E}0m\`,
  \`\${E}2mdist/\${E}22m\${E}35massets/index-4f2a.css\${E}39m      \${E}1;2m38.12 kB\${E}0m\`,
  \`\${E}2mdist/\${E}22m\${E}36massets/index-9b1c.js\${E}39m       \${E}1;33m612.40 kB\${E}0m\`,
  \`\${E}33mWARN\${E}39m Some chunks are larger than 500 kB after minification.\`,
  \`\${E}33mWARN\${E}39m Consider \${E}4mbuild.rollupOptions.output.manualChunks\${E}24m.\`,
  \`\${E}31mERROR\${E}39m [vite:css] \${E}1msrc/theme.css\${E}22m: Unknown at rule @tailwind\`,
  \`\${E}32m✓ built in 4.81s\${E}39m\`,
]`"
    >
      <MLogViewer :lines="build" :follow="false" line-numbers class="h-80 w-full" />
    </ComponentDemo>

    <ComponentDemo
      title="Search, regex and level filters"
      description="5,000 lines. Type in the search field: matches are highlighted and the counter shows where you are; Enter and Shift+Enter (or the arrows) step through them. The .* toggle makes it a regular expression. The level chips filter lines, and every control is a v-model, so you can drive them from outside."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    {{ levels.length }} levels shown · searching <code>{{ search || '—' }}</code>{{ regex ? ' (regex)' : '' }}
  </p>
  <MLogViewer
    v-model:levels=&quot;levels&quot;
    v-model:search=&quot;search&quot;
    v-model:regex=&quot;regex&quot;
    :lines=&quot;lines&quot;
    :follow=&quot;false&quot;
    class=&quot;h-96 w-full&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MLogViewer, type LogLevel, type LogLine } from '@m3ui-vue/m3ui-vue'

const levels = ref<LogLevel[]>(['info', 'warn', 'error', 'fatal'])
const search = ref('order_\\\\d+ failed')
const regex = ref(true)
const start = Date.UTC(2026, 11, 11, 9, 0, 0)
const lines: LogLine[] = Array.from({ length: 5000 }, (_, i) => {
  const roll = i % 37
  const level: LogLevel = roll === 0 ? 'error' : roll < 4 ? 'warn' : roll < 20 ? 'info' : roll < 30 ? 'debug' : 'trace'
  return {
    time: start + i * 731,
    level,
    source: ['checkout', 'inventory', 'mailer'][i % 3],
    message: level === 'error' ? \`order_\${1000 + i} failed: card declined\` : \`order_\${1000 + i} step \${i % 5} ok\`,
  }
})`"
    >
      <div class="flex w-full flex-col gap-3">
        <p class="text-body-medium text-on-surface-variant">
          {{ searchLevels.length }} levels shown · searching <code>{{ search || '—' }}</code>{{ regex ? ' (regex)' : '' }}
        </p>
        <MLogViewer
          v-model:levels="searchLevels"
          v-model:search="search"
          v-model:regex="regex"
          :lines="searchLines"
          :follow="false"
          class="h-96 w-full"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Streaming with append()"
      description="For sockets or SSE you don't need to keep an array: call append() on a template ref. clear() empties the view and scrollToBottom() jumps back to the newest line. Here maxLines is 200, so older lines drop off (line numbers keep counting)."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;tonal&quot; icon=&quot;play_arrow&quot; :disabled=&quot;running&quot; @click=&quot;start&quot;>Start stream</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;stop&quot; :disabled=&quot;!running&quot; @click=&quot;stop&quot;>Stop</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;vertical_align_bottom&quot; @click=&quot;viewer?.scrollToBottom()&quot;>Newest</MButton>
    <MButton variant=&quot;text&quot; icon=&quot;delete_sweep&quot; @click=&quot;viewer?.clear()&quot;>Clear</MButton>
  </div>
  <MLogViewer ref=&quot;viewer&quot; :max-lines=&quot;200&quot; line-numbers wrap class=&quot;h-80 w-full&quot; />
</div>`"
      :script="`import { onBeforeUnmount, ref } from 'vue'
import { MButton, MLogViewer } from '@m3ui-vue/m3ui-vue'

const viewer = ref<InstanceType<typeof MLogViewer>>()
const running = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
let n = 0
function start() {
  running.value = true
  timer = setInterval(() => {
    n++
    viewer.value?.append({
      time: new Date(),
      level: n % 15 === 0 ? 'warn' : 'info',
      source: 'ws',
      message: n % 15 === 0
        ? \`reconnecting (attempt \${n / 15})\`
        : \`frame #\${n}: {&quot;type&quot;:&quot;price&quot;,&quot;symbol&quot;:&quot;ACME&quot;,&quot;value&quot;:\${(100 + Math.sin(n / 5) * 4).toFixed(2)}}\`,
    })
  }, 120)
}
function stop() {
  running.value = false
  clearInterval(timer)
}
onBeforeUnmount(stop)`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap gap-2">
          <MButton variant="tonal" icon="play_arrow" :disabled="running" @click="startStream">Start stream</MButton>
          <MButton variant="text" icon="stop" :disabled="!running" @click="stopStream">Stop</MButton>
          <MButton variant="text" icon="vertical_align_bottom" @click="viewer?.scrollToBottom()">Newest</MButton>
          <MButton variant="text" icon="delete_sweep" @click="viewer?.clear()">Clear</MButton>
        </div>
        <MLogViewer ref="viewer" :max-lines="200" line-numbers wrap class="h-80 w-full" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Times, compact mode and custom colors"
      description="timeFormat takes Intl.DateTimeFormat options (in the app's language) or a function. Hide the toolbar for an embedded panel; the ANSI palette comes from the --m3-ansi-0 … --m3-ansi-15 CSS variables, which you can override (here green and magenta)."
      :code="`<MLogViewer
  :lines=&quot;lines&quot;
  :toolbar=&quot;false&quot;
  :follow=&quot;false&quot;
  :time-format=&quot;{ dateStyle: 'short', timeStyle: 'medium' }&quot;
  class=&quot;h-56 w-full [--m3-ansi-2:#00c853] [--m3-ansi-5:#d500f9]&quot;
/>`"
      :script="`import { MLogViewer, type LogLine } from '@m3ui-vue/m3ui-vue'

const E = '\\x1b['
const lines: LogLine[] = [
  { time: '2026-12-11T08:00:00Z', level: 'info', source: 'deploy', message: \`\${E}32m✔\${E}0m release 2.0.3 rolled out to \${E}1meu-west\${E}0m\` },
  { time: '2026-12-11T08:00:04Z', level: 'info', source: 'deploy', message: \`\${E}35m◆\${E}0m canary at 10% traffic\` },
  { time: '2026-12-11T08:05:10Z', level: 'warn', source: 'deploy', message: 'p99 latency +18% on canary', data: { p99: '412ms', baseline: '349ms' } },
  { time: '2026-12-11T08:09:41Z', level: 'fatal', source: 'deploy', message: \`\${E}1;31mrollback triggered\${E}0m: error budget exhausted\` },
]`"
    >
      <MLogViewer
        :lines="deployLines"
        :toolbar="false"
        :follow="false"
        :time-format="{ dateStyle: 'short', timeStyle: 'medium' }"
        class="h-56 w-full [--m3-ansi-2:#00c853] [--m3-ansi-5:#d500f9]"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot;: level pills in their container colors, rounded lines tinted by level, a SecondaryContainer active line and toolbar toggles that morph. Click a line, or use the arrow keys. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default."
      :code="`<MLogViewer :lines=&quot;lines&quot; variant=&quot;expressive&quot; class=&quot;h-80&quot; />`"
    >
      <EditorVariantPicker v-slot="{ variant }">
        <MLogViewer :lines="xLines" :variant="variant" class="h-80" />
      </EditorVariantPicker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="logViewerProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="logViewerEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="logViewerSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed methods</h3>
    <PropsTable :props="exposedRows" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="logViewerTypes" />

    <ComponentPager current="MLogViewer" />
  </div>
</template>
