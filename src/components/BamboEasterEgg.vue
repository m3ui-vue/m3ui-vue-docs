<script setup lang="ts">
// Bambo, the easter egg (see useBambo.ts). He bounces in from the corner and types a line like he does in the terminal.
// While he's out he has a life of his own: every few seconds a random beat (a look to one side, a glance at the
// pointer, a wink, a yawn, a whistle), and when nothing happens for a while he dozes off with floating z's. He reacts to
// what's done on the page (theme, palette, direction, navigating, fast scrolling, copying, searching, selecting text,
// clicking around, leaving the tab, resizing), says something else when clicked (confetti every five) and gets sleepier
// each time he's woken. Escape or the close button sends him away; asleep for long, he leaves on his own.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { MIconButton, MShape, fireConfetti, type ShapeName } from '@m3ui-vue/m3ui-vue'
import { bamboAwake, bamboFoundBy, bamboWakes, wakeBambo } from '@/composables/useBambo'
import { spotlightOpen } from '@/composables/useSpotlightSearch'

const route = useRoute()
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]!
const between = (a: number, b: number) => a + Math.random() * (b - a)
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// ---- What he says ----

function wakeLine(n: number): string {
  if (n === 1)
    return bamboFoundBy.value === 'logo'
      ? "You found me! I'm Bambo. Nine clicks, one per bump. Very thorough."
      : "You typed my name! I'm Bambo, I usually live in your terminal."
  if (n === 9) return "Nine wakes, nine bumps. We're even now."
  return pick(
    n === 2
      ? ['Hi again!', 'Back so soon?', 'Oh, hello! Missed me?']
      : n === 3
        ? ['You really like me, huh.', 'Third time. Is this a habit?', "Okay, okay, I'm up."]
        : n < 7
          ? ['Again? I was napping.', 'Five more minutes…', "Zzz… oh! It's you. Again.", '*yawn* What now?']
          : ["I'm starting to think you need a friend.", 'At this point I should pay rent here.', 'Fine. I live here now.'],
  )
}

const page = computed(() => (route.meta.title as string | undefined)?.split(' · ')[0])
const lines = computed(() => [
  "I'm a cookie with nine bumps. Material calls me Cookie9Sided.",
  'Every color you see here comes from one seed. Try another palette!',
  'Psst: the dark mode switch is up there. I look great in the dark.',
  'Did you know? There are 35 shapes like me, and I morph into any of them.',
  "Springs, not curves: that's why everything here bounces a little.",
  'My favorite component? MShape. For obvious reasons.',
  'Have you tried pnpm create @m3ui-vue? I do the talking there.',
  'I tested every button on this site. Twice.',
  "Right to left, 10 languages, 40 palettes. I'm bilingual, at least.",
  "If you find a bug, it wasn't me. Probably.",
  'Fun fact: I was drawn with 360 points. Smooth, right?',
  'Clicking me is fine. Clicking me a lot is better.',
  bamboFoundBy.value === 'logo' ? 'Next time, try typing "bambo" anywhere.' : 'Another secret: click the logo nine times.',
  ...(page.value && route.path !== '/' ? [`Reading about ${page.value}? Good pick.`, `${page.value}: one of my favorites. Don't tell the others.`] : []),
])

