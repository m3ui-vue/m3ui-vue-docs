<script setup lang="ts">
// Bambo, the easter egg (see useBambo.ts). He bounces in from his corner and types a line like he does in the terminal.
// While he's out he has a life of his own: every few seconds a random beat (a look to one side, a glance at the
// pointer, a wink, a yawn, a whistle), and when nothing happens for a while he dozes off (as a Bun, with floating z's).
// His body is an MShape that spring-morphs with his mood: Heart happy, SoftBurst surprised, Boom scared, Bun asleep.
// He reacts to what's done on the page (theme, palette, direction, language, navigating, scrolling, copying,
// searching, selecting, clicking, leaving the tab, resizing) and to people trying the component demos (bambo/demoWatch).
// He can be dragged to any corner and stays there (also across visits); while the page scrolls he ducks out of the way,
// only his eyes peeking over the screen edge or from under the top bar. He remembers you between visits
// (bambo/memory), speaks the site's language (bambo/lines), and keeps secrets: the Konami code (party), typing
// "dance", "sleep" or "achievements", a double click (he sneezes confetti), press and hold (his hidden achievements).
// Escape or the close button sends him away; asleep for long, he leaves on his own.
// He also answers in a terminal, like create-m3ui's Bambo: `bambo` in the DevTools console wakes him (bambo/console),
// `?bambo=create` (a link from create-m3ui) has him recognize you from there, and a visit from a localhost page gets a
// guess that he scaffolded it.
// Motion: the corner move and the duck are expressive springs (useSpring, rAF only while they settle), the morphs are
// MShape's own; everything else is timers and short CSS animations, nothing runs per frame while he idles.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { MIconButton, MShape, fireConfetti, motionSprings, palettes, shouldReduceMotion, useSpring, type ShapeName, type SpringSpec } from '@m3ui-vue/m3ui-vue'
import BamboFace, { type Eyes, type Mouth } from '@/components/bambo/BamboFace.vue'
import { bamboAwake, bamboFoundBy, bamboFromLocalhost, bamboWakes, wakeBambo, type BamboFoundBy } from '@/composables/useBambo'
import { spotlightOpen } from '@/composables/useSpotlightSearch'
import { activeLocaleId } from '@/composables/useSiteLocale'
import { siteDirection } from '@/composables/useSiteDirection'
import { fill, trophyIds, trophyName, variants, type LineKey, type TrophyId } from '@/composables/bambo/lines'
import { corners, earn, earned, memory, recordWake, save, setCorner, type Corner } from '@/composables/bambo/memory'
import { watchDemos, type DemoHit } from '@/composables/bambo/demoWatch'
import { installBamboConsole } from '@/composables/bambo/console'

const route = useRoute()
const router = useRouter()
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]!
const between = (a: number, b: number) => a + Math.random() * (b - a)
const reduced = () => shouldReduceMotion()
const reducedMotion = ref(false)

// ---- What he says, in the site's language ----

const said = ref('')
/** A random variant of a line (not the one he just said), placeholders filled */
function t(key: LineKey, vars?: Record<string, string | number>): string {
  const all = variants(activeLocaleId.value, key)
  const fresh = all.filter((l) => fill(l, vars) !== said.value)
  return fill(pick(fresh.length ? fresh : all), vars)
}
const label = (key: LineKey) => variants(activeLocaleId.value, key)[0]!

const helloLine: Record<BamboFoundBy, LineKey> = { logo: 'hello_logo', keys: 'hello_keys', terminal: 'hello_terminal', create: 'hello_create', link: 'hello_link' }
/** A localhost visit gets his guess once, on the first wake */
let localhostSaid = !bamboFromLocalhost
function wakeLine(n: number, firstEver: boolean, newDay: boolean): string {
  const by = bamboFoundBy.value
  // Called from a terminal or a link, he says how he knows
  if (by === 'create') return t(firstEver || !memory.trophies['old-pals'] ? 'hello_create' : 'create_again')
  if (by === 'terminal' || by === 'link') return t(helloLine[by])
  if (!localhostSaid) {
    localhostSaid = true
    return t('localhost')
  }
  if (firstEver) return t(helloLine[by])
  if (memory.totalWakes === 9) return t('wake9')
  if (n === 1 && newDay && memory.dayCount > 1) return t('back_day', { day: memory.dayCount })
  if (n === 1 && memory.todayWakes > 1) return t('back_today', { n: memory.todayWakes })
  return t(n <= 2 ? 'wake2' : n === 3 ? 'wake3' : n < 7 ? 'wake_few' : 'wake_many')
}

const page = computed(() => (route.meta.title as string | undefined)?.split(' · ')[0])
function chatter(): string {
  const loc = activeLocaleId.value
  const pool = [
    ...variants(loc, 'facts'),
    ...variants(loc, bamboFoundBy.value === 'logo' ? 'hint_keys' : 'hint_logo'),
    ...(bamboFoundBy.value === 'terminal' ? [] : variants(loc, 'hint_terminal')),
    ...(page.value && route.path !== '/' ? variants(loc, 'fact_page').map((l) => fill(l, { page: page.value! })) : []),
  ]
  return pick(pool.filter((l) => l !== said.value))
}

const text = ref('')
let typing: ReturnType<typeof setInterval> | undefined
function say(line: string) {
  panel.value = 'say'
  said.value = line
  text.value = ''
  clearInterval(typing)
  const chars = [...line]
  if (reduced()) {
    text.value = line
    return
  }
  let i = 0
  typing = setInterval(() => {
    text.value = chars.slice(0, ++i).join('')
    if (i >= chars.length) clearInterval(typing)
  }, 28)
}

// ---- His face, body shape and color ----

type Mood = 'calm' | 'happy' | 'excited' | 'surprised' | 'scared' | 'dizzy' | 'curious' | 'love'
const moodShape: Record<Mood, ShapeName> = {
  calm: 'Cookie9Sided',
  happy: 'Heart',
  love: 'Heart',
  excited: 'Sunny',
  surprised: 'SoftBurst',
  scared: 'Boom',
  dizzy: 'Puffy',
  curious: 'Clover4Leaf',
}
type Tone = 'primary' | 'secondary' | 'tertiary'
const face = reactive({ eyes: 'open' as Eyes, mouth: 'smile' as Mouth, x: 0, y: 0, blush: false })
const shape = ref<ShapeName>('Cookie9Sided')
const tone = ref<Tone>('primary')
const asleep = ref(false)

