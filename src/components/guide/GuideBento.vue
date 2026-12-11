<script setup lang="ts">
/**
 * A bento grid for GuideTile (or any block): one column on phones, 2 from a ~42rem wide container, 3 from ~56rem
 * when `cols` is 3. Container queries, so it adapts to the page column, not the window. Give a tile
 * `class="@2xl:col-span-2"` (or `@4xl:col-span-2`) to make it span; rows grow to their tallest tile.
 *
 *   <GuideBento :cols="3">
 *     <GuideTile icon="bolt" title="Vue + Vite" class="@2xl:col-span-2">…</GuideTile>
 *     <GuideTile icon="dns" title="Nuxt">…</GuideTile>
 *   </GuideBento>
 *
 * Props (stable):
 *   cols  2 (default) or 3: the most columns on a wide column
 *   gap   'md' (1rem, default) | 'lg' (1.5rem)
 */
withDefaults(defineProps<{ cols?: 2 | 3; gap?: 'md' | 'lg' }>(), { cols: 2, gap: 'md' })
</script>

<template>
  <div class="@container min-w-0">
    <div
      class="grid min-w-0 grid-cols-1 @2xl:grid-cols-2"
      :class="[cols === 3 ? '@4xl:grid-cols-3' : '', gap === 'lg' ? 'gap-6' : 'gap-4']"
    >
      <slot />
    </div>
  </div>
</template>
