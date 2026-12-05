<script setup lang="ts">
import { MCard, MIcon } from '@m3ui-vue/m3ui-vue'
import { communityPlugins } from '@/data/community'

const entryCode = `{
  name: 'm3ui-vue-plugin-boats',
  description: 'Boat cards, a harbor map and a sailing timeline.',
  icon: 'sailing',
  author: 'your-github-name',
  url: 'https://github.com/your-github-name/m3ui-vue-plugin-boats',
}`
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">Community</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      Plugins made by others: packages of components that follow the theme, palette, language and direction like
      the library's own. Good ones can find their way into the library.
    </p>

    <div v-if="communityPlugins.length" class="mb-10 grid gap-3 md:grid-cols-2">
      <a v-for="p in communityPlugins" :key="p.name" :href="p.url" target="_blank" rel="noopener" class="block">
        <MCard variant="outlined" clickable class="flex h-full items-start gap-4 p-4">
          <span class="grid size-11 shrink-0 place-items-center rounded-2xl bg-tertiary-container text-on-tertiary-container">
            <MIcon :name="p.icon" />
          </span>
          <div class="min-w-0">
            <p class="truncate text-title-medium">{{ p.name }}</p>
            <p class="text-body-medium text-on-surface-variant">{{ p.description }}</p>
            <p class="mt-1 text-label-medium text-on-surface-variant">by {{ p.author }}</p>
          </div>
        </MCard>
      </a>
    </div>
    <MCard v-else variant="filled" class="mb-10 flex flex-col items-center gap-3 p-10 text-center">
      <MIcon name="extension" :size="40" class="text-primary" />
      <p class="text-title-large">Be the first</p>
      <p class="max-w-md text-body-medium text-on-surface-variant">
        No plugins listed yet. <code class="font-mono">pnpm create @m3ui-vue --template plugin</code> gives you one
        ready to publish.
      </p>
    </MCard>

    <h2 class="mb-4 text-headline-small font-medium">Add yours</h2>
    <ol class="mb-4 flex list-decimal flex-col gap-2 ps-6 text-body-medium text-on-surface-variant">
      <li>Publish it on npm with the <code class="font-mono">m3ui-vue-plugin</code> keyword and a README.</li>
      <li>Follow the <RouterLink to="/getting-started/plugins" class="text-primary underline">plugin guide</RouterLink>: theme colors, locale, right to left, M3 interaction.</li>
      <li>
        Open a pull request on
        <a class="text-primary underline" href="https://github.com/m3ui-vue/m3ui-vue-docs" target="_blank" rel="noopener">m3ui-vue-docs</a>
        adding an entry to <code class="font-mono">src/data/community.ts</code>:
      </li>
    </ol>
    <pre class="mb-10 overflow-x-auto rounded-xl bg-surface-container-high p-4 font-mono text-body-small">{{ entryCode }}</pre>
  </div>
</template>
