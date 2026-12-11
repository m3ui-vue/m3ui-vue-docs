<script setup lang="ts">
// The heavy showcase of the home (code editor, markdown, QR code and barcode, each from its own entry point):
// HomePage loads this chunk only when the section comes near the screen.
import { ref } from 'vue'
import { MTree } from '@m3ui-vue/m3ui-vue'
import type { TreeNode } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import { MMarkdown } from '@m3ui-vue/m3ui-vue/markdown'
import { MQRCode } from '@m3ui-vue/m3ui-vue/qrcode'
import { MBarcode } from '@m3ui-vue/m3ui-vue/barcode'

const sampleCode = ref(`import { createApp } from 'vue'
import { createM3UI } from '@m3ui-vue/m3ui-vue'
import App from './App.vue'

createApp(App)
  .use(createM3UI({ palette: 'teal', colorScheme: 'expressive' }))
  .mount('#app')`)

const markdownDemo = `## Markdown, themed

Supports **bold**, *italic*, and \`inline code\`.

\`\`\`typescript copy {2}
const greeting = "Hello!"
console.log(greeting)
\`\`\`

> Syntax colors adapt to the active palette.

| Feature | Status |
|---------|--------|
| Dark mode | Ready |
| Palettes | 40 built-in |`

const projectTree: TreeNode[] = [
  {
    id: 'src', label: 'src', icon: 'folder', children: [
      {
        id: 'components', label: 'components', icon: 'folder', children: [
          { id: 'App', label: 'App.vue', icon: 'description' },
          { id: 'Inbox', label: 'Inbox.vue', icon: 'description' },
          { id: 'Settings', label: 'Settings.vue', icon: 'description' },
        ],
      },
      { id: 'main', label: 'main.ts', icon: 'description' },
    ],
  },
  { id: 'pkg', label: 'package.json', icon: 'description' },
]
</script>

<template>
  <div class="@container">
  <div class="grid grid-cols-1 gap-3 @3xl:grid-cols-6 @3xl:gap-4">
    <div class="min-w-0 @3xl:col-span-4">
      <MCodeEditor v-model="sampleCode" language="typescript" min-height="260px" max-height="520px" class="h-full" />
    </div>
    <div class="flex flex-col gap-3 rounded-[32px] bg-surface-container-high p-5 @3xl:col-span-2">
      <p class="text-label-large text-on-surface-variant">MTree</p>
      <MTree :nodes="projectTree" :default-expanded="['src', 'components']" />
    </div>
    <div class="min-w-0 overflow-hidden rounded-[32px] bg-surface-container-low p-5 @3xl:col-span-4 @3xl:p-6">
      <MMarkdown :source="markdownDemo" />
    </div>
    <div class="flex flex-col items-center justify-center gap-5 rounded-[32px] bg-tertiary-container p-5 text-on-tertiary-container @3xl:col-span-2">
      <p class="self-start text-label-large">MQRCode · MBarcode</p>
      <div class="rounded-[24px] bg-surface p-3">
        <MQRCode value="https://m3ui.dev" :size="132" label="m3ui.dev" />
      </div>
      <div class="rounded-[16px] bg-surface px-3 py-2">
        <MBarcode value="M3UI-VUE-2" format="CODE128" :height="48" :width="1.4" />
      </div>
    </div>
  </div>
  </div>
</template>
