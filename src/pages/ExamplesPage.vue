<script setup lang="ts">
import { tr } from '@/i18n'
// Examples: a poster hero (the h1 + intro <p> pair stays first and plain: scripts/routes.mjs reads it for the meta
// description) with a fan of three app previews, the numbers strip, one featured app, then the whole gallery as a
// bento filtered by kind. Same rhythm and pieces as the home (HomeSectionHead, useInView, 32-48px tone blocks).
import { computed, ref, watch } from 'vue'
import { MAnimatedNumber, MButton, MChip, MIcon, MShape, vReveal } from '@m3ui-vue/m3ui-vue'
import type { ShapeName } from '@m3ui-vue/m3ui-vue'
import { examples, exampleSource, SOURCE_BASE, type ExampleApp } from '@/examples/registry'
import HomeSectionHead from '@/components/home/HomeSectionHead.vue'
import ExamplePreview from '@/components/gallery/ExamplePreview.vue'
import { useInView } from '@/components/home/useInView'

// ── Kinds, for the filter. An app missing here (a new one) lands in "Everyday apps" until it's sorted. ──
type Kind = 'everyday' | 'work' | 'canvas' | 'play'
const kinds: { id: Kind; label: string; icon: string; chip: string }[] = [
  { id: 'everyday', label: 'Everyday apps', icon: 'smartphone', chip: 'bg-primary-container text-on-primary-container' },
  { id: 'work', label: 'Work & productivity', icon: 'work', chip: 'bg-secondary-container text-on-secondary-container' },
  { id: 'canvas', label: 'Canvases & simulators', icon: 'draw', chip: 'bg-tertiary-container text-on-tertiary-container' },
  { id: 'play', label: 'Games', icon: 'casino', chip: 'bg-surface-container-highest text-on-surface' },
]
const kindOf: Record<string, Kind> = {
  clock: 'everyday', habits: 'everyday', weather: 'everyday', chat: 'everyday', music: 'everyday', feed: 'everyday', travel: 'everyday', recipes: 'everyday', delivery: 'everyday', bank: 'everyday', smarthome: 'everyday', booking: 'everyday', store: 'everyday', flick: 'everyday',
  tutor: 'work',
  desktop: 'work', mail: 'work', dashboard: 'work', forge: 'work', roadmap: 'work', automations: 'work',
  photo: 'canvas', sketchbook: 'canvas', circuits: 'canvas', floor: 'canvas', orvian: 'canvas',
  casino: 'play',
}
const kindFor = (e: ExampleApp) => kinds.find((k) => k.id === (kindOf[e.id] ?? 'everyday'))!
const countOf = (k: Kind) => examples.filter((e) => (kindOf[e.id] ?? 'everyday') === k).length

const filter = ref<Kind | 'all'>('all')
const shownApps = computed(() => (filter.value === 'all' ? examples : examples.filter((e) => (kindOf[e.id] ?? 'everyday') === filter.value)))

// The bento: every fifth card spans both columns (and lays its preview beside the text); a card that would sit
// alone in its row spans too, so the grid never ends on a hole.
const wide = computed(() => {
  const list = shownApps.value
  const flags = list.map((_, i) => i % 5 === 0)
  let col = 0
  for (let i = 0; i < flags.length; i++) {
    if (flags[i]) { col = 0; continue }
    const alone = col === 0 && (i === flags.length - 1 || flags[i + 1])
    if (alone) flags[i] = true
    else col = (col + 1) % 2
  }
  return flags
})

// Long `uses` lists fold behind a "+N" chip
const USES_SHOWN = 6
const unfolded = ref(new Set<string>())
function unfold(id: string) {
  unfolded.value = new Set(unfolded.value).add(id)
}
const usesOf = (e: ExampleApp, isWide: boolean) =>
  isWide || unfolded.value.has(e.id) ? e.uses : e.uses.slice(0, USES_SHOWN)

// ── Hero art: three apps fanned out like screenshots on a table ──
const fan = [
  { id: 'music', cls: 'start-0 top-[2%] -rotate-6' },
  { id: 'dashboard', cls: 'end-0 top-[30%] rotate-3' },
  { id: 'chat', cls: 'bottom-[2%] start-[8%] -rotate-2' },
].map((f) => ({ ...f, app: examples.find((e) => e.id === f.id) })).filter((f) => f.app)

// ── The featured app ──
const featured = examples.find((e) => e.id === 'clock') ?? examples[0]!

// ── Numbers ──
const showcased = new Set(examples.flatMap((e) => e.uses)).size
const statsEl = ref<HTMLElement | null>(null)
const statsSeen = useInView(statsEl, { once: true })
const stats = [
  { value: examples.length, label: 'full-screen apps', cls: 'bg-tertiary-container text-on-tertiary-container rounded-[48px]' },
  { value: showcased, label: 'components & APIs in use', cls: 'bg-surface-container-high text-on-surface rounded-[16px]' },
  { value: kinds.length, label: 'kinds of app', cls: 'bg-secondary-container text-on-secondary-container rounded-[48px]' },
]
const shown = ref(stats.map(() => 0))
watch(statsSeen, (seen) => { if (seen) shown.value = stats.map((s) => s.value) })

