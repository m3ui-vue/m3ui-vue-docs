<script setup lang="ts">
/**
 * At the foot of every page in another language: that it was translated by machine and where to fix it, or, on a page
 * with no translation yet, that it reads in English. Links to the same page in English.
 */
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { MIcon } from '@m3ui-vue/m3ui-vue'
import { lang, pageTranslated } from '@/i18n'

const REPO = 'https://github.com/m3ui-vue/m3ui-vue-docs'
const route = useRoute()
const source = computed(() => `${REPO}/tree/main/src/i18n/messages/${lang}`)
</script>

<template>
  <aside class="mt-10 flex items-start gap-3 rounded-[1.75rem] bg-surface-container-low px-5 py-4 text-body-medium text-on-surface-variant">
    <MIcon name="translate" :size="20" class="mt-0.5 shrink-0" />
    <p v-if="pageTranslated" class="min-w-0">
      This page was translated automatically. <a :href="route.path" class="font-medium text-primary underline underline-offset-3">Read it in English</a> or <a :href="source" target="_blank" rel="noopener" class="font-medium text-primary underline underline-offset-3">help improve the translation</a>.
    </p>
    <p v-else class="min-w-0">This page isn't translated yet, so it's shown in English.</p>
  </aside>
</template>
