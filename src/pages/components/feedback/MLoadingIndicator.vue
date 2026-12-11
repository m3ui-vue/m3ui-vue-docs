<script setup lang="ts">
import { ref } from 'vue'
import { MLoadingIndicator, MSlider } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const progress = ref(40)

const loadingIndicatorProps: PropDef[] = [
  { name: 'size', type: 'number', default: '48', description: 'Overall footprint in px. The active shape sits inset within it (38/48 ratio) unless contained, where it scales to 55% of size.' },
  { name: 'contained', type: 'boolean', default: 'false', description: 'Wraps the shape in a filled container circle, and recolors the shape to the OnXContainer role instead of the bare X role' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: "'primary'", description: 'Active shape (and container, when contained) color' },
  { name: 'label', type: 'string', description: "Aria label for the indicator's status role — falls back to the locale string ('Loading') when omitted" },
  { name: 'progress', type: 'number | null', default: 'null', description: "Makes it determinate (Compose's LoadingIndicator(progress)): 0 to 1, coerced. A circle morphs into the soft burst and turns counterclockwise up to 180° as it grows; changes ease in on ProgressIndicatorDefaults.ProgressAnimationSpec. A progressbar for assistive technology. Leave it out for the indeterminate loop" },
  { name: 'animateProgress', type: 'boolean', default: 'true', description: 'Whether a progress change eases in, or is drawn right away (for a value that already follows something live, like a finger)' },
  { name: 'shapes', type: 'ShapeName[]', description: "Your own sequence of M3 shapes (the MaterialShapes names MShape takes, at least two) instead of the default seven, like Compose's LoadingIndicator(polygons): in a loop, or with progress from the first to the last across the range. Like the default ones, drawn from the real polygons" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MLoadingIndicator</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The M3 Expressive loading indicator — continuously morphs between rounded shapes (soft burst, cookie,
        pentagon, pill, sunny, oval) via an underdamped spring while slowly rotating. Comes in a plain and a
        contained (circle-backed) variant. The shapes are the real MaterialShapes polygons, as Compose draws them.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Loading indicators"
      description="A plain shape, per color, and the contained (circle-backed) variant."
      :code="`<template>
  <div class=&quot;flex flex-wrap items-center gap-8&quot;>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>default</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator color=&quot;secondary&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>secondary</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator color=&quot;tertiary&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>tertiary</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator color=&quot;error&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>error</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator contained />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>contained</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator contained color=&quot;secondary&quot; :size=&quot;64&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>contained, 64px</span>
    </div>
  </div>
</template>`"
      :script="`import { MLoadingIndicator } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap items-center gap-8">
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator />
          <span class="text-label-small text-on-surface-variant">default</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator color="secondary" />
          <span class="text-label-small text-on-surface-variant">secondary</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator color="tertiary" />
          <span class="text-label-small text-on-surface-variant">tertiary</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator color="error" />
          <span class="text-label-small text-on-surface-variant">error</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator contained />
          <span class="text-label-small text-on-surface-variant">contained</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator contained color="secondary" :size="64" />
          <span class="text-label-small text-on-surface-variant">contained, 64px</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="The size prop controls the overall footprint (the active shape scales down proportionally inside the container when contained)."
      :code="`<template>
  <div class=&quot;flex flex-wrap items-end gap-8&quot;>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator :size=&quot;24&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>24px</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator :size=&quot;48&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>48px</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator :size=&quot;80&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>80px</span>
    </div>
    <div class=&quot;flex flex-col items-center gap-2&quot;>
      <MLoadingIndicator contained :size=&quot;80&quot; />
      <span class=&quot;text-label-small text-on-surface-variant&quot;>contained, 80px</span>
    </div>
  </div>
</template>`"
      :script="`import { MLoadingIndicator } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap items-end gap-8">
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator :size="24" />
          <span class="text-label-small text-on-surface-variant">24px</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator :size="48" />
          <span class="text-label-small text-on-surface-variant">48px</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator :size="80" />
          <span class="text-label-small text-on-surface-variant">80px</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MLoadingIndicator contained :size="80" />
          <span class="text-label-small text-on-surface-variant">contained, 80px</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Determinate"
      description="With progress (0 to 1) the indicator shows how far along a task is, as Compose's determinate LoadingIndicator: a circle that grows into the soft burst while turning half a turn counterclockwise. Plain or contained."
      :code="`<div class=&quot;flex w-full flex-col items-center gap-6&quot;>
  <div class=&quot;flex items-center gap-8&quot;>
    <MLoadingIndicator :progress=&quot;progress / 100&quot; />
    <MLoadingIndicator :progress=&quot;progress / 100&quot; contained />
  </div>
  <MSlider v-model=&quot;progress&quot; class=&quot;w-full max-w-xs&quot; label=&quot;Progress&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MLoadingIndicator, MSlider } from '@m3ui-vue/m3ui-vue'

const progress = ref(40) // 0–100; the indicator takes 0–1`"
    >
      <div class="flex w-full flex-col items-center gap-6">
        <div class="flex items-center gap-8">
          <MLoadingIndicator :progress="progress / 100" />
          <MLoadingIndicator :progress="progress / 100" contained />
        </div>
        <MSlider v-model="progress" class="w-full max-w-xs" label="Progress" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Shapes"
      description="shapes takes any sequence of MaterialShapes names, like Compose's LoadingIndicator(polygons): the indeterminate one loops through them (the last morphs back to the first), the determinate one goes from the first to the last as progress grows."
      :code="`<div class=&quot;flex items-center gap-8&quot;>
  <MLoadingIndicator :shapes=&quot;['Triangle', 'Diamond', 'Flower', 'Heart']&quot; />
  <MLoadingIndicator :shapes=&quot;['Circle', 'Clover4Leaf', 'Sunny']&quot; contained color=&quot;tertiary&quot; />
  <MLoadingIndicator :progress=&quot;progress / 100&quot; :shapes=&quot;['Circle', 'Heart']&quot; color=&quot;error&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MLoadingIndicator } from '@m3ui-vue/m3ui-vue'

const progress = ref(40) // 0–100`"
    >
      <div class="flex items-center gap-8">
        <MLoadingIndicator :shapes="['Triangle', 'Diamond', 'Flower', 'Heart']" />
        <MLoadingIndicator :shapes="['Circle', 'Clover4Leaf', 'Sunny']" contained color="tertiary" />
        <MLoadingIndicator :progress="progress / 100" :shapes="['Circle', 'Heart']" color="error" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="loadingIndicatorProps" />

    <ComponentPager current="MLoadingIndicator" />
  </div>
</template>
