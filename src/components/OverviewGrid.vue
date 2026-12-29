<script setup lang="ts">
/**
 * The card grid of a section overview (Buttons, Inputs…, Composables, Directives). Bento: the first entry is a
 * featured tile in the section's tone, the rest are tiles whose MaterialShape mark morphs under the pointer.
 *
 *   <OverviewGrid :items="components" base="/components/buttons" />
 */
import { computed, ref } from 'vue'
import { MIcon, MShape } from '@m3ui-vue/m3ui-vue'
import { useRoute } from 'vue-router'
import { iconMap, deprecatedNames } from '@/nav/sections'
import { tr } from '@/i18n'
import { specMeta } from '@/nav/pageMeta'
import { cardShapes, identityOf, toneVars, prefersReducedMotion } from './docsIdentity'

const props = withDefaults(
  defineProps<{
    items: { name: string; description: string }[]
    /** Route prefix: `${base}/${name.toLowerCase()}` */
    base: string
    /** Make the first entry a big featured tile */
    featured?: boolean
  }>(),
  { featured: true },
)

const route = useRoute()
const identity = computed(() => identityOf(props.base || route.path))

// The marks cycle through the three accent roles, so a long grid has color rhythm, not one hue
const marks = ['bg-primary text-on-primary', 'bg-secondary text-on-secondary', 'bg-tertiary text-on-tertiary']

const reduced = prefersReducedMotion()
const hovered = ref(-1)
function hover(i: number) {
  if (!reduced) hovered.value = i
}

function shapeFor(i: number) {
  const isFeatured = props.featured && i === 0
  const rest = isFeatured ? identity.value.shape : cardShapes[i % cardShapes.length]!
  if (hovered.value !== i) return rest
  return isFeatured ? identity.value.alt : cardShapes[(i + 5) % cardShapes.length]!
}

function badge(name: string) {
  if (deprecatedNames.has(name)) return tr('Deprecated')
  const s = specMeta[name]
  if (!s) return ''
  return s.kind === 'expressive' ? tr('Expressive') : 'M3'
}
</script>

<template>
  <ul role="list" class="overview-grid grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3" :style="toneVars(identity.tone)">
    <li
      v-for="(c, i) in items"
      :key="c.name"
      :class="featured && i === 0 ? 'sm:col-span-2 lg:row-span-2' : ''"
    >
      <RouterLink
        :to="`${base}/${c.name.toLowerCase()}`"
        v-state-layer
        v-ripple
        class="tile group relative flex h-full overflow-hidden"
        :class="featured && i === 0 ? 'is-featured flex-col justify-between gap-8 p-6 sm:p-8' : 'flex-col gap-4 p-5'"
        @pointerenter="hover(i)"
        @pointerleave="hover(-1)"
        @focus="hover(i)"
        @blur="hover(-1)"
      >
        <div class="flex items-start justify-between gap-3">
          <MShape
            :shape="shapeFor(i)"
            class="shrink-0"
            :class="featured && i === 0 ? 'h-28 w-28 sm:h-36 sm:w-36' : 'h-14 w-14'"
            aria-hidden="true"
          >
            <span class="grid h-full w-full place-items-center" :class="featured && i === 0 ? 'tile-featured-mark' : marks[i % marks.length]">
              <MIcon :name="iconMap[c.name] ?? 'code'" :size="featured && i === 0 ? 52 : 26" />
            </span>
          </MShape>
          <span class="flex items-center gap-2">
            <span v-if="badge(c.name)" class="tile-badge">{{ badge(c.name) }}</span>
            <MIcon name="arrow_outward" :size="22" class="tile-arrow m3-rtl:-scale-x-100" aria-hidden="true" />
          </span>
        </div>
        <div class="min-w-0">
          <span
            class="tile-name block break-words font-medium"
            :class="featured && i === 0 ? 'text-display-small' : 'text-title-large'"
          >{{ c.name }}</span>
          <span
            class="mt-1.5 block"
            :class="featured && i === 0 ? 'max-w-[44ch] text-body-large' : 'text-body-medium text-on-surface-variant'"
          >{{ c.description }}</span>
        </div>
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.tile {
  border-radius: 1.75rem;
  background: var(--color-surface-container-low);
  color: var(--color-on-surface);
  text-decoration: none;
  transition: background-color 200ms cubic-bezier(0.2, 0, 0, 1), border-radius 300ms cubic-bezier(0.2, 0, 0, 1);
}
.tile:hover,
.tile:focus-visible {
  background: var(--color-surface-container-high);
  border-radius: 2.5rem;
}
.tile:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
.tile.is-featured {
  border-radius: 2.5rem;
  background: var(--tone-container);
  color: var(--tone-on-container);
  min-height: 16rem;
}
.tile.is-featured:hover,
.tile.is-featured:focus-visible {
  border-radius: 3.5rem;
  background: color-mix(in srgb, var(--tone-on-container) 6%, var(--tone-container));
}
.tile-featured-mark {
  background: var(--tone);
  color: var(--tone-on);
}
.tile-name {
  letter-spacing: -0.01em;
}
.is-featured .tile-name {
  letter-spacing: -0.02em;
}
.tile-badge {
  border: 1px solid var(--color-outline-variant);
  border-radius: 9999px;
  padding: 0.125rem 0.625rem;
  font-size: var(--text-label-small);
  line-height: var(--text-label-small--line-height);
  font-weight: 500;
  color: var(--color-on-surface-variant);
}
.is-featured .tile-badge {
  border-color: color-mix(in srgb, var(--tone-on-container) 35%, transparent);
  color: inherit;
}
.tile-arrow {
  opacity: 0;
  translate: -4px 4px;
  transition: opacity 150ms linear, translate 300ms cubic-bezier(0.2, 0, 0, 1);
}
.tile:hover .tile-arrow,
.tile:focus-visible .tile-arrow {
  opacity: 1;
  translate: none;
}
@media (prefers-reduced-motion: reduce) {
  .tile,
  .tile-arrow {
    transition: none;
  }
}
</style>
