<script setup lang="ts">
/**
 * The top of every component, composable and directive page, and of the section overviews: a tone block with the
 * page's own <h1> + intro <p> (passed in the slot, so the build scripts that read them from the page source keep
 * working), the section's MaterialShape, quick facts (spec, import, links) and the page's table of contents.
 *
 *   <PageHeader>
 *     <h1 class="mb-2 text-headline-large font-medium">MButton</h1>
 *     <p class="mb-8 text-body-large text-on-surface-variant">Intro…</p>
 *   </PageHeader>
 *
 * `title` / `description` props work too, for a page without the hand-written pair.
 */
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { MIcon, MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import { componentPageOrder, groupPageOrders, sections, iconMap, composableNames, directiveNames } from '@/nav/sections'
import { pageMeta, specMeta, LIB_REPO } from '@/nav/pageMeta'
import { identityOf, toneVars, prefersReducedMotion } from './docsIdentity'
import { tr } from '@/i18n'
import OnThisPage from './OnThisPage.vue'
import InlineCode from './InlineCode.vue'

defineProps<{ title?: string; description?: string }>()

const route = useRoute()
const rootEl = ref<HTMLElement>()
const pageEl = ref<HTMLElement | null>(null)

const path = computed(() => route.path.replace(/\/+$/, '') || '/')
const identity = computed(() => identityOf(path.value))

// A component / composable / directive page, found by its path in the same lists the sidebar renders
const entry = computed(() => {
  for (const order of [componentPageOrder, ...groupPageOrders]) {
    const hit = order.find((c) => c.to === path.value)
    if (hit) return hit
  }
  return null
})

// A section overview: /components/<section>, /composables, /directives
const overview = computed(() => {
  const item = sections.find((s) => s.title === 'Components')?.items.find((i) => i.to === path.value)
  if (item) return { label: item.label, count: item.children?.length ?? 0, noun: tr('components'), icon: item.icon ?? 'widgets' }
  if (path.value === '/composables') return { label: tr('Composables'), count: composableNames.length, noun: tr('composables'), icon: 'function' }
  if (path.value === '/directives') return { label: tr('Directives'), count: directiveNames.length, noun: tr('directives'), icon: 'bolt' }
  return null
})

const name = computed(() => entry.value?.name ?? '')
const meta = computed(() => (name.value ? pageMeta[name.value] : undefined))
const spec = computed(() => (name.value ? specMeta[name.value] : undefined))
const kind = computed(() =>
  path.value.startsWith('/composables') ? 'composable' : path.value.startsWith('/directives') ? 'directive' : 'component',
)

// Electron / Tauri / Capacitor pages: their platform, for the chip and the fallback icon
const platform = computed(() => {
  const m = path.value.match(/^\/integrations\/(electron|tauri|capacitor)/)
  if (!m) return null
  return { electron: { label: 'Electron', icon: 'desktop_windows' }, tauri: { label: 'Tauri', icon: 'desktop_mac' }, capacitor: { label: 'Capacitor', icon: 'smartphone' } }[m[1] as 'electron']
})

const icon = computed(() =>
  overview.value
    ? overview.value.icon
    : iconMap[name.value] ?? platform.value?.icon ?? (path.value.startsWith('/getting-started') ? 'rocket_launch' : 'code'),
)

// The way up: the section overview this page belongs to
const crumb = computed(() => {
  if (overview.value) return { label: path.value.startsWith('/components') ? tr('Components') : tr('Library'), to: null as string | null }
  const parts = path.value.split('/').filter(Boolean)
  if (parts[0] === 'components' && parts[1]) return { label: entry.value?.section ?? parts[1], to: `/components/${parts[1]}` }
  if (parts[0] === 'composables') return { label: tr('Composables'), to: '/composables' }
  if (parts[0] === 'directives') return { label: tr('Directives'), to: '/directives' }
  return entry.value ? { label: entry.value.section, to: null } : null
})

const kindChip = computed(() => {
  if (overview.value) return { icon: 'apps', label: `${overview.value.count} ${overview.value.noun}` }
  if (platform.value) {
    const what = name.value.startsWith('use') ? tr('Composable') : /^M[A-Z]/.test(name.value) ? tr('Component') : tr('Guide')
    return { icon: platform.value.icon, label: `${platform.value.label} · ${what}` }
  }
  if (!entry.value) return null
  if (kind.value === 'composable') return { icon: 'function', label: tr('Composable') }
  if (kind.value === 'directive') return { icon: 'bolt', label: tr('Directive') }
  if (spec.value?.kind === 'expressive') return { icon: 'auto_awesome', label: tr('M3 Expressive') }
  if (spec.value) return { icon: 'verified', label: tr('Material 3 spec') }
  return { icon: 'add_circle', label: tr('Beyond M3') }
})

const importLine = computed(() => {
  const m = meta.value
  if (!m?.entry) return ''
  let what = m.imports ?? name.value
  if (!m.imports && kind.value === 'directive') {
    what = 'v' + name.value.slice(2).replace(/-(\w)/g, (_, ch: string) => ch.toUpperCase()).replace(/^./, (ch) => ch.toUpperCase())
  }
  return `import { ${what} } from '${m.entry}'`
})

const links = computed(() => {
  const out: { label: string; icon: string; href: string }[] = []
  if (spec.value) out.push({ label: tr('M3 guidelines'), icon: 'open_in_new', href: spec.value.url })
  if (meta.value?.source) out.push({ label: tr('Source'), icon: 'code', href: `${LIB_REPO}/blob/main/${meta.value.source}` })
  // Every documented entry has a Markdown twin for LLMs (scripts/generate-llms.mjs)
  if (entry.value && meta.value) out.push({ label: 'Markdown', icon: 'description', href: `${path.value}.md` })
  return out
})

// The section's shape: grows out of a circle when the page opens, morphs again under the pointer
const reduced = prefersReducedMotion()
const shape = ref<ShapeName>(reduced ? identity.value.shape : 'Circle')
function hover(on: boolean) {
  if (reduced) return
  shape.value = on ? identity.value.alt : identity.value.shape
}

onMounted(() => {
  pageEl.value = rootEl.value?.parentElement ?? null
  if (!reduced) requestAnimationFrame(() => { shape.value = identity.value.shape })
})
</script>

<template>
  <div ref="rootEl" class="docs-page-header" :class="{ 'is-overview': !!overview }" :style="toneVars(identity.tone)">
    <header class="ph-block" @pointerenter="hover(true)" @pointerleave="hover(false)">
      <!-- Big quiet shape bleeding off the block's end corner: the section's mark at poster scale -->
      <MShape :shape="identity.shape" :animate="false" class="ph-bleed" fill="var(--tone)" aria-hidden="true" />

      <div class="ph-grid">
        <div class="min-w-0">
          <div class="mb-4 flex flex-wrap items-center gap-2">
            <RouterLink v-if="crumb?.to" :to="crumb.to" v-state-layer v-ripple class="ph-crumb">
              <MIcon name="arrow_back" :size="18" class="m3-rtl:-scale-x-100" />
              {{ crumb.label }}
            </RouterLink>
            <span v-else-if="crumb" class="ph-crumb is-static">{{ crumb.label }}</span>
            <span v-if="kindChip" class="ph-chip">
              <MIcon :name="kindChip.icon" :size="16" />
              {{ kindChip.label }}
            </span>
          </div>

          <div class="ph-text">
            <h1 v-if="title">{{ title }}</h1>
            <p v-if="description">{{ description }}</p>
            <slot />
          </div>

          <div v-if="importLine || links.length" class="mt-6 flex flex-wrap items-center gap-2">
            <InlineCode v-if="importLine" :code="importLine" class="ph-import" />
            <a
              v-for="l in links"
              :key="l.label"
              :href="l.href"
              v-state-layer
              v-ripple
              class="ph-link"
              :target="l.href.startsWith('http') ? '_blank' : undefined"
              :rel="l.href.startsWith('http') ? 'noopener' : undefined"
            >
              <MIcon :name="l.icon" :size="18" />
              {{ l.label }}
            </a>
          </div>
        </div>

        <!-- The marker: the section's shape holding the page's icon, next to a plain circle (round vs. sculpted) -->
        <div class="ph-art" aria-hidden="true">
          <MShape :shape="shape" class="ph-mark">
            <span class="ph-mark-fill">
              <MIcon :name="icon" :size="overview ? 56 : 48" />
            </span>
          </MShape>
          <span class="ph-dot" />
        </div>
      </div>
    </header>

    <OnThisPage v-if="pageEl && !overview" :page="pageEl" />
  </div>
</template>

<style scoped>
.docs-page-header {
  margin-bottom: 2.5rem;
}

.ph-block {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  border-radius: 2.5rem;
  background: var(--tone-container);
  color: var(--tone-on-container);
  padding: 1.5rem;
}
@media (min-width: 640px) {
  .ph-block {
    padding: 2.5rem;
    border-radius: 3rem;
  }
}

.ph-bleed {
  position: absolute;
  z-index: -1;
  inset-block-start: -35%;
  inset-inline-end: -12%;
  width: min(26rem, 75%);
  aspect-ratio: 1;
  opacity: 0.1;
  pointer-events: none;
}

.ph-grid {
  display: grid;
  gap: 1.5rem;
  align-items: center;
}
@media (min-width: 768px) {
  .ph-grid {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2.5rem;
  }
}

/* The page's own <h1> and intro, restyled here: unlayered styles beat their Tailwind utilities */
.ph-text :slotted(h1),
.ph-text h1 {
  margin: 0;
  font-size: var(--text-display-small);
  line-height: var(--text-display-small--line-height);
  font-weight: 500;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
@media (min-width: 768px) {
  .ph-text :slotted(h1),
  .ph-text h1 {
    font-size: var(--text-display-medium);
    line-height: var(--text-display-medium--line-height);
    letter-spacing: -0.025em;
  }
  .is-overview .ph-text :slotted(h1),
  .is-overview .ph-text h1 {
    font-size: var(--text-display-large);
    line-height: var(--text-display-large--line-height);
  }
}
.ph-text :slotted(p),
.ph-text p {
  margin: 0.75rem 0 0;
  max-width: 68ch;
  color: color-mix(in srgb, var(--tone-on-container) 82%, transparent);
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
}
.ph-text :slotted(p code),
.ph-text :slotted(p a) {
  color: inherit;
}
.ph-text :slotted(p code) {
  border-radius: 0.375rem;
  background: color-mix(in srgb, var(--tone-on-container) 10%, transparent);
  padding: 0.05rem 0.35rem;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.9em;
}
.ph-text :slotted(p a) {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.ph-crumb,
.ph-chip,
.ph-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  height: 2rem;
  border-radius: 9999px;
  padding-inline: 0.75rem;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
  white-space: nowrap;
}
.ph-crumb {
  background: var(--tone);
  color: var(--tone-on);
  padding-inline-start: 0.5rem;
}
.ph-crumb.is-static {
  padding-inline-start: 0.75rem;
}
.ph-chip {
  border: 1px solid color-mix(in srgb, var(--tone-on-container) 30%, transparent);
}
.ph-link {
  height: 2.5rem;
  padding-inline: 1rem 1.125rem;
  background: color-mix(in srgb, var(--tone-on-container) 8%, transparent);
  color: inherit;
  text-decoration: none;
  overflow: hidden;
}
.ph-link:focus-visible,
.ph-crumb:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
.ph-import {
  max-width: 100%;
  min-height: 2.5rem;
  border-radius: 9999px;
  padding-inline: 1rem 0.75rem;
  background: var(--color-surface-container-lowest);
}

.ph-art {
  position: relative;
  display: none;
  width: 11rem;
  height: 11rem;
}
@media (min-width: 768px) {
  .ph-art {
    display: block;
  }
  .is-overview .ph-art {
    width: 14rem;
    height: 14rem;
  }
}
.ph-mark {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 6px 14px color-mix(in srgb, var(--color-shadow) 18%, transparent));
}
.ph-mark-fill {
  display: grid;
  width: 100%;
  height: 100%;
  place-items: center;
  background: var(--tone);
  color: var(--tone-on);
}
.ph-dot {
  position: absolute;
  inset-block-end: -0.25rem;
  inset-inline-start: -0.75rem;
  width: 30%;
  aspect-ratio: 1;
  border-radius: 9999px;
  background: var(--color-surface-container-lowest);
  box-shadow: inset 0 0 0 0.5rem var(--tone-container);
}
</style>

<style>
/* The page's own section headings (Props, Slots, Events, "MMenuItem Props"…): direct children of a page that has a
   PageHeader. Restyled from here so the ~300 pages don't need editing; unlayered, so it wins over their utilities. */
:where(div:has(> .docs-page-header)) > :is(h2, h3) {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 3.5rem 0 1.25rem;
  font-size: var(--text-headline-small);
  line-height: var(--text-headline-small--line-height);
  font-weight: 500;
  letter-spacing: -0.01em;
  color: var(--color-on-surface);
  scroll-margin-top: 1.5rem;
}
:where(div:has(> .docs-page-header)) > :is(h2, h3)::before {
  content: '';
  flex: none;
  width: 20px;
  height: 20px;
  background: var(--color-tertiary);
  /* MaterialShapes Clover4Leaf at 20px (shape-morph's toSvgPath) */
  clip-path: path('M10.00,1.96C10.10,1.89 10.19,1.81 10.29,1.74C12.55,0.00 15.75,0.21 17.77,2.23C19.79,4.25 20.00,7.45 18.26,9.71C18.19,9.81 18.11,9.90 18.04,10.00C18.11,10.10 18.19,10.19 18.26,10.29C20.00,12.55 19.79,15.75 17.77,17.77C15.75,19.79 12.55,20.00 10.29,18.26C10.19,18.19 10.10,18.11 10.00,18.04C9.90,18.11 9.81,18.19 9.71,18.26C7.45,20.00 4.25,19.79 2.23,17.77C0.21,15.75 0.00,12.55 1.74,10.29C1.81,10.19 1.89,10.10 1.96,10.00C1.89,9.90 1.81,9.81 1.74,9.71C0.00,7.45 0.21,4.25 2.23,2.23C4.25,0.21 7.45,0.00 9.71,1.74C9.81,1.81 9.90,1.89 10.00,1.96Z');
}
/* Prose right under a heading reads at body-large */
:where(div:has(> .docs-page-header)) > :is(h2, h3) + p {
  max-width: 72ch;
}
[data-toc-title] {
  scroll-margin-top: 1.5rem;
}
</style>
