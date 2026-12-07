// Runs after `vite build`. GitHub Pages has no SPA rewrites: a deep link like /components/buttons/mbutton
// used to fall through to 404.html, which boots the app fine but answers with HTTP 404 — so search
// engines never indexed anything but the home page, and link previews always showed the home meta.
// This writes one copy of dist/index.html per route (same app, own title/description/og/canonical),
// which Pages serves with a 200. 404.html stays as the fallback for unknown URLs.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITE_URL, getRoutes } from './routes.mjs'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const template = readFileSync(`${dist}index.html`, 'utf8')

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function setMeta(html, attr, key, value) {
  const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
  if (!re.test(html)) throw new Error(`index.html is missing <meta ${attr}="${key}">`)
  return html.replace(re, `$1${esc(value)}$2`)
}

function render({ path, title, description }) {
  const url = `${SITE_URL}${path}`
  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  html = setMeta(html, 'name', 'description', description)
  html = setMeta(html, 'property', 'og:title', title)
  html = setMeta(html, 'property', 'og:description', description)
  html = setMeta(html, 'property', 'og:url', url)
  html = setMeta(html, 'name', 'twitter:title', title)
  html = setMeta(html, 'name', 'twitter:description', description)
  html = html.replace(/<link rel="canonical" href="[^"]*"/, `<link rel="canonical" href="${esc(url)}"`)
  // The JSON-LD (library + FAQPage) describes the home page, whose FAQ section shows the same answers;
  // Google wants FAQ markup only where the questions are visible, so other pages drop it.
  return path === '/' ? html : stripJsonLd(html)
}

const stripJsonLd = (html) => html.replace(/\n\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, '')

const write = (file, html) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html)
}

const routes = getRoutes()
for (const route of routes) {
  const html = render(route)
  if (route.path === '/') {
    write(`${dist}index.html`, html)
    continue
  }
  // Pages serves /foo from foo.html; foo/index.html covers the case where a foo/ directory also
  // exists (section overviews like /components/buttons sit next to their components/buttons/ folder).
  write(`${dist}${route.path.slice(1)}.html`, html)
  if (routes.some((r) => r.path.startsWith(`${route.path}/`))) write(`${dist}${route.path.slice(1)}/index.html`, html)
}
write(`${dist}404.html`, stripJsonLd(readFileSync(`${dist}404.html`, 'utf8')))

// Moved pages and short URLs: Pages has no server redirects, so each old URL gets a tiny page that sends the browser
// on at once (keeping any #hash) and tells search engines where the page lives now. An instant meta refresh counts as
// a permanent redirect for Google, so the old URL drops out of the index instead of showing as a 404.
const redirects = JSON.parse(readFileSync(new URL('../src/redirects.json', import.meta.url), 'utf8'))
for (const [from, to] of Object.entries(redirects)) {
  if (routes.some((r) => r.path === from)) throw new Error(`${from} is both a page and a redirect`)
  if (!routes.some((r) => r.path === to)) throw new Error(`${from} redirects to ${to}, which isn't a page`)
  const url = esc(`${SITE_URL}${to}`)
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Moved to ${esc(to)}</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${url}">
<script>location.replace(${JSON.stringify(to)} + location.search + location.hash)</script>
</head>
<body><a href="${url}">${url}</a></body>
</html>
`
  write(`${dist}${from.slice(1)}.html`, html)
  if (routes.some((r) => r.path.startsWith(`${from}/`))) write(`${dist}${from.slice(1)}/index.html`, html)
}
console.log(`Prerendered meta for ${routes.length} routes, ${Object.keys(redirects).length} redirects`)
