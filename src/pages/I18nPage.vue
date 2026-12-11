<script setup lang="ts">
import { MShape } from '@m3ui-vue/m3ui-vue'
import PageHeader from '@/components/PageHeader.vue'
import GuideStep from '@/components/guide/GuideStep.vue'
import GuideSection from '@/components/guide/GuideSection.vue'
import GuideCode from '@/components/guide/GuideCode.vue'
import GuideCallout from '@/components/guide/GuideCallout.vue'
import LocalePresetExplorer from '@/components/guide/integrations/LocalePresetExplorer.vue'
import LocaleKeyReference from '@/components/guide/integrations/LocaleKeyReference.vue'

const globalSetupCode = `// main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'

const app = createApp(App)
app.use(createM3UI({
  locale: {
    search: 'Buscar...',
    noResults: 'Sin resultados',
    close: 'Cerrar',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    loading: 'Cargando',
    previous: 'Anterior',
    next: 'Siguiente',
    today: 'Hoy',
    finish: 'Finalizar',
    // ... only override the keys you need
  }
}))
app.mount('#app')`

const dynamicLocaleCode = `// src/locale.ts — shared reactive locale
import { ref } from 'vue'
import { esLocale } from '@m3ui-vue/m3ui-vue/locales'

export const currentLocale = ref(esLocale)`

const dynamicMainCode = `// main.ts
import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { currentLocale } from './locale'
import App from './App.vue'

const app = createApp(App)
app.use(createM3UI({ locale: currentLocale }))
app.mount('#app')`

const dynamicSettingsCode = `<script setup>
// Settings.vue — change locale from any component
import { currentLocale } from '../locale'
import { esLocale, frLocale, deLocale } from '@m3ui-vue/m3ui-vue/locales'

const languages = [
  { label: 'Spanish', locale: esLocale },
  { label: 'French', locale: frLocale },
  { label: 'German', locale: deLocale },
]

function setLanguage(lang) {
  currentLocale.value = lang.locale // all components update instantly
}
<\/script>`

const dynamicComputedCode = `// You can also use a computed ref
import { computed } from 'vue'
import { esLocale, frLocale } from '@m3ui-vue/m3ui-vue/locales'

const userLang = ref('es')

const currentLocale = computed(() =>
  userLang.value === 'es' ? esLocale : frLocale
)

app.use(createM3UI({ locale: currentLocale }))`

const perInstanceCode = `<!-- Per-instance override (takes priority over global locale) -->
<MDataTable
  :columns="cols"
  :rows="rows"
  search-placeholder="Rechercher..."
  empty-text="Aucun résultat"
/>

<!-- Tour with German labels -->
<MTour
  v-model="open"
  :steps="steps"
  prev-label="Zurück"
  next-label="Weiter"
  finish-label="Fertig"
/>`

const presetsCode = `// Use a pre-built locale preset
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import { esLocale } from '@m3ui-vue/m3ui-vue/locales'

app.use(createM3UI({ locale: esLocale }))

// Or combine a preset with your own overrides
import { frLocale } from '@m3ui-vue/m3ui-vue/locales'

app.use(createM3UI({
  locale: { ...frLocale, search: 'Chercher ici...' }
}))`

const availablePresetsCode = `// Available presets
import {
  esLocale,  // Spanish
  frLocale,  // French
  ptLocale,  // Portuguese (Brazil)
  deLocale,  // German
  jaLocale,  // Japanese
  zhLocale,  // Chinese (Simplified)
  koLocale,  // Korean
  arLocale,  // Arabic (pair it with dir="rtl", see Right to left)
  plLocale,  // Polish
} from '@m3ui-vue/m3ui-vue/locales'`

const pluralCode = `// A count in a locale string can carry plural forms; Intl.PluralRules picks one for the locale's lang
app.use(createM3UI({
  locale: {
    lang: 'pl',
    commentShowReplies: 'Pokaż {count, plural, one {# odpowiedź} few {# odpowiedzi} many {# odpowiedzi} other {# odpowiedzi}}',
  },
}))

// the same helper for your own strings
import { formatMessage } from '@m3ui-vue/m3ui-vue'
formatMessage('{n, plural, one {# file} other {# files}} uploaded', { n: 3 }, 'en') // '3 files uploaded'
formatMessage('{n, plural, =0 {Nothing yet} one {# file} other {# files}}', { n: 0 }) // 'Nothing yet'`

const composableCode = `<script setup>
import { useLocale } from '@m3ui-vue/m3ui-vue'

// Returns the resolved locale (global overrides merged with defaults)
const locale = useLocale()

console.log(locale.search)  // 'Search...' or your configured value
console.log(locale.close)   // 'Close' or your configured value
<\/script>`

