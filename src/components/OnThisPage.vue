<script setup lang="ts">
/**
 * "On this page" for a docs page: its demos (ComponentDemo marks itself with data-toc-title) and its own section
 * headings (h2/h3 that are direct children of the page root: Props, Slots, Events…). Gives each one an id when it
 * has none, so they can be linked.
 *
 * Where there's room beside the page column it's a sticky panel at the end side (fixed, placed from the column's
 * rect); otherwise a row of chips under the header. Scroll spy: one passive scroll listener, read in a frame.
 */
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import { slugify, prefersReducedMotion } from './docsIdentity'
import { sourceOf } from '@/i18n'
import { flushDemos, demosPending } from '@/composables/useDemoQueue'

const props = defineProps<{ page: HTMLElement }>()

interface TocItem {
  id: string
  label: string
  api: boolean
  el: HTMLElement
}

const items = ref<TocItem[]>([])
const active = ref('')
const aside = ref<{ top: number; left: number; width: number; maxHeight: number } | null>(null)

const demos = computed(() => items.value.filter((i) => !i.api))
const api = computed(() => items.value.filter((i) => i.api))

function collect() {
  const found: TocItem[] = []
  const used = new Set<string>()
  const candidates = props.page.querySelectorAll<HTMLElement>(':scope [data-toc-title], :scope > h2, :scope > h3')
  for (const el of candidates) {
    // A demo inside another demo's preview isn't a page section
    if (el.dataset.tocTitle !== undefined && el.parentElement?.closest('[data-toc-title]')) continue
    const label = (el.dataset.tocTitle ?? el.textContent ?? '').trim()
    if (!label) continue
    if (!el.id) {
      const base = slugify(sourceOf(label)) || 'section'
      let id = base
      for (let n = 2; used.has(id) || document.getElementById(id); n++) id = `${base}-${n}`
      el.id = id
    }
    used.add(el.id)
    found.push({ id: el.id, label, api: el.dataset.tocTitle === undefined, el })
  }
  items.value = found
}

// The aside lives beside the page column when the scroll area leaves room for it
const ASIDE_WIDTH = 232
const GAP = 32
let scroller: HTMLElement | null = null

function place() {
  const main = scroller
  const rect = props.page.getBoundingClientRect()
  const area = main ? main.getBoundingClientRect() : { left: 0, top: 0 }
  const areaLeft = area.left
  const areaRight = main ? area.left + main.clientWidth : document.documentElement.clientWidth
  const rtl = getComputedStyle(props.page).direction === 'rtl'
  const room = rtl ? rect.left - areaLeft : areaRight - rect.right
  if (room < ASIDE_WIDTH + GAP * 1.5 || items.value.length < 2) {
    aside.value = null
    return
  }
  const top = Math.max(area.top, 0) + 24
  aside.value = {
    top,
    left: rtl ? rect.left - GAP - ASIDE_WIDTH : rect.right + GAP,
    width: ASIDE_WIDTH,
    maxHeight: window.innerHeight - top - 24,
  }
}

let frame = 0
function spy() {
  if (frame) return
  frame = requestAnimationFrame(() => {
    frame = 0
    const line = (scroller?.getBoundingClientRect().top ?? 0) + 140
    let current = items.value[0]?.id ?? ''
    for (const item of items.value) {
      if (item.el.getBoundingClientRect().top <= line) current = item.id
      else break
    }
    active.value = current
  })
}

// Demos further down mount during idle time (useDemoQueue): mount the rest first, or the target moves while the
// page scrolls to it
async function settleDemos() {
  if (!demosPending()) return
  flushDemos()
  await nextTick()
}

async function go(item: TocItem) {
  await settleDemos()
  item.el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(history.state, '', `#${item.id}`)
  active.value = item.id
}

let ro: ResizeObserver | null = null
// Switching the direction moves the page column's free side without resizing anything: place the aside again
let dirObserver: MutationObserver | null = null
let settle: ReturnType<typeof setTimeout> | undefined

