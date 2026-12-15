<script setup lang="ts">
import { MButton, MCard, MIconButton, MMenu, MMenuItem, useFullscreen } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const { isFullscreen, toggle } = useFullscreen()

const types: TypeDef[] = [
  {
    name: 'useFullscreen(target?)',
    description: "Fullscreen for the page or an element of it, following the user leaving it (Esc, the back gesture)",
    fields: [
      { name: 'target', type: 'MaybeRefOrGetter<HTMLElement | null | undefined>', description: "What goes fullscreen. Default the whole page (<html>): your layout decides what grows, and dialogs and menus teleported to <body> keep showing" },
    ],
  },
  {
    name: 'Returns',
    fields: [
      { name: 'isFullscreen', type: 'WritableComputedRef<boolean>', description: "On while fullscreen. Writable: setting it enters or leaves, so MFloorPlan's v-model:fullscreen can take it as is. Or grow your layout with it" },
      { name: 'supported', type: 'boolean', description: 'Whether the browser has the Fullscreen API (false on iPhone Safari)' },
      { name: 'enter / exit / toggle', type: '() => Promise<void>', description: 'Asks the browser (from a click or a key: browsers refuse it otherwise), with its navigation UI hidden on phones' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">useFullscreen</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Puts the page in fullscreen and follows the user leaving it. The whole page goes fullscreen, not one element, so the
        part of your layout that should grow does it with CSS while the menus, dialogs and tooltips around it keep working.
        Without the Fullscreen API (iPhone) <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">isFullscreen</code>
        still flips and Escape turns it off, so a layout that grows by CSS works there too; the same when the browser refuses it (an iframe without allowfullscreen). An Escape that closes a dialog or a menu first doesn't leave fullscreen.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A panel that takes the screen"
      description="The panel covers the screen while isFullscreen is on. Open the menu while in fullscreen: it shows above it."
      :code="`<MCard
  variant=&quot;filled&quot;
  class=&quot;flex flex-col gap-4 p-5&quot;
  :class=&quot;isFullscreen ? 'fixed inset-0 z-100 rounded-none' : 'w-full max-w-md'&quot;
>
  <div class=&quot;flex items-center gap-2&quot;>
    <p class=&quot;flex-1 text-title-medium&quot;>Floor plan</p>
    <MMenu>
      <template #trigger>
        <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
      </template>
      <MMenuItem icon=&quot;print&quot;>Print</MMenuItem>
      <MMenuItem icon=&quot;download&quot;>Export</MMenuItem>
    </MMenu>
    <MIconButton
      :icon=&quot;isFullscreen ? 'fullscreen_exit' : 'fullscreen'&quot;
      :label=&quot;isFullscreen ? 'Exit full screen' : 'Full screen'&quot;
      @click=&quot;toggle&quot;
    />
  </div>
  <div class=&quot;grid flex-1 place-items-center rounded-2xl bg-surface-container-high p-10 text-on-surface-variant&quot;>
    Your content
  </div>
  <MButton v-if=&quot;isFullscreen&quot; variant=&quot;tonal&quot; class=&quot;self-end&quot; @click=&quot;toggle&quot;>Done</MButton>
</MCard>`"
      :script="`import { useFullscreen } from '@m3ui-vue/m3ui-vue'

const { isFullscreen, toggle } = useFullscreen()`"
    >
      <MCard
        variant="filled"
        class="flex flex-col gap-4 p-5"
        :class="isFullscreen ? 'fixed inset-0 z-100 rounded-none' : 'w-full max-w-md'"
      >
        <div class="flex items-center gap-2">
          <p class="flex-1 text-title-medium">Floor plan</p>
          <MMenu>
            <template #trigger>
              <MIconButton icon="more_vert" label="More" />
            </template>
            <MMenuItem icon="print">Print</MMenuItem>
            <MMenuItem icon="download">Export</MMenuItem>
          </MMenu>
          <MIconButton
            :icon="isFullscreen ? 'fullscreen_exit' : 'fullscreen'"
            :label="isFullscreen ? 'Exit full screen' : 'Full screen'"
            @click="toggle"
          />
        </div>
        <div class="grid flex-1 place-items-center rounded-2xl bg-surface-container-high p-10 text-on-surface-variant">
          Your content
        </div>
        <MButton v-if="isFullscreen" variant="tonal" class="self-end" @click="toggle">Done</MButton>
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <MCard class="mt-4 overflow-hidden border-s-4 border-s-tertiary p-5">
      <p class="mb-2 text-title-small font-medium">Details</p>
      <ul class="list-inside list-disc space-y-1 text-body-medium text-on-surface-variant">
        <li>Browsers only grant fullscreen from a user gesture: call <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">enter</code> or <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">toggle</code> from a click or a key. Refused, it keeps the state alone, as without the API</li>
        <li>With your own element as <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">target</code>, the library's menus, tooltips, dialogs and effects move into it while it's fullscreen (only it is drawn then)</li>
        <li>Leaving the component that called it leaves fullscreen</li>
      </ul>
    </MCard>

    <ComponentPager current="useFullscreen" />
  </div>
</template>
