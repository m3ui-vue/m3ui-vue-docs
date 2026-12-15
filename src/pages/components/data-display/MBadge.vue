<script setup lang="ts">
import { MBadge, MIcon, MIconButton, MAvatar } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const badgeProps: PropDef[] = [
  { name: 'count', type: 'number', description: 'Numeric badge value' },
  { name: 'text', type: 'string', description: "Short text for a large badge, such as \"New\" or \"!\" (Compose's Badge(content)); takes the place of count" },
  { name: 'dot', type: 'boolean', default: 'false', description: 'Show a small dot instead of a number' },
  { name: 'color', type: "'primary' | 'error' | 'secondary' | 'tertiary'", default: "'error'", description: 'Badge color' },
  { name: 'max', type: 'number', default: '99', description: 'Max value before showing "N+". Can be set for the whole app with createM3UI({ defaults: { MBadge: { max } } }) (Setup › Global defaults), which tab badges follow too' },
  { name: 'position', type: "'top-end' | 'top-start' | 'bottom-end' | 'bottom-start' | 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'", default: "'top-end'", description: 'Corner where the badge is placed. start/end follow the reading direction (top-end is the top right, or the top left right to left); left/right are always that corner' },
  { name: 'overlap', type: "'inside' | 'outside' | 'edge'", default: "'edge'", description: 'How much the badge overlaps the content' },
]

