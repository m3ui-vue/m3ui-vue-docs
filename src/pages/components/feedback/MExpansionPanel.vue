<script setup lang="ts">
import { ref } from 'vue'
import { MExpansionPanel, MButton, MIcon, MListItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import ExpansionPanelWorkOrders from '@/components/demos/ExpansionPanelWorkOrders.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const panel1 = ref(true)
const panel2 = ref(false)
const panel3 = ref(false)

const uncontrolledDisabled = ref(true)
const faq = ref<number | null>(0)
const faqItems = [
  { title: 'Shipping', icon: 'local_shipping', answer: 'Orders leave the warehouse within two working days.' },
  { title: 'Returns', icon: 'undo', answer: 'Send it back within 30 days, unused, for a full refund.' },
  { title: 'Warranty', icon: 'verified', answer: 'Two years on every product, parts and labor.' },
  { title: 'Payment', icon: 'credit_card', answer: 'Cards, bank transfer and cash on delivery.' },
]

const panelProps: PropDef[] = [
  { name: 'title', type: 'string', description: 'Panel header text (or the #title slot)' },
  { name: 'subtitle', type: 'string', description: 'Secondary text in the header, below the title' },
  { name: 'icon', type: 'string', description: 'Leading Material Symbol icon in the header' },
  { name: 'modelValue', type: 'boolean', description: 'Open/closed state (v-model). Omit it entirely to let the panel manage its own open state internally (uncontrolled).' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables toggling (dimmed)' },
  { name: 'expandable', type: 'boolean', default: 'true', description: 'false: a plain header row with nothing to open (no chevron, not a button), not dimmed like disabled' },
  { name: 'flush', type: 'boolean', default: 'false', description: 'The body with no padding, for edge-to-edge content such as a list' },
  { name: 'unmountOnClose', type: 'boolean', default: 'false', description: 'Unmount the body while closed (MCollapse\'s)' },
  { name: 'variant', type: "'outlined' | 'filled' | 'elevated' | 'expressive'", default: "'outlined'", description: "Visual style of the panel container. 'expressive': a tonal tile with extra-large corners; panels side by side join into a group (2dp apart, small inner corners) and an open one turns secondary-container and springs apart. Not an M3 spec look (M3 has no expansion panel): built from the M3 Expressive vocabulary of segmented lists. createM3UI({ expressive: true }) makes it the default." },
]

const panelEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'Emitted when the panel is toggled — only meaningful when modelValue is passed (controlled usage); powers v-model' },
  { name: 'after-open / after-close', payload: '—', description: 'The open or close animation finished' },
]