/** Sets the face (where he looks, -1…1; his mood's shape), then back to the resting face after `ms` */
let faceTimer: ReturnType<typeof setTimeout> | undefined
function express(eyes: Eyes, mouth: Mouth, look: [number, number] = [0, 0], ms = 1400, blush = false, mood: Mood = 'calm', color: Tone = mood === 'love' ? 'tertiary' : 'primary') {
  Object.assign(face, { eyes, mouth, x: look[0], y: look[1], blush })
  if (!dancing.value) {
    shape.value = moodShape[mood]
    tone.value = color
  }
  clearTimeout(faceTimer)
  if (ms > 0) faceTimer = setTimeout(rest, ms)
}
function rest() {
  if (asleep.value || dancing.value) return
  if (ducked.value) return peekFace()
  Object.assign(face, { eyes: 'open', mouth: 'smile', x: 0, y: 0, blush: false })
  shape.value = 'Cookie9Sided'
  tone.value = 'primary'
}
/** A little hop: restarts the animation without remounting him (on a wrapper whose class Vue never rewrites) */
const hopper = ref<HTMLElement>()
function bounce() {
  const el = hopper.value
  if (!el) return
  el.classList.remove('bambo-hop')
  void el.offsetWidth
  el.classList.add('bambo-hop')
}

// ---- Where he sits: a corner (dragged there, saved), springing between corners ----

const corner = computed<Corner>(() => memory.corner)
const isTop = computed(() => corner.value.startsWith('top'))
const isStart = computed(() => corner.value.endsWith('start'))
const rtl = computed(() => siteDirection.value === 'rtl')
const barBottom = ref(64)
function measureBar() {
  const bar = [...document.querySelectorAll('header')].find((h) => !h.closest('main, [data-bambo]'))
  barBottom.value = Math.min(160, Math.max(0, bar?.getBoundingClientRect().bottom ?? 64))
}
const rootClass = computed(() => [
  isTop.value ? 'bambo-top' : 'bottom-6',
  isStart.value ? 'start-6' : 'end-6',
])
const rootStyle = computed(() => {
  // Which corner of the bubble it grows from (physical: transform-origin has no logical keywords)
  const right = isStart.value === rtl.value
  return {
    zIndex: 450,
    top: isTop.value ? `${barBottom.value + 16}px` : undefined,
    '--bambo-origin': `${right ? '100%' : '0%'} ${isTop.value ? '0%' : '100%'}`,
  }
})
// The bubble's corner nearest to him stays small, like a speech tail
const tailClass = computed(() => (isTop.value ? (isStart.value ? 'rounded-ss-md' : 'rounded-se-md') : isStart.value ? 'rounded-es-md' : 'rounded-ee-md'))

const mover = ref<HTMLElement>()
const body = ref<HTMLElement>()
const clipper = ref<HTMLElement>()
const ducker = ref<HTMLElement>()

// The whole of him (bubble included) is offset by a spring: a drag sets it directly, a drop springs it home
const fly = reactive({ x: 0, y: 0 })
const flySpring = useSpring(
  () => [fly.x, fly.y],
  ([x, y]) => {
    if (mover.value) mover.value.style.transform = x || y ? `translate(${x}px, ${y}px)` : ''
  },
  motionSprings.expressive.defaultSpatial,
)

async function moveTo(next: Corner) {
  const el = body.value
  if (!el) return
  const before = el.getBoundingClientRect()
  const changed = next !== memory.corner
  if (changed) setCorner(next)
  measureBar()
  await nextTick()
  const after = el.getBoundingClientRect()
  // FLIP: stay exactly where he is in the new layout, then spring to rest
  fly.x += before.left - after.left
  fly.y += before.top - after.top
  flySpring.snap()
  fly.x = 0
  fly.y = 0
  if (changed) {
    award('moved')
    if (corners.every((c) => memory.cornersVisited.includes(c))) award('corners')
  }
}

// ---- Life: a random beat every few seconds, dozing off when nothing happens ----

let pointer: { x: number; y: number } | null = null
let lastActivity = Date.now()
let lastTalk = Date.now()
let wokeAt = Date.now()
let sleptAt = 0

/** Where (-1…1) a point on the page is, seen from his face */
function lookAt(p: { x: number; y: number }): [number, number] {
  const r = body.value?.getBoundingClientRect()
  if (!r) return [0, 0]
  const dx = p.x - (r.left + r.width / 2)
  const dy = p.y - (r.top + r.height / 2)
  const d = Math.hypot(dx, dy) || 1
  return [dx / d, dy / d]
}

const beats: [number, () => void][] = [
  [3, () => express('side', 'smile', [-1, 0], between(900, 1600))],
  [3, () => express('side', 'smile', [1, 0], between(900, 1600))],
  [2, () => express('open', 'flat', [0, -1], 1200)],
  [3, () => pointer && express('open', 'smile', lookAt(pointer), 1600)],
  [1, () => express('wink', 'grin', [0, 0], 900)],
  [1, () => express('happy', 'grin', [0, 0], 1200, false, 'happy')],
  [1, () => express('closed', 'o', [0, -0.5], 1300)], // a yawn
  [1, () => express('open', 'o', [0.6, -0.8], 1500, false, 'curious')], // whistling
  // A rare early nap: only after a quiet spell, and never in his first minute up
  [1, () => (Date.now() - lastActivity > 15000 && Date.now() - wokeAt > 60000 ? doze() : express('open', 'flat', [-0.7, 0.6], 1100))],
  [2, () => {}],
]
const weight = beats.reduce((s, [w]) => s + w, 0)

let lifeTimer: ReturnType<typeof setTimeout> | undefined
function live() {
  clearTimeout(lifeTimer)
  lifeTimer = setTimeout(() => {
    if (!bamboAwake.value) return
    const idle = Date.now() - lastActivity
    if (asleep.value) {
      // Asleep for long: he goes back where he came from
      if (Date.now() - sleptAt > 45000) return close()
    } else if (dancing.value || dragging.value || ducked.value || panel.value === 'trophies') {
      // busy
    } else if (idle > 20000 && Date.now() - lastTalk > 8000) {
      doze()
    } else if (!reduced() || Math.random() < 0.3) {
      let r = Math.random() * weight
      for (const [w, beat] of beats) if ((r -= w) < 0) {
        beat()
        break
      }
    }
    live()
  }, between(2500, 6000))
}

function doze() {
  if (asleep.value) return
  stopDance()
  asleep.value = true
  sleptAt = Date.now()
  clearTimeout(faceTimer)
  Object.assign(face, { eyes: 'closed', mouth: 'sleep', x: 0, y: 0.3, blush: false })
  shape.value = 'Bun'
  tone.value = 'secondary'
  award('saw-sleep', 2500)
}

/** Woken by something: startled (a Boom), then back to normal */
function rouse(line?: string) {
  if (!asleep.value) return false
  asleep.value = false
  express('wide', 'o', [0, 0], 1100, false, 'scared')
  bounce()
  say(line ?? t('roused'))
  lastTalk = Date.now()
  scheduleAnnounce(2600)
  return true
}

// ---- Reacting to what's done on the page ----

