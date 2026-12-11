<script setup lang="ts">
/**
 * A bento tile for the guide pages: a container-color block with an icon set in an M3 shape (it morphs when the
 * pointer is over a linked tile), a title, an optional overline, and content in the default slot (bare <p>, <code>,
 * <a> get the guide look). With `to` or `href` the whole tile is a link with a state layer.
 *
 *   <GuideTile icon="dns" title="Nuxt" overline="--template nuxt" tone="secondary" to="/getting-started/nuxt">
 *     <p>Server rendering through @m3ui-vue/nuxt…</p>
 *   </GuideTile>
 *
 * Props (stable):
 *   title     the tile's title (an <h3>, or `level` 4)
 *   icon      Material Symbols name in the shape (omit for no marker)
 *   shape     MaterialShape of the marker (default 'Cookie9Sided'); morphs to `alt` (default 'Circle') on hover
 *   alt       hover shape
 *   tone      'primary' | 'secondary' | 'tertiary' | 'surface' (container-low) | 'high' (container-high)
 *             | 'inverse' (inverse surface)   default 'surface'
 *   overline  small line above the title (monospace when `mono`)
 *   mono      overline in monospace (flags, import paths)
 *   to        router link;  href  external link (opens in a new tab when it starts with http)
 *   size      'md' (default) | 'lg' (bigger title and padding, for a hero tile)
 *   level     3 (default) or 4
 */
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { MIcon, MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import { prefersReducedMotion } from '../docsIdentity'
import './guide.css'

export type GuideTileTone = 'primary' | 'secondary' | 'tertiary' | 'surface' | 'high' | 'inverse'

const props = withDefaults(defineProps<{
  title: string
  icon?: string
  shape?: ShapeName
  alt?: ShapeName
  tone?: GuideTileTone
  overline?: string
  mono?: boolean
  to?: string
  href?: string
  size?: 'md' | 'lg'
  level?: 3 | 4
}>(), { shape: 'Cookie9Sided', alt: 'Circle', tone: 'surface', size: 'md', level: 3 })

const TONES: Record<GuideTileTone, { bg: string; fg: string; mark: string; on: string; sub: string }> = {
  primary: { bg: 'primary-container', fg: 'on-primary-container', mark: 'primary', on: 'on-primary', sub: 'on-primary-container' },
  secondary: { bg: 'secondary-container', fg: 'on-secondary-container', mark: 'secondary', on: 'on-secondary', sub: 'on-secondary-container' },
  tertiary: { bg: 'tertiary-container', fg: 'on-tertiary-container', mark: 'tertiary', on: 'on-tertiary', sub: 'on-tertiary-container' },
  surface: { bg: 'surface-container-low', fg: 'on-surface', mark: 'primary', on: 'on-primary', sub: 'on-surface-variant' },
  high: { bg: 'surface-container-high', fg: 'on-surface', mark: 'secondary', on: 'on-secondary', sub: 'on-surface-variant' },
  inverse: { bg: 'inverse-surface', fg: 'inverse-on-surface', mark: 'inverse-primary', on: 'on-primary-container', sub: 'inverse-on-surface' },
}

const vars = computed(() => {
  const t = TONES[props.tone]
  const colored = props.tone !== 'surface' && props.tone !== 'high'
  return {
    '--t-bg': `var(--color-${t.bg})`,
    '--t-fg': `var(--color-${t.fg})`,
    '--t-mark': `var(--color-${t.mark})`,
    '--t-on': `var(--color-${t.on})`,
    '--m3-content-color': `var(--color-${t.fg})`,
    '--guide-prose-color': colored ? `color-mix(in srgb, var(--color-${t.sub}) 86%, transparent)` : `var(--color-${t.sub})`,
    '--guide-strong-color': `var(--color-${t.fg})`,
    ...(colored ? {
      '--guide-link-color': `var(--color-${t.fg})`,
      '--guide-code-color': `var(--color-${t.fg})`,
      '--guide-code-bg': `color-mix(in srgb, var(--color-${t.fg}) 10%, transparent)`,
      '--guide-accent': `var(--color-${t.mark})`,
    } : {}),
  }
})

const linked = computed(() => !!(props.to || props.href))
const external = computed(() => !!props.href?.startsWith('http'))
const tag = computed(() => (props.to ? RouterLink : props.href ? 'a' : 'article'))
const linkAttrs = computed(() =>
  props.to ? { to: props.to } : props.href ? { href: props.href, target: external.value ? '_blank' : undefined, rel: external.value ? 'noopener' : undefined } : {},
)

const reduced = prefersReducedMotion()
const hover = ref(false)
const shapeNow = computed(() => (hover.value && linked.value && !reduced ? props.alt : props.shape))
</script>

<template>
  <component
    :is="tag"
    v-bind="linkAttrs"
    v-state-layer="linked"
    class="guide-tile"
    :class="[`is-${size}`, { 'is-link': linked }]"
    :style="vars"
    @pointerenter="hover = true"
    @pointerleave="hover = false"
  >
    <div class="gt-head">
      <span v-if="icon" class="gt-mark" aria-hidden="true">
        <MShape :shape="shapeNow" fill="var(--t-mark)" class="gt-shape" />
        <MIcon :name="icon" :size="size === 'lg' ? 30 : 24" class="gt-icon" />
      </span>
      <MIcon v-if="linked" :name="external ? 'open_in_new' : 'arrow_outward'" :size="22" class="gt-go m3-rtl:-scale-x-100" aria-hidden="true" />
    </div>
    <p v-if="overline" class="gt-over" :class="{ 'is-mono': mono }">{{ overline }}</p>
    <component :is="`h${level}`" class="gt-title">{{ title }}</component>
    <div v-if="$slots.default" class="gt-body guide-prose">
      <slot />
    </div>
  </component>
</template>

<style scoped>
.guide-tile {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  border-radius: 2rem;
  background: var(--t-bg);
  color: var(--t-fg);
  padding: 1.25rem;
  text-decoration: none;
}
.guide-tile.is-lg {
  border-radius: 2.5rem;
  padding: 1.5rem;
}
@media (min-width: 640px) {
  .guide-tile.is-lg {
    padding: 2rem;
  }
}
.guide-tile.is-link {
  cursor: pointer;
}
.guide-tile.is-link:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
.gt-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
}
.gt-head:has(.gt-mark, .gt-go) {
  margin-bottom: 1rem;
}
.gt-mark {
  position: relative;
  display: grid;
  width: 3.25rem;
  height: 3.25rem;
  flex: none;
  place-items: center;
}
.is-lg .gt-mark {
  width: 4.5rem;
  height: 4.5rem;
}
.gt-shape {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.gt-icon {
  position: relative;
  color: var(--t-on);
}
.gt-go {
  margin-inline-start: auto;
  opacity: 0.7;
}
.gt-over {
  margin-bottom: 0.25rem;
  opacity: 0.8;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
  overflow-wrap: anywhere;
}
.gt-over.is-mono {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-weight: 400;
}
.gt-title {
  margin: 0;
  font-size: var(--text-title-large);
  line-height: var(--text-title-large--line-height);
  font-weight: 500;
  letter-spacing: -0.005em;
  overflow-wrap: anywhere;
}
.is-lg .gt-title {
  font-size: var(--text-headline-medium);
  line-height: var(--text-headline-medium--line-height);
  letter-spacing: -0.02em;
}
.gt-body {
  margin-top: 0.5rem;
  min-width: 0;
}
.gt-body :deep(p),
.gt-body :deep(li) {
  font-size: var(--text-body-medium);
  line-height: var(--text-body-medium--line-height);
}
.is-lg .gt-body :deep(p) {
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
}
</style>
