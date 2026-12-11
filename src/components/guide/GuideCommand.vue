<script setup lang="ts">
/**
 * A terminal command block: inverse-surface panel, one `$` line per command, a copy button, and (by default) a
 * pnpm / npm / yarn / bun switch. Write the command once, for pnpm; the other managers' forms are derived
 * (`pnpm add -D x` → `npm install -D x`, `yarn add -D x`, `bun add -d x`; `pnpm create x --flag` →
 * `npm create x -- --flag`, `yarn create x`, `bun create x`). The chosen manager is shared by every block on the
 * site and remembered (localStorage 'm3ui-docs-pm').
 *
 *   <GuideCommand code="pnpm add @m3ui-vue/m3ui-vue@latest" />
 *   <GuideCommand :code="mcpInstallCode" :pm="false" label="Terminal" />
 *
 * Props (stable):
 *   code   the command(s), pnpm form; several lines allowed, `# …` lines and trailing `# …` comments are shown dimmed
 *   pm     show the package-manager switch and translate (default true); false shows `code` as is
 *   label  caption at the start of the top row (default 'Terminal')
 *   only   limit the switch to some managers, e.g. ['pnpm', 'npm']
 *   wrap   wrap long lines instead of scrolling sideways
 *   tone   'inverse' (default: inverse surface) | 'surface' (surface-container-highest, for a block that already
 *          sits on an inverse panel)
 *
 * scripts/generate-llms.mjs reads `:code="name"` (a string from the page's script) as a bash block.
 */
import { computed } from 'vue'
import { MCopyButton, MIcon } from '@m3ui-vue/m3ui-vue'
import './guide.css'

const props = withDefaults(defineProps<{
  code: string
  pm?: boolean
  label?: string
  only?: PackageManager[]
  wrap?: boolean
  tone?: 'inverse' | 'surface'
}>(), { pm: true, label: 'Terminal', tone: 'inverse' })

const ALL: PackageManager[] = ['pnpm', 'npm', 'yarn', 'bun']
const managers = computed(() => (props.only?.length ? ALL.filter((m) => props.only!.includes(m)) : ALL))

const selected = useSharedPm()
function pick(m: PackageManager) {
  selected.value = m
}
const current = computed<PackageManager>(() => (managers.value.includes(selected.value) ? selected.value : managers.value[0]!))