const lastSaid: Record<string, number> = {}
/** How many times he's talked about each kind of event since he woke up */
const told: Record<string, number> = {}
// A pause he keeps between two remarks about the page: closer together, he only pulls a face
const TALK_GAP = 8000
interface ReactOpts { cooldown?: number; look?: [number, number]; blush?: boolean; hop?: boolean; mood?: Mood }
/**
 * Says something about an event, at most every `cooldown` ms for that kind. Something done to him (`cooldown: 0`)
 * always gets an answer; the rest only after a pause since he last talked, and less the more he's seen it (always
 * the first time, then one time in two, one in three…): otherwise he just glances and pulls the face
 */
function react(kind: string, line: string, eyes: Eyes, mouth: Mouth, opts: ReactOpts = {}): boolean {
  if (!bamboAwake.value || dragging.value) return false
  const now = Date.now()
  if (now - (lastSaid[kind] ?? 0) < (opts.cooldown ?? 6000)) return false
  lastSaid[kind] = now
  lastActivity = now
  if (opts.cooldown !== 0 && !asleep.value) {
    const n = told[kind] ?? 0
    if (now - lastTalk < TALK_GAP || Math.random() > 1 / (1 + n)) {
      if (!dancing.value && panel.value !== 'trophies') express(eyes, mouth, opts.look, 1000, opts.blush)
      return false
    }
    told[kind] = n + 1
  }
  if (rouse(asleep.value ? `${t('roused').split(/(?<=[!?.。！？])\s*/)[0]} ${line}` : undefined)) return true
  lastTalk = now
  if (ducked.value) unduck(true)
  express(eyes, mouth, opts.look, 1800, opts.blush, opts.mood)
  if (opts.hop) bounce()
  say(line)
  return true
}

const html = document.documentElement
const mountedAt = Date.now()
const seen = { dark: html.classList.contains('dark'), palette: html.dataset.palette ?? '', dir: html.dir }
const observer = new MutationObserver(() => {
  const now = { dark: html.classList.contains('dark'), palette: html.dataset.palette ?? '', dir: html.dir }
  if (now.dark !== seen.dark)
    react('theme', t(now.dark ? 'theme_dark' : 'theme_light'), now.dark ? 'happy' : 'wide', now.dark ? 'grin' : 'o', { cooldown: 1500, hop: true, mood: now.dark ? 'happy' : 'surprised' })
  else if (now.palette !== seen.palette) {
    react('palette', t('palette'), 'happy', 'grin', { cooldown: 1500, hop: true, mood: 'excited' })
    notePalette(now.palette || 'purple')
  } else if (now.dir !== seen.dir) react('dir', t(now.dir === 'rtl' ? 'rtl' : 'ltr'), 'wide', 'o', { cooldown: 1500, mood: 'surprised' })
  Object.assign(seen, now)
})

/** Palettes picked on the site (the random one it starts with doesn't count): all of them earns a trophy */
function notePalette(id: string) {
  if (Date.now() - mountedAt < 2500 || !palettes.some((p) => p.id === id) || memory.palettes.includes(id)) return
  memory.palettes.push(id)
  save()
  if (palettes.every((p) => memory.palettes.includes(p.id))) award('palettes-all')
}

watch(activeLocaleId, () => {
  if (!bamboAwake.value) return
  react('lang', t('lang'), 'happy', 'grin', { cooldown: 1500, hop: true, mood: 'love' })
  award('polyglot')
})

watch(
  () => route.path,
  () => {
    lastRouteAt = Date.now()
    if (bamboAwake.value) {
      memory.pages++
      save()
      if (memory.pages >= 10) award('tourist')
    }
    const p = page.value
    react('route', p ? t('route', { page: p }) : t('route_none'), 'open', 'smile', { cooldown: 4000, look: [-0.8, -0.6] })
  },
)

watch(spotlightOpen, (open) => {
  if (open) react('search', t('search'), 'open', 'smile', { cooldown: 10000, look: [-0.6, -1], mood: 'curious' })
})

// ---- Scrolling: he ducks out of the way, eyes peeking, and pops back up when it stops ----

const ducked = ref(false)
const duckY = ref(0)
const duckSpec: SpringSpec = { ...motionSprings.expressive.defaultSpatial }
const duckSpring = useSpring(
  () => [duckY.value],
  ([y]) => {
    if (ducker.value) ducker.value.style.transform = y ? `translateY(${y}px)` : ''
    if (!duckY.value && Math.abs(y!) < 0.5 && clipper.value) clipper.value.style.clipPath = ''
  },
  duckSpec,
)
function peekFace() {
  Object.assign(face, { eyes: 'open', mouth: 'flat', x: 0, y: isTop.value ? 1 : -1, blush: false })
  shape.value = 'Cookie9Sided'
  tone.value = 'primary'
}
function duck() {
  const el = body.value
  if (ducked.value || !el || asleep.value || dragging.value || dancing.value) return
  const r = el.getBoundingClientRect()
  ducked.value = true
  Object.assign(duckSpec, motionSprings.expressive.defaultSpatial)
  if (isTop.value) {
    measureBar()
    // Up behind the top bar (clipped at its bottom edge), the eyes just below it
    const c = clipper.value!.getBoundingClientRect()
    const edge = barBottom.value - c.top
    clipper.value!.style.clipPath = `polygon(-200% ${edge}px, 300% ${edge}px, 300% 300%, -200% 300%)`
    duckY.value = barBottom.value - r.height * 0.3 - r.top
  } else {
    // Down past the bottom of the screen, only the top half (his eyes) showing
    duckY.value = innerHeight - r.height * 0.55 - r.top
  }
  clearTimeout(faceTimer)
  peekFace()
}
let dizzy = false
function unduck(quiet = false) {
  clearTimeout(duckTimer)
  if (!ducked.value) return
  ducked.value = false
  Object.assign(duckSpec, motionSprings.expressive.fastSpatial)
  duckY.value = 0
  if (dizzy && !quiet) {
    dizzy = false
    react('scroll', t('scroll'), 'dizzy', 'wavy', { cooldown: 10000, mood: 'dizzy' })
  } else rest()
}

let lastRouteAt = 0
let scrolls: number[] = []
let scrolled = 0
let duckTimer: ReturnType<typeof setTimeout> | undefined
const lastTop = new WeakMap<object, number>()
function onScroll(e: Event) {
  const target = e.target
  if (target instanceof Node && target !== document && document.querySelector('[data-bambo]')?.contains(target)) return
  lastActivity = Date.now()
  // Only the page itself (the document or a page-sized scroller like <main>), not a code block or a carousel
  const el = target === document ? document.scrollingElement : (target as Element)
  if (!el || el.clientHeight < innerHeight * 0.5) return
  const top = el.scrollTop
  scrolled += Math.abs(top - (lastTop.get(el) ?? top))
  lastTop.set(el, top)
  const now = Date.now()
  scrolls = scrolls.filter((t) => now - t < 500)
  scrolls.push(now)
  if (scrolls.length > 24) {
    scrolls = []
    dizzy = true
  }
  // Navigating scrolls the page back to the top: not a reason to hide
  if (!bamboAwake.value || Date.now() - lastRouteAt < 700) {
    scrolled = 0
    return
  }
  if (scrolled > 80) duck()
  clearTimeout(duckTimer)
  duckTimer = setTimeout(() => {
    scrolled = 0
    unduck()
  }, 1300)
}

