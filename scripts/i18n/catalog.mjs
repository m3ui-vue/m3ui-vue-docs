// Reads the translations for the build scripts (prerendered pages, sitemap).
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { root } from './files.mjs'
import { messageId } from './hash.mjs'

const dir = `${root}src/i18n/messages/`
export const languages = JSON.parse(readFileSync(`${root}src/i18n/languages.json`, 'utf8'))

function read(lang) {
  const base = `${dir}${lang}/`
  if (!existsSync(base)) return {}
  return Object.fromEntries(
    readdirSync(base, { recursive: true })
      .map((f) => String(f).replace(/\\/g, '/'))
      .filter((f) => f.endsWith('.json'))
      .map((f) => [f.slice(0, -5), JSON.parse(readFileSync(base + f, 'utf8'))]),
  )
}

const english = read('en')

/** Below this a page counts as English in that language: reachable, but not offered to search engines */
const ENOUGH = 0.8

/** Whether enough of a catalog's messages are in `translated` */
export function covers(messages, translated) {
  const ids = Object.keys(messages ?? {})
  return ids.length > 0 && ids.filter((id) => translated[id]).length / ids.length >= ENOUGH
}

export function translations(lang) {
  const catalogs = read(lang)
  const all = Object.assign({}, ...Object.values(catalogs))
  return {
    t: (text) => all[messageId(text)] ?? text,
    /** Whether a page (its catalog: 'pages/components/buttons/MButton') is translated */
    has: (page) => covers(english[page], all),
  }
}

/** A route's URLs by language, English first: only the languages that translate it */
export function versionsOf(route, byLang) {
  return [
    { id: 'en', path: route.path },
    ...languages.filter((l) => route.page && byLang[l.id].has(route.page)).map((l) => ({ id: l.id, path: `/${l.id}${route.path === '/' ? '' : route.path}` })),
  ]
}