const panelSlots: SlotDef[] = [
  { name: '#default', description: 'Panel body content, revealed with a height animation when open' },
  { name: '#leading', description: 'The header\'s start, instead of icon (a colored icon, an avatar)' },
  { name: '#title', description: 'The title, instead of the title text (highlighted parts, a chip)' },
  { name: '#subtitle', description: 'The line below the title, instead of the subtitle text' },
  { name: '#trailing', description: 'Content before the chevron (a count, a status)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MExpansionPanel</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A collapsible section with a smooth height animation. Works controlled via v-model, or uncontrolled by
        simply omitting modelValue.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Expansion Panel"
      description="Collapsible sections with smooth animation."
      :code="`<div class=&quot;w-full space-y-2&quot;>
  <MExpansionPanel v-model=&quot;panel1&quot; title=&quot;General Settings&quot; icon=&quot;settings&quot; subtitle=&quot;App preferences&quot;>
    Configure your application preferences and default behavior here.
  </MExpansionPanel>
  <MExpansionPanel v-model=&quot;panel2&quot; title=&quot;Notifications&quot; icon=&quot;notifications&quot;>
    Manage which notifications you receive and how they are delivered.
  </MExpansionPanel>
  <MExpansionPanel v-model=&quot;panel3&quot; title=&quot;Privacy&quot; icon=&quot;lock&quot;>
    Control your privacy settings and data sharing preferences.
  </MExpansionPanel>
</div>`"
      :script="`import { ref } from 'vue'
import { MExpansionPanel } from '@m3ui-vue/m3ui-vue'

const panel1 = ref(true)
const panel2 = ref(false)
const panel3 = ref(false)`"
    >
      <div class="w-full space-y-2">
        <MExpansionPanel v-model="panel1" title="General Settings" icon="settings" subtitle="App preferences">
          Configure your application preferences and default behavior here.
        </MExpansionPanel>
        <MExpansionPanel v-model="panel2" title="Notifications" icon="notifications">
          Manage which notifications you receive and how they are delivered.
        </MExpansionPanel>
        <MExpansionPanel v-model="panel3" title="Privacy" icon="lock">
          Control your privacy settings and data sharing preferences.
        </MExpansionPanel>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Variants"
      description="Outlined, filled, and elevated styles."
      :code="`<template>
  <div class=&quot;w-full space-y-2&quot;>
    <MExpansionPanel title=&quot;Outlined&quot; variant=&quot;outlined&quot;>Outlined content.</MExpansionPanel>
    <MExpansionPanel title=&quot;Filled&quot; variant=&quot;filled&quot;>Filled content.</MExpansionPanel>
    <MExpansionPanel title=&quot;Elevated&quot; variant=&quot;elevated&quot;>Elevated content.</MExpansionPanel>
  </div>
</template>`"
      :script="`import { MExpansionPanel } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-2">
        <MExpansionPanel title="Outlined" variant="outlined">Outlined content.</MExpansionPanel>
        <MExpansionPanel title="Filled" variant="filled">Filled content.</MExpansionPanel>
        <MExpansionPanel title="Elevated" variant="elevated">Elevated content.</MExpansionPanel>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot;: tonal tiles with extra-large corners. Panels placed one after another join into a group; the open one turns secondary-container and springs apart from its neighbors, the body sitting in a tile of its own. Our plus: M3 has no expansion panel."
      :code="`<template>
  <div class=&quot;w-full&quot;>
    <MExpansionPanel
      v-for=&quot;(q, i) in questions&quot;
      :key=&quot;q.title&quot;
      variant=&quot;expressive&quot;
      :title=&quot;q.title&quot;
      :icon=&quot;q.icon&quot;
      :model-value=&quot;open === i&quot;
      @update:model-value=&quot;open = $event ? i : null&quot;
    >
      {{ q.answer }}
    </MExpansionPanel>
  </div>
</template>`"
      :script="`import { ref } from 'vue'
import { MExpansionPanel } from '@m3ui-vue/m3ui-vue'

// One open at a time, like an accordion
const open = ref<number | null>(0)
const questions = [
  { title: 'Shipping', icon: 'local_shipping', answer: 'Orders leave the warehouse within two working days.' },
  { title: 'Returns', icon: 'undo', answer: 'Send it back within 30 days, unused, for a full refund.' },
  { title: 'Warranty', icon: 'verified', answer: 'Two years on every product, parts and labor.' },
  { title: 'Payment', icon: 'credit_card', answer: 'Cards, bank transfer and cash on delivery.' },
]`"
    >
      <div class="w-full">
        <MExpansionPanel
          v-for="(q, i) in faqItems"
          :key="q.title"
          variant="expressive"
          :title="q.title"
          :icon="q.icon"
          :model-value="faq === i"
          @update:model-value="faq = $event ? i : null"
        >
          {{ q.answer }}
        </MExpansionPanel>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Uncontrolled & disabled"
      description="Omit modelValue entirely and the panel manages its own open state internally — no v-model needed for simple cases. disabled prevents toggling altogether (e.g. while a related action is unavailable)."
      :code="`<div class=&quot;w-full space-y-2&quot;>
  <MExpansionPanel title=&quot;FAQ: What is M3UI?&quot; icon=&quot;help&quot;>
    A Material Design 3 component library for Vue 3 + Tailwind CSS v4.
  </MExpansionPanel>
  <MExpansionPanel title=&quot;Locked section&quot; icon=&quot;lock&quot; :disabled=&quot;locked&quot;>
    Unavailable until you upgrade your plan.
  </MExpansionPanel>
</div>
<MButton variant=&quot;text&quot; class=&quot;mt-3&quot; @click=&quot;locked = !locked&quot;>
  {{ locked ? 'Unlock section' : 'Lock section' }}
</MButton>`"
      :script="`import { ref } from 'vue'
import { MExpansionPanel, MButton } from '@m3ui-vue/m3ui-vue'

const locked = ref(true)`"
    >
      <div class="w-full space-y-2">
        <MExpansionPanel title="FAQ: What is M3UI?" icon="help">
          A Material Design 3 component library for Vue 3 + Tailwind CSS v4.
        </MExpansionPanel>
        <MExpansionPanel title="Locked section" icon="lock" :disabled="uncontrolledDisabled">
          Unavailable until you upgrade your plan.
        </MExpansionPanel>
      </div>
      <MButton variant="text" class="mt-3" @click="uncontrolledDisabled = !uncontrolledDisabled">
        {{ uncontrolledDisabled ? 'Unlock section' : 'Lock section' }}
      </MButton>
    </ComponentDemo>

    <ComponentDemo
      title="Rich Content"
      description="Expansion panels can hold any complex content — forms, lists, cards, nested panels."
      :code="`<div class=&quot;w-full space-y-2&quot;>
  <MExpansionPanel title=&quot;Account Details&quot; icon=&quot;person&quot; subtitle=&quot;Personal information and preferences&quot; variant=&quot;outlined&quot;>
    <div class=&quot;flex flex-col gap-4&quot;>
      <div class=&quot;grid grid-cols-2 gap-4&quot;>
        <div>
          <p class=&quot;text-label-small text-on-surface-variant&quot;>Name</p>
          <p class=&quot;text-body-large text-on-surface&quot;>Fadel Chafworking</p>
        </div>
        <div>
          <p class=&quot;text-label-small text-on-surface-variant&quot;>Email</p>
          <p class=&quot;text-body-large text-on-surface&quot;>fadel@example.com</p>
        </div>
        <div>
          <p class=&quot;text-label-small text-on-surface-variant&quot;>Role</p>
          <p class=&quot;text-body-large text-on-surface&quot;>Administrator</p>
        </div>
        <div>
          <p class=&quot;text-label-small text-on-surface-variant&quot;>Joined</p>
          <p class=&quot;text-body-large text-on-surface&quot;>June 2024</p>
        </div>
      </div>
      <div class=&quot;flex gap-2&quot;>
        <MButton variant=&quot;tonal&quot; icon=&quot;edit&quot;>Edit profile</MButton>
        <MButton variant=&quot;text&quot; icon=&quot;logout&quot; color=&quot;error&quot;>Sign out</MButton>
      </div>
    </div>
  </MExpansionPanel>

  <MExpansionPanel title=&quot;Billing History&quot; icon=&quot;receipt_long&quot; subtitle=&quot;Recent transactions&quot; variant=&quot;filled&quot;>
    <div class=&quot;flex flex-col divide-y divide-outline-variant&quot;>
      <div v-for=&quot;(item, i) in [
        { date: 'Jun 15, 2026', desc: 'Pro Plan — Monthly', amount: '$12.00' },
        { date: 'May 15, 2026', desc: 'Pro Plan — Monthly', amount: '$12.00' },
        { date: 'Apr 15, 2026', desc: 'Pro Plan — Monthly', amount: '$12.00' },
        { date: 'Mar 10, 2026', desc: 'Storage Add-on', amount: '$4.00' },
      ]&quot; :key=&quot;i&quot; class=&quot;flex items-center justify-between py-3&quot;>
        <div>
          <p class=&quot;text-body-medium text-on-surface&quot;>{{ item.desc }}</p>
          <p class=&quot;text-body-small text-on-surface-variant&quot;>{{ item.date }}</p>
        </div>
        <p class=&quot;text-body-medium font-medium text-on-surface&quot;>{{ item.amount }}</p>
      </div>
    </div>
  </MExpansionPanel>

  <MExpansionPanel title=&quot;Danger Zone&quot; icon=&quot;warning&quot; subtitle=&quot;Irreversible actions&quot; variant=&quot;elevated&quot;>
    <div class=&quot;flex flex-col gap-3&quot;>
      <p class=&quot;text-body-medium text-on-surface-variant&quot;>
        These actions are permanent and cannot be undone. Please proceed with caution.
      </p>
      <div class=&quot;flex gap-2&quot;>
        <MButton variant=&quot;tonal&quot; color=&quot;error&quot; icon=&quot;delete&quot;>Delete account</MButton>
        <MButton variant=&quot;text&quot; color=&quot;error&quot; icon=&quot;download&quot;>Export data</MButton>
      </div>
    </div>
  </MExpansionPanel>
</div>`"
      :script="`import { MExpansionPanel, MButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="w-full space-y-2">
        <MExpansionPanel title="Account Details" icon="person" subtitle="Personal information and preferences" variant="outlined">
          <div class="flex flex-col gap-4">
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-label-small text-on-surface-variant">Name</p>
                <p class="text-body-large text-on-surface">Fadel Chafworking</p>
              </div>
              <div>
                <p class="text-label-small text-on-surface-variant">Email</p>
                <p class="text-body-large text-on-surface">fadel@example.com</p>
              </div>
              <div>
                <p class="text-label-small text-on-surface-variant">Role</p>
                <p class="text-body-large text-on-surface">Administrator</p>
              </div>
              <div>
                <p class="text-label-small text-on-surface-variant">Joined</p>
                <p class="text-body-large text-on-surface">June 2024</p>
              </div>
            </div>
            <div class="flex gap-2">
              <MButton variant="tonal" icon="edit">Edit profile</MButton>
              <MButton variant="text" icon="logout" color="error">Sign out</MButton>
            </div>
          </div>
        </MExpansionPanel>

        <MExpansionPanel title="Billing History" icon="receipt_long" subtitle="Recent transactions" variant="filled">
          <div class="flex flex-col divide-y divide-outline-variant">
            <div v-for="(item, i) in [
              { date: 'Jun 15, 2026', desc: 'Pro Plan — Monthly', amount: '$12.00' },
              { date: 'May 15, 2026', desc: 'Pro Plan — Monthly', amount: '$12.00' },
              { date: 'Apr 15, 2026', desc: 'Pro Plan — Monthly', amount: '$12.00' },
              { date: 'Mar 10, 2026', desc: 'Storage Add-on', amount: '$4.00' },
            ]" :key="i" class="flex items-center justify-between py-3">
              <div>
                <p class="text-body-medium text-on-surface">{{ item.desc }}</p>
                <p class="text-body-small text-on-surface-variant">{{ item.date }}</p>
              </div>
              <p class="text-body-medium font-medium text-on-surface">{{ item.amount }}</p>
            </div>
          </div>
        </MExpansionPanel>

        <MExpansionPanel title="Danger Zone" icon="warning" subtitle="Irreversible actions" variant="elevated">
          <div class="flex flex-col gap-3">
            <p class="text-body-medium text-on-surface-variant">
              These actions are permanent and cannot be undone. Please proceed with caution.
            </p>
            <div class="flex gap-2">
              <MButton variant="tonal" color="error" icon="delete">Delete account</MButton>
              <MButton variant="text" color="error" icon="download">Export data</MButton>
            </div>
          </div>
        </MExpansionPanel>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom headers, rows with nothing inside, and lists"
      description="Header slots: a colored icon, a title with a highlighted part, a count before the chevron. The second row has nothing to open (expandable false): a plain row, not dimmed. The third opens onto an edge-to-edge list (flush)."
      :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-3&quot;>
  <MExpansionPanel>
    <template #leading>
      <span class=&quot;grid size-10 shrink-0 place-items-center rounded-full bg-tertiary-container text-on-tertiary-container&quot;><MIcon name=&quot;construction&quot; :size=&quot;22&quot; /></span>
    </template>
    <template #title>Obra <mark class=&quot;rounded bg-primary-container px-1 text-on-primary-container&quot;>Norte</mark></template>
    <template #subtitle>3 tasks due this week</template>
    <template #trailing><span class=&quot;rounded-full bg-error px-2 text-label-small text-on-error&quot;>3</span></template>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>Pour the slab, check the scaffolding, order the windows.</p>
  </MExpansionPanel>
  <MExpansionPanel title=&quot;Obra Sur&quot; subtitle=&quot;No tasks yet&quot; icon=&quot;construction&quot; :expandable=&quot;false&quot; />
  <MExpansionPanel title=&quot;Team&quot; icon=&quot;group&quot; flush>
    <MListItem v-for=&quot;p in ['Ana López', 'Bruno Díaz', 'Carla Ruiz']&quot; :key=&quot;p&quot; :title=&quot;p&quot; />
  </MExpansionPanel>
</div>`"
      :script="`import { MExpansionPanel, MIcon, MListItem } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex w-full max-w-xl flex-col gap-3">
        <MExpansionPanel>
          <template #leading>
            <span class="grid size-10 shrink-0 place-items-center rounded-full bg-tertiary-container text-on-tertiary-container"><MIcon name="construction" :size="22" /></span>
          </template>
          <template #title>Obra <mark class="rounded bg-primary-container px-1 text-on-primary-container">Norte</mark></template>
          <template #subtitle>3 tasks due this week</template>
          <template #trailing><span class="rounded-full bg-error px-2 text-label-small text-on-error">3</span></template>
          <p class="text-body-medium text-on-surface-variant">Pour the slab, check the scaffolding, order the windows.</p>
        </MExpansionPanel>
        <MExpansionPanel title="Obra Sur" subtitle="No tasks yet" icon="construction" :expandable="false" />
        <MExpansionPanel title="Team" icon="group" flush>
          <MListItem v-for="p in ['Ana López', 'Bruno Díaz', 'Carla Ruiz']" :key="p" :title="p" />
        </MExpansionPanel>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Everything custom: work orders"
      description="Every header slot at once. Search filters the orders and highlights the match in each title (#title); the status is a colored icon (#leading); client, due date and tags sit below (#subtitle); a progress ring follows the ticked tasks (#trailing). Each opens onto an edge-to-edge checklist (flush), one at a time (v-model), and an order with no tasks is a plain row (expandable false). Colors are yours too: each status tints its panel through class or style (bg-error-container/35 border-s-4 border-l-error, or any color: Paused is #7c4dff with color-mix), theme roles follow the palette and dark mode, and every tag has a color of its own."
      :code="`<MExpansionPanel
  v-for=&quot;o in shown&quot;
  :key=&quot;o.id&quot;
  :model-value=&quot;open === o.id&quot;
  :expandable=&quot;o.tasks.length > 0&quot;
  :class=&quot;STATUS[o.status].panel&quot;
  :style=&quot;STATUS[o.status].style&quot;
  flush
  @update:model-value=&quot;(v) => (open = v ? o.id : null)&quot;
>
  <template #leading>
    <span class=&quot;grid size-10 place-items-center rounded-full&quot; :class=&quot;STATUS[o.status].bubble&quot;><MIcon :name=&quot;STATUS[o.status].icon&quot; /></span>
  </template>
  <template #title>
    <template v-for=&quot;p in parts(o.name)&quot;><mark v-if=&quot;p.hit&quot;>{{ p.text }}</mark><template v-else>{{ p.text }}</template></template>
  </template>
  <template #subtitle>{{ o.client }} · {{ dueText(o) }} · <span v-for=&quot;t in o.tags&quot;>{{ t }}</span></template>
  <template #trailing>
    <MCircleProgressBar :value=&quot;progress(o)&quot; :size=&quot;40&quot; :thickness=&quot;3&quot; variant=&quot;circle&quot; :color=&quot;STATUS[o.status].ring&quot; />
  </template>

  <MListItem v-for=&quot;t in o.tasks&quot; :title=&quot;t.label&quot; trailing=&quot;checkbox&quot; v-model:trailing-value=&quot;t.done&quot; />
</MExpansionPanel>`"
      :script="`import { MCircleProgressBar, MExpansionPanel, MIcon, MListItem } from '@m3ui-vue/m3ui-vue'

// Condensed: the orders, the search (shown, parts()), STATUS colors, open, dueText() and progress()
// are in ExpansionPanelWorkOrders.vue in the docs repo`"
    >
      <ExpansionPanelWorkOrders />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="panelProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="panelEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="panelSlots" />

    <ComponentPager current="MExpansionPanel" />
  </div>
</template>