function onCopy() {
  react('copy', t('copy'), 'happy', 'grin', { cooldown: 5000, hop: true, mood: 'happy' })
}

let selectTimer: ReturnType<typeof setTimeout> | undefined
function onSelection() {
  clearTimeout(selectTimer)
  selectTimer = setTimeout(() => {
    if ((document.getSelection()?.toString().trim().length ?? 0) > 30) react('select', t('select'), 'open', 'smile', { cooldown: 15000, mood: 'curious' })
  }, 600)
}

function onPointerMove(e: PointerEvent) {
  pointer = { x: e.clientX, y: e.clientY }
  lastActivity = Date.now()
}

function onPointerDown(e: PointerEvent) {
  lastActivity = Date.now()
  const t0 = e.target as HTMLElement | null
  // Page content is the demo watcher's; this is for the chrome around it (top bar, side nav)
  if (!t0 || t0.closest('[data-bambo], main')) return
  if (t0.closest('button, [role="button"], [role="tab"], [role="switch"], input[type="checkbox"], input[type="radio"]') && Math.random() < 0.35)
    react('click', t('click'), 'wide', 'smile', { cooldown: 8000, look: lookAt({ x: e.clientX, y: e.clientY }) })
}

let hiddenAt = 0
function onVisibility() {
  if (document.hidden) hiddenAt = Date.now()
  else if (hiddenAt && Date.now() - hiddenAt > 3000) react('away', t('away'), 'happy', 'grin', { cooldown: 2000, hop: true, mood: 'love' })
}

let resizeTimer: ReturnType<typeof setTimeout> | undefined
function onResize() {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => {
    measureBar()
    react('resize', t('resize'), 'wide', 'grin', { cooldown: 10000, mood: 'excited' })
  }, 300)
}

let hovered = false
function onHover(on: boolean) {
  if (on === hovered) return
  hovered = on
  if (!on) return dragging.value ? undefined : rest()
  if (asleep.value || dragging.value || dancing.value) return
  express('happy', 'grin', [0, 0], 0, true)
  if (Date.now() - (lastSaid.hover ?? 0) > 20000 && Math.random() < 0.5) {
    lastSaid.hover = Date.now()
    say(t('hover'))
  }
}

// ---- Component demos (bambo/demoWatch): he notices now and then, not every time ----

interface Reaction { line: LineKey; eyes: Eyes; mouth: Mouth; mood?: Mood; hop?: boolean; chance: number }
const demoReactions: Record<string, Reaction> = {}
const def = (kinds: string[], r: Reaction) => kinds.forEach((k) => (demoReactions[k] = r))
def(['switch-on', 'like', 'favorite'], { line: 'd_on', eyes: 'happy', mouth: 'grin', mood: 'happy', hop: true, chance: 0.8 })
def(['checkbox-on', 'toggle-on', 'chip', 'checkbox'], { line: 'd_on', eyes: 'happy', mouth: 'smile', mood: 'excited', chance: 0.5 })
def(['switch-off', 'checkbox-off', 'toggle-off', 'collapse'], { line: 'd_off', eyes: 'side', mouth: 'flat', chance: 0.4 })
def(['pick', 'radio', 'tab', 'select', 'option', 'segment', 'button-group', 'menu-select', 'fab-menu-item', 'rail-select', 'locale-change'], { line: 'd_pick', eyes: 'open', mouth: 'smile', mood: 'curious', chance: 0.45 })
def(['expand', 'rail-expand'], { line: 'd_expand', eyes: 'wide', mouth: 'o', mood: 'curious', chance: 0.6 })
def(['dialog-open', 'sheet-open', 'menu-open', 'select-open', 'popup-open', 'drawer-open', 'fab-menu-open'], { line: 'd_open', eyes: 'wide', mouth: 'o', mood: 'surprised', hop: true, chance: 0.75 })
def(['slider-max'], { line: 'd_max', eyes: 'star', mouth: 'grin', mood: 'excited', hop: true, chance: 0.9 })
def(['slider-min'], { line: 'd_min', eyes: 'closed', mouth: 'flat', chance: 0.7 })
def(['slider'], { line: 'd_slider', eyes: 'side', mouth: 'smile', chance: 0.25 })
def(['carousel-swipe', 'carousel-move', 'swipe', 'page'], { line: 'd_swipe', eyes: 'side', mouth: 'grin', mood: 'excited', chance: 0.7 })
def(['form-done', 'done', 'complete', 'date-pick', 'color-pick', 'drag-drop', 'loading-done', 'loading-full', 'upload-done', 'copy-install'], { line: 'd_done', eyes: 'happy', mouth: 'grin', mood: 'happy', hop: true, chance: 0.9 })
def(['form-error', 'error'], { line: 'd_error', eyes: 'wide', mouth: 'o', mood: 'scared', chance: 0.8 })
def(['button-press', 'press', 'fab', 'split-action', 'toolbar-action'], { line: 'd_press', eyes: 'wide', mouth: 'smile', mood: 'surprised', chance: 0.3 })
def(['loading', 'progress'], { line: 'd_loading', eyes: 'side', mouth: 'o', mood: 'dizzy', chance: 0.7 })
def(['palette', 'palette-change', 'seed-change', 'theme', 'theme-cycle', 'color'], { line: 'd_palette', eyes: 'happy', mouth: 'grin', mood: 'excited', hop: true, chance: 0.8 })
def(['shape', 'shape-morph', 'morph'], { line: 'd_shape', eyes: 'wide', mouth: 'grin', hop: true, chance: 0.85 })
def(['toast', 'snackbar', 'notification'], { line: 'd_toast', eyes: 'wide', mouth: 'o', mood: 'surprised', chance: 0.6 })
def(['play', 'media', 'music'], { line: 'd_play', eyes: 'happy', mouth: 'tongue', mood: 'excited', chance: 0.6 })
def(['rating', 'star'], { line: 'd_rating', eyes: 'star', mouth: 'grin', mood: 'love', chance: 0.7 })
def(['text-typed', 'typing'], { line: 'd_type', eyes: 'side', mouth: 'smile', mood: 'curious', chance: 0.4 })
const genericReaction: Reaction = { line: 'd_generic', eyes: 'open', mouth: 'smile', chance: 0.5 }

