<script setup lang="ts">
import { computed, ref } from 'vue'
import { MApiResponse, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import ApiClientDemo from '@/components/demos/ApiClientDemo.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const order = {
  id: 'ord_7Hk2',
  status: 'paid',
  customer: { name: 'Ada Lovelace', email: 'ada@driftway.app' },
  items: [
    { sku: 'SNK-042', name: 'Trail runner', qty: 1, price: 129.0 },
    { sku: 'SCK-003', name: 'Merino socks', qty: 3, price: 14.5 },
  ],
  totals: { subtotal: 172.5, shipping: 0, tax: 36.23, total: 208.73, currency: 'EUR' },
  createdAt: '2026-12-12T18:04:11Z',
}

type Case = 'json' | 'html' | 'image' | 'notfound' | 'server' | 'network'
const which = ref<Case>('json')
const cases = [
  { value: 'json', label: '200 JSON' },
  { value: 'html', label: 'HTML' },
  { value: 'image', label: 'Image' },
  { value: 'notfound', label: '404' },
  { value: 'server', label: '502' },
  { value: 'network', label: 'Offline' },
]
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" rx="24" fill="#e8def8"/><circle cx="96" cy="100" r="48" fill="#6750a4"/><rect x="164" y="64" width="112" height="16" rx="8" fill="#6750a4"/><rect x="164" y="96" width="80" height="16" rx="8" fill="#7d5260"/><rect x="164" y="128" width="96" height="16" rx="8" fill="#625b71"/></svg>`
const current = computed(() => {
  switch (which.value) {
    case 'json': return {
      status: 200, time: 184,
      headers: [['content-type', 'application/json'], ['etag', 'W/"5c-1f3a"'], ['x-ratelimit-remaining', '4993'], ['set-cookie', 'cart=7Hk2; Path=/; Max-Age=86400; SameSite=Lax'], ['set-cookie', 'session=s%3A91ac; Path=/; HttpOnly; Secure; SameSite=Strict']] as [string, string][],
      body: JSON.stringify(order),
    }
    case 'html': return {
      status: 200, time: 96, headers: [['content-type', 'text/html; charset=utf-8']] as [string, string][],
      body: '<!doctype html><html><body style="font-family:sans-serif;padding:24px"><h1>Order confirmed</h1><p>Thanks, Ada! Your trail runners ship tomorrow.</p><button>Track order</button></body></html>',
    }
    case 'image': return { status: 200, time: 61, headers: [['content-type', 'image/svg+xml']] as [string, string][], body: `data:image/svg+xml;base64,${btoa(svg)}` }
    case 'notfound': return { status: 404, time: 42, headers: [['content-type', 'application/problem+json']] as [string, string][], body: JSON.stringify({ type: 'https://driftway.app/errors/not-found', title: 'Order not found', status: 404, detail: 'No order ord_0000' }) }
    case 'server': return { status: 502, time: 30_012, headers: [['content-type', 'text/plain']] as [string, string][], body: 'upstream connect error or disconnect/reset before headers. reset reason: connection timeout' }
    default: return { status: 0, error: 'TypeError: Failed to fetch. The server could not be reached; check your connection.' }
  }
})

const props: PropDef[] = [
  { name: 'status', type: 'number | null', default: 'null', description: 'HTTP status; the chip is success for 2xx, info for 1xx and 3xx, warning for 4xx, error for 5xx and 0 (network error)' },
  { name: 'statusText', type: 'string', default: 'the standard reason', description: 'Text after the code (OK, Not Found…)' },
  { name: 'time', type: 'number | null', default: 'null', description: 'How long it took (ms)' },
  { name: 'size', type: 'number | null', default: "the body's", description: 'Response size in bytes' },
  { name: 'headers', type: 'Record<string, string> | [string, string][] | Headers', description: 'Response headers; pairs (or a Record value with line breaks) keep several Set-Cookie' },
  { name: 'body', type: 'unknown', description: 'Text, a parsed value (shown as JSON), a data: / http URL of an image, or a Blob' },
  { name: 'contentType', type: 'string', default: 'the Content-Type header', description: 'Decides pretty JSON, HTML preview or image preview' },
  { name: 'cookies', type: 'ApiCookie[]', default: 'parsed from Set-Cookie', description: '{ name, value, domain?, path?, expires?, maxAge?, httpOnly?, secure?, sameSite? }' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Waiting for the response (MLoadingIndicator)' },
  { name: 'error', type: 'string', description: 'A network error shown instead of a body' },
  { name: 'filename', type: 'string', default: 'response.<ext>', description: 'Name of the downloaded file' },
  { name: 'tab', type: "'body' | 'headers' | 'cookies'", default: "'body'", description: 'The open tab (v-model:tab)' },
  { name: 'height', type: 'string', default: "'320px'", description: 'Height of the body area' },
]
const slots: SlotDef[] = [
  { name: 'empty', description: "Shown before there's a response" },
  { name: 'actions', description: 'Extra buttons in the header, before copy and download' },
]
const events: EventDef[] = [
  { name: 'update:tab', payload: "'body' | 'headers' | 'cookies'", description: 'The tab changed' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MApiResponse</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The response side of an API client: a status chip colored by its class, the time and size, and tabs for the
        body, headers and cookies (parsed from Set-Cookie). JSON is pretty-printed as an MJsonViewer tree, with a raw
        view next to it; HTML previews in a sandboxed frame (no scripts) and images show as images. Copy and download
        sit in the header. Pair it with <RouterLink to="/components/devtools/mapirequest" class="text-primary underline">MApiRequest</RouterLink>.
        Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Kinds of responses"
      description="JSON (with cookies), an HTML page to preview, an image, a 4xx, a 5xx and a network error."
      :code="`<MApiResponse
  :status=&quot;res.status&quot;
  :time=&quot;res.time&quot;
  :headers=&quot;res.headers&quot;
  :body=&quot;res.body&quot;
  :error=&quot;res.error&quot;
/>`"
    >
      <div class="flex w-full flex-col gap-3">
        <MSegmentedButton v-model="which" :options="cases" density="compact" class="self-start" />
        <MApiResponse
          :status="current.status"
          :time="current.time ?? null"
          :headers="current.headers"
          :body="current.body"
          :error="current.error"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With MApiRequest"
      description="The whole client, against a fake API that answers in the page."
      :code="`<MApiRequest v-model=&quot;request&quot; :send=&quot;send&quot; />
<MApiResponse :loading=&quot;loading&quot; v-bind=&quot;response&quot; />`"
    >
      <ApiClientDemo />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <ComponentPager current="MApiResponse" />
  </div>
</template>
