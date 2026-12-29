<script lang="ts">
// Module level: once per page load, not per demo
let warmed = false
function warmCodeMirror() {
  if (warmed || typeof window === 'undefined') return
  warmed = true
  const load = () => {
    void Promise.all([
      import('@codemirror/view'),
      import('@codemirror/state'),
      import('@codemirror/language'),
      import('@codemirror/commands'),
      import('@codemirror/lang-vue'),
      import('@codemirror/lang-javascript'),
    ]).catch(() => {})
  }
  if (typeof requestIdleCallback === 'function') requestIdleCallback(load, { timeout: 4000 })
  else setTimeout(load, 2000)
}
</script>

<script setup lang="ts">
import { tr } from '@/i18n'
/**
 * One live demo: title + description, a connected button group to switch Preview / Template / Script, a copy button,
 * and the stage (an inset surface inside a tinted frame). API unchanged: `title`, `description?`, `code`, `script?`,
 * `flush?`, `eager?`; the preview is the default slot and stays mounted while the code is showing. It mounts with the
 * page when near the viewport, otherwise a moment later (useDemoQueue); the code views are built when first opened
 * (or when the switches are hovered). A preview wider than the stage scrolls sideways with its overflowing edge
 * faded, and then (or for a `flush` demo) a Full screen button moves the live preview into a layer over the page.
 */
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick, useId } from 'vue'
import { MButtonGroup, MCopyButton, MIconButton } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import { useNarrow } from './docsIdentity'
import { queueDemo } from '@/composables/useDemoQueue'

const props = defineProps<{
  title: string
  description?: string
  code: string
  script?: string
  flush?: boolean
  /** Mount the preview with the page instead of when it nears the viewport (a page whose onMounted reads its refs) */
  eager?: boolean
}>()

// The preview mounts with the page only when it's near the viewport; the rest come in during idle time (see
// useDemoQueue). Fifteen demos built in one task froze heavy pages for up to half a second as they opened
const stage = ref<HTMLElement | null>(null)
const live = ref(!!props.eager)
let cancelQueue = () => {}
onMounted(() => {
  if (!live.value && stage.value) cancelQueue = queueDemo(stage.value, () => (live.value = true))
})
onBeforeUnmount(() => cancelQueue())

// A preview wider than the stage (a phone showing a horizontal list, a wide board) scrolls sideways instead of being
// cut off, and the side that has more fades out so it reads as "there's more this way"
const more = ref({ start: false, end: false })
function measure() {
  const el = stage.value
  if (!el) return
  const max = el.scrollWidth - el.clientWidth
  more.value = { start: el.scrollLeft > 1, end: el.scrollLeft < max - 1 }
}
const overflowing = computed(() => more.value.start || more.value.end)
const fade = computed(() => {
  const { start, end } = more.value
  if (!start && !end) return undefined
  const mask = `linear-gradient(to right, ${start ? 'transparent' : '#000'}, #000 32px, #000 calc(100% - 32px), ${end ? 'transparent' : '#000'})`
  return { maskImage: mask, WebkitMaskImage: mask }
})
let ro: ResizeObserver | null = null
let mo: MutationObserver | null = null
function watchSize() {
  const el = stage.value
  if (!el || typeof ResizeObserver !== 'function') return
  ro = new ResizeObserver(measure)
  const observe = () => {
    ro!.disconnect()
    ro!.observe(el)
    for (const child of el.children) ro!.observe(child)
  }
  observe()
  // Children that come and go (v-if inside a demo) are observed too
  mo = new MutationObserver(() => { observe(); measure() })
  mo.observe(el, { childList: true })
}
watch(live, (v) => { if (v) nextTick(() => { watchSize(); measure() }) }, { immediate: true })
onBeforeUnmount(() => { ro?.disconnect(); mo?.disconnect() })

// Full screen: the same preview moved (not re-mounted, so it keeps its state) into a layer over the page
const expanded = ref(false)
const fullId = `demo-full-${useId()}`
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && expanded.value && !e.defaultPrevented) expanded.value = false
}
watch(expanded, (v) => {
  // Runs before the DOM update: the stage keeps the height it had, so the page under the layer doesn't move
  if (stage.value) stage.value.style.minHeight = v ? `${stage.value.offsetHeight}px` : ''
  document.documentElement.style.overflow = v ? 'hidden' : ''
  if (v) window.addEventListener('keydown', onKey)
  else window.removeEventListener('keydown', onKey)
  nextTick(measure)
})
onBeforeUnmount(() => {
  if (expanded.value) document.documentElement.style.overflow = ''
  window.removeEventListener('keydown', onKey)
})

type View = 'preview' | 'template' | 'script'
const view = ref<View>('preview')

// A snippet that doesn't start with a tag is plain TS (a composable demo): the
// vue parser would treat it all as HTML text and leave it uncolored
const codeIsScript = computed(() => !props.code.trimStart().startsWith('<'))

// On phones the switches are icons only (named for screen readers), so the row fits beside the copy button
const narrow = useNarrow()
const options = computed<ButtonGroupOption<View>[]>(() => {
  const o: { value: View; label: string; icon: string }[] = [
    { value: 'preview', label: tr('Preview'), icon: 'visibility' },
    { value: 'template', label: codeIsScript.value ? tr('Code') : tr('Template'), icon: 'code' },
  ]
  if (props.script) o.push({ value: 'script', label: tr('Script'), icon: 'data_object' })
  return narrow.value ? o.map(({ value, label, icon }) => ({ value, icon, ariaLabel: label })) : o
})

