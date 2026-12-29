<script setup lang="ts">
import { tr } from '@/i18n'
/**
 * The Colors page's map of the scheme: the accent roles as columns (fill over container), the status extensions,
 * the surfaces as a staircase from dim to bright and lowest to highest, then inverse, outline and fixed. Every block
 * is a button: the chosen role opens in the inspector below with its use, its on- pairing and its copyable names.
 * Only tokens, so it repaints with the palette, the scheme and the contrast level.
 */
import { computed, ref } from 'vue'
import { MIcon } from '@m3ui-vue/m3ui-vue'
import InlineCode from '@/components/InlineCode.vue'

const props = defineProps<{ roles: { name: string; use: string; group: string }[] }>()

const selected = ref('primary')
const role = computed(() => props.roles.find((r) => r.name === selected.value) ?? props.roles[0]!)

const accents = ['primary', 'secondary', 'tertiary', 'error']
const status = ['success', 'warning', 'info']
const ramp = ['surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high', 'surface-container-highest']
const fixed = ['primary', 'secondary', 'tertiary']

/** What a role is painted with in the inspector: its fill and the text that belongs on it. */
function pair(name: string): { bg: string; fg: string; outline?: string } {
  const v = (n: string) => `var(--color-${n})`
  if (name === 'outline' || name === 'outline-variant') return { bg: v('surface'), fg: v('on-surface'), outline: v(name) }
  if (name === 'scrim' || name === 'shadow') return { bg: v(name), fg: 'white' }
  if (name === 'inverse-on-surface') return { bg: v('inverse-surface'), fg: v(name) }
  if (name === 'inverse-surface') return { bg: v(name), fg: v('inverse-on-surface') }
  if (name === 'inverse-primary') return { bg: v('inverse-surface'), fg: v(name) }
  if (name === 'on-surface' || name === 'on-background' || name === 'on-surface-variant') return { bg: v('surface'), fg: v(name) }
  if (name === 'surface-variant') return { bg: v(name), fg: v('on-surface-variant') }
  if (name.startsWith('surface') || name === 'background') return { bg: v(name), fg: v('on-surface') }
  const fixedOn = name.match(/^on-(\w+)-fixed(-variant)?$/)
  if (fixedOn) return { bg: v(`${fixedOn[1]}-fixed`), fg: v(name) }
  const fixedFill = name.match(/^(\w+)-fixed(-dim)?$/)
  if (fixedFill) return { bg: v(name), fg: v(`on-${fixedFill[1]}-fixed`) }
  if (name.startsWith('on-')) return { bg: v(name.slice(3)), fg: v(name) }
  return { bg: v(name), fg: v(`on-${name}`) }
}

const current = computed(() => pair(selected.value))
const pairName = computed(() => {
  const n = selected.value
  const p = current.value
  const other = (p.bg.includes(`--color-${n})`) ? p.fg : p.bg).match(/--color-([\w-]+)/)?.[1]
  if (n === 'outline' || n === 'outline-variant') return tr('a border on surface')
  if (n === 'scrim' || n === 'shadow') return ''
  return other ? (p.bg.includes(`--color-${n})`) ? tr('text on it: {role}', { role: other }) : tr('sits on {role}', { role: other })) : ''
})

function pick(name: string) {
  selected.value = name
}
</script>

