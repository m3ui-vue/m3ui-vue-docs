/**
 * The site's own text in other languages. A language is a URL prefix (/es/components/…), fixed for as long as the page
 * is open: the router takes the prefix as its base (see router.ts), so routes, links and `route.path` read the same in
 * every language, and switching language loads the other URL.
 *
 * Pages are written in English and compiled to `tr()` / `<I18nT>` by scripts/i18n/vite-plugin.mjs; a message with no
 * translation shows in English. By hand it's only needed for strings in scripts: `tr('Text')`, or `msg('Text')` to
 * have a string extracted and translate it later. Catalogs: messages/<lang>, kept in step by scripts/i18n.mjs.
 */
import { Fragment, defineComponent, h, ref, type VNodeChild } from 'vue'
import languages from './languages.json'
import translatedPages from './translated.json'

/** Languages the site itself is translated to, English aside */
export const siteLanguages: { id: string; label: string }[] = languages

const prefix = typeof location === 'undefined' ? '' : location.pathname.split('/')[1] ?? ''
/** The language of this page load: 'en', or the one in the URL */
export const lang = siteLanguages.some((l) => l.id === prefix) ? prefix : 'en'
/** What the router's paths hang from: '/' or '/es/' */
export const langBase = lang === 'en' ? '/' : `/${lang}/`

const messages = new Map<string, string>()
const sources = new Map<string, string>()

const catalogs = import.meta.glob<{ default: Record<string, string> }>(['./messages/*/**/*.json', '!./messages/en/**', '!./messages/*/meta.json'])

// Code in plain Arabic text whose symbols would jump to its other side (@nuxtjs/i18n, #item, --m3-dir, fn(x), 350+):
// kept left to right with Unicode isolates, here so the translations stay free of invisible characters. What's in backticks becomes a <code>, isolated by main.css
const CODE = /`[^`]*`|(?:[@#$]|--|\.\.\.)[A-Za-z][\w./:@-]*\w|[A-Za-z_$][\w.]*\((?:[^()<>\u0600-\u06FF]|\([^()<>\u0600-\u06FF]*\))*\)|\[[^\]<>\u0600-\u06FF]+\]|\d+\+/g
const isolateCode = (text: string) => text.replace(CODE, (s) => (s[0] === '`' ? s : `\u2066${s}\u2069`))

async function load(name: string): Promise<boolean> {
  const loader = catalogs[`./messages/${lang}/${name}.json`]
  if (!loader) return false
  try {
    for (const [id, text] of Object.entries((await loader()).default)) messages.set(id, lang === 'ar' ? isolateCode(text) : text)
    return true
  } catch {
    return false // offline or a stale chunk: the page reads in English
  }
}

/** Whether the page on screen has a translation (see TranslationNote.vue) */
export const pageTranslated = ref(true)

/** Loads a page's messages; its module may only run afterwards, since its data is translated as it's created */
export const loadPageMessages = (page: string) => load(`pages/${page}`)
/** Whether a page counts as translated to this language (most of its messages, see scripts/i18n/catalog.mjs) */
export const isTranslated = (page: string) => (translatedPages as Record<string, string[]>)[lang]?.includes(page) ?? false

// Every translated module imports this one, so they all wait for the shell's messages
if (lang !== 'en') {
  document.documentElement.lang = lang
  await load('shell')
}

/** Same as scripts/i18n/hash.mjs */
function messageId(text: string): string {
  let a = 0xdeadbeef, b = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i)
    a = Math.imul(a ^ ch, 2654435761)
    b = Math.imul(b ^ ch, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(8, '0').slice(-8)
}

const fill = (text: string, vars?: Record<string, string | number>) =>
  vars ? text.replace(/\{(\w+)\}/g, (all, k: string) => String(vars[k] ?? all)) : text

/** `text` in the page's language. `{name}` placeholders take their values from `vars`. */
export function tr(text: string, vars?: Record<string, string | number>): string {
  if (lang === 'en') return fill(text, vars)
  const translated = messages.get(messageId(text))
  if (!translated) return fill(text, vars)
  sources.set(translated, text)
  return fill(translated, vars)
}

/** Marks a string for extraction without translating it here */
export const msg = (text: string) => text

/** The English a translated string came from (anchors are named after it, so they're the same in every language) */
export const sourceOf = (text: string) => sources.get(text) ?? text

type Node = string | { i: number; value: boolean; children: Node[] }
const parsed = new Map<string, Node[]>()

function parseMessage(text: string): Node[] {
  let nodes = parsed.get(text)
  if (nodes) return nodes
  nodes = []
  const stack: { i: number; into: Node[] }[] = [{ i: -1, into: nodes }]
  let last = 0
  for (const m of text.matchAll(/<(\/?)(\d+)(\/?)>|\{(\d+)\}/g)) {
    const into = stack[stack.length - 1]!.into
    if (m.index > last) into.push(text.slice(last, m.index))
    last = m.index + m[0].length
    if (m[4]) into.push({ i: Number(m[4]), value: true, children: [] })
    else if (m[1]) { if (stack.length > 1) stack.pop() }
    else {
      const node = { i: Number(m[2]), value: false, children: [] as Node[] }
      into.push(node)
      if (!m[3]) stack.push({ i: node.i, into: node.children })
    }
  }
  if (last < text.length) stack[stack.length - 1]!.into.push(text.slice(last))
  parsed.set(text, nodes)
  return nodes
}

/** A message with markup: `m` is the English with <0>…</0> and {1} placeholders, slot `s<n>` renders each one */
export const I18nT = defineComponent({
  name: 'I18nT',
  inheritAttrs: false,
  props: { m: { type: String, required: true } },
  setup(props, { slots }) {
    const render = (nodes: Node[]): VNodeChild[] =>
      nodes.map((n) => (typeof n === 'string' ? n : slots[`s${n.i}`]?.({ __c: h(Fragment, null, render(n.children) as never) })))
    return () => render(parseMessage(tr(props.m)))
  },
})
