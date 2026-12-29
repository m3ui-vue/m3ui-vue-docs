// Generates public/sitemap.xml from the route list in routes.mjs. Runs before `vite build` so the
// file lands in dist/ via Vite's public/ passthrough.
import { writeFileSync } from 'node:fs'
import { SITE_URL, getRoutes } from './routes.mjs'
import { languages, translations, versionsOf } from './i18n/catalog.mjs'

const byLang = Object.fromEntries(languages.map((l) => [l.id, translations(l.id)]))
const entries = getRoutes().map((r) => versionsOf(r, byLang))
const lastmod = new Date().toISOString().slice(0, 10)

// Every language's URL lists all of them, itself included, as Google asks
const urls = entries
  .flatMap((versions) => {
    const links = versions.length > 1
      ? versions.map((v) => `\n    <xhtml:link rel="alternate" hreflang="${v.id}" href="${SITE_URL}${v.path}"/>`).join('')
      : ''
    return versions.map((v) => `  <url>\n    <loc>${SITE_URL}${v.path}</loc>\n    <lastmod>${lastmod}</lastmod>${links}\n  </url>`)
  })
  .join('\n')

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml)
console.log(`Generated sitemap.xml with ${entries.flat().length} URLs`)
