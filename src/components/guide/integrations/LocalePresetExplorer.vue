<script setup lang="ts">
/**
 * The locale presets, live: pick a language and read its strings, with a count run through formatMessage() so the
 * plural forms change as you drag (Polish: 1 / 2–4 / 5+). Arabic reads right to left.
 */
import { computed, ref } from 'vue'
import { MChip, MSlider, defaultLocale, formatMessage, type M3Locale } from '@m3ui-vue/m3ui-vue'
import { esLocale, frLocale, ptLocale, deLocale, jaLocale, zhLocale, koLocale, arLocale, plLocale } from '@m3ui-vue/m3ui-vue/locales'

const presets: { id: string; name: string; label: string; locale: Partial<M3Locale> }[] = [
  { id: 'en', name: 'defaultLocale', label: 'English', locale: defaultLocale },
  { id: 'es', name: 'esLocale', label: 'Spanish', locale: esLocale },
  { id: 'fr', name: 'frLocale', label: 'French', locale: frLocale },
  { id: 'pt', name: 'ptLocale', label: 'Portuguese', locale: ptLocale },
  { id: 'de', name: 'deLocale', label: 'German', locale: deLocale },
  { id: 'pl', name: 'plLocale', label: 'Polish', locale: plLocale },
  { id: 'ja', name: 'jaLocale', label: 'Japanese', locale: jaLocale },
  { id: 'zh', name: 'zhLocale', label: 'Chinese', locale: zhLocale },
  { id: 'ko', name: 'koLocale', label: 'Korean', locale: koLocale },
  { id: 'ar', name: 'arLocale', label: 'Arabic', locale: arLocale },
]

const current = ref('pl')
const count = ref(5)
const preset = computed(() => presets.find((p) => p.id === current.value) ?? presets[0]!)
const t = (key: keyof M3Locale) => String(preset.value.locale[key] ?? defaultLocale[key])
const lang = computed(() => String(preset.value.locale.lang ?? 'en'))

const samples = computed(() =>
  (['search', 'noResults', 'cancel', 'confirm', 'previous', 'next', 'today', 'close'] as const).map((key) => ({ key, value: t(key) })),
)
const counted = computed(() => [
  { key: 'selectedCount', value: formatMessage(t('selectedCount'), { count: count.value }, lang.value) },
  { key: 'recordCount', value: formatMessage(t('recordCount'), { count: count.value }, lang.value) },
])
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4 rounded-[2rem] bg-surface-container p-1.5 sm:p-2">
    <div class="flex flex-wrap gap-2 px-2 pt-2 sm:px-3">
      <MChip
        v-for="p in presets"
        :key="p.id"
        type="filter"
        :selected="current === p.id"
        @click="current = p.id"
      >{{ p.label }}</MChip>
    </div>

    <div class="grid min-w-0 gap-2 @container md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <div class="min-w-0 rounded-[1.625rem] bg-surface p-5 sm:p-6" :dir="current === 'ar' ? 'rtl' : 'ltr'" :lang="lang">
        <p class="mb-4 font-mono text-body-small text-primary" dir="ltr">{{ preset.name }}</p>
        <dl class="grid grid-cols-1 gap-x-6 gap-y-3 min-[420px]:grid-cols-2">
          <div v-for="s in samples" :key="s.key" class="min-w-0">
            <dt class="font-mono text-label-medium text-on-surface-variant" dir="ltr">{{ s.key }}</dt>
            <dd class="text-title-medium text-on-surface [overflow-wrap:anywhere]">{{ s.value }}</dd>
          </div>
        </dl>
      </div>

      <div class="flex min-w-0 flex-col justify-between gap-5 rounded-[1.625rem] bg-primary-container p-5 text-on-primary-container sm:p-6">
        <div>
          <p class="text-label-large font-medium uppercase tracking-[0.08em]">Plural forms, live</p>
          <p class="mt-1 text-body-medium opacity-85">formatMessage() with the preset's lang</p>
        </div>
        <div class="flex flex-col gap-3" :dir="current === 'ar' ? 'rtl' : 'ltr'" :lang="lang">
          <div v-for="c in counted" :key="c.key" class="min-w-0">
            <p class="font-mono text-label-medium opacity-80" dir="ltr">{{ c.key }}</p>
            <p class="text-headline-small font-medium tracking-[-0.01em] [overflow-wrap:anywhere]">{{ c.value }}</p>
          </div>
        </div>
        <MSlider v-model="count" :min="0" :max="25" :step="1" label="count" show-value />
      </div>
    </div>
  </div>
</template>