const galleryEl = ref<HTMLElement | null>(null)
function toGallery() {
  galleryEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const kindShape: Record<Kind, ShapeName> = { everyday: 'Cookie9Sided', work: 'Clover4Leaf', canvas: 'Gem', play: 'Sunny' }
</script>

<template>
  <div class="@container">
  <div class="flex flex-col gap-16 @3xl:gap-24">
    <!-- Hero + numbers: the home's rhythm -->
    <div class="flex flex-col gap-3 @3xl:gap-4">
      <section class="relative isolate overflow-hidden rounded-[48px] bg-primary-container text-on-primary-container">
        <MShape shape="Clover8Leaf" :animate="false" class="pointer-events-none absolute -bottom-40 -start-32 -z-10 h-96 w-96 text-primary opacity-[0.09]" aria-hidden="true" />
        <div class="grid items-center gap-10 px-6 pb-10 pt-10 @3xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] @3xl:gap-6 @3xl:px-12 @3xl:py-16">
          <div class="flex min-w-0 flex-col items-start gap-6">
            <div class="flex flex-wrap items-center gap-2">
              <span class="inline-flex items-center gap-2 rounded-full bg-primary py-1 pe-3 ps-1 text-label-large text-on-primary">
                <span class="grid h-7 w-7 place-items-center rounded-full bg-on-primary text-primary"><MIcon name="apps" :size="18" /></span>
                Example apps
              </span>
              <span class="rounded-full border border-on-primary-container/30 px-3 py-1.5 text-label-large">Open source, one folder each</span>
            </div>
            <h1 class="text-[clamp(3rem,11cqw,6rem)] font-bold leading-[0.95] tracking-[-0.045em] [overflow-wrap:anywhere]">Examples</h1>
            <p class="max-w-xl text-body-large text-on-primary-container/85 @3xl:text-title-medium @3xl:font-normal">
              Complete apps built only with m3ui-vue, each opening full screen, outside these docs. Every example is
              a self-contained folder you can read on GitHub, from the layout down to each app.
            </p>
            <div class="flex flex-wrap gap-3">
              <MButton size="md" morph icon="grid_view" @click="toGallery">Browse the gallery</MButton>
              <MButton size="md" morph variant="tonal" icon="code" :href="SOURCE_BASE" target="_blank">All the source</MButton>
            </div>
          </div>

          <!-- Three apps fanned out; each one opens -->
          <div class="relative mx-auto aspect-square w-full max-w-[340px] @3xl:max-w-[440px]">
            <RouterLink
              v-for="f in fan"
              :key="f.id"
              :to="`/examples/${f.id}`"
              :aria-label="`Open ${f.app!.title}`"
              class="group absolute w-[74%] overflow-hidden rounded-[28px] shadow-elevation-3 outline-offset-4 transition-transform duration-300 hover:z-10 hover:scale-[1.03] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-primary"
              :class="f.cls"
            >
              <ExamplePreview :id="f.id" :show-icon="false" class="aspect-[16/10]" />
            </RouterLink>
          </div>
        </div>
      </section>

      <div ref="statsEl" class="grid grid-cols-2 gap-3 @3xl:grid-cols-4 @3xl:gap-4">
        <div v-for="(s, i) in stats" :key="s.label" class="flex min-w-0 flex-col justify-end gap-1 p-5 @3xl:p-6" :class="s.cls">
          <span class="block text-display-small font-bold tracking-[-0.04em] tabular-nums @3xl:text-display-medium">
            <MAnimatedNumber :value="shown[i]!" />
          </span>
          <span class="text-title-medium">{{ s.label }}</span>
        </div>
        <a
          :href="SOURCE_BASE"
          target="_blank"
          rel="noopener"
          class="group flex min-w-0 flex-col justify-between gap-6 rounded-[16px] bg-primary p-5 text-on-primary no-underline outline-offset-2 transition-[filter] duration-200 hover:brightness-[1.06] focus-visible:outline-2 focus-visible:outline-primary @3xl:p-6"
        >
          <MIcon name="arrow_outward" :size="20" class="self-end opacity-70 transition-opacity group-hover:opacity-100" />
          <span class="min-w-0">
            <MIcon name="code" :size="36" class="mb-2 block" />
            <span class="block text-title-medium">Read every app on GitHub</span>
          </span>
        </a>
      </div>
    </div>

    <!-- Featured -->
    <section class="flex flex-col gap-8">
      <HomeSectionHead overline="Featured" :title="`${featured.title}: M3 Expressive, at full volume.`" shape="Sunny" color="text-tertiary">
        Start here to feel the 2.0 release: springs, shape morphs and the expressive components, together in one app.
      </HomeSectionHead>

      <article v-reveal class="group @container grid min-w-0 gap-3 rounded-[48px] bg-tertiary-container p-3 text-on-tertiary-container @3xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] @3xl:p-4">
        <RouterLink
          :to="`/examples/${featured.id}`"
          :aria-label="`Open ${featured.title}`"
          class="block overflow-hidden rounded-[36px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-tertiary"
        >
          <ExamplePreview :id="featured.id" :icon="featured.icon" class="aspect-[16/10] w-full @3xl:aspect-auto @3xl:h-full @3xl:min-h-80" />
        </RouterLink>
        <div class="flex min-w-0 flex-col gap-4 p-3 @3xl:p-5">
          <span class="inline-flex items-center gap-2 self-start rounded-full bg-tertiary px-3 py-1 text-label-large text-on-tertiary">
            <MIcon :name="featured.icon" :size="18" />
            {{ kindFor(featured).label }}
          </span>
          <h3 class="text-display-small font-medium tracking-[-0.03em] [overflow-wrap:anywhere]">{{ featured.title }}</h3>
          <p class="text-body-large text-on-tertiary-container/85">{{ tr(featured.description) }}</p>
          <div class="flex flex-wrap gap-1.5">
            <MChip v-for="u in featured.uses" :key="u">{{ u }}</MChip>
          </div>
          <div class="mt-auto flex flex-wrap gap-2 pt-2">
            <MButton morph icon="open_in_full" :to="`/examples/${featured.id}`">Open</MButton>
            <MButton morph variant="outlined" icon="code" :href="exampleSource(featured.id)" target="_blank">View source</MButton>
          </div>
        </div>
      </article>
    </section>

    <!-- The gallery -->
    <section ref="galleryEl" class="flex scroll-mt-6 flex-col gap-8">
      <HomeSectionHead overline="The gallery" :title="`${examples.length} apps, from a clock to a CPU.`" shape="Clover4Leaf" color="text-primary">
        Each one opens full screen; its folder on GitHub holds the whole app, README included.
      </HomeSectionHead>

      <div class="flex flex-col gap-3">
        <div class="flex flex-wrap gap-2" role="group" aria-label="Filter the examples by kind">
          <MChip type="filter" :selected="filter === 'all'" @update:selected="filter = 'all'">
            All <span class="ms-1 opacity-70 tabular-nums">{{ examples.length }}</span>
          </MChip>
          <MChip v-for="k in kinds" :key="k.id" type="filter" :icon="k.icon" :selected="filter === k.id" @update:selected="filter = filter === k.id ? 'all' : k.id">
            {{ k.label }} <span class="ms-1 opacity-70 tabular-nums">{{ countOf(k.id) }}</span>
          </MChip>
        </div>

        <div class="grid grid-flow-dense grid-cols-1 gap-3 @2xl:grid-cols-2">
          <article
            v-for="(e, i) in shownApps"
            :key="e.id"
            class="group @container flex min-w-0 flex-col overflow-hidden"
            :class="wide[i]
              ? 'rounded-[48px] bg-surface-container-high @2xl:col-span-2'
              : i % 2 ? 'rounded-[24px] bg-surface-container-low' : 'rounded-[40px] bg-surface-container-low'"
          >
            <div class="grid min-w-0 flex-1 gap-1 p-2" :class="wide[i] && '@xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]'">
              <RouterLink
                :to="`/examples/${e.id}`"
                :aria-label="`Open ${e.title}`"
                class="block overflow-hidden outline-offset-2 focus-visible:outline-2 focus-visible:outline-primary"
                :class="wide[i] ? 'rounded-[40px]' : i % 2 ? 'rounded-[18px]' : 'rounded-[32px]'"
              >
                <ExamplePreview :id="e.id" :icon="e.icon" class="aspect-[16/9]" :class="wide[i] && '@xl:aspect-auto @xl:h-full @xl:min-h-64'" />
              </RouterLink>

              <div class="flex min-w-0 flex-col gap-3 p-4" :class="wide[i] && '@xl:p-6'">
                <span class="inline-flex max-w-full items-center gap-1.5 self-start rounded-full py-1 pe-3 ps-1.5 text-label-medium" :class="kindFor(e).chip">
                  <MShape :shape="kindShape[kindFor(e).id]" :animate="false" class="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span class="truncate">{{ kindFor(e).label }}</span>
                </span>
                <h3 class="font-medium tracking-[-0.02em] text-on-surface [overflow-wrap:anywhere]" :class="wide[i] ? 'text-headline-large' : 'text-headline-small'">{{ e.title }}</h3>
                <p class="text-body-medium text-on-surface-variant" :class="wide[i] && '@xl:text-body-large'">{{ tr(e.description) }}</p>
                <div class="flex flex-wrap gap-1.5">
                  <MChip v-for="u in usesOf(e, wide[i]!)" :key="u">{{ u }}</MChip>
                  <MChip
                    v-if="usesOf(e, wide[i]!).length < e.uses.length"
                    clickable
                    :title="e.uses.slice(USES_SHOWN).join(', ')"
                    @click="unfold(e.id)"
                  >
                    +{{ e.uses.length - USES_SHOWN }} more
                  </MChip>
                </div>
                <div class="mt-auto flex flex-wrap gap-2 pt-2">
                  <MButton morph icon="open_in_full" :to="`/examples/${e.id}`">Open</MButton>
                  <MButton morph variant="outlined" icon="code" :href="exampleSource(e.id)" target="_blank">View source</MButton>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  </div>
  </div>
</template>