<template>
  <div class="color-map flex flex-col gap-3">
    <!-- Accents: the fill over its container, like a tonal column -->
    <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
      <div v-for="a in accents" :key="a" class="flex min-w-0 flex-col gap-1.5">
        <button
          type="button"
          class="cm-block min-h-28 rounded-[1.75rem] md:min-h-36"
          :class="{ 'is-selected': selected === a }"
          :style="{ background: `var(--color-${a})`, color: `var(--color-on-${a})` }"
          :aria-pressed="selected === a"
          @click="pick(a)"
        >
          <span class="text-headline-small font-medium tracking-[-0.01em]">Aa</span>
          <span class="cm-name">{{ a }}</span>
        </button>
        <button
          type="button"
          class="cm-block min-h-20 rounded-[1.25rem]"
          :class="{ 'is-selected': selected === `${a}-container` }"
          :style="{ background: `var(--color-${a}-container)`, color: `var(--color-on-${a}-container)` }"
          :aria-pressed="selected === `${a}-container`"
          @click="pick(`${a}-container`)"
        >
          <span class="cm-name">{{ a }}-container</span>
        </button>
      </div>
    </div>

    <!-- The library's status extensions -->
    <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div v-for="s in status" :key="s" class="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-1.5">
        <button
          type="button"
          class="cm-block cm-pill min-h-16"
          :class="{ 'is-selected': selected === s }"
          :style="{ background: `var(--color-${s})`, color: `var(--color-on-${s})` }"
          :aria-pressed="selected === s"
          @click="pick(s)"
        >
          <span class="cm-name">{{ s }}</span>
        </button>
        <button
          type="button"
          class="cm-block cm-pill min-h-16"
          :class="{ 'is-selected': selected === `${s}-container` }"
          :style="{ background: `var(--color-${s}-container)`, color: `var(--color-on-${s}-container)` }"
          :aria-pressed="selected === `${s}-container`"
          @click="pick(`${s}-container`)"
        >
          <span class="cm-name">{{ s }}-container</span>
        </button>
      </div>
    </div>

    <!-- Surfaces: dim / surface / bright, then the containers climbing from lowest to highest -->
    <div class="grid gap-3 rounded-[2rem] border border-outline-variant p-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div class="grid min-w-0 grid-cols-3 gap-1.5">
        <button
          v-for="s in ['surface-dim', 'surface', 'surface-bright']"
          :key="s"
          type="button"
          class="cm-block min-h-28 rounded-[1.25rem] border border-outline-variant"
          :class="{ 'is-selected': selected === s }"
          :style="{ background: `var(--color-${s})`, color: 'var(--color-on-surface)' }"
          :aria-pressed="selected === s"
          @click="pick(s)"
        >
          <span class="cm-name">{{ s }}</span>
        </button>
      </div>
      <div class="flex min-w-0 items-end gap-1.5">
        <button
          v-for="(s, i) in ramp"
          :key="s"
          type="button"
          class="cm-block min-w-0 flex-1 rounded-[1.25rem] border border-outline-variant"
          :class="{ 'is-selected': selected === s }"
          :style="{ background: `var(--color-${s})`, color: 'var(--color-on-surface)', minHeight: `${4.5 + i * 0.9}rem` }"
          :aria-pressed="selected === s"
          :aria-label="s"
          @click="pick(s)"
        >
          <span class="cm-name cm-name-short">{{ s.replace('surface-container', '').replace('-', '') || 'container' }}</span>
        </button>
      </div>
    </div>

    <!-- Inverse, outline, fixed -->
    <div class="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)]">
      <button
        type="button"
        class="cm-block min-h-28 rounded-[1.75rem]"
        :class="{ 'is-selected': selected === 'inverse-surface' }"
        style="background: var(--color-inverse-surface); color: var(--color-inverse-on-surface)"
        :aria-pressed="selected === 'inverse-surface'"
        @click="pick('inverse-surface')"
      >
        <span class="cm-name">inverse-surface</span>
        <span class="mt-auto text-label-large font-medium" style="color: var(--color-inverse-primary)">inverse-primary</span>
      </button>
      <div class="grid min-w-0 grid-rows-2 gap-1.5">
        <button
          v-for="o in ['outline', 'outline-variant']"
          :key="o"
          type="button"
          class="cm-block rounded-[1.25rem] bg-surface text-on-surface"
          :class="{ 'is-selected': selected === o }"
          :style="{ boxShadow: `inset 0 0 0 3px var(--color-${o})` }"
          :aria-pressed="selected === o"
          @click="pick(o)"
        >
          <span class="cm-name">{{ o }}</span>
        </button>
      </div>
      <div class="grid min-w-0 grid-cols-3 gap-1.5">
        <div v-for="f in fixed" :key="f" class="grid min-w-0 grid-rows-2 gap-1.5">
          <button
            type="button"
            class="cm-block rounded-[1.25rem]"
            :class="{ 'is-selected': selected === `${f}-fixed` }"
            :style="{ background: `var(--color-${f}-fixed)`, color: `var(--color-on-${f}-fixed)` }"
            :aria-pressed="selected === `${f}-fixed`"
            :aria-label="`${f}-fixed`"
            @click="pick(`${f}-fixed`)"
          >
            <span class="cm-name cm-name-short">{{ f }}-fixed</span>
          </button>
          <button
            type="button"
            class="cm-block rounded-[1.25rem]"
            :class="{ 'is-selected': selected === `${f}-fixed-dim` }"
            :style="{ background: `var(--color-${f}-fixed-dim)`, color: `var(--color-on-${f}-fixed)` }"
            :aria-pressed="selected === `${f}-fixed-dim`"
            :aria-label="`${f}-fixed-dim`"
            @click="pick(`${f}-fixed-dim`)"
          >
            <span class="cm-name cm-name-short">dim</span>
          </button>
        </div>
      </div>
    </div>

    <!-- The inspector -->
    <div class="mt-3 grid min-w-0 gap-4 rounded-[2.5rem] bg-surface-container p-3 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] sm:p-4" aria-live="polite">
      <div
        class="flex min-h-40 flex-col justify-between rounded-[2rem] p-5"
        :style="{ background: current.bg, color: current.fg, boxShadow: current.outline ? `inset 0 0 0 4px ${current.outline}` : undefined }"
      >
        <MIcon name="format_color_fill" :size="28" />
        <span class="text-display-small font-medium leading-none tracking-[-0.03em]">Aa</span>
      </div>
      <div class="flex min-w-0 flex-col justify-center gap-3 px-1 pb-2 sm:px-2">
        <div class="min-w-0">
          <span class="block text-label-large text-on-surface-variant">{{ role.group }}</span>
          <span class="block text-headline-medium font-medium tracking-[-0.015em] [overflow-wrap:anywhere]">{{ role.name }}</span>
        </div>
        <span class="text-body-large text-on-surface-variant">{{ role.use }}<template v-if="pairName"> · {{ pairName }}</template></span>
        <div class="flex flex-wrap gap-1.5">
          <InlineCode :code="`--color-${role.name}`" />
          <InlineCode :code="`bg-${role.name}`" />
          <InlineCode :code="`text-${role.name}`" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cm-block {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.875rem 1rem;
  text-align: start;
  cursor: pointer;
  transition: border-radius var(--duration-medium-2) var(--ease-emphasized);
}
.cm-block:hover {
  border-radius: 2.25rem;
}
.cm-block:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 2px;
}
.cm-block.is-selected {
  outline: 3px solid var(--color-on-surface);
  outline-offset: 3px;
}
.cm-name {
  margin-top: auto;
  max-width: 100%;
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
  overflow-wrap: anywhere;
}
.cm-name-short {
  font-size: var(--text-label-medium);
  line-height: var(--text-label-medium--line-height);
}
.cm-pill {
  justify-content: center;
  border-radius: 2rem;
  padding-inline: 1.25rem;
}
.cm-pill:hover {
  border-radius: 1rem;
}
@media (prefers-reduced-motion: reduce) {
  .cm-block {
    transition: none;
  }
}
</style>
