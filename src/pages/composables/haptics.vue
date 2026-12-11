<script setup lang="ts">
import { onUnmounted, ref } from 'vue'
import { MButton, MCard, haptic, setHapticHandler, type HapticType } from '@m3ui-vue/m3ui-vue'
import { MCodeEditor } from '@m3ui-vue/m3ui-vue/code-editor'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PageHeader from '@/components/PageHeader.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { TypeDef } from '@/components/TypesTable.vue'

const kinds: HapticType[] = ['longPress', 'keyboardTap', 'reject', 'confirm', 'segmentTick', 'toggleOn', 'toggleOff']
const log = ref<string[]>([])
const logging = ref(false)

// The demo's own handler logs each call, then vibrates as the default does
function toggleLog() {
  logging.value = !logging.value
  setHapticHandler(logging.value
    ? (type) => {
        log.value = [`haptic('${type}')`, ...log.value].slice(0, 5)
        navigator.vibrate?.(type === 'reject' ? 30 : 10)
      }
    : null)
}
// The handler is global: leaving the page puts the default back
onUnmounted(() => setHapticHandler(null))

const capacitorCode = `import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { setHapticHandler } from '@m3ui-vue/m3ui-vue'

setHapticHandler((type) => {
  if (type === 'reject') Haptics.notification({ type: NotificationType.Error })
  else if (type === 'longPress') Haptics.impact({ style: ImpactStyle.Medium })
  else Haptics.impact({ style: ImpactStyle.Light })
})`

const types: TypeDef[] = [
  {
    name: 'haptic(type)',
    description: 'Plays the haptic feedback for type through the current handler. Never throws',
    fields: [
      { name: 'type', type: 'HapticType', required: true, description: "'longPress' | 'keyboardTap' | 'reject' | 'confirm' | 'segmentTick' | 'toggleOn' | 'toggleOff' (Compose's HapticFeedbackType names)" },
    ],
  },
  {
    name: 'setHapticHandler(handler)',
    description: 'Replaces how haptic feedback is played, for every component of the app',
    fields: [
      { name: 'handler', type: '((type: HapticType) => void) | null', required: true, description: 'Your own; null goes back to navigator.vibrate' },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">haptic</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The haptic feedback components ask for: a long press that picks something up (v-long-press, MGantt,
        MResourceTimeline, MFlow, MFloorPlan), a key tap (MPosKeypad), a refused drop. By default it's a short
        <code>navigator.vibrate</code> pulse, which iOS doesn't have and some Android WebViews ignore; in a native shell, plug
        in its haptics once with <code>setHapticHandler</code> and every component uses them.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Each type"
      description="On an Android phone each button vibrates. Log the calls to see what a handler receives."
      :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton v-for=&quot;kind in kinds&quot; :key=&quot;kind&quot; variant=&quot;tonal&quot; @click=&quot;haptic(kind)&quot;>{{ kind }}</MButton>
  </div>
  <MButton variant=&quot;text&quot; class=&quot;self-start&quot; @click=&quot;toggleLog&quot;>{{ logging ? 'Stop logging' : 'Log calls' }}</MButton>
  <MCard v-if=&quot;logging&quot; variant=&quot;filled&quot; class=&quot;min-h-20 p-3 font-mono text-body-small&quot;>
    <p v-if=&quot;!log.length&quot; class=&quot;text-on-surface-variant&quot;>No calls yet</p>
    <p v-for=&quot;(line, i) in log&quot; :key=&quot;i&quot; :class=&quot;i === 0 ? 'text-on-surface' : 'text-on-surface-variant'&quot;>{{ line }}</p>
  </MCard>
</div>`"
      :script="`import { onUnmounted, ref } from 'vue'
import { MButton, MCard, haptic, setHapticHandler, type HapticType } from '@m3ui-vue/m3ui-vue'

const kinds: HapticType[] = ['longPress', 'keyboardTap', 'reject', 'confirm', 'segmentTick', 'toggleOn', 'toggleOff']
const log = ref<string[]>([])
const logging = ref(false)

// Your own handler logs each call, then vibrates as the default does
function toggleLog() {
  logging.value = !logging.value
  setHapticHandler(logging.value
    ? (type) => {
        log.value = [\`haptic('\${type}')\`, ...log.value].slice(0, 5)
        navigator.vibrate?.(type === 'reject' ? 30 : 10)
      }
    : null)
}
// The handler is global: put the default back when leaving
onUnmounted(() => setHapticHandler(null))`"
    >
      <div class="flex w-full max-w-xl flex-col gap-3">
        <div class="flex flex-wrap gap-2">
          <MButton v-for="kind in kinds" :key="kind" variant="tonal" @click="haptic(kind)">{{ kind }}</MButton>
        </div>
        <MButton variant="text" class="self-start" @click="toggleLog">{{ logging ? 'Stop logging' : 'Log calls' }}</MButton>
        <MCard v-if="logging" variant="filled" class="min-h-20 p-3 font-mono text-body-small">
          <p v-if="!log.length" class="text-on-surface-variant">No calls yet</p>
          <p v-for="(line, i) in log" :key="i" :class="i === 0 ? 'text-on-surface' : 'text-on-surface-variant'">{{ line }}</p>
        </MCard>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Native haptics (Capacitor)</h3>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      A handler for <code>@capacitor/haptics</code>, set once at startup:
    </p>
    <MCodeEditor :model-value="capacitorCode" language="typescript" :readonly="true" :line-numbers="false" min-height="50px" max-height="250px" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">API</h3>
    <TypesTable :types="types" />

    <MCard class="mt-4 overflow-hidden border-s-4 border-s-tertiary p-5">
      <p class="mb-2 text-title-small font-medium">Details</p>
      <ul class="list-inside list-disc space-y-1 text-body-medium text-on-surface-variant">
        <li>Also exported from <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">/kit</code>, for plugins whose components should feel the same</li>
        <li>The handler is global (one per page), not per component</li>
        <li>Components only ask where they did before: v-long-press's <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">haptic</code> option and MPosKeypad's <code class="rounded bg-surface-container px-1.5 py-0.5 text-body-small">haptics</code> prop still turn it off</li>
      </ul>
    </MCard>

    <ComponentPager current="haptics" />
  </div>
</template>