const text = ref('')
const said = ref('')
let typing: ReturnType<typeof setInterval> | undefined
function say(line: string) {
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

// ---- His face ----

type Eyes = 'open' | 'wide' | 'happy' | 'closed' | 'wink' | 'dizzy' | 'side'
type Mouth = 'smile' | 'grin' | 'o' | 'flat' | 'sleep' | 'wavy'
const face = reactive({ eyes: 'open' as Eyes, mouth: 'smile' as Mouth, x: 0, y: 0, blush: false })
const asleep = ref(false)

/** Sets the face (and where he looks, -1…1), then back to the resting face after `ms` */
let faceTimer: ReturnType<typeof setTimeout> | undefined
function express(eyes: Eyes, mouth: Mouth, look: [number, number] = [0, 0], ms = 1400, blush = false) {
  Object.assign(face, { eyes, mouth, x: look[0], y: look[1], blush })
  clearTimeout(faceTimer)
  if (ms > 0) faceTimer = setTimeout(rest, ms)
}
function rest() {
  if (asleep.value) return
  Object.assign(face, { eyes: 'open', mouth: 'smile', x: 0, y: 0, blush: false })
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

// His shape: Cookie9Sided, a happy morph when clicked, a heart with the confetti
const shape = ref<ShapeName>('Cookie9Sided')
let back: ReturnType<typeof setTimeout> | undefined
function morph(to: ShapeName, ms = 700) {
  shape.value = to
  clearTimeout(back)
  back = setTimeout(() => (shape.value = 'Cookie9Sided'), ms)
}

// ---- Life: a random beat every few seconds, dozing off when nothing happens ----

const body = ref<HTMLElement>()
let pointer: { x: number; y: number } | null = null
let lastActivity = Date.now()
let lastTalk = Date.now()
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
  [1, () => express('happy', 'grin', [0, 0], 1200)],
  [1, () => express('closed', 'o', [0, -0.5], 1300)], // a yawn
  [1, () => express('open', 'o', [0.6, -0.8], 1500)], // whistling
  [1, () => (Date.now() - lastActivity > 6000 ? doze() : express('open', 'flat', [-0.7, 0.6], 1100))],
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
  asleep.value = true
  sleptAt = Date.now()
  clearTimeout(faceTimer)
  Object.assign(face, { eyes: 'closed', mouth: 'sleep', x: 0, y: 0.3, blush: false })
}

/** Woken by something: startled, then back to normal */
function rouse(line?: string) {
  if (!asleep.value) return false
  asleep.value = false
  express('wide', 'o', [0, 0], 1100)
  bounce()
  say(line ?? pick(["Huh?! I'm awake! I'm awake!", 'Wha—? I was just resting my eyes.', 'Zzz… huh? Oh, hi!']))
  lastTalk = Date.now()
  return true
}

// ---- Reacting to what's done on the page ----

const lastSaid: Record<string, number> = {}
/** Says something about an event, at most every `cooldown` ms for that kind */
function react(kind: string, line: string, eyes: Eyes, mouth: Mouth, opts: { cooldown?: number; look?: [number, number]; blush?: boolean; hop?: boolean } = {}) {
  if (!bamboAwake.value) return
  const now = Date.now()
  if (now - (lastSaid[kind] ?? 0) < (opts.cooldown ?? 6000)) return
  lastSaid[kind] = now
  lastActivity = now
  if (rouse(asleep.value ? `Huh?! ${line}` : undefined)) return
  lastTalk = now
  express(eyes, mouth, opts.look, 1800, opts.blush)
  if (opts.hop) bounce()
  say(line)
}

const html = document.documentElement
const seen = { dark: html.classList.contains('dark'), palette: html.dataset.palette ?? '', dir: html.dir, lang: html.lang }
const observer = new MutationObserver(() => {
  const now = { dark: html.classList.contains('dark'), palette: html.dataset.palette ?? '', dir: html.dir, lang: html.lang }
  if (now.dark !== seen.dark)
    react('theme', now.dark ? pick(['Ooh, lights off! Cozy.', 'Dark mode! I glow in the dark, you know.', 'Night mode. Shh, I might nap.']) : pick(['Lights on! My eyes!', 'Light mode. Bright and sunny.', 'Good morning!']), now.dark ? 'happy' : 'wide', now.dark ? 'grin' : 'o', { cooldown: 1500, hop: true })
  else if (now.palette !== seen.palette)
    react('palette', pick(['New color! How do I look?', 'Ooh, I feel brand new.', 'This one suits me.', 'Every component just changed with me. Neat, right?']), 'happy', 'grin', { cooldown: 1500, hop: true })
  else if (now.dir !== seen.dir)
    react('dir', now.dir === 'rtl' ? 'Right to left! Everything flipped, except me.' : 'Back to left to right.', 'wide', 'o', { cooldown: 1500 })
  else if (now.lang !== seen.lang) react('lang', pick(['A new language! I only speak English, sorry.', 'Ooh, polyglot.']), 'open', 'smile', { cooldown: 1500 })
  Object.assign(seen, now)
})

watch(
  () => route.path,
  () => {
    const p = page.value
    react('route', p ? pick([`${p}! Ooh, I like this one.`, `Off to ${p}. Lead the way.`, `${p}? Nice choice.`]) : pick(['Somewhere new!', 'Where are we going?']), 'open', 'smile', { cooldown: 4000, look: [-0.8, -0.6] })
  },
)

watch(spotlightOpen, (open) => {
  if (open) react('search', pick(['Looking for something? Try "shape".', 'Search away. I know where everything is.', 'Ooh, a search. Type fast!']), 'open', 'smile', { cooldown: 10000, look: [-0.6, -1] })
})

let scrolls: number[] = []
function onScroll(e: Event) {
  if ((e.target as Node | null) instanceof Node && body.value?.parentElement?.contains(e.target as Node)) return
  lastActivity = Date.now()
  const now = Date.now()
  scrolls = scrolls.filter((t) => now - t < 500)
  scrolls.push(now)
  if (scrolls.length > 24) {
    scrolls = []
    react('scroll', pick(['Whoa, slow down! I\'m getting dizzy.', 'Wheee! Too fast!', 'My bumps are spinning…']), 'dizzy', 'wavy', { cooldown: 10000 })
  }
}

function onCopy() {
  react('copy', pick(['Copied! Paste it somewhere nice.', 'Ctrl+C, my favorite combo.', 'Take it, it\'s free. MIT license.']), 'happy', 'grin', { cooldown: 5000, hop: true })
}

let selectTimer: ReturnType<typeof setTimeout> | undefined
function onSelection() {
  clearTimeout(selectTimer)
  selectTimer = setTimeout(() => {
    if ((document.getSelection()?.toString().trim().length ?? 0) > 30) react('select', pick(['Highlighting? Very studious.', 'Taking notes? I like that.']), 'open', 'smile', { cooldown: 15000 })
  }, 600)
}

function onPointerMove(e: PointerEvent) {
  pointer = { x: e.clientX, y: e.clientY }
  lastActivity = Date.now()
}

function onPointerDown(e: PointerEvent) {
  lastActivity = Date.now()
  const t = e.target as HTMLElement | null
  if (!t || body.value?.parentElement?.contains(t)) return
  if (t.closest('button, [role="button"], [role="tab"], [role="switch"], input[type="checkbox"], input[type="radio"]') && Math.random() < 0.35)
    react('click', pick(['Ooh, what does that do?', 'Click click!', 'Nice one.', 'Try it again, I wasn\'t looking.']), 'wide', 'smile', { cooldown: 8000, look: lookAt({ x: e.clientX, y: e.clientY }) })
}

let hiddenAt = 0
function onVisibility() {
  if (document.hidden) hiddenAt = Date.now()
  else if (hiddenAt && Date.now() - hiddenAt > 3000) react('away', pick(['Welcome back! I kept your seat warm.', 'Where did you go? I waited.', 'You left! I counted my bumps. Still nine.']), 'happy', 'grin', { cooldown: 2000, hop: true })
}

let resizeTimer: ReturnType<typeof setTimeout> | undefined
function onResize() {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(() => react('resize', pick(['Stretchy! Everything still fits.', 'Responsive! I adapt too.']), 'wide', 'grin', { cooldown: 10000 }), 300)
}

let hovered = false
function onHover(on: boolean) {
  if (on === hovered) return
  hovered = on
  if (!on) return rest()
  if (asleep.value) return
  express('happy', 'grin', [0, 0], 0, true)
  if (Date.now() - (lastSaid.hover ?? 0) > 20000 && Math.random() < 0.5) {
    lastSaid.hover = Date.now()
    say(pick(['Hehe, that tickles.', 'Hi there!', "Don't be shy, click me."]))
  }
}

// ---- Clicking him ----

let pokes = 0
function poke() {
  lastActivity = Date.now()
  if (rouse()) return
  pokes++
  lastTalk = Date.now()
  bounce()
  if (pokes % 5 === 0) {
    morph('Heart', 1200)
    express('happy', 'grin', [0, 0], 1400, true)
    if (body.value) fireConfetti(body.value, { count: 60 })
    say(pick(['Wheee!', 'Confetti! Built right into the library.', 'Party time!', 'You earned that.']))
    return
  }
  morph(pick<ShapeName>(['SoftBurst', 'Sunny', 'Flower', 'Clover8Leaf', 'Puffy']))
  express(pick<Eyes>(['happy', 'wide', 'wink']), pick<Mouth>(['grin', 'o', 'smile']), [0, 0], 900)
  say(pick(lines.value.filter((l) => l !== said.value)))
}

function close() {
  bamboAwake.value = false
}

watch(bamboAwake, async (awake) => {
  clearInterval(typing)
  clearTimeout(lifeTimer)
  clearTimeout(faceTimer)
  if (!awake) return
  pokes = 0
  asleep.value = false
  shape.value = 'Cookie9Sided'
  Object.assign(face, { eyes: 'wide', mouth: 'o', x: 0, y: 0, blush: false })
  lastActivity = lastTalk = Date.now()
  await nextTick()
  // A beat after the bounce, then he talks
  setTimeout(() => {
    express('happy', 'grin', [0, 0], 1500)
    say(wakeLine(bamboWakes.value))
  }, 450)
  live()
})

// "bambo" typed anywhere outside a field
let typed = ''
function onKey(e: KeyboardEvent) {
  lastActivity = Date.now()
  if (e.key === 'Escape' && bamboAwake.value) return close()
  if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return
  const t = e.target as HTMLElement | null
  if (t?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), .cm-editor')) return
  typed = (typed + e.key.toLowerCase()).slice(-5)
  if (typed === 'bambo') {
    typed = ''
    if (bamboAwake.value) poke()
    else wakeBambo('keys')
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  window.addEventListener('pointerdown', onPointerDown, { passive: true })
  window.addEventListener('scroll', onScroll, { capture: true, passive: true })
  window.addEventListener('resize', onResize)
  document.addEventListener('copy', onCopy)
  document.addEventListener('selectionchange', onSelection)
  document.addEventListener('visibilitychange', onVisibility)
  observer.observe(html, { attributes: true, attributeFilter: ['class', 'data-palette', 'dir', 'lang'] })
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
  for (const t of [lifeTimer, faceTimer, back, selectTimer, resizeTimer]) clearTimeout(t)
  clearInterval(typing)
})

// The eyes move a little further than the face, which gives the look some depth
const faceShift = computed(() => `translate(${face.x * 3}px, ${face.y * 3}px)`)
const eyeShift = computed(() => `translate(${face.x * 4}px, ${face.y * 3}px)`)
</script>

<template>
  <Teleport to="body">
    <Transition name="bambo">
      <div
        v-if="bamboAwake"
        class="bambo fixed bottom-6 end-6 flex items-end gap-3"
        style="z-index: 450"
        role="status"
        aria-live="polite"
      >
        <Transition name="bambo-bubble">
          <div
            v-if="!asleep"
            class="bambo-bubble relative mb-14 w-64 max-w-[calc(100vw-9rem)] rounded-3xl rounded-ee-md bg-surface-container-highest px-4 pt-3 pb-4 text-on-surface shadow-elevation-3"
          >
            <div class="flex items-center justify-between gap-2">
              <span class="text-label-large font-medium text-primary">Bambo</span>
              <MIconButton icon="close" label="Let him sleep" size="xs" class="-me-2" @click="close" />
            </div>
            <p class="min-h-10 text-body-medium">{{ text }}<span v-if="text.length < said.length" class="bambo-caret">▌</span></p>
          </div>
        </Transition>
        <div ref="hopper" class="relative">
          <span v-if="asleep" class="bambo-zzz pointer-events-none absolute -top-6 end-0 text-title-large font-medium text-primary" aria-hidden="true">
            <span>z</span><span>z</span><span>Z</span>
          </span>
          <button
            ref="body"
            type="button"
            class="bambo-body relative block size-24 shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary"
            :class="{ 'bambo-asleep': asleep }"
            :aria-label="asleep ? 'Bambo is asleep. Click to wake him' : 'Bambo. Click him'"
            @click="poke"
            @pointerenter="onHover(true)"
            @pointerleave="onHover(false)"
          >
            <MShape :shape="shape" fill="var(--color-primary)" :speed="1.4" class="absolute inset-0 size-full drop-shadow-md" />
            <svg class="bambo-face pointer-events-none absolute inset-0 size-full" viewBox="0 0 100 100" aria-hidden="true">
              <g :style="{ transform: faceShift }" class="bambo-move" fill="var(--color-on-primary)" stroke="var(--color-on-primary)" stroke-width="3.5" stroke-linecap="round">
                <g v-if="face.blush" fill="#ff7a9a" stroke="none" opacity="0.55">
                  <ellipse cx="29" cy="57" rx="6" ry="3.5" />
                  <ellipse cx="71" cy="57" rx="6" ry="3.5" />
                </g>
                <g :style="{ transform: eyeShift }" class="bambo-move">
                  <template v-for="(cx, i) in [39, 61]" :key="cx">
                    <ellipse v-if="face.eyes === 'open' || (face.eyes === 'wink' && i === 0)" class="bambo-eye" :cx="cx" cy="44" rx="4.5" ry="6.5" stroke="none" />
                    <ellipse v-else-if="face.eyes === 'side'" :cx="cx" cy="45" rx="4.5" ry="5" stroke="none" />
                    <ellipse v-else-if="face.eyes === 'wide'" :cx="cx" cy="43" rx="5.5" ry="8" stroke="none" />
                    <path v-else-if="face.eyes === 'happy' || face.eyes === 'wink'" :d="`M${cx - 6} 46 Q${cx} 38 ${cx + 6} 46`" fill="none" />
                    <path v-else-if="face.eyes === 'closed'" :d="`M${cx - 6} 44 Q${cx} 49 ${cx + 6} 44`" fill="none" />
                    <path v-else-if="face.eyes === 'dizzy'" :d="`M${cx - 4.5} 39.5 L${cx + 4.5} 48.5 M${cx + 4.5} 39.5 L${cx - 4.5} 48.5`" fill="none" />
                  </template>
                </g>
                <path v-if="face.mouth === 'smile'" d="M41 59 Q50 68 59 59" fill="none" />
                <path v-else-if="face.mouth === 'grin'" d="M39 58 Q50 73 61 58 Z" stroke-linejoin="round" />
                <ellipse v-else-if="face.mouth === 'o'" cx="50" cy="62" rx="4" ry="5" stroke="none" />
                <path v-else-if="face.mouth === 'flat'" d="M44 62 L56 62" fill="none" />
                <ellipse v-else-if="face.mouth === 'sleep'" cx="50" cy="62" rx="2.5" ry="2" stroke="none" />
                <path v-else-if="face.mouth === 'wavy'" d="M40 62 Q45 57 50 62 Q55 67 60 62" fill="none" />
              </g>
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.bambo-move {
  transition: transform 260ms cubic-bezier(0.2, 0, 0, 1);
}
.bambo-eye {
  transform-box: fill-box;
  transform-origin: center;
  animation: bambo-blink 4.2s infinite;
}
.bambo-caret {
  animation: bambo-caret 0.8s steps(1) infinite;
  color: var(--color-primary);
}
@keyframes bambo-blink {
  0%, 92%, 100% { transform: scaleY(1); }
  95% { transform: scaleY(0.1); }
}
@keyframes bambo-caret {
  50% { opacity: 0; }
}

/* A little hop when something happens */
.bambo-hop { animation: bambo-hop 450ms cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes bambo-hop {
  0% { transform: none; }
  35% { transform: translateY(-14px) scale(1.04, 0.97); }
  70% { transform: translateY(0) scale(0.97, 1.03); }
  100% { transform: none; }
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

/* In: bounces up from below the corner, a little tilted, the bubble pops after him; out: sinks back */
.bambo-enter-active .bambo-body { animation: bambo-in 650ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.bambo-enter-active .bambo-bubble { animation: bambo-pop 380ms 300ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.bambo-leave-active { transition: transform 300ms cubic-bezier(0.3, 0, 0.8, 0.15), opacity 300ms; }
.bambo-leave-to { transform: translateY(140%); opacity: 0; }
.bambo-bubble-enter-active { animation: bambo-pop 320ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
.bambo-bubble-leave-active { transition: transform 200ms, opacity 200ms; transform-origin: 100% 100%; }
.bambo-bubble-leave-to { transform: scale(0.8); opacity: 0; }
@keyframes bambo-in {
  from { transform: translateY(160%) rotate(-25deg); }
  to { transform: none; }
}
@keyframes bambo-pop {
  from { transform: scale(0.6); opacity: 0; transform-origin: 100% 100%; }
  to { transform: none; opacity: 1; }
}
@media (prefers-reduced-motion: reduce) {
  .bambo-enter-active .bambo-body,
  .bambo-enter-active .bambo-bubble,
  .bambo-bubble-enter-active,
  .bambo-hop,
  .bambo-asleep { animation-duration: 0.01s; animation-iteration-count: 1; }
  .bambo-eye { animation: none; }
  .bambo-move { transition: none; }
  .bambo-zzz > span { animation: none; opacity: 1; position: static; }
}
</style>
