<script setup lang="ts">
/**
 * A callout block for a note the reader shouldn't miss: a container-color block with an icon set in an M3 shape, an
 * optional title and the note in the default slot (write it as <p>…</p>, bare <code>/<a>/<strong> get the guide look).
 *
 *   <GuideCallout tone="warning" icon="science" title="Beta">
 *     <p>Server-side rendering is in beta…</p>
 *   </GuideCallout>
 *
 * Props (stable):
 *   tone   'info' (secondary container, default) | 'tip' (tertiary) | 'primary' | 'warning' (error container)
 *          | 'neutral' (surface container high)
 *   icon   Material Symbols name (default per tone)
 *   title  optional bold first line
 */
import { computed } from 'vue'
import { MIcon, MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import './guide.css'

export type CalloutTone = 'info' | 'tip' | 'primary' | 'warning' | 'neutral'

const props = withDefaults(defineProps<{
  tone?: CalloutTone
  icon?: string
  title?: string
}>(), { tone: 'info' })

const TONE: Record<CalloutTone, { bg: string; fg: string; mark: string; on: string; icon: string; shape: ShapeName }> = {
  info: { bg: 'secondary-container', fg: 'on-secondary-container', mark: 'secondary', on: 'on-secondary', icon: 'info', shape: 'Cookie9Sided' },
  tip: { bg: 'tertiary-container', fg: 'on-tertiary-container', mark: 'tertiary', on: 'on-tertiary', icon: 'lightbulb', shape: 'Sunny' },
  primary: { bg: 'primary-container', fg: 'on-primary-container', mark: 'primary', on: 'on-primary', icon: 'auto_awesome', shape: 'Flower' },
  warning: { bg: 'error-container', fg: 'on-error-container', mark: 'error', on: 'on-error', icon: 'warning', shape: 'SoftBurst' },
  neutral: { bg: 'surface-container-high', fg: 'on-surface', mark: 'primary', on: 'on-primary', icon: 'info', shape: 'Cookie6Sided' },
}

const t = computed(() => TONE[props.tone])
const vars = computed(() => ({
  '--c-bg': `var(--color-${t.value.bg})`,
  '--c-fg': `var(--color-${t.value.fg})`,
  '--c-mark': `var(--color-${t.value.mark})`,
  '--c-on': `var(--color-${t.value.on})`,
  '--guide-prose-color': `var(--color-${t.value.fg})`,
  '--guide-strong-color': `var(--color-${t.value.fg})`,
  '--guide-link-color': `var(--color-${t.value.fg})`,
  '--guide-code-color': `var(--color-${t.value.fg})`,
  '--guide-code-bg': `color-mix(in srgb, var(--color-${t.value.fg}) 10%, transparent)`,
  '--guide-accent': `var(--color-${t.value.mark})`,
}))
</script>

<template>
  <aside class="guide-callout" :style="vars">
    <span class="gc-mark" aria-hidden="true">
      <MShape :shape="t.shape" :animate="false" fill="var(--c-mark)" class="gc-shape" />
      <MIcon :name="icon ?? t.icon" :size="22" class="gc-icon" />
    </span>
    <div class="gc-body guide-prose">
      <p v-if="title" class="gc-title">{{ title }}</p>
      <slot />
    </div>
  </aside>
</template>

<style scoped>
.guide-callout {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  min-width: 0;
  border-radius: 1.75rem;
  background: var(--c-bg);
  color: var(--c-fg);
  padding: 1.125rem 1.25rem;
}
@media (min-width: 640px) {
  .guide-callout {
    padding: 1.25rem 1.5rem;
    border-radius: 2rem;
  }
}
.gc-mark {
  position: relative;
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
}
.gc-shape {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.gc-icon {
  position: relative;
  color: var(--c-on);
}
.gc-body {
  min-width: 0;
  flex: 1;
  align-self: center;
}
.gc-body :deep(p) {
  font-size: var(--text-body-medium);
  line-height: var(--text-body-medium--line-height);
}
.gc-title {
  font-weight: 600;
  margin-bottom: 0.25rem;
}
</style>
