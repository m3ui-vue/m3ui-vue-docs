<script setup lang="ts">
/**
 * The heading of a guide section that isn't a numbered step: an M3 shape marker, an optional overline, an
 * emphasized headline, and an optional lead paragraph (default slot, write it as <p>…</p>). Only the heading: the
 * section's content follows it as siblings, so the page's "On this page" can list steps and sections side by side.
 *
 *   <GuideSection title="Optional components" overline="Extra entry points" shape="Gem" tone="tertiary">
 *     <p>Some components require additional peer dependencies…</p>
 *   </GuideSection>
 *
 * Props (stable):
 *   title     heading text (<h2>, or `level` 3)
 *   id        anchor id; defaults to the slugified title (keep an existing anchor by passing it)
 *   overline  small line above the title
 *   shape     MaterialShape of the marker (default 'Cookie4Sided')
 *   tone      'primary' | 'secondary' | 'tertiary' (default 'tertiary')
 *   level     2 (default) or 3 (smaller headline)
 */
import { computed } from 'vue'
import { MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import { slugify, type Tone } from '../docsIdentity'
import './guide.css'

const props = withDefaults(defineProps<{
  title: string
  id?: string
  overline?: string
  shape?: ShapeName
  tone?: Tone
  level?: 2 | 3
}>(), { shape: 'Cookie4Sided', tone: 'tertiary', level: 2 })

const anchor = computed(() => props.id ?? slugify(props.title))
</script>

<template>
  <header :id="anchor" :data-toc-title="title" class="guide-section" :class="`is-l${level}`">
    <div class="gsec-row">
      <MShape :shape="shape" :fill="`var(--color-${tone})`" class="gsec-shape" aria-hidden="true" />
      <div class="min-w-0">
        <p v-if="overline" class="gsec-over">{{ overline }}</p>
        <component :is="`h${level}`" class="gsec-title">{{ title }}</component>
      </div>
    </div>
    <div v-if="$slots.default" class="gsec-lead guide-prose">
      <slot />
    </div>
  </header>
</template>

<style scoped>
.guide-section {
  min-width: 0;
  scroll-margin-top: 1.5rem;
}
.gsec-row {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.gsec-shape {
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
}
.is-l3 .gsec-shape {
  width: 2rem;
  height: 2rem;
}
.gsec-over {
  color: var(--color-on-surface-variant);
  font-size: var(--text-title-small);
  line-height: var(--text-title-small--line-height);
  font-weight: 500;
}
.gsec-title {
  margin: 0;
  color: var(--color-on-surface);
  font-size: var(--text-headline-medium);
  line-height: var(--text-headline-medium--line-height);
  font-weight: 500;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
}
@media (min-width: 768px) {
  .is-l2 .gsec-title {
    font-size: var(--text-display-small);
    line-height: var(--text-display-small--line-height);
    letter-spacing: -0.025em;
  }
}
.is-l3 .gsec-title {
  font-size: var(--text-headline-small);
  line-height: var(--text-headline-small--line-height);
  letter-spacing: -0.01em;
}
.gsec-lead {
  margin-top: 1rem;
}
</style>
