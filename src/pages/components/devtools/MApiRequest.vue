<script setup lang="ts">
import { ref } from 'vue'
import { MApiRequest } from '@m3ui-vue/m3ui-vue'
import type { ApiRequest, ResolvedApiRequest } from '@m3ui-vue/m3ui-vue'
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

// Second demo: the request it resolves to, shown as you edit
const webhook = ref<ApiRequest>({
  method: 'POST',
  url: 'https://hooks.driftway.app/v1/projects/:project/deploys?notify=true',
  pathParams: [{ key: 'project', value: 'storefront' }],
  headers: [{ key: 'X-Request-ID', value: 'c0ffee' }, { key: 'X-Debug', value: '1', enabled: false }],
  auth: { type: 'api-key', key: 'X-API-Key', value: 'sk_test_51H', in: 'header' },
  body: { mode: 'json', text: '{\n  "ref": "main",\n  "environment": "production"\n}' },
})
const sent = ref<ResolvedApiRequest | null>(null)

const props: PropDef[] = [
  { name: 'modelValue', type: 'ApiRequest', description: '{ method, url, params?, pathParams?, headers?, body?, auth? } (v-model). The url holds the query string; params also keeps unchecked rows' },
  { name: 'variables', type: 'Record<string, string>', description: 'Values for {{name}} placeholders in the URL, params, headers, auth and body, filled in when sent' },
  { name: 'send', type: '(request: ResolvedApiRequest, source: ApiRequest) => Promise<unknown>', description: 'Sends the request (e.g. with fetch); Send shows progress while it runs and the result is emitted as response. Without it, only the send event fires' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show Send\'s progress yourself (when you send from the send event)' },
  { name: 'methods', type: 'string[]', default: "['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']", description: 'The methods in the menu (each colored: GET success, POST warning, PUT info, PATCH tertiary, DELETE error)' },
  { name: 'tab', type: "'params' | 'auth' | 'headers' | 'body'", default: "'params'", description: 'The open tab (v-model:tab)' },
  { name: 'curl', type: 'boolean', default: 'true', description: 'Show the copy-as-cURL button' },
  { name: 'headerSuggestions', type: 'string[]', default: 'common header names', description: 'Names offered while typing a header' },
]
const modelProps: PropDef[] = [
  { name: 'method', type: 'string', description: 'GET, POST…' },
  { name: 'url', type: 'string', description: 'As typed, query string included. Path variables as :id or {id}; {{name}} for variables' },
  { name: 'params', type: 'ApiKeyValue[]', description: '{ key, value, enabled?, description? }: the query params, checked ones mirrored in the URL' },
  { name: 'pathParams', type: 'ApiKeyValue[]', description: 'Values of the path variables' },
  { name: 'headers', type: 'ApiKeyValue[]', description: 'Request headers' },
  { name: 'body', type: "{ mode: 'none' | 'json' | 'text' | 'urlencoded' | 'form-data', text?, fields? }", description: 'The body; GET and HEAD send none' },
  { name: 'auth', type: "{ type: 'none' | 'bearer' | 'basic' | 'api-key', token?, username?, password?, key?, value?, in? }", description: 'Added as an Authorization header, or the API key as a header or query param' },
]
const slots: SlotDef[] = [
  { name: 'body', description: 'Replaces the JSON / text editor (e.g. with MJsonEditor from /code-editor)', scope: '{ text, mode, update(text) }' },
  { name: 'actions', description: 'Extra buttons next to Send' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'ApiRequest', description: 'The request changed' },
  { name: 'send', payload: '(resolved, request)', description: 'Send or Ctrl/⌘ + Enter: the request as it goes on the wire, ready for fetch(r.url, r)' },
  { name: 'response', payload: 'unknown', description: 'What the send function resolved to' },
  { name: 'error', payload: 'unknown', description: 'What the send function rejected with' },
  { name: 'update:tab', payload: 'ApiRequestTab', description: 'The open tab changed' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MApiRequest</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The request side of an API client like Postman or Insomnia: a colored method menu, the URL, and tabs for query
        params (synced with the URL both ways; unchecked rows stay in the table but leave the URL), path variables,
        authorization, headers and the body (JSON with live validation and formatting, text, URL-encoded or form
        fields). <code v-pre>{{variables}}</code> are filled in when sent. It doesn't fetch anything unless you give it
        a <code>send</code> function: Send emits the resolved request, ready for <code>fetch</code>. The helpers it's
        built on are exported too (<code>resolveApiRequest</code>, <code>toCurl</code>, <code>parseQuery</code>…).
        Pair it with <RouterLink to="/components/devtools/mapiresponse" class="text-primary underline">MApiResponse</RouterLink>.
        Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="An API client"
      description="Pick a preset or build your own request against a fake API that answers in the page. Edit the URL's query and watch the Params table follow; uncheck a param; break the JSON body; remove the bearer token and send to get a 401."
      :code="`<MApiRequest v-model=&quot;request&quot; :variables=&quot;variables&quot; :send=&quot;send&quot; />
<MApiResponse
  :loading=&quot;loading&quot;
  :status=&quot;response?.status&quot;
  :time=&quot;response?.time&quot;
  :headers=&quot;response?.headers&quot;
  :body=&quot;response?.body&quot;
  :error=&quot;response?.error&quot;
/>`"
      :script="`const request = ref({ method: 'GET', url: '{{baseUrl}}/users?limit=3', auth: { type: 'bearer', token: '{{token}}' } })
const variables = { baseUrl: 'https://api.example.dev/v1', token: userToken }
const response = ref(null)
const loading = ref(false)

async function send(r) {
  loading.value = true
  const started = performance.now()
  try {
    const res = await fetch(r.url, { method: r.method, headers: r.headers, body: r.body })
    response.value = {
      status: res.status,
      time: performance.now() - started,
      headers: [...res.headers],
      body: await res.text(),
    }
  } catch (e) {
    response.value = { status: 0, error: String(e) }
  } finally {
    loading.value = false
  }
}`"
    >
      <ApiClientDemo />
    </ComponentDemo>

    <ComponentDemo
      title="Without a send function"
      description="Send emits the request as it goes on the wire: path variable filled, query encoded, the API key header and Content-Type added, the unchecked X-Debug left out."
      :code="`<MApiRequest v-model=&quot;request&quot; @send=&quot;(r) => (sent = r)&quot; />`"
    >
      <div class="flex w-full flex-col gap-3">
        <MApiRequest v-model="webhook" tab="headers" @send="(r) => (sent = r)" />
        <pre class="overflow-x-auto rounded-md bg-surface-container p-3 font-mono text-body-small text-on-surface-variant">{{ sent ? JSON.stringify(sent, null, 2) : 'Press Send…' }}</pre>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">ApiRequest</h3>
    <PropsTable :props="modelProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <ComponentPager current="MApiRequest" />
  </div>
</template>
