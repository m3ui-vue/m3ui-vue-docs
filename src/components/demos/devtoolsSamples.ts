// Sample data for the DevTools pages (MGitGraph, MHexEditor, MFileExplorer, MDockLayout, MEditorTabs): a generated
// repository history, a small PNG file's bytes and a project's file tree. Deterministic (seeded), so every visit shows
// the same data.
import type { FileEntry, GitCommit } from '@m3ui-vue/m3ui-vue'

function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const authors = ['Ada Okafor', 'Mateo Rossi', 'Yuki Tanaka', 'Lena Fischer', 'Priya Nair', 'Sam Carter', 'Inés Duarte']
const features = ['dark-mode', 'search-v2', 'offline-sync', 'billing', 'onboarding', 'push-notifications', 'export-csv', 'a11y-audit', 'rtl', 'perf/startup', 'charts', 'i18n-polish']
const verbs = ['Add', 'Fix', 'Refactor', 'Update', 'Remove', 'Improve', 'Rename', 'Document', 'Test']
const things = [
  'the settings screen', 'token refresh', 'list virtualization', 'the date parser', 'keyboard navigation', 'the toolbar overflow',
  'image caching', 'the release script', 'error boundaries', 'focus trapping', 'the empty state', 'CSV quoting', 'flaky e2e test',
  'the theme switcher', 'locale fallbacks', 'bundle size', 'the router guard', 'retry with backoff', 'scroll restoration',
]
const types = ['feat', 'fix', 'refactor', 'docs', 'test', 'chore', 'perf']

/**
 * A history of `count` commits, newest first in topological order: a main line with feature branches that fork, get a
 * few commits (interleaved with main's) and merge back, tags on some merges, two branches still open at the top.
 */
export function makeHistory(count = 1500, seed = 7): GitCommit[] {
  const r = rng(seed)
  const pick = <T>(a: readonly T[]) => a[Math.floor(r() * a.length)]!
  const hex = () => Array.from({ length: 40 }, () => '0123456789abcdef'[Math.floor(r() * 16)]).join('')
  const out: GitCommit[] = []
  const now = Date.now()
  let t = now - count * 3.1 * 3600_000
  const commit = (parents: string[], message: string, author = pick(authors)) => {
    t += (0.4 + r() * 5) * 3600_000
    const c: GitCommit = { hash: hex(), parents, message, author, date: Math.min(t, now - 60_000) }
    out.push(c)
    return c.hash
  }
  let main = commit([], 'Initial commit', authors[0])
  const open: { name: string; tip: string; left: number }[] = []
  let featureNo = 0
  let tagMinor = 0
  while (out.length < count - 6) {
    const roll = r()
    if (roll < 0.12 && open.length < 3) {
      const name = `feature/${features[featureNo++ % features.length]}`
      open.push({ name, tip: main, left: 1 + Math.floor(r() * 5) })
    } else if (open.length && roll < 0.6) {
      const b = pick(open)
      if (b.left > 0) {
        b.tip = commit([b.tip], `${pick(types)}: ${pick(verbs).toLowerCase()} ${pick(things)}`)
        b.left--
      } else {
        main = commit([main, b.tip], `Merge branch '${b.name}'`)
        open.splice(open.indexOf(b), 1)
        if (r() < 0.25) {
          tagMinor++
          out[out.length - 1]!.refs = [{ name: `v1.${tagMinor}.0`, type: 'tag' }]
        }
      }
    } else {
      main = commit([main], `${pick(verbs)} ${pick(things)}`)
    }
  }
  // Two branches still open, and main ahead of origin by two commits
  const wip = commit([main], 'feat: draft the plugin API', 'Yuki Tanaka')
  const wip2 = commit([wip], 'wip: plugin registry', 'Yuki Tanaka')
  const pushed = commit([main], 'Fix the changelog link')
  const hot = commit([pushed], 'fix: crash when the cache is empty', 'Priya Nair')
  main = commit([hot], 'Bump version to 1.9.0')
  out.find((c) => c.hash === wip2)!.refs = [{ name: 'feature/plugins', type: 'branch' }, { name: 'origin/feature/plugins', type: 'remote' }]
  out.find((c) => c.hash === pushed)!.refs = [{ name: 'origin/main', type: 'remote' }]
  out.find((c) => c.hash === main)!.refs = [{ name: 'main', type: 'head' }, { name: 'v1.9.0', type: 'tag' }]
  return out.reverse()
}

/** A small PNG file (signature, IHDR, a tEXt chunk, some IDAT bytes, IEND) */
export function makePng(): Uint8Array {
  const r = rng(42)
  const bytes: number[] = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
  const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0))
  const chunk = (type: string, data: number[]) => {
    bytes.push(...u32(data.length), ...ascii(type), ...data, ...u32(Math.floor(r() * 0xffffffff)))
  }
  chunk('IHDR', [...u32(512), ...u32(512), 8, 6, 0, 0, 0])
  chunk('tEXt', [...ascii('Software'), 0, ...ascii('M3 Lightbench 2.1 (m3ui-vue)')])
  chunk('tEXt', [...ascii('Title'), 0, ...ascii('Sunset over the bay')])
  chunk('IDAT', Array.from({ length: 1400 }, () => Math.floor(r() * 256)))
  chunk('IEND', [])
  return new Uint8Array(bytes)
}

