// Which docs sources are translated, and into which catalog their messages go.
import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

export const root = fileURLToPath(new URL('../../', import.meta.url))

// Not translated: the changelog, demo assemblies, and Bambo, who has his own lines per language
const EXCLUDED = [/^src\/pages\/ChangelogPage\.vue$/, /^src\/components\/demos\//, /^src\/components\/gallery\//, /^src\/components\/pages\/palette\/PalettePreviewApp\.vue$/, /BamboEasterEgg\.vue$/]

/** What transformSource needs to know about a file (path from the repo root), or null when it isn't translated */
export function fileOptions(path) {
  if (EXCLUDED.some((r) => r.test(path))) return null
  if (/^src\/pages\/.+\.vue$/.test(path)) return { vue: true, scriptData: true }
  if (/^src\/components\/(home|guide)\/.+\.vue$/.test(path)) return { vue: true, scriptData: true }
  if (/^src\/(components\/.+|App)\.vue$/.test(path)) return { vue: true, scriptData: false }
  if (path === 'src/nav/sections.ts' || path === 'src/router.ts' || path === 'src/components/guide/styles/stylesNav.ts') return { vue: false, scriptData: false }
  return null
}

/** 'src/pages/components/buttons/MButton.vue' → 'pages/components/buttons/MButton'; everything else shares 'shell' */
export const catalogOf = (path) => (path.startsWith('src/pages/') ? path.replace(/^src\//, '').replace(/\.vue$/, '') : 'shell')

export function translatedFiles() {
  return readdirSync(`${root}src`, { recursive: true })
    .map((f) => `src/${String(f).replace(/\\/g, '/')}`)
    .filter((f) => fileOptions(f))
    .sort()
}
