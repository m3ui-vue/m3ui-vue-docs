<script setup lang="ts">
/**
 * One numbered step of a Styles page's instructions: the step's number in a shape on a rail that runs down to the
 * next step, then the step's own <h3>, prose and code (slotted).
 */
import { MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'

withDefaults(defineProps<{ n: string; shape?: ShapeName; last?: boolean }>(), { shape: 'Cookie9Sided' })
</script>

<template>
  <div class="style-step" :class="{ 'is-last': last }">
    <div class="step-rail" aria-hidden="true">
      <MShape :shape="shape" :animate="false" class="h-11 w-11 shrink-0">
        <span class="grid h-full w-full place-items-center bg-primary text-title-medium font-medium text-on-primary">{{ n }}</span>
      </MShape>
      <span class="step-line" />
    </div>
    <div class="step-body min-w-0">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.style-step {
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr);
  gap: 1rem;
}
@media (min-width: 640px) {
  .style-step {
    gap: 1.5rem;
  }
}
.step-rail {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}
.step-line {
  flex: 1;
  width: 2px;
  border-radius: 1px;
  background: var(--color-outline-variant);
  margin-bottom: 0.5rem;
}
.is-last .step-line {
  display: none;
}
.step-body {
  padding-bottom: 2.5rem;
}
.is-last .step-body {
  padding-bottom: 0;
}
.step-body > :slotted(h3) {
  margin: 0.5rem 0 0.75rem;
  font-size: var(--text-title-large);
  line-height: var(--text-title-large--line-height);
  font-weight: 500;
  color: var(--color-on-surface);
}
.step-body > :slotted(p) {
  max-width: 72ch;
  margin-bottom: 1rem;
  color: var(--color-on-surface-variant);
  font-size: var(--text-body-large);
  line-height: var(--text-body-large--line-height);
}
.step-body :slotted(p code) {
  border-radius: 0.375rem;
  background: var(--guide-code-bg, var(--color-surface-container-high));
  padding: 0.05rem 0.35rem;
  color: var(--guide-code-color, var(--color-primary));
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 0.9em;
  overflow-wrap: anywhere;
}
.step-body :slotted(p a) {
  color: var(--guide-link-color, var(--color-primary));
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