let lastDemoTalk = 0
function onDemo(hit: DemoHit) {
  if (!bamboAwake.value || dragging.value || dancing.value) return
  lastActivity = Date.now()
  memory.demos++
  save()
  if (memory.demos >= 10) award('demos')
  // Asleep, only a deliberate demo event (home tiles) may wake him
  if (asleep.value && hit.source === 'auto') return
  const r = demoReactions[hit.kind] ?? genericReaction
  const event = hit.source === 'event'
  if (Date.now() - lastDemoTalk < (event ? 5000 : 9000)) return
  if (Math.random() > Math.min(1, r.chance * (event ? 1.3 : 1))) return
  const look = hit.at ? lookAt(hit.at) : undefined
  if (!react(`demo:${r.line}`, t(r.line), r.eyes, r.mouth, { cooldown: event ? 12000 : 25000, look, hop: r.hop, mood: r.mood })) return
  lastDemoTalk = Date.now()
  // A shape demo: he shows he can do it too
  if (r.line === 'd_shape') {
    const named = hit.shape && (shapeList as string[]).includes(hit.shape) ? (hit.shape as ShapeName) : pick(shapeList.filter((s) => s !== 'Cookie9Sided'))
    setTimeout(() => {
      if (!dancing.value && !asleep.value) shape.value = named
    }, 500)
  }
}
const shapeList: ShapeName[] = ['Sunny', 'VerySunny', 'Flower', 'Clover4Leaf', 'Clover8Leaf', 'Gem', 'Heart', 'Ghostish', 'SoftBurst', 'Puffy', 'Pentagon', 'Arch', 'Cookie12Sided', 'Bun', 'PixelCircle']

// ---- Achievements: hidden, he only lists them when asked ----

const trophyShape: Record<TrophyId, ShapeName> = {
  'found-logo': 'Cookie9Sided', 'found-keys': 'Square', 'both-ways': 'Arch', 'wake-9': 'Cookie12Sided', 'saw-sleep': 'Bun',
  'palettes-all': 'Flower', konami: 'Burst', words: 'Ghostish', sneeze: 'SoftBurst', moved: 'Arrow', corners: 'Cookie4Sided',
  regular: 'Pill', loyal: 'Heart', 'night-owl': 'SemiCircle', demos: 'Gem', polyglot: 'Clover8Leaf', tourist: 'Diamond',
  confetti: 'Sunny', curious: 'Clover4Leaf', terminal: 'PixelCircle', 'old-pals': 'PixelTriangle',
}
const panel = ref<'say' | 'trophies'>('say')
const trophyList = computed(() => {
  void activeLocaleId.value
  const got = earned()
  return {
    got: got.map((id) => ({ id, name: trophyName(activeLocaleId.value, id), shape: trophyShape[id] })),
    hidden: trophyIds.length - got.length,
  }
})
const trophyTitle = computed(() => fill(label('trophies_title'), { n: trophyList.value.got.length, total: trophyIds.length }))

// Achievements earned while he's out wait here and are announced together, never two announcements close together,
// only once he's been quiet a moment, and not while he sleeps, dances, is carried or lists them
const pending: TrophyId[] = []
let lastAnnounce = 0
let announceTimer: ReturnType<typeof setTimeout> | undefined
const ANNOUNCE_GAP = 30000
const QUIET_BEFORE = 4000
/** Earns an achievement; if he's out, he tells it when the moment comes */
function award(id: TrophyId, delay = 2400) {
  if (earn(id) && bamboAwake.value) {
    pending.push(id)
    scheduleAnnounce(delay)
  }
}
function scheduleAnnounce(delay = 0) {
  if (!pending.length) return
  clearTimeout(announceTimer)
  const now = Date.now()
  announceTimer = setTimeout(announce, Math.max(delay, lastAnnounce + ANNOUNCE_GAP - now, lastTalk + QUIET_BEFORE - now))
}
function announce() {
  if (!bamboAwake.value || !pending.length) return
  // Listing them already shows the new ones
  if (panel.value === 'trophies') return void (pending.length = 0)
  if (asleep.value) return
  if (dancing.value || dragging.value || Date.now() - lastTalk < QUIET_BEFORE) return scheduleAnnounce(3000)
  const ids = pending.splice(0)
  lastAnnounce = lastTalk = Date.now()
  express('star', 'grin', [0, 0], 2000, true, 'love')
  bounce()
  say(ids.length === 1 ? t('unlocked', { name: trophyName(activeLocaleId.value, ids[0]!) }) : t('unlocked_many', { n: ids.length }))
  if (body.value) fireConfetti(body.value, { count: 30, shapes: ids.map((id) => trophyShape[id]), velocity: 700, size: 11 })
}

let trophiesTimer: ReturnType<typeof setTimeout> | undefined
function showTrophies() {
  if (!bamboAwake.value) return
  lastActivity = lastTalk = Date.now()
  if (asleep.value) asleep.value = false
  earn('curious')
  clearInterval(typing)
  panel.value = 'trophies'
  express('happy', 'grin', [0, 0], 1600, false, 'love')
  bounce()
  clearTimeout(trophiesTimer)
  trophiesTimer = setTimeout(() => {
    if (panel.value === 'trophies') panel.value = 'say'
  }, 16000)
}

// ---- Secrets inside the secret: party, dance, sneeze ----

const dancing = ref(false)
let danceTimer: ReturnType<typeof setInterval> | undefined
let danceEnd: ReturnType<typeof setTimeout> | undefined
function dance(party: boolean) {
  if (!bamboAwake.value) return
  stopDance()
  if (asleep.value) asleep.value = false
  if (ducked.value) unduck(true)
  lastActivity = lastTalk = Date.now()
  clearTimeout(faceTimer)
  Object.assign(face, { eyes: party ? 'star' : 'happy', mouth: party ? 'tongue' : 'grin', x: 0, y: 0, blush: true })
  dancing.value = true
  const seq: ShapeName[] = party
    ? ['Sunny', 'Heart', 'Flower', 'Clover8Leaf', 'SoftBurst', 'Gem', 'Cookie12Sided', 'Burst', 'Puffy', 'Ghostish']
    : ['Flower', 'Clover4Leaf', 'Sunny', 'Clover8Leaf']
  const tones: Tone[] = party ? ['primary', 'tertiary', 'secondary'] : ['primary', 'tertiary']
  let i = 0
  const step = () => {
    shape.value = seq[i % seq.length]!
    tone.value = tones[i % tones.length]!
    i++
  }
  step()
  if (!reduced()) danceTimer = setInterval(step, party ? 380 : 480)
  say(t(party ? 'party' : 'dance'))
  if (party) fireConfetti(undefined, { from: 'top', duration: 3000, count: 45 })
  danceEnd = setTimeout(stopDance, party ? 6500 : 3800)
}
function stopDance() {
  clearInterval(danceTimer)
  clearTimeout(danceEnd)
  if (!dancing.value) return
  dancing.value = false
  face.blush = false
  rest()
}

