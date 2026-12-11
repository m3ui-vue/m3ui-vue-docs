<script setup lang="ts">
/**
 * The top of a Styles page (Palettes, Colors, Typography, Shapes, Spacing, Motion): a bold container block in the
 * page's tone with the page's own <h1> + intro <p> (passed in the slot, so the scripts that read them from the page
 * source keep working), the Styles pages as a row of pills, the page's live art in #art, and "On this page".
 *
 *   <StylesHero>
 *     <h1>Shapes</h1>
 *     <p>Intro…</p>
 *     <template #art>…</template>
 *   </StylesHero>
 *
 * Its sections are StyleSection blocks (data-toc-title), which is what "On this page" lists.
 */
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { MIcon, MShape, shouldReduceMotion, type ShapeName } from '@m3ui-vue/m3ui-vue'
import OnThisPage from '@/components/OnThisPage.vue'
import { stylePages, styleToneVars } from './stylesNav'

const route = useRoute()
const rootEl = ref<HTMLElement>()
const pageEl = ref<HTMLElement | null>(null)

const page = computed(() => stylePages.find((p) => p.to === route.path.replace(/\/+$/, '')) ?? stylePages[0]!)

// The page's shape grows out of a circle when it opens
const bleed = ref<ShapeName>('Circle')

onMounted(() => {
  pageEl.value = rootEl.value?.parentElement ?? null
  if (shouldReduceMotion()) bleed.value = page.value.shape
  else requestAnimationFrame(() => { bleed.value = page.value.shape })
})
</script>

<template>
  <div ref="rootEl" class="styles-hero" :style="styleToneVars(page.tone)">
    <header class="sh-block">
      <MShape :shape="bleed" :speed="0.6" class="sh-bleed" fill="var(--st)" aria-hidden="true" />

      <nav aria-label="Styles" class="sh-pills">
        <RouterLink
          v-for="p in stylePages"
          :key="p.to"
          :to="p.to"
          v-state-layer
          class="sh-pill"
          :class="{ 'is-current': p.to === page.to }"
          :aria-current="p.to === page.to ? 'page' : undefined"
        >
          <MIcon :name="p.icon" :size="18" />
          {{ p.label }}
        </RouterLink>
      </nav>

      <div class="sh-grid">
        <div class="sh-text min-w-0">
          <slot />
          <div v-if="$slots.actions" class="mt-6 flex flex-wrap items-center gap-3">
            <slot name="actions" />
          </div>
        </div>
        <div v-if="$slots.art" class="sh-art">
          <slot name="art" />
        </div>
      </div>
    </header>

    <OnThisPage v-if="pageEl" :page="pageEl" />
  </div>
</template>

<style scoped>
.styles-hero {
  margin-bottom: 1rem;
}

.sh-block {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  border-radius: 2.5rem;
  background: var(--st-container);
  color: var(--st-on-container);
  padding: 1.25rem 1.25rem 1.5rem;
  --m3-content-color: currentColor;
}
@media (min-width: 640px) {
  .sh-block {
    border-radius: 3rem;
    padding: 2rem 2.5rem 2.5rem;
  }
}

.sh-bleed {
  position: absolute;
  z-index: -1;
  inset-block-end: -38%;
  inset-inline-start: -14%;
  width: min(30rem, 90%);
  aspect-ratio: 1;
  opacity: 0.09;
  pointer-events: none;
}

/* The Styles pages, a scrolling row on phones */
.sh-pills {
  display: flex;
  gap: 0.375rem;
  overflow-x: auto;
  margin-inline: -0.25rem;
  padding: 0.25rem;
  margin-bottom: 1.75rem;
  scrollbar-width: none;
}
.sh-pill {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0.375rem;
  height: 2.25rem;
  overflow: hidden;
  border-radius: 9999px;
  padding-inline: 0.75rem 0.875rem;
  border: 1px solid color-mix(in srgb, var(--st-on-container) 22%, transparent);
  color: inherit;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
  white-space: nowrap;
  text-decoration: none;
}
.sh-pill.is-current {
  border-color: transparent;
  background: var(--st);
  color: var(--st-on);
}
.sh-pill:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}

.sh-grid {
  display: grid;
  gap: 2rem;
  align-items: center;
}
@media (min-width: 900px) {
  .sh-grid {
    grid-template-columns: minmax(0, 1fr) minmax(0, 20rem);
    gap: 2.5rem;
  }
}
.sh-art {
  min-width: 0;
}

/* The page's own <h1> and intro: unlayered, so they win over the utilities the pages put on them */
.sh-text :slotted(h1) {
  margin: 0;
  font-family: var(--font-brand, var(--font-sans));
  font-size: var(--text-display-medium);
  line-height: var(--text-display-medium--line-height);
  font-weight: 500;
  letter-spacing: -0.03em;
  overflow-wrap: anywhere;
}
@media (min-width: 768px) {
  .sh-text :slotted(h1) {
    font-size: var(--text-display-large);
    line-height: var(--text-display-large--line-height);
    letter-spacing: -0.035em;
  }
}
.sh-text :slotted(p) {
  margin: 1rem 0 0;
  max-width: 62ch;
  color: color-mix(in srgb, var(--st-on-container) 84%, transparent);
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
}
.sh-text :slotted(p code) {
  border-radius: 0.375rem;
  background: color-mix(in srgb, var(--st-on-container) 10%, transparent);
  padding: 0.05rem 0.35rem;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.9em;
  overflow-wrap: anywhere;
}
</style>