onMounted(async () => {
  await nextTick()
  collect()
  scroller = props.page.closest('main')
  place()
  spy()
  ro = new ResizeObserver(() => place())
  ro.observe(props.page)
  if (scroller) ro.observe(scroller)
  dirObserver = new MutationObserver(() => place())
  dirObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] })
  window.addEventListener('resize', place, { passive: true })
  // Scroll events don't bubble: listen in the capture phase to hear the app's scrolling <main>
  document.addEventListener('scroll', spy, { capture: true, passive: true })
  // The page fades/slides in: measure again once it has landed
  settle = setTimeout(place, 220)

  const hash = decodeURIComponent(location.hash.slice(1))
  const target = hash && items.value.find((i) => i.id === hash)
  if (target) setTimeout(async () => {
    await settleDemos()
    target.el.scrollIntoView({ block: 'start' })
  }, 60)
})

onUnmounted(() => {
  ro?.disconnect()
  dirObserver?.disconnect()
  clearTimeout(settle)
  cancelAnimationFrame(frame)
  window.removeEventListener('resize', place)
  document.removeEventListener('scroll', spy, { capture: true })
})
</script>

<template>
  <div v-if="items.length > 1">
    <!-- Narrow screens: chips under the header -->
    <nav v-if="!aside" aria-label="On this page" class="toc-strip mt-4 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
      <a
        v-for="item in items"
        :key="item.id"
        :href="`#${item.id}`"
        v-state-layer
        class="toc-chip relative inline-flex h-9 shrink-0 items-center gap-1.5 overflow-hidden rounded-full px-4 text-label-large font-medium"
        :class="[
          active === item.id ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-high text-on-surface-variant',
          item.api ? 'font-mono' : '',
        ]"
        @click.prevent="go(item)"
      >
        {{ item.label }}
      </a>
    </nav>

    <!-- Wide screens: sticky beside the column -->
    <Teleport to="body">
      <nav
        v-if="aside"
        aria-label="On this page"
        class="toc-aside fixed z-10 overflow-y-auto rounded-[1.75rem] bg-surface-container-low p-3 text-on-surface"
        :style="{ top: `${aside.top}px`, left: `${aside.left}px`, width: `${aside.width}px`, maxHeight: `${aside.maxHeight}px` }"
      >
        <p class="flex items-center gap-2 px-3 pb-2 pt-1 text-label-large font-medium text-on-surface-variant">
          <MShape shape="Cookie4Sided" fill="var(--color-tertiary)" class="h-4 w-4" aria-hidden="true" />
          On this page
        </p>
        <ul class="flex flex-col gap-0.5">
          <li v-for="item in demos" :key="item.id">
            <a
              :href="`#${item.id}`"
              v-state-layer
              class="toc-link relative flex min-h-9 items-center overflow-hidden rounded-full px-3 py-1.5 text-body-medium"
              :class="active === item.id ? 'is-active bg-secondary-container font-medium text-on-secondary-container' : 'text-on-surface-variant'"
              :aria-current="active === item.id ? 'location' : undefined"
              @click.prevent="go(item)"
            >{{ item.label }}</a>
          </li>
        </ul>
        <template v-if="api.length">
          <p class="mt-3 flex items-center gap-2 px-3 pb-1 pt-2 text-label-medium font-medium uppercase tracking-wider text-on-surface-variant">
            <MIcon name="data_object" :size="16" />
            API
          </p>
          <ul class="flex flex-col gap-0.5">
            <li v-for="item in api" :key="item.id">
              <a
                :href="`#${item.id}`"
                v-state-layer
                class="toc-link relative flex min-h-9 items-center overflow-hidden rounded-full px-3 py-1.5 font-mono text-body-small"
                :class="active === item.id ? 'is-active bg-secondary-container font-medium text-on-secondary-container' : 'text-on-surface-variant'"
                :aria-current="active === item.id ? 'location' : undefined"
                @click.prevent="go(item)"
              >{{ item.label }}</a>
            </li>
          </ul>
        </template>
      </nav>
    </Teleport>
  </div>
</template>

<style scoped>
.toc-strip {
  scrollbar-width: none;
}
.toc-aside {
  scrollbar-width: thin;
}
.toc-link:focus-visible,
.toc-chip:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: -3px;
}
</style>