// Copies what's on screen: the script on the Script view, the template otherwise
const copyValue = computed(() => (view.value === 'script' && props.script ? props.script : props.code))
const copyLabel = computed(() => (view.value === 'script' && props.script ? tr('Copy script') : codeIsScript.value ? tr('Copy code') : tr('Copy template')))

// The code views are built the first time they're opened, then kept. Every demo used to create one or two hidden
// CodeMirror editors up front: on a page with 15+ demos that was ~30 editors (~13 ms each) built in a burst right
// after the page appeared, the stutter seen while it loaded
const opened = ref<Record<View, boolean>>({ preview: true, template: false, script: false })

// So the first Template/Script opens at once: CodeMirror's chunks are fetched once the page is idle (they're
// imports inside MCodeEditor, so the first open used to wait for the download), and hovering or focusing a demo's
// switches builds that demo's editors ahead of the click
warmCodeMirror()
function prepareCode() {
  opened.value.template = true
  if (props.script) opened.value.script = true
}

function setView(v: View | null) {
  if (!v) return
  opened.value[v] = true
  view.value = v
}
</script>

<template>
  <section class="component-demo mb-14" :data-toc-title="title">
    <div class="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-1">
      <div class="min-w-0 flex-[1_1_18rem]">
        <h2 v-if="title" class="demo-title text-headline-small font-medium text-on-surface">{{ title }}</h2>
        <p v-if="description" class="mt-1.5 max-w-[68ch] text-body-large [overflow-wrap:anywhere] text-on-surface-variant">
          {{ description }}
        </p>
      </div>
      <div class="flex shrink-0 items-center gap-1.5" @pointerenter="prepareCode" @focusin="prepareCode">
        <MButtonGroup
          :model-value="view"
          :options="options"
          variant="connected"
          size="xs"
          selection-required
          aria-label="Show"
          @update:model-value="setView"
        />
        <MIconButton
          v-if="view === 'preview' && (overflowing || flush)"
          icon="open_in_full"
          label="Full screen"
          v-tooltip="tr('Full screen')"
          variant="tonal"
          size="sm"
          @click="expanded = true"
        />
        <MCopyButton :value="copyValue" :label="copyLabel" variant="tonal" size="sm" />
      </div>
    </div>

    <div class="demo-frame rounded-[2rem] bg-surface-container p-1.5 sm:p-2">
      <div
        ref="stage"
        v-show="view === 'preview'"
        class="demo-stage overflow-x-auto overflow-y-hidden rounded-[1.625rem] bg-surface"
        :class="[flush ? 'flex flex-col' : 'flex min-h-32 flex-wrap items-center gap-4 p-6 sm:p-8', !live && flush && 'min-h-48']"
        :style="fade"
        @scroll.passive="measure"
      >
        <Teleport v-if="live" :to="`#${fullId}`" :disabled="!expanded" defer>
          <slot />
        </Teleport>
        <p v-if="expanded" class="m-auto text-body-medium text-on-surface-variant">Showing in full screen</p>
      </div>

      <div v-if="opened.template" v-show="view === 'template'" class="demo-code overflow-hidden rounded-[1.625rem] bg-surface p-2 sm:p-3">
        <MCodeEditor
          :model-value="code"
          :language="codeIsScript ? 'typescript' : 'vue'"
          :readonly="true"
          variant="expressive"
          :line-numbers="false"
          min-height="60px"
          max-height="480px"
        />
      </div>

      <div v-if="script && opened.script" v-show="view === 'script'" class="demo-code overflow-hidden rounded-[1.625rem] bg-surface p-2 sm:p-3">
        <MCodeEditor
          :model-value="script"
          language="typescript"
          :readonly="true"
          variant="expressive"
          :line-numbers="false"
          min-height="60px"
          max-height="480px"
        />
      </div>
    </div>

    <Teleport to="body">
      <Transition name="demo-full">
        <div v-show="expanded" class="demo-full fixed inset-0 z-[190] flex flex-col bg-surface-container" role="dialog" aria-modal="true" :aria-label="title">
          <div class="flex h-16 shrink-0 items-center gap-2 px-4">
            <MIconButton icon="close" label="Close full screen" @click="expanded = false" />
            <h2 class="min-w-0 truncate text-title-large text-on-surface">{{ title }}</h2>
          </div>
          <div
            :id="fullId"
            class="mx-2 mb-2 min-h-0 flex-1 overflow-auto rounded-[1.625rem] bg-surface"
            :class="flush ? 'flex flex-col' : 'flex flex-wrap items-center gap-4 p-6 sm:p-8 [align-content:safe_center] [justify-content:safe_center]'"
          />
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<style scoped>
.demo-full-enter-active,
.demo-full-leave-active {
  transition: opacity 200ms cubic-bezier(0.2, 0, 0, 1), transform 300ms cubic-bezier(0.2, 0, 0, 1);
}
.demo-full-enter-from,
.demo-full-leave-to {
  opacity: 0;
  transform: scale(0.98);
}
.demo-title {
  letter-spacing: -0.01em;
}
</style>
