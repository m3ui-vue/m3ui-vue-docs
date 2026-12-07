<script setup lang="ts">
import { MCard, MIcon } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'

const createCode = `pnpm create @m3ui-vue@latest
# npm create @m3ui-vue@latest · yarn create @m3ui-vue · bun create @m3ui-vue`

const flagsCode = `pnpm create @m3ui-vue@latest my-app --template vite --palette teal --locale es --router --pinia --vitest --pm pnpm --install
pnpm create @m3ui-vue@latest my-app -y        # defaults: vite, purple, English`

const templates = [
  { id: 'vite', icon: 'bolt', title: 'Vue + Vite', text: 'A web app with TypeScript; Vue Router, Pinia, VueUse and Vitest if you want them.' },
  { id: 'nuxt', icon: 'dns', title: 'Nuxt', text: 'Server rendering through @m3ui-vue/nuxt: auto-imports, the user\'s theme from the first paint.' },
  { id: 'electron', icon: 'desktop_windows', title: 'Electron', text: 'A desktop app with @m3ui-vue/electron: a bootsplash, M3 title bar, window controls, menus.' },
  { id: 'tauri', icon: 'memory', title: 'Tauri', text: 'A small desktop app on Rust with @m3ui-vue/tauri and its bootsplash. Needs Rust installed.' },
  { id: 'capacitor', icon: 'smartphone', title: 'Capacitor', text: 'An Android and iOS app with @m3ui-vue/capacitor: back button, system bars, haptics, MSplash after the native splash.' },
  { id: 'plugin', icon: 'extension', title: 'Plugin', text: 'A package of your own components made with the plugin kit, with a playground.' },
]
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">Create a project</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      The quickest start: one command makes an app with everything wired up (Tailwind, the theme, fonts, the
      plugin, your palette and language) and a page to play with: a welcome page, or for desktop apps their package's
      playground (bootsplash, MSplash, the title bar's options). Or a plugin, ready to publish.
    </p>

    <MCodeEditor :model-value="createCode" language="shell" :readonly="true" :line-numbers="false" min-height="40px" class="mb-4" />
    <p class="mb-8 text-body-medium text-on-surface-variant">
      It asks for a name, a template, a palette, the language of the built-in text, any extras for Vue + Vite (Vue Router,
      Pinia, VueUse, Vitest: <code>--router</code>, <code>--pinia</code>, <code>--vueuse</code>, <code>--vitest</code>) and
      the package manager (pnpm, npm, yarn or bun; the one you ran it with comes picked), then installs the
      dependencies if you want.
    </p>

    <h2 class="mb-4 text-headline-small font-medium">Templates</h2>
    <div class="mb-10 grid gap-3 md:grid-cols-2">
      <MCard v-for="t in templates" :key="t.id" variant="outlined" class="flex items-start gap-4 p-4">
        <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-secondary-container text-on-secondary-container">
          <MIcon :name="t.icon" />
        </span>
        <div>
          <p class="text-title-medium">{{ t.title }} <code class="ms-1 text-body-small text-on-surface-variant">--template {{ t.id }}</code></p>
          <p class="text-body-medium text-on-surface-variant">{{ t.text }}</p>
        </div>
      </MCard>
    </div>

    <h2 class="mb-4 text-headline-small font-medium">Without questions</h2>
    <MCodeEditor :model-value="flagsCode" language="shell" :readonly="true" :line-numbers="false" min-height="40px" class="mb-3" />
    <p class="mb-10 text-body-medium text-on-surface-variant">
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">--palette</code> takes any of the 40
      palettes, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">--locale</code> one of
      en, es, pt, fr, de, pl, ja, zh, ko and ar (which also sets right to left). An existing project? See
      <RouterLink to="/getting-started/setup" class="text-primary underline">Setup</RouterLink>.
    </p>
  </div>
</template>