const d = (daysAgo: number, h = 10) => {
  const x = new Date()
  x.setDate(x.getDate() - daysAgo)
  x.setHours(h, (daysAgo * 17) % 60, 0, 0)
  return x
}

/** A web app's project tree */
export function makeProject(): FileEntry[] {
  return [
    {
      id: 'src', name: 'src', type: 'folder', modified: d(0, 9), children: [
        {
          id: 'components', name: 'components', type: 'folder', modified: d(0, 9), children: [
            { id: 'c-app-bar', name: 'AppBar.vue', type: 'file', size: 3412, modified: d(0, 9) },
            { id: 'c-file-row', name: 'FileRow.vue', type: 'file', size: 2210, modified: d(2) },
            { id: 'c-settings', name: 'SettingsDialog.vue', type: 'file', size: 6120, modified: d(5) },
            { id: 'c-search', name: 'SearchPanel.vue', type: 'file', size: 4876, modified: d(1, 16) },
          ],
        },
        {
          id: 'composables', name: 'composables', type: 'folder', modified: d(3), children: [
            { id: 'u-auth', name: 'useAuth.ts', type: 'file', size: 1890, modified: d(3) },
            { id: 'u-files', name: 'useFiles.ts', type: 'file', size: 2765, modified: d(6) },
          ],
        },
        {
          id: 'assets', name: 'assets', type: 'folder', modified: d(12), children: [
            { id: 'a-logo', name: 'logo.svg', type: 'file', size: 2304, modified: d(40) },
            { id: 'a-hero', name: 'hero.webp', type: 'file', size: 184320, modified: d(12) },
            { id: 'a-font', name: 'Inter.woff2', type: 'file', size: 98200, modified: d(90) },
          ],
        },
        { id: 'app', name: 'App.vue', type: 'file', size: 1450, modified: d(0, 11) },
        { id: 'main', name: 'main.ts', type: 'file', size: 612, modified: d(8) },
        { id: 'router', name: 'router.ts', type: 'file', size: 1288, modified: d(4) },
        { id: 'style', name: 'style.css', type: 'file', size: 940, modified: d(9) },
      ],
    },
    {
      id: 'public', name: 'public', type: 'folder', modified: d(30), children: [
        { id: 'p-favicon', name: 'favicon.ico', type: 'file', size: 15086, modified: d(120) },
        { id: 'p-robots', name: 'robots.txt', type: 'file', size: 68, modified: d(120) },
      ],
    },
    {
      id: 'docs', name: 'docs', type: 'folder', modified: d(2), children: [
        { id: 'd-guide', name: 'getting-started.md', type: 'file', size: 7340, modified: d(2) },
        { id: 'd-arch', name: 'architecture.pdf', type: 'file', size: 1_240_000, modified: d(21) },
        { id: 'd-metrics', name: 'metrics.xlsx', type: 'file', size: 88_400, modified: d(7) },
        { id: 'd-demo', name: 'demo.mp4', type: 'file', size: 24_800_000, modified: d(14) },
      ],
    },
    { id: 'tests', name: 'tests', type: 'folder', modified: d(1), children: [
      { id: 't-files', name: 'files.spec.ts', type: 'file', size: 3880, modified: d(1) },
    ] },
    { id: 'readme', name: 'README.md', type: 'file', size: 4210, modified: d(2) },
    { id: 'pkg', name: 'package.json', type: 'file', size: 1032, modified: d(0, 8) },
    { id: 'lock', name: 'pnpm-lock.yaml', type: 'file', size: 214_500, modified: d(0, 8) },
    { id: 'vite', name: 'vite.config.ts', type: 'file', size: 702, modified: d(15) },
    { id: 'docker', name: 'Dockerfile', type: 'file', size: 488, modified: d(60) },
    { id: 'release', name: 'release.sh', type: 'file', size: 1120, modified: d(33) },
    { id: 'license', name: 'LICENSE', type: 'file', size: 1068, modified: d(300) },
  ]
}

/** Some photos, for a grid */
export function makePhotos(): FileEntry[] {
  const names = ['Lisbon tram.jpg', 'Harbor at dusk.jpg', 'Market stall.heic', 'Fog over pines.jpg', 'Desert road.png', 'Night market.jpg', 'Glacier lagoon.jpg', 'Old town roofs.webp', 'Lighthouse.jpg', 'Rice terraces.jpg', 'Coffee art.heic', 'Train window.mov']
  return [
    { id: 'ph-raw', name: 'RAW', type: 'folder', modified: d(3), children: [] },
    ...names.map((name, i) => ({ id: `ph-${i}`, name, type: 'file' as const, size: 1_800_000 + ((i * 731_113) % 5_000_000), modified: d(i * 3 + 1, 18) })),
  ]
}