const fullSpanishCode = `app.use(createM3UI({
  locale: {
    // Common
    search: 'Buscar...',
    noResults: 'Sin resultados',
    close: 'Cerrar',
    cancel: 'Cancelar',
    confirm: 'Confirmar',
    loading: 'Cargando',

    // Navigation
    previous: 'Anterior',
    next: 'Siguiente',
    today: 'Hoy',
    more: 'más',

    // Tables
    selectedCount: '{count, plural, one {# seleccionado} other {# seleccionados}}',
    recordCount: '{count, plural, one {# registro} other {# registros}}',
    expand: 'Expandir',
    columns: 'Columnas',
    exportCsv: 'Exportar CSV',
    noGroup: 'Sin grupo',

    // Tour
    finish: 'Finalizar',

    // File upload
    dropText: 'Arrastra archivos aquí o',
    selectText: 'selecciona',
    maxSizePrefix: 'Máx.',
    remove: 'Eliminar',

    // Pickers
    selectDate: 'Seleccionar fecha',
    selectTime: 'Seleccionar hora',
    selectRange: 'Seleccionar rango',
    pickStart: 'Selecciona inicio',
    pickEnd: 'Selecciona fin',
    previousMonth: 'Mes anterior',
    nextMonth: 'Mes siguiente',

    // Scheduler
    dayView: 'Día',
    weekView: 'Semana',

    // Transfer list
    available: 'Disponibles',
    selected: 'Seleccionados',
    noItems: 'Sin elementos',
    moveAllRight: 'Mover todos a la derecha',
    moveRight: 'Mover seleccionados a la derecha',
    moveLeft: 'Mover seleccionados a la izquierda',
    moveAllLeft: 'Mover todos a la izquierda',

    // Command palette / Spotlight
    searchCommand: 'Buscar comando...',
    navigateHint: 'navegar',
    selectHint: 'seleccionar',
    openHint: 'abrir',
    closeHint: 'cerrar',

    // Infinite scroll
    loadingMore: 'Cargando...',
    noMoreItems: 'No hay más elementos',

    // Rich text editor
    bold: 'Negrita',
    italic: 'Cursiva',
    underline: 'Subrayado',
    strikethrough: 'Tachado',
    highlight: 'Resaltar',
    bulletList: 'Lista',
    orderedList: 'Lista numerada',
    blockquote: 'Cita',
    code: 'Código',
    alignLeft: 'Izquierda',
    alignCenter: 'Centro',
    alignRight: 'Derecha',
    undo: 'Deshacer',
    redo: 'Rehacer',
    link: 'Enlace',
    image: 'Imagen',
    paragraph: 'Párrafo',
    heading1: 'Título 1',
    heading2: 'Título 2',
    heading3: 'Título 3',
    insertLink: 'Insertar enlace',
    insertImage: 'Insertar imagen',
    imageUrlLabel: 'URL de la imagen',
    insert: 'Insertar',
  }
}))`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Internationalization (i18n)</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        All component labels default to English. Override any or all of them globally or per-instance.
      </p>
    </PageHeader>

    <div class="flex flex-col gap-16">
      <!-- Priority order: three layers, the top one wins -->
      <section class="i18n-priority relative isolate overflow-hidden rounded-[2.5rem] bg-surface-container-low p-5 sm:p-8" data-toc-title="Priority order">
        <MShape shape="Cookie12Sided" :animate="false" class="absolute -end-16 -top-16 -z-10 h-56 w-56 text-secondary-container" aria-hidden="true" />
        <p class="text-label-large font-medium uppercase tracking-[0.08em] text-on-surface-variant">How it works</p>
        <h2 class="mt-1 text-headline-medium font-medium tracking-[-0.02em] text-on-surface md:text-display-small md:tracking-[-0.025em]">Priority order</h2>
        <ol class="mt-6 flex flex-col gap-3">
          <li class="i18n-layer bg-primary text-on-primary">
            <span class="i18n-num" data-n="1" aria-hidden="true" />
            <span class="min-w-0">Props on the component instance <span class="opacity-80">(highest priority)</span></span>
          </li>
          <li class="i18n-layer bg-secondary-container text-on-secondary-container sm:ms-6">
            <span class="i18n-num" data-n="2" aria-hidden="true" />
            <span class="min-w-0">Global locale via <code class="font-mono">createM3UI({ locale })</code></span>
          </li>
          <li class="i18n-layer bg-surface-container-highest text-on-surface sm:ms-12">
            <span class="i18n-num" data-n="3" aria-hidden="true" />
            <span class="min-w-0">Built-in English defaults <span class="text-on-surface-variant">(fallback)</span></span>
          </li>
        </ol>
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Global locale" shape="Cookie9Sided" tone="primary">
          <p>
            Pass a <code>locale</code> object to <code>createM3UI()</code>. You only need to include the keys you want
            to override &mdash; the rest keep their English defaults.
          </p>
        </GuideSection>
        <GuideCode :code="globalSetupCode" language="typescript" label="main.ts" icon="language" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Locale presets" shape="Flower" tone="secondary">
          <p>
            Pre-built locale packages are available for common languages. Import and use them directly &mdash; no need
            to manually define all keys.
          </p>
        </GuideSection>
        <LocalePresetExplorer />
        <GuideCode :code="presetsCode" language="typescript" label="main.ts" icon="language" />
        <GuideCode :code="availablePresetsCode" language="typescript" label="@m3ui-vue/m3ui-vue/locales" icon="translate" />

        <GuideSection title="Plurals" :level="3" shape="Clover4Leaf" tone="tertiary" class="mt-6">
          <p>
            Strings with a count (“{count} places”, “{n} nights”) accept plural forms in the ICU style:
            <code v-pre>{n, plural, one {# night} other {# nights}}</code>, with <code>#</code> for the number and
            <code>zero</code> / <code>one</code> / <code>two</code> / <code>few</code> / <code>many</code> /
            <code>other</code> or an exact <code>=0</code>, chosen by <code>Intl.PluralRules</code> for the locale's
            <code>lang</code>. Plain strings keep working; the Polish preset uses plural forms where its grammar needs
            them (1 miejsce, 2 miejsca, 5 miejsc). <code>formatMessage()</code> does the same for your own strings.
          </p>
        </GuideSection>
        <GuideCode :code="pluralCode" language="typescript" label="Plural forms" icon="format_list_numbered" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Dynamic locale" shape="Sunny" tone="tertiary">
          <p>
            Pass a <code>ref</code> or <code>computed</code> instead of a plain object to enable runtime locale
            switching. All components update automatically when the ref changes.
          </p>
        </GuideSection>
        <div class="flex flex-col gap-4">
          <GuideStep :n="1" title="Create a shared reactive locale" :level="3">
            <GuideCode :code="dynamicLocaleCode" language="typescript" label="src/locale.ts" icon="data_object" />
          </GuideStep>
          <GuideStep :n="2" title="Pass it to the plugin" :level="3">
            <GuideCode :code="dynamicMainCode" language="typescript" label="main.ts" icon="extension" />
          </GuideStep>
          <GuideStep :n="3" title="Change it from any component" :level="3" last>
            <GuideCode :code="dynamicSettingsCode" language="vue" label="Settings.vue" icon="settings" />
          </GuideStep>
        </div>
        <GuideCallout tone="tip" title="Using computed">
          <p>
            You can also use a <code>computed</code> to derive the locale from other reactive state, such as a user
            preference or route param.
          </p>
        </GuideCallout>
        <GuideCode :code="dynamicComputedCode" language="typescript" label="main.ts" icon="functions" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Per-instance override" shape="Gem" tone="primary">
          <p>
            Every translatable string is also available as a prop on the component. Props always take priority over the
            global locale.
          </p>
        </GuideSection>
        <GuideCode :code="perInstanceCode" language="vue" label="Per instance" icon="tune" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="useLocale composable" shape="Cookie6Sided" tone="secondary">
          <p>
            Access the resolved locale in your own components. Returns all keys merged with defaults.
          </p>
        </GuideSection>
        <GuideCode :code="composableCode" language="vue" label="MyComponent.vue" icon="function" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="All locale keys" shape="Pill" tone="tertiary">
          <p>
            Below is the complete list of keys with their English defaults, grouped by category. This example shows a
            full Spanish override.
          </p>
        </GuideSection>
        <GuideCode :code="fullSpanishCode" language="typescript" label="main.ts" icon="translate" max-height="800px" />
      </section>

      <section class="flex flex-col gap-6">
        <GuideSection title="Key reference" shape="PixelCircle" tone="primary">
          <p>Each key, its English default, and which components use it.</p>
        </GuideSection>
        <LocaleKeyReference />
      </section>
    </div>
  </div>
</template>

<style scoped>
.i18n-layer {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 1rem;
  border-radius: 9999px;
  padding: 0.5rem 1.5rem 0.5rem 0.5rem;
  font-size: var(--text-title-medium);
  line-height: var(--text-title-medium--line-height);
  font-weight: 500;
  overflow-wrap: anywhere;
}
@media (max-width: 479px) {
  .i18n-layer {
    border-radius: 1.75rem;
  }
}
.i18n-num {
  display: grid;
  flex: none;
  width: 2.75rem;
  height: 2.75rem;
  place-items: center;
  border-radius: 9999px;
  background: color-mix(in srgb, currentColor 14%, transparent);
  font-size: var(--text-title-large);
  font-weight: 700;
}
.i18n-num::before {
  content: attr(data-n);
}
</style>
