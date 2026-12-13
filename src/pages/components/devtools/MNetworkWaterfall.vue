<script setup lang="ts">
import { ref } from 'vue'
import { MNetworkWaterfall, MButton } from '@m3ui-vue/m3ui-vue'
import type { NetworkEntry, NetworkResourceType, NetworkSortKey } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// A seeded random so the waterfall looks the same on every visit
function rng(seed: number) {
  return () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
}

// A storefront's page load: the document, then CSS / JS / fonts it references, then images and API calls
function pageLoad(): NetworkEntry[] {
  const r = rng(7)
  const out: NetworkEntry[] = []
  let id = 0
  const add = (url: string, type: NetworkResourceType, start: number, size: number, opts: { fresh?: boolean; wait?: number; status?: number; method?: string; initiator?: string } = {}) => {
    const fresh = opts.fresh ?? false
    const timings = {
      blocked: Math.round(r() * 6 + 1),
      dns: fresh ? Math.round(18 + r() * 30) : -1,
      connect: fresh ? Math.round(50 + r() * 40) : -1,
      ssl: fresh ? Math.round(25 + r() * 20) : -1,
      send: 1,
      wait: Math.round(opts.wait ?? 20 + r() * 90),
      receive: Math.round(size / 9000 + r() * 12),
    }
    out.push({ id: id++, url, type, size, start: Math.round(start), timings, status: opts.status ?? 200, method: opts.method ?? 'GET', initiator: opts.initiator })
  }
  add('https://shop.driftway.app/', 'document', 0, 38_400, { fresh: true, wait: 140, initiator: 'Other' })
  const docEnd = 260
  add('https://shop.driftway.app/assets/index-4f2a.css', 'stylesheet', docEnd + 4, 61_200, { initiator: 'index.html' })
  add('https://shop.driftway.app/assets/index-9c1e.js', 'script', docEnd + 6, 248_000, { initiator: 'index.html' })
  add('https://shop.driftway.app/assets/vendor-21aa.js', 'script', docEnd + 7, 412_000, { initiator: 'index.html' })
  add('https://fonts.gstatic.com/s/roboto/v47/KFO7Cn.woff2', 'font', docEnd + 90, 18_900, { fresh: true, initiator: 'index-4f2a.css' })
  add('https://fonts.gstatic.com/s/materialsymbols/v2/kJF1.woff2', 'font', docEnd + 92, 296_000, { initiator: 'index-4f2a.css' })
  add('https://api.driftway.app/v1/session', 'fetch', 720, 412, { fresh: true, method: 'POST', initiator: 'index-9c1e.js' })
  add('https://api.driftway.app/v1/catalog?category=shoes&page=1', 'fetch', 760, 24_800, { wait: 210, initiator: 'index-9c1e.js' })
  add('https://api.driftway.app/v1/cart', 'fetch', 770, 920, { initiator: 'index-9c1e.js' })
  add('https://api.driftway.app/v1/recommendations', 'fetch', 1180, 0, { status: 503, wait: 380, initiator: 'index-9c1e.js' })
  for (let i = 0; i < 24; i++) {
    add(`https://img.driftway.app/products/${1040 + i}/thumb.webp?w=480`, 'image', 1010 + i * 22 + r() * 40, Math.round(18_000 + r() * 60_000), { fresh: i === 0, initiator: 'index-9c1e.js' })
  }
  add('https://shop.driftway.app/favicon.svg', 'image', 300, 1_200, { initiator: 'Other' })
  add('https://cdn.driftway.app/video/hero-loop.mp4', 'media', 980, 1_820_000, { fresh: true, wait: 60, status: 206, initiator: 'index-9c1e.js' })
  add('https://shop.driftway.app/manifest.webmanifest', 'other', 310, 640, { initiator: 'index.html' })
  add('wss://live.driftway.app/stock', 'websocket', 1500, 0, { fresh: true, status: 101, wait: 40, initiator: 'index-9c1e.js' })
  for (let i = 0; i < 8; i++) {
    add(`https://api.driftway.app/v1/stock/${2000 + i}`, 'xhr', 1700 + i * 120 + r() * 60, Math.round(200 + r() * 400), { initiator: 'index-9c1e.js' })
  }
  out.push({ id: id++, url: 'https://analytics.tracker.test/collect?v=2', type: 'fetch', start: 1600, duration: 40, failed: true, status: 0, method: 'POST', initiator: 'index-9c1e.js' })
  return out
}

const entries = ref(pageLoad())
const markers = [
  { time: 640, label: 'DOMContentLoaded' },
  { time: 2380, label: 'Load' },
]
const selected = ref<string | number | null>(null)
const sort = ref<{ key: NetworkSortKey; dir: 'asc' | 'desc' }>({ key: 'start', dir: 'asc' })

// The big one: a long-running dashboard polling and streaming for an hour
const big = ref<NetworkEntry[]>([])
function makeBig() {
  const r = rng(42)
  const types: NetworkResourceType[] = ['fetch', 'fetch', 'fetch', 'xhr', 'image', 'script']
  big.value = Array.from({ length: 5000 }, (_, i) => {
    const type = types[Math.floor(r() * types.length)]!
    const start = i * 14 + r() * 10
    const wait = 15 + r() * 120
    return {
      id: i,
      url: type === 'image' ? `https://img.driftway.app/charts/${i}.png` : type === 'script' ? `https://cdn.driftway.app/chunks/c-${i}.js` : `https://api.driftway.app/v1/metrics/${['cpu', 'mem', 'disk', 'net'][i % 4]}?t=${i}`,
      type,
      status: r() < 0.02 ? 500 : 200,
      size: Math.round(300 + r() * 9000),
      start,
      timings: { blocked: r() * 4, send: 0.5, wait, receive: r() * 20 },
    }
  })
}
makeBig()

