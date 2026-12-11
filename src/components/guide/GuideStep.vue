<script setup lang="ts">
/**
 * One numbered step of a guide (install, configure, use…): a big number inside an M3 shape, the step's heading, and
 * its content in the default slot, with a rail down to the next step on wide columns. Steps stack: put them one after
 * another, never inside each other or inside a GuideSection's content (the page's "On this page" lists each one).
 *
 *   <GuideStep :n="1" title="Install the package">
 *     <p>Prose: bare <code>, <a>, lists get the guide look (.guide-prose).</p>
 *     <GuideCommand code="pnpm add @m3ui-vue/m3ui-vue@latest" />
 *   </GuideStep>
 *
 * Props (stable):
 *   n        step number (or a short label like "A")
 *   title    heading text (an <h2>, or `level` 3)
 *   id       anchor id; defaults to the slugified title
 *   tone     'primary' | 'secondary' | 'tertiary' (default: cycles with n)
 *   optional shows an "Optional" chip beside the heading
 *   last     no rail below the number (the final step)
 *   level    2 (default) or 3
 */
import { computed, ref } from 'vue'
import { MShape, type ShapeName } from '@m3ui-vue/m3ui-vue'
import { slugify, toneVars, prefersReducedMotion, type Tone } from '../docsIdentity'
import './guide.css'

const props = withDefaults(defineProps<{
  n: number | string
  title: string
  id?: string
  tone?: Tone
  optional?: boolean
  last?: boolean
  level?: 2 | 3
}>(), { level: 2 })

const SHAPES: ShapeName[] = ['Cookie9Sided', 'Clover4Leaf', 'Sunny', 'Gem', 'Flower', 'Cookie6Sided', 'SoftBurst', 'Puffy']
const ALT: ShapeName[] = ['Circle', 'Cookie4Sided', 'VerySunny', 'Pentagon', 'Cookie12Sided', 'Circle', 'Circle', 'Oval']
const TONES: Tone[] = ['primary', 'secondary', 'tertiary']

const index = computed(() => {
  const n = typeof props.n === 'number' ? props.n - 1 : props.n.charCodeAt(0)
  return Math.abs(n)
})
const tone = computed<Tone>(() => props.tone ?? TONES[index.value % TONES.length]!)
const anchor = computed(() => props.id ?? slugify(props.title))

const reduced = prefersReducedMotion()
const hovered = ref(false)
const shape = computed(() => (hovered.value && !reduced ? ALT : SHAPES)[index.value % SHAPES.length]!)
</script>

<template>
  <section
    :id="anchor"
    :data-toc-title="title"
    class="guide-step @container"
    :class="{ 'is-last': last }"
    :style="toneVars(tone)"
  >
    <div class="gs-grid">
      <div class="gs-mark" aria-hidden="true" @pointerenter="hovered = true" @pointerleave="hovered = false">
        <MShape :shape="shape" class="gs-shape" fill="var(--tone)" />
        <span class="gs-num">{{ n }}</span>
      </div>
      <div class="gs-head">
        <p class="gs-over">Step {{ n }}</p>
        <component :is="`h${level}`" class="gs-title">
          {{ title }}
          <span v-if="optional" class="gs-chip">Optional</span>
        </component>
      </div>
      <div class="gs-rail" aria-hidden="true" />
      <div class="gs-body guide-prose guide-stack">
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped>
.guide-step {
  scroll-margin-top: 1.5rem;
}
.gs-grid {
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr);
  grid-template-areas:
    'mark head'
    'body body';
  column-gap: 1rem;
  row-gap: 1rem;
}
@container (min-width: 40rem) {
  .gs-grid {
    grid-template-columns: 5rem minmax(0, 1fr);
    grid-template-areas:
      'mark head'
      'rail body';
    column-gap: 1.75rem;
  }
}

.gs-mark {
  grid-area: mark;
  position: relative;
  display: grid;
  width: 3.5rem;
  height: 3.5rem;
  place-items: center;
  align-self: center;
}
@container (min-width: 40rem) {
  .gs-mark {
    width: 5rem;
    height: 5rem;
  }
}
.gs-shape {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.gs-num {
  position: relative;
  color: var(--tone-on);
  font-size: var(--text-title-large);
  line-height: 1;
  font-weight: 700;
  letter-spacing: -0.03em;
}
@container (min-width: 40rem) {
  .gs-num {
    font-size: var(--text-headline-large);
  }
}

.gs-head {
  grid-area: head;
  min-width: 0;
  align-self: center;
}
.gs-over {
  color: var(--color-on-surface-variant);
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}
.gs-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.25rem 0.75rem;
  margin: 0.125rem 0 0;
  color: var(--color-on-surface);
  font-size: var(--text-headline-small);
  line-height: var(--text-headline-small--line-height);
  font-weight: 500;
  letter-spacing: -0.015em;
  overflow-wrap: anywhere;
}
@container (min-width: 40rem) {
  .gs-title {
    font-size: var(--text-headline-medium);
    line-height: var(--text-headline-medium--line-height);
    letter-spacing: -0.02em;
  }
}
.gs-chip {
  display: inline-flex;
  align-items: center;
  height: 1.75rem;
  border-radius: 9999px;
  background: var(--tone-container);
  color: var(--tone-on-container);
  padding-inline: 0.75rem;
  font-size: var(--text-label-large);
  line-height: 1;
  font-weight: 500;
  letter-spacing: 0;
}

.gs-rail {
  display: none;
  grid-area: rail;
}
@container (min-width: 40rem) {
  .gs-rail {
    display: block;
    justify-self: center;
    width: 4px;
    border-radius: 9999px;
    background: linear-gradient(var(--tone-container), color-mix(in srgb, var(--tone-container) 0%, transparent));
    margin-block: 0.25rem 0;
  }
  .is-last .gs-rail {
    visibility: hidden;
  }
}

.gs-body {
  grid-area: body;
  min-width: 0;
  padding-bottom: 1rem;
}
</style>