function sneeze() {
  lastActivity = lastTalk = Date.now()
  if (rouse()) return
  stopDance()
  clearTimeout(faceTimer)
  Object.assign(face, { eyes: 'closed', mouth: 'o', x: 0, y: -0.4, blush: false })
  shape.value = 'Puffy'
  setTimeout(() => {
    express('wide', 'grin', [0, 0], 1300, false, 'scared')
    bounce()
    say(t('sneeze'))
    // Toward the middle of the screen: angle 0 is up, positive turns right
    const h = (isStart.value ? 1 : -1) * (rtl.value ? -1 : 1)
    if (body.value) fireConfetti(body.value, { count: 28, angle: isTop.value ? 180 - 40 * h : 40 * h, spread: 45, velocity: 620, size: 9 })
    award('sneeze')
  }, reduced() ? 0 : 380)
}

// ---- Touching him: tap (talk), double tap (sneeze), press and hold (achievements), drag (move) ----

const dragging = ref(false)
let press: { x: number; y: number; baseX: number; baseY: number; lastX: number; lastT: number; moved: boolean; grabX?: number; grabY?: number } | null = null
let holdTimer: ReturnType<typeof setTimeout> | undefined
let suppressClick = false

function onBodyPointerDown(e: PointerEvent) {
  if (e.button !== 0) return
  suppressClick = false
  press = { x: e.clientX, y: e.clientY, baseX: fly.x, baseY: fly.y, lastX: e.clientX, lastT: e.timeStamp, moved: false }
  body.value?.setPointerCapture(e.pointerId)
  clearTimeout(holdTimer)
  holdTimer = setTimeout(() => {
    if (!press || press.moved) return
    press = null
    suppressClick = true
    if (panel.value !== 'trophies') showTrophies()
  }, 550)
}

let dragTilt = 0
function onBodyPointerMove(e: PointerEvent) {
  if (!press) return
  const dx = e.clientX - press.x
  const dy = e.clientY - press.y
  if (!press.moved) {
    if (Math.hypot(dx, dy) < 6) return
    press.moved = true
    clearTimeout(holdTimer)
    startDrag()
  }
  // Keep the spot he was grabbed by under the pointer, measured each move: his corner box can change size
  // mid-drag (the speech bubble appears), and an offset from where he started then drifted up or down
  const r = body.value?.getBoundingClientRect()
  if (r) {
    if (press.grabX === undefined) { press.grabX = press.x - r.left; press.grabY = press.y - r.top }
    fly.x += e.clientX - press.grabX - r.left
    fly.y += e.clientY - press.grabY! - r.top
  } else {
    fly.x = press.baseX + dx
    fly.y = press.baseY + dy
  }
  flySpring.snap()
  // He leans into the move
  // smoothed: the raw per-event velocity is noisy (tiny dt), which made him wobble all over the page
  const dt = Math.max(8, e.timeStamp - press.lastT)
  const target = Math.max(-10, Math.min(10, ((e.clientX - press.lastX) / dt) * 6))
  dragTilt += (target - dragTilt) * 0.15
  press.lastX = e.clientX
  press.lastT = e.timeStamp
  // (no lean: a rotated box changes the measured rect and fed back into the position above)
}

function onBodyPointerUp(e: PointerEvent) {
  clearTimeout(holdTimer)
  const p = press
  press = null
  if (!p?.moved) return
  suppressClick = true
  dragging.value = false
  dragTilt = 0
  if (mover.value) mover.value.style.rotate = ''
  const left = e.clientX < innerWidth / 2
  const next = `${e.clientY < innerHeight / 2 ? 'top' : 'bottom'}-${left === rtl.value ? 'end' : 'start'}` as Corner
  const changed = next !== memory.corner
  void moveTo(next)
  express('happy', 'grin', [0, 0], 1600, false, 'happy')
  if (changed) {
    lastSaid.drop = 0
    react('drop', t('drop'), 'happy', 'grin', { cooldown: 0, mood: 'happy' })
  }
}

function startDrag() {
  dragging.value = true
  if (ducked.value) unduck(true)
  if (asleep.value) asleep.value = false
  stopDance()
  lastActivity = lastTalk = Date.now()
  clearTimeout(faceTimer)
  Object.assign(face, { eyes: 'wide', mouth: 'o', x: 0, y: 0, blush: false })
  shape.value = 'SoftBurst'
  if (Date.now() - (lastSaid.drag ?? 0) > 8000) {
    lastSaid.drag = Date.now()
    say(t('drag'))
  }
}

let lastTap = 0
let tapTimer: ReturnType<typeof setTimeout> | undefined
function onBodyClick(e: MouseEvent) {
  if (suppressClick) {
    suppressClick = false
    return
  }
  if (e.detail === 0) return poke() // keyboard
  const now = Date.now()
  // React at once; a quick second click still sneezes (no waiting to tell a single click from a double one)
  if (now - lastTap < 300) {
    lastTap = 0
    return sneeze()
  }
  lastTap = now
  poke()
}

function onBodyContextMenu(e: Event) {
  e.preventDefault()
  if (panel.value !== 'trophies') showTrophies()
}

/** Arrow keys on him move him to the corner that way */
function onBodyKey(e: KeyboardEvent) {
  const toEnd = e.key === 'ArrowRight' ? !rtl.value : e.key === 'ArrowLeft' ? rtl.value : null
  const vert = e.key === 'ArrowUp' ? 'top' : e.key === 'ArrowDown' ? 'bottom' : null
  if (toEnd === null && !vert) return
  e.preventDefault()
  e.stopPropagation()
  const [v, h] = memory.corner.split('-') as [string, string]
  void moveTo(`${vert ?? v}-${toEnd === null ? h : toEnd ? 'end' : 'start'}` as Corner)
}

let pokes = 0
function poke() {
  lastActivity = Date.now()
  if (rouse()) return
  if (panel.value === 'trophies') panel.value = 'say'
  pokes++
  lastTalk = Date.now()
  bounce()
  if (pokes % 5 === 0) {
    express('happy', 'grin', [0, 0], 1400, true, 'love')
    if (body.value) fireConfetti(body.value, { count: 60 })
    say(t('confetti'))
    award('confetti')
    return
  }
  express(pick<Eyes>(['happy', 'wide', 'wink']), pick<Mouth>(['grin', 'o', 'smile']), [0, 0], 900, false, pick<Mood>(['excited', 'surprised', 'curious', 'happy']))
  say(chatter())
}

function close() {
  bamboAwake.value = false
}