function translateLine(line: string, to: PackageManager): string {
  if (to === 'pnpm') return line
  const m = line.match(/^(\s*)pnpm\s+(\S+)(.*)$/)
  if (!m) return line
  const [, lead, verb, rest0] = m as unknown as [string, string, string, string]
  // keep a trailing comment apart from the arguments
  const hash = rest0.search(/\s#\s/)
  let rest = hash >= 0 ? rest0.slice(0, hash) : rest0
  const comment = hash >= 0 ? rest0.slice(hash) : ''
  if (verb === 'add') {
    if (to === 'bun') rest = rest.replace(/(^|\s)-D(?=\s|$)/g, '$1-d')
    return `${lead}${to === 'npm' ? 'npm install' : `${to} add`}${rest}${comment}`
  }
  if (verb === 'create') {
    if (to === 'npm') {
      // npm passes flags to the initializer only after `--`
      const flag = rest.search(/\s-/)
      if (flag >= 0) rest = `${rest.slice(0, flag)} --${rest.slice(flag)}`
    } else {
      rest = rest.replace(/^(\s+\S+?)@latest\b/, '$1')
    }
    return `${lead}${to} create${rest}${comment}`
  }
  if (verb === 'dlx') return `${lead}${to === 'npm' ? 'npx' : to === 'bun' ? 'bunx' : 'yarn dlx'}${rest}${comment}`
  if (verb === 'install' || verb === 'i') return `${lead}${to} install${rest}${comment}`
  return `${lead}${to} ${verb}${rest}${comment}`
}

const text = computed(() =>
  props.pm ? props.code.split('\n').map((l) => translateLine(l, current.value)).join('\n') : props.code,
)

// Rendered lines: a prompt for commands, comments dimmed
const lines = computed(() =>
  text.value.split('\n').map((l) => {
    if (/^\s*#/.test(l)) return { cmd: '', comment: l, prompt: false }
    const hash = l.search(/\s#\s/)
    return hash >= 0
      ? { cmd: l.slice(0, hash), comment: l.slice(hash), prompt: l.trim() !== '' }
      : { cmd: l, comment: '', prompt: l.trim() !== '' }
  }),
)

// What the copy button copies: the commands only, without comment lines
const copyText = computed(() =>
  text.value.split('\n').filter((l) => l.trim() && !/^\s*#/.test(l)).map((l) => l.replace(/\s+#\s.*$/, '')).join('\n'),
)
</script>

<script lang="ts">
import { ref, watch, type Ref } from 'vue'

export type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun'

// One choice for the whole site, remembered between visits
const KEY = 'm3ui-docs-pm'
let shared: Ref<PackageManager> | null = null
function useSharedPm(): Ref<PackageManager> {
  if (!shared) {
    let saved: string | null = null
    try { saved = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null } catch { /* private mode */ }
    shared = ref<PackageManager>(saved === 'npm' || saved === 'yarn' || saved === 'bun' ? saved : 'pnpm')
    watch(shared, (v) => {
      try { localStorage.setItem(KEY, v) } catch { /* private mode */ }
    })
  }
  return shared
}
</script>

<template>
  <div class="guide-command" :class="`is-${tone}`">
    <div class="gcm-top">
      <span class="gcm-label">
        <MIcon name="terminal" :size="18" class="shrink-0" />
        <span class="truncate">{{ label }}</span>
      </span>
      <div v-if="pm" class="gcm-pms" role="radiogroup" aria-label="Package manager">
        <button
          v-for="m in managers"
          :key="m"
          type="button"
          role="radio"
          v-state-layer
          class="gcm-pm"
          :class="{ 'is-on': current === m }"
          :aria-checked="current === m"
          @click="pick(m)"
        >{{ m }}</button>
      </div>
      <MCopyButton :value="copyText" label="Copy command" class="gcm-copy" />
    </div>
    <pre class="gcm-pre" :class="{ 'is-wrap': wrap }" dir="ltr"><code><template v-for="(l, i) in lines" :key="i"><span v-if="l.prompt" class="gcm-prompt" aria-hidden="true">$ </span><span>{{ l.cmd }}</span><span v-if="l.comment" class="gcm-comment">{{ l.comment }}</span>{{ i < lines.length - 1 ? '\n' : '' }}</template></code></pre>
  </div>
</template>

<style scoped>
.guide-command {
  --gcm-bg: var(--color-inverse-surface);
  --gcm-fg: var(--color-inverse-on-surface);
  --gcm-accent: var(--color-inverse-primary);
  --gcm-on-accent: var(--color-on-primary-container);
  --m3-content-color: var(--gcm-fg);
  min-width: 0;
  border-radius: 1.5rem;
  background: var(--gcm-bg);
  color: var(--gcm-fg);
  padding: 0.375rem 0.375rem 0.25rem;
}
.guide-command.is-surface {
  --gcm-bg: var(--color-surface-container-highest);
  --gcm-fg: var(--color-on-surface);
  --gcm-accent: var(--color-primary);
  --gcm-on-accent: var(--color-on-primary);
}
.gcm-top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  padding-inline-start: 0.75rem;
}
.gcm-label {
  display: inline-flex;
  min-width: 0;
  align-items: center;
  gap: 0.5rem;
  margin-inline-end: auto;
  opacity: 0.8;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
}
.gcm-pms {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 0.125rem;
  border-radius: 9999px;
  background: color-mix(in srgb, var(--gcm-fg) 10%, transparent);
  padding: 0.1875rem;
}
.gcm-pm {
  position: relative;
  overflow: hidden;
  height: 1.875rem;
  min-width: 2.75rem;
  border-radius: 9999px;
  padding-inline: 0.625rem;
  color: inherit;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: var(--text-label-large);
  line-height: 1;
  cursor: pointer;
  transition: background-color 200ms, color 200ms;
}
.gcm-pm.is-on {
  background: var(--gcm-accent);
  color: var(--gcm-on-accent);
  font-weight: 600;
}
.gcm-pm:focus-visible {
  outline: 3px solid var(--gcm-accent);
  outline-offset: 2px;
}
.gcm-copy {
  flex: none;
}
.gcm-pre {
  margin: 0;
  overflow-x: auto;
  padding: 0.5rem 0.875rem 0.875rem;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: var(--text-body-medium);
  line-height: 1.7;
  white-space: pre;
  scrollbar-width: thin;
}
.gcm-pre.is-wrap {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.gcm-prompt {
  color: var(--gcm-accent);
  user-select: none;
}
.gcm-comment {
  opacity: 0.6;
}
</style>
