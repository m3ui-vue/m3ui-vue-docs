<script setup lang="ts">
/**
 * One section of a Styles page: a MaterialShape marker with a numbered overline, then the page's own <h2> and intro
 * <p> (slotted, restyled here) and the section's content. `toc` is its label in "On this page"; `id` its anchor.
 *
 *   <StyleSection id="contrast" toc="Contrast" n="02" overline="Accessibility" shape="Sunny">
 *     <h2>Contrast</h2>
 *     <p>…</p>
 *     …
 *   </StyleSection>
 */
import { MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'

withDefaults(defineProps<{
  id: string
  toc: string
  /** Number shown before the overline, e.g. "01" */
  n?: string
  overline?: string
  shape?: ShapeName
  tone?: 'primary' | 'secondary' | 'tertiary'
}>(), { shape: 'Cookie4Sided', tone: 'tertiary' })
</script>

<template>
  <section :id="id" :data-toc-title="toc" class="style-section">
    <div v-if="n || overline" class="ss-mark">
      <MShape :shape="shape" :fill="`var(--color-${tone})`" :animate="false" class="h-7 w-7 shrink-0" aria-hidden="true" />
      <span v-if="n" class="ss-n">{{ n }}</span>
      <span v-if="overline" class="min-w-0 truncate">{{ overline }}</span>
    </div>
    <slot />
  </section>
</template>

<style scoped>
.style-section {
  margin-top: 4.5rem;
  scroll-margin-top: 1.5rem;
}
@media (min-width: 768px) {
  .style-section {
    margin-top: 6rem;
  }
}
.ss-mark {
  display: flex;
  align-items: center;
  gap: 0.625rem;
  margin-bottom: 0.75rem;
  color: var(--color-on-surface-variant);
  font-size: var(--text-title-medium);
  line-height: var(--text-title-medium--line-height);
}
.ss-n {
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  color: var(--color-on-surface);
}

/* The page's own heading and intro: unlayered, so they win over any utilities the page puts on them */
.style-section > :slotted(h2) {
  margin: 0 0 1rem;
  max-width: 24ch;
  font-family: var(--font-brand, var(--font-sans));
  font-size: var(--text-display-small);
  line-height: var(--text-display-small--line-height);
  font-weight: 500;
  letter-spacing: -0.025em;
  color: var(--color-on-surface);
  overflow-wrap: anywhere;
}
@media (min-width: 768px) {
  .style-section > :slotted(h2) {
    font-size: var(--text-display-medium);
    line-height: var(--text-display-medium--line-height);
    letter-spacing: -0.03em;
  }
}
.style-section > :slotted(p) {
  max-width: 72ch;
  margin-bottom: 1.5rem;
  color: var(--color-on-surface-variant);
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
}
.style-section :slotted(h3) {
  font-size: var(--text-title-large);
  line-height: var(--text-title-large--line-height);
  font-weight: 500;
}
.style-section > :slotted(h3) {
  margin: 2.5rem 0 0.75rem;
  color: var(--color-on-surface);
}
.style-section :slotted(p code),
.style-section :slotted(li code) {
  border-radius: 0.375rem;
  background: var(--guide-code-bg, var(--color-surface-container-high));
  padding: 0.05rem 0.35rem;
  color: var(--guide-code-color, var(--color-primary));
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.9em;
  overflow-wrap: anywhere;
}
.style-section :slotted(p a:not([class])) {
  color: var(--guide-link-color, var(--color-primary));
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