const props: PropDef[] = [
  { name: 'entries', type: 'NetworkEntry[]', description: '{ id, url, method?, status?, statusText?, type?, mimeType?, size?, start, duration?, timings?, initiator?, failed? }. start is ms from a common origin; type drives the filter chips' },
  { name: 'markers', type: 'NetworkMarker[]', default: '[]', description: '{ time, label, color? }: vertical lines across the waterfall (DOMContentLoaded in primary, Load in error by default), also listed in the footer' },
  { name: 'selected', type: 'string | number | null', default: 'null', description: 'The selected row (v-model:selected)' },
  { name: 'sort', type: "{ key: 'name' | 'status' | 'type' | 'size' | 'time' | 'start', dir: 'asc' | 'desc' }", default: "{ key: 'start', dir: 'asc' }", description: 'Sort column and direction (v-model:sort); click a header to sort, again to reverse' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'Show the type filter chips and the URL filter' },
  { name: 'height', type: 'string', default: "'360px'", description: 'Height of the rows area; rows scroll inside and only the visible ones are rendered' },
  { name: 'rowHeight', type: 'number', default: '32', description: 'Row height (px)' },
  { name: 'duration', type: 'number', description: 'Time axis length in ms (default: the last request\'s end, plus a margin)' },
]
const timingProps: PropDef[] = [
  { name: 'blocked', type: 'number', description: 'Queued / stalled before it could start (outline-variant)' },
  { name: 'dns', type: 'number', description: 'DNS lookup (tertiary)' },
  { name: 'connect', type: 'number', description: 'TCP connection, including ssl as in HAR (warning)' },
  { name: 'ssl', type: 'number', description: 'TLS handshake (secondary)' },
  { name: 'send', type: 'number', description: 'Request sent' },
  { name: 'wait', type: 'number', description: 'Waiting for the first byte, TTFB (success)' },
  { name: 'receive', type: 'number', description: 'Content download (primary)' },
]
const slots: SlotDef[] = [
  { name: 'name', description: "A row's name cell", scope: '{ entry }' },
  { name: 'empty', description: 'Shown when no request matches' },
]
const events: EventDef[] = [
  { name: 'select', payload: 'NetworkEntry', description: 'A row was clicked or Enter pressed on it' },
  { name: 'update:selected', payload: 'string | number', description: 'The selected row changed' },
  { name: 'update:sort', payload: '{ key, dir }', description: 'The sort changed' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MNetworkWaterfall</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A network log like the browser DevTools' Network panel: name, status, type, size and time per request, and a
        waterfall where each request is a bar on a shared time ruler, split into its phases (queued, DNS, connect,
        TLS, waiting for the first byte, download) with DevTools' colors mapped onto M3 roles. Sort by any column,
        filter by type or URL, hover or focus a row for its timing breakdown, and mark moments like DOMContentLoaded
        and Load. Rows are virtualized, and columns drop away as its own width shrinks. Timings use HAR's names, and
        <code>fromHar()</code> turns a whole HAR export (DevTools' "Save all as HAR") into entries. Not an M3 spec
        component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A page load"
      description="A storefront loading: the document, its CSS and JS, fonts, product images, API calls (one 503, one blocked by an ad blocker), a video and a WebSocket. Hover the bars."
      flush
      :code="`<MNetworkWaterfall
  v-model:selected=&quot;selected&quot;
  v-model:sort=&quot;sort&quot;
  :entries=&quot;entries&quot;
  :markers=&quot;[{ time: 640, label: 'DOMContentLoaded' }, { time: 2380, label: 'Load' }]&quot;
  height=&quot;420px&quot;
/>`"
      :script="`import { fromHar } from '@m3ui-vue/m3ui-vue'

// From a HAR file…
const entries = ref(fromHar(await (await fetch('/page-load.har')).json()))
// …or from the Resource Timing API of the page itself
const entries = ref(performance.getEntriesByType('resource').map((e, i) => ({
  id: i,
  url: e.name,
  type: e.initiatorType === 'fetch' || e.initiatorType === 'xmlhttprequest' ? 'fetch' : e.initiatorType === 'img' ? 'image' : e.initiatorType === 'link' ? 'stylesheet' : 'other',
  size: e.transferSize,
  start: e.startTime,
  timings: {
    dns: e.domainLookupEnd - e.domainLookupStart,
    connect: e.connectEnd - e.connectStart,
    ssl: e.secureConnectionStart ? e.connectEnd - e.secureConnectionStart : 0,
    wait: e.responseStart - e.requestStart,
    receive: e.responseEnd - e.responseStart,
  },
})))`"
    >
      <div class="w-full p-3 sm:p-4">
        <MNetworkWaterfall v-model:selected="selected" v-model:sort="sort" :entries="entries" :markers="markers" height="420px" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="5,000 requests"
      description="A dashboard that has been polling for a while. Only the rows in view are rendered, so scrolling, sorting and filtering stay instant; arrow keys, Page Up / Down, Home and End move the focus."
      flush
      :code="`<MNetworkWaterfall :entries=&quot;entries&quot; height=&quot;320px&quot; :row-height=&quot;28&quot; />`"
    >
      <div class="flex w-full flex-col gap-2 p-3 sm:p-4">
        <MButton variant="text" size="sm" icon="refresh" class="self-end" @click="makeBig">Regenerate</MButton>
        <MNetworkWaterfall :entries="big" height="320px" :row-height="28" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">NetworkTimings</h3>
    <PropsTable :props="timingProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <ComponentPager current="MNetworkWaterfall" />
  </div>
</template>