const badgeSlots: SlotDef[] = [
  { name: 'default', description: 'The element the badge sits on' },
  { name: 'content', description: "Short custom content for a large badge (an icon, styled text), like Compose's Badge(content); shows the badge on its own, in place of text/count" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MBadge</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A small numeric, text or dot indicator overlaid on another element, such as an icon button or avatar.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Badge"
      description="Numeric badges, dot indicators, and color variants."
      :code="`<template>
  <MBadge :count=&quot;5&quot;>
    <MIconButton icon=&quot;mail&quot; label=&quot;Mail&quot; variant=&quot;tonal&quot; />
  </MBadge>
  <MBadge :count=&quot;128&quot; :max=&quot;99&quot;>
    <MIconButton icon=&quot;notifications&quot; label=&quot;Notifications&quot; variant=&quot;tonal&quot; />
  </MBadge>
  <MBadge dot>
    <MIconButton icon=&quot;chat&quot; label=&quot;Chat&quot; variant=&quot;tonal&quot; />
  </MBadge>
  <MBadge :count=&quot;3&quot; color=&quot;primary&quot;>
    <MIconButton icon=&quot;inbox&quot; label=&quot;Inbox&quot; variant=&quot;tonal&quot; />
  </MBadge>
  <MBadge :count=&quot;7&quot; color=&quot;tertiary&quot;>
    <MIconButton icon=&quot;favorite&quot; label=&quot;Favorites&quot; variant=&quot;tonal&quot; />
  </MBadge>
</template>`"
      :script="`import { MBadge, MIconButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <MBadge :count="5">
        <MIconButton icon="mail" label="Mail" variant="tonal" />
      </MBadge>
      <MBadge :count="128" :max="99">
        <MIconButton icon="notifications" label="Notifications" variant="tonal" />
      </MBadge>
      <MBadge dot>
        <MIconButton icon="chat" label="Chat" variant="tonal" />
      </MBadge>
      <MBadge :count="3" color="primary">
        <MIconButton icon="inbox" label="Inbox" variant="tonal" />
      </MBadge>
      <MBadge :count="7" color="tertiary">
        <MIconButton icon="favorite" label="Favorites" variant="tonal" />
      </MBadge>
    </ComponentDemo>

    <ComponentDemo
      title="Text and Custom Content"
      description="Like Compose's Badge(content), a large badge can hold any short content: text, or an icon through the #content slot."
      :code="`<MBadge text=&quot;New&quot;>
  <MIconButton icon=&quot;inventory_2&quot; label=&quot;Products&quot; variant=&quot;tonal&quot; />
</MBadge>
<MBadge text=&quot;!&quot; color=&quot;tertiary&quot;>
  <MIconButton icon=&quot;sync&quot; label=&quot;Sync&quot; variant=&quot;tonal&quot; />
</MBadge>
<MBadge color=&quot;primary&quot;>
  <MIconButton icon=&quot;cloud&quot; label=&quot;Cloud&quot; variant=&quot;tonal&quot; />
  <template #content><MIcon name=&quot;check&quot; :size=&quot;12&quot; /></template>
</MBadge>`"
      :script="`import { MBadge, MIcon, MIconButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <MBadge text="New">
        <MIconButton icon="inventory_2" label="Products" variant="tonal" />
      </MBadge>
      <MBadge text="!" color="tertiary">
        <MIconButton icon="sync" label="Sync" variant="tonal" />
      </MBadge>
      <MBadge color="primary">
        <MIconButton icon="cloud" label="Cloud" variant="tonal" />
        <template #content><MIcon name="check" :size="12" /></template>
      </MBadge>
    </ComponentDemo>

    <ComponentDemo
      title="Position"
      description="Place the badge on any corner with the position prop."
      :code="`<div class=&quot;flex items-center gap-6&quot;>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MBadge :count=&quot;3&quot; position=&quot;top-left&quot;>
      <MIconButton icon=&quot;mail&quot; label=&quot;Mail&quot; variant=&quot;tonal&quot; />
    </MBadge>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>top-left</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MBadge :count=&quot;3&quot; position=&quot;top-right&quot;>
      <MIconButton icon=&quot;mail&quot; label=&quot;Mail&quot; variant=&quot;tonal&quot; />
    </MBadge>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>top-right</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MBadge :count=&quot;3&quot; position=&quot;bottom-left&quot;>
      <MIconButton icon=&quot;mail&quot; label=&quot;Mail&quot; variant=&quot;tonal&quot; />
    </MBadge>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>bottom-left</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MBadge :count=&quot;3&quot; position=&quot;bottom-right&quot;>
      <MIconButton icon=&quot;mail&quot; label=&quot;Mail&quot; variant=&quot;tonal&quot; />
    </MBadge>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>bottom-right</span>
  </div>
</div>`"
      :script="`import { MBadge, MIconButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex items-center gap-6">
        <div class="flex flex-col items-center gap-2">
          <MBadge :count="3" position="top-left">
            <MIconButton icon="mail" label="Mail" variant="tonal" />
          </MBadge>
          <span class="text-label-small text-on-surface-variant">top-left</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MBadge :count="3" position="top-right">
            <MIconButton icon="mail" label="Mail" variant="tonal" />
          </MBadge>
          <span class="text-label-small text-on-surface-variant">top-right</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MBadge :count="3" position="bottom-left">
            <MIconButton icon="mail" label="Mail" variant="tonal" />
          </MBadge>
          <span class="text-label-small text-on-surface-variant">bottom-left</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MBadge :count="3" position="bottom-right">
            <MIconButton icon="mail" label="Mail" variant="tonal" />
          </MBadge>
          <span class="text-label-small text-on-surface-variant">bottom-right</span>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Overlap"
      description="Control how much the badge overlaps the content: outside, edge, or inside."
      :code="`<div class=&quot;flex items-center gap-6&quot;>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MBadge :count=&quot;3&quot; overlap=&quot;outside&quot;>
      <MAvatar name=&quot;Alice&quot; :size=&quot;48&quot; />
    </MBadge>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>outside</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MBadge :count=&quot;3&quot; overlap=&quot;edge&quot;>
      <MAvatar name=&quot;Bob&quot; :size=&quot;48&quot; />
    </MBadge>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>edge</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MBadge :count=&quot;3&quot; overlap=&quot;inside&quot;>
      <MAvatar name=&quot;Carol&quot; :size=&quot;48&quot; />
    </MBadge>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>inside</span>
  </div>
</div>`"
      :script="`import { MBadge, MAvatar } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex items-center gap-6">
        <div class="flex flex-col items-center gap-2">
          <MBadge :count="3" overlap="outside">
            <MAvatar name="Alice" :size="48" />
          </MBadge>
          <span class="text-label-small text-on-surface-variant">outside</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MBadge :count="3" overlap="edge">
            <MAvatar name="Bob" :size="48" />
          </MBadge>
          <span class="text-label-small text-on-surface-variant">edge</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MBadge :count="3" overlap="inside">
            <MAvatar name="Carol" :size="48" />
          </MBadge>
          <span class="text-label-small text-on-surface-variant">inside</span>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="badgeProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="badgeSlots" />

    <ComponentPager current="MBadge" />
  </div>
</template>