watch(bamboAwake, async (awake) => {
  clearInterval(typing)
  clearTimeout(lifeTimer)
  clearTimeout(faceTimer)
  stopDance()
  ducked.value = false
  duckY.value = 0
  fly.x = fly.y = 0
  duckSpring.snap()
  flySpring.snap()
  pending.length = 0
  clearTimeout(announceTimer)
  for (const k of Object.keys(told)) delete told[k]
  if (!awake) return
  reducedMotion.value = reduced()
  measureBar()
  pokes = 0
  panel.value = 'say'
  asleep.value = false
  shape.value = 'Cookie9Sided'
  tone.value = 'primary'
  Object.assign(face, { eyes: 'wide', mouth: 'o', x: 0, y: 0, blush: false })
  lastActivity = lastTalk = wokeAt = Date.now()
  const { firstEver, newDay } = recordWake()
  const line = wakeLine(bamboWakes.value, firstEver, newDay)
  await nextTick()
  // A beat after the bounce, then he talks
  setTimeout(() => {
    express('happy', 'grin', [0, 0], 1500, false, firstEver ? 'happy' : 'calm')
    say(line)
  }, 450)
  live()
  const foundTrophy: Record<BamboFoundBy, TrophyId | null> = { logo: 'found-logo', keys: 'found-keys', terminal: 'terminal', create: 'old-pals', link: null }
  const found = foundTrophy[bamboFoundBy.value]
  if (found) award(found, 4500)
  if (memory.trophies['found-logo'] && memory.trophies['found-keys']) award('both-ways', 4500)
  if (memory.totalWakes >= 9) award('wake-9', 4500)
  if (memory.dayCount >= 3) award('regular', 4500)
  if (memory.dayCount >= 7) award('loyal', 4500)
  if (new Date().getHours() < 5) award('night-owl', 4500)
})

// Typed outside fields: "bambo" wakes him; while he's out, "dance", "sleep", "achievements"; the Konami code parties
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a']
let typed = ''
let keys: string[] = []
function onKey(e: KeyboardEvent) {
  lastActivity = Date.now()
  if (e.key === 'Escape' && bamboAwake.value) return close()
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const t0 = e.target as HTMLElement | null
  if (t0?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), .cm-editor')) return
  const key = e.key.toLowerCase()
  keys = [...keys, key].slice(-KONAMI.length)
  if (bamboAwake.value && keys.join() === KONAMI.join()) {
    keys = []
    award('konami', 7000)
    return dance(true)
  }
  if (e.key.length !== 1) return
  typed = (typed + key).slice(-12)
  if (typed.endsWith('bambo')) {
    typed = ''
    if (bamboAwake.value) poke()
    else wakeBambo('keys')
  } else if (!bamboAwake.value) {
    // nothing else works while he's away
  } else if (typed.endsWith('dance')) {
    typed = ''
    award('words', 4500)
    dance(false)
  } else if (typed.endsWith('sleep')) {
    typed = ''
    award('words', 4500)
    stopDance()
    react('sleep', t('sleep'), 'closed', 'smile', { cooldown: 0 })
    setTimeout(doze, reduced() ? 600 : 1600)
  } else if (typed.endsWith('achievements') || typed.endsWith('trophies')) {
    typed = ''
    showTrophies()
  }
}

let stopDemos: (() => void) | undefined
let stopConsole: (() => void) | undefined
onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('scroll', onScroll, { capture: true, passive: true })
  window.addEventListener('resize', onResize)
  document.addEventListener('copy', onCopy)
  document.addEventListener('selectionchange', onSelection)
  document.addEventListener('visibilitychange', onVisibility)
  observer.observe(html, { attributes: true, attributeFilter: ['class', 'data-palette', 'dir'] })
  stopDemos = watchDemos(onDemo)
  stopConsole = installBamboConsole({
    wake: () => {
      if (bamboAwake.value && !asleep.value) return false
      if (bamboAwake.value) rouse()
      else wakeBambo('terminal')
      return true
    },
    dance: () => dance(false),
    party: () => dance(true),
    sleep: () => {
      stopDance()
      react('sleep', t('sleep'), 'closed', 'smile', { cooldown: 0 })
      setTimeout(doze, reduced() ? 600 : 1600)
    },
    achievements: showTrophies,
    bye: close,
  })
  // A link wakes him: ?bambo (shared), ?bambo=create (from create-m3ui). The parameter goes once he's up
  void router.isReady().then(() => {
    const q = route.query
    if (!('bambo' in q)) return
    const { bambo, ...rest } = q
    void router.replace({ query: rest, hash: route.hash })
    setTimeout(() => {
      if (!bamboAwake.value) wakeBambo(bambo === 'create' ? 'create' : 'link')
    }, 800)
  })
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('scroll', onScroll, { capture: true })
  window.removeEventListener('resize', onResize)
  document.removeEventListener('copy', onCopy)
  document.removeEventListener('selectionchange', onSelection)
  document.removeEventListener('visibilitychange', onVisibility)
  observer.disconnect()
  stopDemos?.()
  stopConsole?.()
  for (const x of [lifeTimer, faceTimer, selectTimer, resizeTimer, duckTimer, holdTimer, tapTimer, trophiesTimer, danceEnd]) clearTimeout(x)
  clearInterval(typing)
  clearInterval(danceTimer)
})

const showBubble = computed(() => !asleep.value && !ducked.value)
</script>

