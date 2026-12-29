// Finds the prose of a docs source file and rewrites it to go through the site's translations (src/i18n). The pages
// stay plain English: scripts/i18n.mjs uses this to extract the messages, and the Vite plugin (vite-plugin.mjs) to
// compile the pages, so what is extracted is always exactly what is looked up.
//
// What counts as prose:
//  - template text outside demos. A run of text with inline elements or {{ values }} is ONE message, so a language can
//    reorder it: `Uses <code>x</code>, see <a>this</a>` → "Uses <0>x</0>, see <1>this</1>". <code>, <kbd>… keep their
//    content whatever the translation says.
//  - static attributes in ATTRS (title, description, aria-label…), ComponentDemo's included
//  - in {{ }} and those attributes when bound: the strings an expression results in (`open ? 'Close' : 'Open'`,
//    `${n} pages` → "{0} pages")
//  - in pages, strings under KEYS (description, title…) in the script data the template shows outside demos
//    and there too, the sentences in rows written as arrays or helper calls: ['Home / End', 'First / last item'],
//    f('label', 'string', 'Text instead of the time.')
//  - the same data written inline in a binding: :types="[{ name: 'x', description: '…' }]"
//  - anywhere, tr('literal') and msg('literal')
// What stays English: demo previews and their code, example apps, component and prop names.
import { parse, babelParse, MagicString, walk } from 'vue/compiler-sfc'

const ATTRS = new Set(['title', 'description', 'label', 'aria-label', 'alt', 'placeholder', 'subtitle', 'headline', 'text', 'supporting-text', 'eyebrow', 'lead', 'caption', 'hint', 'note', 'heading', 'intro', 'overline', 'toc', 'data-toc-title'])
const KEYS = new Set(['description', 'title', 'label', 'text', 'body', 'subtitle', 'supportingText', 'caption', 'hint', 'note', 'summary', 'question', 'answer', 'q', 'a', 'desc', 'detail', 'lead', 'eyebrow', 'headline', 'use', 'usage', 'why', 'when', 'what', 'blurb', 'heading', 'tagline', 'overline', 'group', 'over', 'ariaLabel', 'components'])
const INLINE = new Set(['a', 'code', 'strong', 'em', 'b', 'i', 'span', 'kbd', 'br', 'small', 'sup', 'sub', 'mark', 'abbr', 'RouterLink', 'router-link', 'MLink', 'InlineCode', 'MKbd'])
/** Inline elements whose content is never translated */
const OPAQUE = new Set(['code', 'kbd', 'br', 'InlineCode', 'MKbd'])
/** Not descended into: code, and live demos */
const SKIP = new Set(['pre', 'code', 'kbd', 'style', 'script', 'ComponentDemo', 'InlineCode', 'MKbd', 'svg'])

const squash = (s) => s.replace(/\s+/g, ' ')

