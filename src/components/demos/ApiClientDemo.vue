<script setup lang="ts">
// The API client demo of the MApiRequest / MApiResponse pages: a request builder wired to a fake API that answers
// in-page (no network), with latency, JSON, HTML, an image, cookies and errors.
import { ref } from 'vue'
import { MApiRequest, MApiResponse, MChip } from '@m3ui-vue/m3ui-vue'
import type { ApiRequest, ResolvedApiRequest } from '@m3ui-vue/m3ui-vue'

const variables = { baseUrl: 'https://api.driftway.app/v1', token: 'dw_live_8f2c41' }

const presets: { label: string; request: ApiRequest }[] = [
  { label: 'List users', request: { method: 'GET', url: '{{baseUrl}}/users?limit=3&sort=name', auth: { type: 'bearer', token: '{{token}}' }, headers: [{ key: 'Accept', value: 'application/json' }] } },
  { label: 'Get a user', request: { method: 'GET', url: '{{baseUrl}}/users/:id', pathParams: [{ key: 'id', value: '2' }], auth: { type: 'bearer', token: '{{token}}' } } },
  { label: 'Create user', request: { method: 'POST', url: '{{baseUrl}}/users', auth: { type: 'bearer', token: '{{token}}' }, body: { mode: 'json', text: '{\n  "name": "Grace Hopper",\n  "email": "grace@driftway.app",\n  "role": "admin"\n}' } } },
  { label: 'Sign in', request: { method: 'POST', url: '{{baseUrl}}/auth/login', body: { mode: 'urlencoded', fields: [{ key: 'email', value: 'ada@driftway.app' }, { key: 'password', value: 'analytical' }] } } },
  { label: 'Status page', request: { method: 'GET', url: 'https://status.driftway.app/' } },
  { label: 'Avatar', request: { method: 'GET', url: '{{baseUrl}}/users/:id/avatar', pathParams: [{ key: 'id', value: '1' }] } },
  { label: 'No auth', request: { method: 'DELETE', url: '{{baseUrl}}/users/:id', pathParams: [{ key: 'id', value: '3' }] } },
]

const request = ref<ApiRequest>(structuredClone(presets[0]!.request))
const response = ref<{ status?: number; statusText?: string; time?: number; headers?: [string, string][]; body?: unknown; error?: string } | null>(null)
const loading = ref(false)

const users = [
  { id: 1, name: 'Ada Lovelace', email: 'ada@driftway.app', role: 'owner', createdAt: '2025-03-14T09:12:00Z' },
  { id: 2, name: 'Alan Turing', email: 'alan@driftway.app', role: 'admin', createdAt: '2025-06-23T16:40:00Z' },
  { id: 3, name: 'Katherine Johnson', email: 'katherine@driftway.app', role: 'member', createdAt: '2026-01-08T11:05:00Z' },
  { id: 4, name: 'Linus Torvalds', email: 'linus@driftway.app', role: 'member', createdAt: '2026-04-30T08:21:00Z' },
]
const json = (status: number, body: unknown, extra: [string, string][] = []) => ({
  status,
  headers: [['content-type', 'application/json; charset=utf-8'], ['x-request-id', crypto.randomUUID().slice(0, 18)], ['cache-control', 'no-store'], ...extra] as [string, string][],
  body: JSON.stringify(body, null, 2),
})

function avatar(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c4dff"/><stop offset="1" stop-color="#00bfa5"/></linearGradient></defs><rect width="256" height="256" rx="128" fill="url(#g)"/><text x="128" y="152" font-family="sans-serif" font-size="88" font-weight="700" fill="#fff" text-anchor="middle">AL</text></svg>`
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

// The fake server
function answer(r: ResolvedApiRequest) {
  const url = new URL(r.url)
  const path = url.pathname.replace(/^\/v1/, '')
  const authed = r.headers.Authorization === `Bearer ${variables.token}`
  if (url.host === 'status.driftway.app') {
    return { status: 200, headers: [['content-type', 'text/html; charset=utf-8']] as [string, string][], body: '<!doctype html><html><body style="font-family:sans-serif;padding:24px"><h1 style="color:#2e7d32">All systems operational</h1><p>API · Dashboard · Webhooks</p><ul><li>API latency p95: 182 ms</li><li>Uptime (90 days): 99.98%</li></ul></body></html>' }
  }
  if (/^\/users\/\d+\/avatar$/.test(path)) return { status: 200, headers: [['content-type', 'image/svg+xml'], ['cache-control', 'max-age=86400']] as [string, string][], body: avatar() }
  if (path === '/auth/login' && r.method === 'POST') {
    return json(200, { ok: true, user: users[0] }, [['set-cookie', 'session=s%3A9f8e7d6c; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800'], ['set-cookie', 'theme=dark; Path=/; Max-Age=31536000']])
  }
  if (!authed) return json(401, { error: 'unauthorized', message: 'Missing or invalid bearer token' }, [['www-authenticate', 'Bearer realm="driftway"']])
  if (path === '/users' && r.method === 'GET') {
    const limit = Number(url.searchParams.get('limit') ?? 10)
    const list = [...users].sort((a, b) => (url.searchParams.get('sort') === 'name' ? a.name.localeCompare(b.name) : a.id - b.id)).slice(0, limit)
    return json(200, { data: list, total: users.length, next: limit < users.length ? `/v1/users?limit=${limit}&cursor=${list.at(-1)!.id}` : null }, [['x-ratelimit-remaining', '4987']])
  }
  if (path === '/users' && r.method === 'POST') {
    try {
      const body = JSON.parse(String(r.body ?? ''))
      return json(201, { id: users.length + 1, ...body, createdAt: new Date().toISOString() }, [['location', `/v1/users/${users.length + 1}`]])
    } catch {
      return json(400, { error: 'bad_request', message: 'Body must be JSON' })
    }
  }
  const m = /^\/users\/(\d+)$/.exec(path)
  if (m) {
    const u = users.find((x) => x.id === Number(m[1]))
    if (!u) return json(404, { error: 'not_found', message: `No user ${m[1]}` })
    if (r.method === 'DELETE') return { status: 204, headers: [] as [string, string][], body: '' }
    return json(200, u)
  }
  return json(404, { error: 'not_found', message: `No route for ${r.method} ${path}` })
}

async function send(r: ResolvedApiRequest) {
  loading.value = true
  const started = performance.now()
  await new Promise((res) => setTimeout(res, 250 + Math.random() * 500))
  loading.value = false
  if (!/^https?:\/\//.test(r.url) || !/driftway\.app/.test(r.url)) {
    response.value = { status: 0, error: `TypeError: Failed to fetch (${r.url}) — this demo only answers *.driftway.app` }
    return
  }
  const a = answer(r)
  response.value = { ...a, time: Math.round(performance.now() - started) }
}

function usePreset(i: number) {
  request.value = structuredClone(presets[i]!.request)
  response.value = null
}
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex flex-wrap gap-2">
      <MChip v-for="(p, i) in presets" :key="p.label" clickable @click="usePreset(i)">{{ p.label }}</MChip>
    </div>
    <MApiRequest v-model="request" :variables="variables" :send="send" />
    <MApiResponse
      :loading="loading"
      :status="response?.status ?? null"
      :status-text="response?.statusText"
      :time="response?.time ?? null"
      :headers="response?.headers"
      :body="response?.body"
      :error="response?.error"
    />
    <p class="text-body-small text-on-surface-variant">
      Variables: <code v-pre>{{baseUrl}}</code> = {{ variables.baseUrl }}, <code v-pre>{{token}}</code> = {{ variables.token }}
    </p>
  </div>
</template>
