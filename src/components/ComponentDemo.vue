<script setup lang="ts">
/**
 * One live demo: title + description, a connected button group to switch Preview / Template / Script, a copy button,
 * and the stage (an inset surface inside a tinted frame). API unchanged: `title`, `description?`, `code`, `script?`,
 * `flush?`, `eager?`; the preview is the default slot and stays mounted while the code is showing. It mounts with the
 * page when near the viewport, otherwise a moment later (useDemoQueue); the code views are built when first opened.
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { MButtonGroup, MCopyButton } from '@m3ui-vue/m3ui-vue'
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

type View = 'preview' | 'template' | 'script'
const view = ref<View>('preview')

// A snippet that doesn't start with a tag is plain TS (a composable demo): the
// vue parser would treat it all as HTML text and leave it uncolored
const codeIsScript = computed(() => !props.code.trimStart().startsWith('<'))

// On phones the switches are icons only (named for screen readers), so the row fits beside the copy button
const narrow = useNarrow()
const options = computed<ButtonGroupOption<View>[]>(() => {
  const o: { value: View; label: string; icon: string }[] = [
    { value: 'preview', label: 'Preview', icon: 'visibility' },
    { value: 'template', label: codeIsScript.value ? 'Code' : 'Template', icon: 'code' },
  ]
  if (props.script) o.push({ value: 'script', label: 'Script', icon: 'data_object' })
  return narrow.value ? o.map(({ value, label, icon }) => ({ value, icon, ariaLabel: label })) : o
})

// Copies what's on screen: the script on the Script view, the template otherwise
const copyValue = computed(() => (view.value === 'script' && props.script ? props.script : props.code))
const copyLabel = computed(() => (view.value === 'script' && props.script ? 'Copy script' : codeIsScript.value ? 'Copy code' : 'Copy template'))

// The code views are built the first time they're opened, then kept. Every demo used to create one or two hidden
// CodeMirror editors up front: on a page with 15+ demos that was ~30 editors (~13 ms each) built in a burst right
// after the page appeared, the stutter seen while it loaded
const opened = ref<Record<View, boolean>>({ preview: true, template: false, script: false })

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
      <div class="flex shrink-0 items-center gap-1.5">
        <MButtonGroup
          :model-value="view"
          :options="options"
          variant="connected"
          size="xs"
          selection-required
          aria-label="Show"
          @update:model-value="setView"
        />
        <MCopyButton :value="copyValue" :label="copyLabel" variant="tonal" size="sm" />
      </div>
    </div>

    <div class="demo-frame rounded-[2rem] bg-surface-container p-1.5 sm:p-2">
      <div
        ref="stage"
        v-show="view === 'preview'"
        class="demo-stage overflow-hidden rounded-[1.625rem] bg-surface"
        :class="[flush ? 'flex flex-col' : 'flex min-h-32 flex-wrap items-center gap-4 p-6 sm:p-8', !live && flush && 'min-h-48']"
      >
        <slot v-if="live" />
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
  </section>
</template>

<style scoped>
.demo-title {
  letter-spacing: -0.01em;
}
</style>