/** Words a person reads, as opposed to an identifier, a value or a component name */
export function isProse(s) {
  const t = s.trim()
  if (!/\p{L}{2}/u.test(t)) return false
  if (/^(https?:|\/|#|\.|@|--|v-)/.test(t) && !/\s/.test(t)) return false
  // A type or a list of values or names: 'a' | 'b', MButton, MFab
  if (!/\p{L}{2}/u.test(t.replace(/'[^']*'|`[^`]*`|\b(string|number|boolean|null|undefined|true|false)\b/g, ''))) return false
  if (/^(\w*[a-z][A-Z]\w*|M[A-Z]\w+)(, (\w*[a-z][A-Z]\w*|M[A-Z]\w+))*$/.test(t)) return false
  if (/\s/.test(t)) return true
  return /^\p{Lu}\p{Ll}+[.!?:…]?$/u.test(t)
}

/** In a row, where a type, a signature or a value sits beside the text: only what reads as words */
export function isRowProse(s) {
  const t = s.trim()
  if (!isProse(t) || /\S\s\|\s\S/.test(t) || /^[\w.$]+(\(.*\)|\[\])?( \/ [\w.$]+(\(.*\))?)*$/.test(t) && !/^\p{Lu}\p{Ll}+( \/ \p{Lu}\p{Ll}+)*$/u.test(t)) return false
  // Values: `base: true + image`, `isbaselayer + image`
  if (/^[a-z]\w*(: \w+)?( \+ \w+)*$/.test(t) && /[:+]/.test(t)) return false
  return !(/^([<{[@#:.]|(import|const|await|app)\b)|=>/.test(t) && !/\p{Ll}{2,} \p{Ll}{2,} \p{L}+/u.test(t))
}

const attrEscape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const jsLiteral = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`

/**
 * @param {string} source
 * @param {{ vue?: boolean, scriptData?: boolean }} opts `scriptData`: also take KEYS strings from the script
 * @returns {{ messages: string[], code: string | null, map: () => any }}
 */
export function transformSource(source, { vue = true, scriptData = false } = {}) {
  const messages = []
  const s = new MagicString(source)
  const add = (m) => { messages.push(m); return m }
  let usesT = false
  let usesTr = false

  let descriptor = null
  if (vue) {
    descriptor = parse(source, { sourceMap: false, ignoreEmpty: false }).descriptor
    if (descriptor.template?.ast) {
      visitChildren(descriptor.template.ast.children)
      // tr('…') written by hand in the template's own expressions
      const byHand = (e) => { for (const m of (e?.content ?? '').matchAll(/\btr\(\s*'((?:\\.|[^'\\])*)'/g)) add(m[1].replace(/\\(.)/g, '$1')) }
      const visit = (n) => {
        if (n.type === 5) byHand(n.content)
        for (const p of n.props ?? []) if (p.type === 7) byHand(p.exp)
        if (n.tag !== 'ComponentDemo') for (const c of n.children ?? []) visit(c)
      }
      visit(descriptor.template.ast)
    }
  }

  // ── Template ────────────────────────────────────────────────────────────────────────────────
  function isInline(n) {
    if (n.type === 2 || n.type === 5 || n.type === 3) return true
    return n.type === 1 && INLINE.has(n.tag) && !n.props.some((p) => p.type === 7 && ['else', 'else-if', 'slot', 'if', 'html', 'text'].includes(p.name))
  }

  function visitChildren(children) {
    let run = []
    const flush = () => { if (run.length) visitRun(run); run = [] }
    for (const n of children) {
      if (isInline(n)) run.push(n)
      else { flush(); visitElement(n) }
    }
    flush()
  }

  function visitElement(n) {
    if (n.type !== 1) return
    if (n.props.some((p) => p.type === 7 && p.name === 'pre')) return
    for (const p of n.props) {
      if (p.type === 7 && p.name === 'bind' && p.exp && ATTRS.has(p.arg?.content)) {
        const exp = translateExpression(p.exp.content)
        if (exp) s.overwrite(p.exp.loc.start.offset, p.exp.loc.end.offset, exp.replace(/&/g, '&amp;').replace(/"/g, '&quot;'))
      } else if (scriptData && p.type === 7 && p.name === 'bind' && /^\s*\[/.test(p.exp?.content ?? '') && !/^(class|style)$/.test(p.arg?.content)) {
        const exp = translateInlineData(p.exp.content)
        if (exp) s.overwrite(p.exp.loc.start.offset, p.exp.loc.end.offset, exp.replace(/&/g, '&amp;').replace(/"/g, '&quot;'))
      }
      if (p.type !== 6 || !p.value || !ATTRS.has(p.name)) continue
      const text = squash(p.value.content).trim()
      if (!isProse(text)) continue
      usesTr = true
      s.overwrite(p.loc.start.offset, p.loc.end.offset, `:${p.name}="${attrEscape(`__tr(${jsLiteral(add(text))})`)}"`)
    }
    if (!SKIP.has(n.tag)) visitChildren(n.children)
  }

  function visitRun(nodes) {
    while (nodes.length && nodes[0].type !== 2 && nodes[0].type !== 5 && nodes[0].type !== 1) nodes = nodes.slice(1)
    while (nodes.length && nodes.at(-1).type === 3) nodes = nodes.slice(0, -1)
    if (!nodes.some((n) => n.type === 2 && /\p{L}{2}/u.test(n.content))) {
      for (const n of nodes) {
        if (n.type === 5) {
          const exp = translateExpression(n.content.content)
          if (exp) s.overwrite(n.loc.start.offset, n.loc.end.offset, `{{ ${exp} }}`)
        } else visitElement(n)
      }
      return
    }
    const start = nodes[0].loc.start.offset
    const end = nodes.at(-1).loc.end.offset
    const slots = []
    const raw = serialize(nodes, slots)
    const message = squash(raw).trim()
    if (!slots.length && !isProse(message)) return
    add(message)
    const before = /^\s/.test(raw) ? "{{ ' ' }}" : ''
    const after = /\s$/.test(raw) ? "{{ ' ' }}" : ''
    if (slots.length) {
      usesT = true
      s.overwrite(start, end, `${before}<I18nT m="${attrEscape(message)}">${slots.join('')}</I18nT>${after}`)
    } else {
      usesTr = true
      s.overwrite(start, end, `${before}{{ __tr(${jsLiteral(message).replace(/\}\}/g, "}' + '}")}) }}${after}`)
    }
  }

  /** The expression with the strings it can result in translated, or null when there are none */
  function translateExpression(code) {
    let ast
    try { ast = babelParse(`(${code})`, { sourceType: 'module', plugins: ['typescript'] }).program.body[0].expression } catch { return null }
    const e = new MagicString(code)
    let changed = false
    const visit = (n) => {
      if (n.type === 'ConditionalExpression') { visit(n.consequent); visit(n.alternate) }
      else if (n.type === 'LogicalExpression') { visit(n.right) }
      else if (n.type === 'ParenthesizedExpression') visit(n.expression)
      else if (n.type === 'StringLiteral' || (n.type === 'TemplateLiteral' && n.quasis.length)) {
        const text = n.type === 'StringLiteral' ? n.value : n.quasis.map((q, i) => q.value.cooked + (n.expressions[i] ? `{${i}}` : '')).join('')
        if (n.type === 'StringLiteral' || !n.expressions.length ? !isProse(text) : !/(^|[\s}])\p{L}{2,}/u.test(text) || !/\s/.test(text)) return
        const vars = (n.expressions ?? []).map((x, i) => `${i}: ${code.slice(x.start - 1, x.end - 1)}`)
        e.overwrite(n.start - 1, n.end - 1, `__tr(${jsLiteral(add(text))}${vars.length ? `, { ${vars.join(', ')} }` : ''})`)
        changed = usesTr = true
      }
    }
    visit(ast)
    return changed ? e.toString() : null
  }

  /** Translates the data's strings: those under KEYS, and the sentences of its rows. `write(node, text)` replaces one. */
  function translateData(root, write) {
    const literal = (n) =>
      n?.type === 'StringLiteral' ? n.value : n?.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : null
    walk(root, {
      enter(n, parent) {
        if (n.type === 'CallExpression' && ['tr', 'msg'].includes(n.callee.name)) return this.skip()
        if (n.type === 'ObjectProperty' && !n.computed) {
          const text = KEYS.has(n.key.name ?? n.key.value) ? literal(n.value) : null
          if (!text || !isProse(text)) return
          write(n.value, text)
          return this.skip()
        }
        // A row: an array in an array, or a call to a helper of the page in one
        const row = parent?.type === 'ArrayExpression' && (n.type === 'ArrayExpression' ? n.elements : n.type === 'CallExpression' && n.callee.type === 'Identifier' ? n.arguments : null)
        for (const cell of row || []) {
          const text = literal(cell)
          if (text && isRowProse(text)) write(cell, text)
        }
      },
    })
  }

  function translateInlineData(code) {
    let ast
    try { ast = babelParse(`(${code})`, { sourceType: 'module', plugins: ['typescript'] }).program.body[0].expression } catch { return null }
    const e = new MagicString(code)
    let changed = false
    translateData(ast, (n, text) => {
      e.overwrite(n.start - 1, n.end - 1, `__tr(${jsLiteral(add(text))})`)
      changed = usesTr = true
    })
    return changed ? e.toString() : null
  }

  /** The message of a run, filling `slots` with the markup each placeholder stands for */
  function serialize(nodes, slots) {
    let out = ''
    for (const n of nodes) {
      if (n.type === 3) continue
      if (n.type === 2) { out += n.content; continue }
      const i = slots.length
      if (n.type === 5) {
        const exp = translateExpression(n.content.content)
        slots.push(`<template #s${i}>${exp ? `{{ ${exp} }}` : source.slice(n.loc.start.offset, n.loc.end.offset)}</template>`)
        out += `{${i}}`
        continue
      }
      const whole = source.slice(n.loc.start.offset, n.loc.end.offset)
      const opaque = OPAQUE.has(n.tag) || !n.children.length || !n.children.every(isInline) || !n.children.some((c) => c.type !== 3 && (c.type !== 2 || /\p{L}/u.test(c.content)))
      if (opaque) {
        slots.push(`<template #s${i}>${whole}</template>`)
        const inner = n.children.length === 1 && n.children[0].type === 2 ? squash(n.children[0].content).trim() : ''
        out += inner && !/<\/?\d/.test(inner) ? `<${i}>${inner}</${i}>` : `<${i}/>`
        continue
      }
      const openEnd = n.children[0].loc.start.offset
      const closeStart = n.children.at(-1).loc.end.offset
      slots.push(`<template #s${i}="{ __c }">${source.slice(n.loc.start.offset, openEnd)}<component :is="__c" />${source.slice(closeStart, n.loc.end.offset)}</template>`)
      out += `<${i}>${serialize(n.children, slots)}</${i}>`
    }
    return out
  }

  // ── Script ──────────────────────────────────────────────────────────────────────────────────
  const blocks = vue
    ? [descriptor.scriptSetup, descriptor.script].filter(Boolean).map((b) => ({ content: b.content, offset: b.loc.start.offset }))
    : [{ content: source, offset: 0 }]
  const shown = scriptData && vue ? identifiersShown(descriptor.template?.ast) : null
  for (const { content, offset } of blocks) {
    let ast
    try { ast = babelParse(content, { sourceType: 'module', plugins: ['typescript'] }).program } catch { continue }
    const literal = (n) =>
      n?.type === 'StringLiteral' ? n.value : n?.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : null

    const used = new Set(shown ?? [])
    const decls = []
    for (const node of ast.body) {
      const d = node.type === 'ExportNamedDeclaration' ? node.declaration : node
      if (d?.type === 'VariableDeclaration') for (const v of d.declarations) if (v.init) decls.push(v)
    }
    // Data reached through a computed the template shows
    for (let grew = true; grew; ) {
      grew = false
      for (const v of decls) {
        if (v.id.type !== 'Identifier' || !used.has(v.id.name) || v.seen) continue
        v.seen = grew = true
        if (/^(computed|\[)/.test(content.slice(v.init.start, v.init.start + 8))) walk(v.init, { enter(n) { if (n.type === 'Identifier') used.add(n.name) } })
      }
    }

    walk(ast, {
      enter(n) {
        if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && (n.callee.name === 'tr' || n.callee.name === 'msg')) {
          const text = literal(n.arguments[0])
          if (text) add(text)
          this.skip()
        }
      },
    })
    if (!scriptData) continue
    for (const v of decls) {
      if (vue && !(v.id.type === 'Identifier' && used.has(v.id.name))) continue
      translateData(v.init, (n, text) => {
        usesTr = true
        s.overwrite(offset + n.start, offset + n.end, `__tr(${jsLiteral(add(text))})`)
      })
    }
  }

  if (usesT || usesTr) {
    const line = `import { tr as __tr, I18nT } from '@/i18n'\n`
    if (!vue) s.prepend(line)
    else if (descriptor.scriptSetup) s.appendLeft(descriptor.scriptSetup.loc.start.offset, `\n${line}`)
    else s.prepend(`<script setup lang="ts">\n${line}</script>\n`)
  }
  return { messages, code: usesT || usesTr ? s.toString() : null, map: () => s.generateMap({ hires: true }) }
}

/** Identifiers a template uses outside its demos */
function identifiersShown(ast) {
  const names = new Set()
  const fromExp = (e) => { if (e?.content) for (const m of e.content.matchAll(/[A-Za-z_$][\w$]*/g)) names.add(m[0]) }
  const visit = (n) => {
    if (n.type === 5) fromExp(n.content)
    for (const p of n.props ?? []) if (p.type === 7 && !(n.tag === 'ComponentDemo')) fromExp(p.exp)
    if (n.tag !== 'ComponentDemo') for (const c of n.children ?? []) visit(c)
  }
  if (ast) visit(ast)
  return names
}
