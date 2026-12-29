// The docs' translations. English lives in the pages; this keeps the catalogs in src/i18n/messages in step with them.
//
//   node scripts/i18n.mjs sync              re-extract messages/en, move existing translations to where they belong now,
//                                           drop the ones whose English is gone
//   node scripts/i18n.mjs status [lang]     how much is translated, and which files miss something
//   node scripts/i18n.mjs missing <lang> [path-prefix]   print the untranslated messages, as JSON per catalog
//   node scripts/i18n.mjs export <lang> <dir> [n]   the untranslated messages split in n batches for translators:
//                                           <dir>/<batch>/<part>.en.json, { page: { id: English } }, each id once
//   node scripts/i18n.mjs verify <lang> <dir>/<batch>   what a batch still misses or breaks in its <part>.<lang>.json
//   node scripts/i18n.mjs import <lang> <dir>       merge the translated batches (the broken messages stay out)
//   node scripts/i18n.mjs check             sync state + every translation keeps its placeholders, code and links (CI)
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { catalogOf, root, translatedFiles, fileOptions } from './i18n/files.mjs'
import { transformSource } from './i18n/transform.mjs'
import { covers } from './i18n/catalog.mjs'
import { messageId } from './i18n/hash.mjs'
import { exampleRoutes, getRoutes } from './routes.mjs'

const dir = `${root}src/i18n/messages/`
const LANGS = JSON.parse(readFileSync(`${root}src/i18n/languages.json`, 'utf8')).map((l) => l.id)
const json = (o) => JSON.stringify(o, null, 1) + '\n'

/** catalog → { id: English } as the sources are now */
function extract() {
  const where = new Map() // id → Set of catalogs
  const english = new Map()
  const put = (catalog, text) => {
    const id = messageId(text)
    if (english.has(id) && english.get(id) !== text) throw new Error(`Message id collision: ${JSON.stringify([text, english.get(id)])}`)
    english.set(id, text)
    if (!where.has(id)) where.set(id, new Set())
    where.get(id).add(catalog)
  }
  for (const file of translatedFiles()) {
    const { messages } = transformSource(readFileSync(root + file, 'utf8'), fileOptions(file))
    for (const m of messages) put(catalogOf(file), m)
  }
  // The examples' descriptions live in their registry (raw, since routes.mjs reads them there); ExamplesPage translates them
  for (const r of exampleRoutes()) put('pages/ExamplesPage', r.description)
  // Titles and descriptions of the prerendered pages: only what no page already says
  getRoutes((text) => { if (!english.has(messageId(text))) put('meta', text); return text })
  // Shown by most pages ("Props", "Slots"…): loaded once, with the shell
  const catalogs = {}
  for (const [id, set] of where) {
    const target = set.has('shell') || set.size >= 4 ? 'shell' : null
    for (const c of target ? [target] : set) (catalogs[c] ??= {})[id] = english.get(id)
  }
  return { catalogs, english }
}

function readAll(lang) {
  const base = `${dir}${lang}/`
  if (!existsSync(base)) return {}
  const out = {}
  for (const f of readdirSync(base, { recursive: true })) {
    const p = String(f).replace(/\\/g, '/')
    if (!p.endsWith('.json')) continue
    try { out[p.slice(0, -5)] = JSON.parse(readFileSync(base + p, 'utf8')) } catch (e) { throw new Error(`${lang}/${p}: ${e.message}`) }
  }
  return out
}

function writeAll(lang, catalogs) {
  rmSync(`${dir}${lang}`, { recursive: true, force: true })
  for (const [name, messages] of Object.entries(catalogs)) {
    if (!Object.keys(messages).length) continue
    const file = `${dir}${lang}/${name}.json`
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, json(messages))
  }
}

const flat = (catalogs) => Object.assign({}, ...Object.values(catalogs))

function place(catalogs, translated) {
  const out = {}
  for (const [name, messages] of Object.entries(catalogs)) {
    out[name] = Object.fromEntries(Object.keys(messages).filter((id) => translated[id]).map((id) => [id, translated[id]]))
  }
  return out
}

const tags = (s) => (s.match(/<\/?\d+\/?>|\{\w+\}/g) ?? []).sort().join(' ')
const ticks = (s) => (s.match(/`[^`]+`/g) ?? []).sort().join(' ')
// Names of the API in the prose: camelCase, components, directives, CSS variables, slots (not "#tags", an example)
const NAMES = /(?<![\w-])(?:[a-z]+[A-Z]\w*|M[A-Z][a-z]\w*|v-[a-z][\w-]*|--[a-z][\w-]*|#(?!tags)[a-z][\w-]*)/g
export function problems(en, text) {
  const out = []
  if (tags(en) !== tags(text)) out.push(`placeholders: ${tags(en) || 'none'} → ${tags(text) || 'none'}`)
  if (ticks(en) !== ticks(text)) out.push(`\`code\`: ${ticks(en)} → ${ticks(text)}`)
  const lost = [...new Set(en.match(NAMES))].filter((n) => !text.includes(n.replace(/s$|-style$/, '')))
  if (lost.length) out.push(`names missing: ${lost.join(' ')}`)
  // Tags must nest
  const open = []
  for (const m of text.matchAll(/<(\/?)(\d+)(\/?)>/g)) {
    if (m[3]) continue
    if (!m[1]) open.push(m[2])
    else if (open.pop() !== m[2]) { out.push('tags cross each other'); break }
  }
  if (!text.trim()) out.push('empty')
  return out
}