<template>
  <Teleport to="body">
    <Transition name="bambo">
      <div
        v-if="bamboAwake"
        data-bambo
        class="bambo fixed"
        :class="rootClass"
        :style="rootStyle"
        role="status"
        aria-live="polite"
      >
        <div ref="mover" class="bambo-mover flex gap-3" :class="[isTop ? 'items-start' : 'items-end', isStart ? 'flex-row-reverse' : '']">
          <Transition name="bambo-bubble">
            <div
              v-if="showBubble"
              class="bambo-bubble relative max-w-[calc(100vw-9rem)] rounded-[28px] px-5 pt-3.5 pb-4 shadow-elevation-3"
              :class="[
                tailClass,
                isTop ? 'mt-14' : 'mb-14',
                panel === 'trophies' ? 'w-80 bg-tertiary-container text-on-tertiary-container' : 'w-64 bg-surface-container-highest text-on-surface',
              ]"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="flex items-center gap-1.5 text-label-large font-medium" :class="panel === 'trophies' ? '' : 'text-primary'">
                  <MShape :shape="panel === 'trophies' ? 'Heart' : 'Cookie9Sided'" class="size-4" :animate="!reducedMotion" />
                  Bambo
                </span>
                <MIconButton icon="close" :label="label('ui_close')" size="xs" class="-me-2" @click="close" />
              </div>
              <p v-if="panel === 'say'" class="min-h-10 text-body-medium">{{ text }}<span v-if="text.length < said.length" class="bambo-caret">▌</span></p>
              <div v-else class="bambo-trophies">
                <p class="mb-2 text-title-small font-medium">{{ trophyTitle }}</p>
                <ul v-if="trophyList.got.length" class="-mx-1 max-h-[min(18rem,50vh)] space-y-1 overflow-y-auto px-1">
                  <li
                    v-for="(tr, i) in trophyList.got"
                    :key="tr.id"
                    class="bambo-trophy flex items-center gap-3 rounded-2xl bg-surface/60 py-1.5 ps-1.5 pe-3 text-body-medium text-on-surface"
                    :style="{ animationDelay: `${Math.min(i, 12) * 45}ms` }"
                  >
                    <MShape :shape="tr.shape" fill="var(--color-tertiary)" class="size-7 shrink-0" :animate="false" />
                    <span>{{ tr.name }}</span>
                  </li>
                </ul>
                <p v-else class="text-body-medium">{{ label('trophies_none') }}</p>
                <p v-if="trophyList.hidden && trophyList.got.length" class="mt-2 flex items-center gap-2 text-body-small opacity-80">
                  <span class="flex gap-0.5" aria-hidden="true">
                    <MShape v-for="n in Math.min(3, trophyList.hidden)" :key="n" shape="Cookie9Sided" fill="currentColor" class="size-3.5 opacity-50" :animate="false" />
                  </span>
                  {{ fill(label('trophies_hidden'), { n: trophyList.hidden }) }}
                </p>
              </div>
            </div>
          </Transition>
          <div ref="clipper" class="relative shrink-0">
            <div ref="ducker">
              <div ref="hopper" class="relative">
                <span v-if="asleep" class="bambo-zzz pointer-events-none absolute -top-6 end-0 text-title-large font-medium text-primary" aria-hidden="true">
                  <span>z</span><span>z</span><span>Z</span>
                </span>
                <button
                  ref="body"
                  type="button"
                  class="bambo-body relative block size-24 shrink-0 cursor-grab touch-none select-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  :class="{ 'bambo-asleep': asleep, 'bambo-lifted': dragging, 'bambo-dance': dancing && !reducedMotion }"
                  :aria-label="label(asleep ? 'ui_aria_asleep' : 'ui_aria_awake')"
                  @click="onBodyClick"
                  @pointerdown="onBodyPointerDown"
                  @pointermove="onBodyPointerMove"
                  @pointerup="onBodyPointerUp"
                  @pointercancel="onBodyPointerUp"
                  @contextmenu="onBodyContextMenu"
                  @keydown="onBodyKey"
                  @pointerenter="onHover(true)"
                  @pointerleave="onHover(false)"
                >
                  <MShape :shape="shape" :fill="`var(--color-${tone})`" :speed="1.4" :animate="!reducedMotion" class="bambo-shape absolute inset-0 size-full drop-shadow-md" />
                  <BamboFace v-bind="face" :ink="`var(--color-on-${tone})`" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.bambo-caret {
  animation: bambo-caret 0.8s steps(1) infinite;
  color: var(--color-primary);
}
@keyframes bambo-caret {
  50% { opacity: 0; }
}

/* His body takes his mood's color smoothly; pressed he squishes, dragged he's lifted */
.bambo-shape :deep(path) { transition: fill 350ms cubic-bezier(0.2, 0, 0, 1); }
.bambo-body {
  transition: scale 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
  -webkit-tap-highlight-color: transparent;
}
.bambo-body:active:not(.bambo-lifted) { scale: 0.92; transition-duration: 120ms; }
.bambo-lifted { scale: 1.14; cursor: grabbing; }
.bambo-lifted .bambo-shape { filter: drop-shadow(0 10px 14px rgb(0 0 0 / 0.25)); }
.bambo-mover { transition: rotate 320ms cubic-bezier(0.34, 1.56, 0.64, 1); }

/* A little hop when something happens */
.bambo-hop { animation: bambo-hop 450ms cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes bambo-hop {
  0% { transform: none; }
  35% { transform: translateY(-14px) scale(1.04, 0.97); }
  70% { transform: translateY(0) scale(0.97, 1.03); }
  100% { transform: none; }
}

/* Dancing (typed "dance", the Konami code): rotate/translate, apart from the hop's transform and the lift's scale */
.bambo-dance { animation: bambo-dance 380ms cubic-bezier(0.37, 0, 0.63, 1) infinite alternate; }
@keyframes bambo-dance {
  from { rotate: -12deg; translate: -4px 0; }
  to { rotate: 12deg; translate: 4px -10px; }
}

/* Asleep: breathing slowly, the z's floating up one after another */
.bambo-asleep { animation: bambo-breathe 3s ease-in-out infinite; }
@keyframes bambo-breathe {
  50% { transform: scale(1.03, 0.97) translateY(2px); }
}
.bambo-zzz > span {
  position: absolute;
  inset-inline-end: 0;
  opacity: 0;
  animation: bambo-z 2.4s ease-out infinite;
}
.bambo-zzz > span:nth-child(2) { animation-delay: 0.8s; font-size: 0.85em; }
.bambo-zzz > span:nth-child(3) { animation-delay: 1.6s; font-size: 1.15em; }
@keyframes bambo-z {
  0% { transform: translate(0, 10px) scale(0.6); opacity: 0; }
  20% { opacity: 1; }
  100% { transform: translate(calc(18px * var(--m3-dir, 1)), -34px) scale(1.1); opacity: 0; }
}

/* The achievement rows pop in one after another */
.bambo-trophy { animation: bambo-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }

/* In: bounces in from beyond his corner's edge, a little tilted, the bubble pops after him; out: sinks back */
.bambo-enter-active .bambo-body { animation: bambo-in 650ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.bambo-top.bambo-enter-active .bambo-body { animation-name: bambo-in-top; }
.bambo-enter-active .bambo-bubble { animation: bambo-pop 380ms 300ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.bambo-leave-active { transition: transform 300ms cubic-bezier(0.3, 0, 0.8, 0.15), opacity 300ms; }
.bambo-leave-to { transform: translateY(140%); opacity: 0; }
.bambo-top.bambo-leave-to { transform: translateY(-140%); }
.bambo-bubble { transform-origin: var(--bambo-origin, 100% 100%); }
.bambo-bubble-enter-active { animation: bambo-pop 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.bambo-bubble-leave-active { transition: transform 200ms, opacity 200ms; }
.bambo-bubble-leave-to { transform: scale(0.8); opacity: 0; }
@keyframes bambo-in {
  from { transform: translateY(160%) rotate(-25deg); }
  to { transform: none; }
}
@keyframes bambo-in-top {
  from { transform: translateY(-160%) rotate(25deg); }
  to { transform: none; }
}
@keyframes bambo-pop {
  from { transform: scale(0.6); opacity: 0; }
  to { transform: none; opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .bambo-enter-active .bambo-body,
  .bambo-enter-active .bambo-bubble,
  .bambo-bubble-enter-active,
  .bambo-trophy,
  .bambo-hop,
  .bambo-asleep { animation-duration: 0.01s; animation-iteration-count: 1; }
  .bambo-body, .bambo-mover { transition: none; }
  .bambo-zzz > span { animation: none; opacity: 1; position: static; }
}
</style>
