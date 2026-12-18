<script setup lang="ts">
/**
 * A code sample as a card: a caption row (file name or what the code is, with an icon) over a read-only MCodeEditor,
 * which brings its own copy button.
 *
 *   <GuideCode label="vite.config.ts" icon="settings" :code="viteConfigCode" language="typescript" />
 *
 * Or with the editor in the slot. Pages that scripts/generate-llms.mjs turns into Markdown (setup, nuxt, i18n, ai,
 * integrations, styles) may use either form: the script reads `:code="name"` + `language` on GuideCode too.
 *
 *   <GuideCode label="main.css"><MCodeEditor :model-value="cssCode" language="css" readonly :line-numbers="false" /></GuideCode>
 *
 * Props (stable):
 *   code       the source (a string from the page's script), rendered when the slot is empty
 *   language   MCodeEditor language (default 'typescript')
 *   label      caption text, shown in monospace (a file name, "Terminal", "nuxt.config.ts"…)
 *   icon       caption icon (default 'code')
 *   note       short plain-text note at the caption's end ("optional", "per request"…)
 *   maxHeight  editor max height (default '520px'); the editor sizes to its content below that
 */
import { MIcon } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import './guide.css'

withDefaults(defineProps<{
  code?: string
  language?: string
  label?: string
  icon?: string
  note?: string
  maxHeight?: string
}>(), { language: 'typescript', icon: 'code', maxHeight: '520px' })
</script>

<template>
  <figure class="guide-code">
    <figcaption v-if="label || note" class="gcd-cap">
      <MIcon :name="icon" :size="18" class="shrink-0 text-primary" />
      <span v-if="label" class="gcd-label">{{ label }}</span>
      <span v-if="note" class="gcd-note">{{ note }}</span>
    </figcaption>
    <div class="gcd-body" dir="ltr">
      <slot>
        <MCodeEditor
          v-if="code != null"
          :model-value="code"
          :language="(language as any)"
          :readonly="true"
          :line-numbers="false"
          variant="expressive"
          min-height="40px"
          :max-height="maxHeight"
        />
      </slot>
    </div>
  </figure>
</template>

<style scoped>
.guide-code {
  min-width: 0;
  margin: 0;
  border-radius: 1.5rem;
  background: var(--color-surface-container);
  padding: 0.375rem;
}
.gcd-cap {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.5rem;
  padding: 0.375rem 0.75rem 0.5rem;
}
.gcd-label {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--color-on-surface);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: var(--text-label-large);
  line-height: var(--text-label-large--line-height);
  font-weight: 500;
}
.gcd-note {
  margin-inline-start: auto;
  flex: none;
  border-radius: 9999px;
  background: var(--color-surface-container-highest);
  color: var(--color-on-surface-variant);
  padding: 0.125rem 0.625rem;
  font-size: var(--text-label-medium);
  line-height: var(--text-label-medium--line-height);
}
.gcd-body {
  min-width: 0;
}
/* The editor's root (its own overflow-hidden box): corners concentric with the card's */
.gcd-body > :deep(:first-child) {
  border-radius: 1.125rem;
}
</style>