/** Which pages each language translates, for the note at their foot (src/i18n/translated.json) */
const translatedPages = (catalogs) =>
  json(Object.fromEntries(LANGS.map((lang) => {
    const all = flat(readAll(lang))
    return [lang, Object.keys(catalogs).filter((name) => name.startsWith('pages/') && covers(catalogs[name], all)).map((name) => name.slice(6)).sort()]
  })))
const translatedFile = `${root}src/i18n/translated.json`

const [cmd = 'status', arg, prefix = ''] = process.argv.slice(2)
const { catalogs, english } = extract()

if (cmd === 'sync') {
  writeAll('en', catalogs)
  for (const lang of LANGS) writeAll(lang, place(catalogs, flat(readAll(lang))))
  writeFileSync(translatedFile, translatedPages(catalogs))
  console.log(`${english.size} messages in ${Object.keys(catalogs).length} catalogs`)
} else if (cmd === 'status') {
  for (const lang of arg ? [arg] : LANGS) {
    const done = flat(readAll(lang))
    const all = [...english.keys()]
    const n = all.filter((id) => done[id]).length
    console.log(`${lang}: ${n}/${all.length} (${Math.round((n / all.length) * 100)}%)`)
    if (!arg) continue
    for (const [name, m] of Object.entries(catalogs)) {
      const miss = Object.keys(m).filter((id) => !done[id]).length
      if (miss) console.log(`  ${name}: ${miss} missing of ${Object.keys(m).length}`)
    }
  }
} else if (cmd === 'missing') {
  const done = flat(readAll(arg))
  const out = {}
  for (const [name, m] of Object.entries(catalogs)) {
    if (!name.startsWith(prefix)) continue
    const miss = Object.entries(m).filter(([id]) => !done[id])
    if (miss.length) out[name] = Object.fromEntries(miss)
  }
  console.log(json(out))
} else if (cmd === 'export') {
  const done = flat(readAll(arg))
  const count = Number(process.argv[5] ?? 8)
  const PART = 9000 // characters of English: what a translator comfortably writes in one go
  const seen = new Set()
  const parts = [{}]
  let size = 0
  for (const [name, m] of Object.entries(catalogs)) for (const [id, text] of Object.entries(m)) {
    if (done[id] || seen.has(id)) continue
    seen.add(id)
    if (size > PART) { parts.push({}); size = 0 }
    ;(parts.at(-1)[name] ??= {})[id] = text
    size += text.length
  }
  const each = Math.ceil(parts.length / count)
  parts.forEach((part, i) => {
    const folder = `${prefix}/${String(Math.floor(i / each) + 1).padStart(2, '0')}`
    mkdirSync(folder, { recursive: true })
    writeFileSync(`${folder}/${String((i % each) + 1).padStart(2, '0')}.en.json`, json(part))
  })
  console.log(`${seen.size} messages in ${parts.length} parts, ${each} per batch`)
} else if (cmd === 'verify' || cmd === 'import') {
  // A translated part is flat, { id: text }; tolerate one that kept the pages
  const loose = (o) => Object.assign({}, ...Object.entries(o).map(([k, v]) => (typeof v === 'string' ? { [k]: v } : v)))
  const merged = flat(readAll(arg))
  let bad = 0, good = 0
  for (const f of readdirSync(prefix, { recursive: true }).map(String).filter((f) => f.endsWith('.en.json')).sort()) {
    const wanted = flat(JSON.parse(readFileSync(`${prefix}/${f}`, 'utf8')))
    const file = `${prefix}/${f.replace('.en.json', `.${arg}.json`)}`
    let got = {}
    if (!existsSync(file)) { bad++; console.error(`${file}: not written yet`); continue }
    try { got = loose(JSON.parse(readFileSync(file, 'utf8'))) } catch (e) { bad++; console.error(`${file}: ${e.message}`); continue }
    for (const [id, en] of Object.entries(wanted)) {
      const issues = got[id] ? problems(en, got[id]) : ['missing']
      if (issues.length) { bad++; console.error(`${f} ${id}: ${issues.join('; ')}`) }
      else { good++; if (english.has(id)) merged[id] = got[id] }
    }
  }
  if (cmd === 'import') {
    writeAll(arg, place(catalogs, merged))
    writeFileSync(translatedFile, translatedPages(catalogs))
  }
  console.log(`${good} good, ${bad} to fix`)
  process.exitCode = bad ? 1 : 0
} else if (cmd === 'check') {
  let bad = 0
  if (json(readAll('en')) !== json(Object.fromEntries(Object.entries(readAll('en')).map(([k]) => [k, catalogs[k] ?? {}])))
    || Object.keys(readAll('en')).length !== Object.keys(catalogs).length) { bad++; console.error('messages/en is out of date: run `pnpm i18n sync`') }
  if (!existsSync(translatedFile) || readFileSync(translatedFile, 'utf8') !== translatedPages(catalogs)) { bad++; console.error('translated.json is out of date: run `pnpm i18n sync`') }
  for (const lang of LANGS) for (const [name, m] of Object.entries(readAll(lang))) for (const [id, text] of Object.entries(m)) {
    const en = english.get(id)
    if (!en) { bad++; console.error(`${lang}/${name} ${id}: no such message`); continue }
    for (const p of problems(en, text)) { bad++; console.error(`${lang}/${name} ${id}: ${p}`) }
  }
  console.log(bad ? `${bad} problems` : 'Translations OK')
  process.exitCode = bad ? 1 : 0
} else { console.error(`Unknown command ${cmd}`); process.exitCode = 1 }
