<script setup lang="ts">
// The table family's expressive variants side by side with the standard look: a segmented button picks the variant,
// and the same data shows in the chosen table (selectable and clickable where the table supports it, so the corner
// morph on hover, press and selection can be tried).
import { ref } from 'vue'
import { MTable, MDataTable, MVirtualTable, MTreeTable, MSegmentedButton, MAvatar, MChip, MButton, MProgressBar, useToast } from '@m3ui-vue/m3ui-vue'
import type { TableVariant } from '@m3ui-vue/m3ui-vue'

const props = defineProps<{ component: 'table' | 'data' | 'virtual' | 'tree' }>()

const variant = ref<TableVariant>('expressive')
const variants = [
  { value: 'standard', label: 'Standard' },
  { value: 'expressive', label: 'Expressive' },
  { value: 'expressive-contained', label: 'Contained' },
]

const columns = [
  { key: 'name', label: 'Name', sortable: true, priority: 1 },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true, priority: 2 },
  { key: 'status', label: 'Status', priority: 3 },
]
// The extra fields only show in MDataTable's expanded rows
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active', team: 'Platform', city: 'Lisbon', joined: 'Mar 2021', lastActive: '5 min ago', projects: 14, storage: 72, skills: ['Kubernetes', 'Go', 'Security'] },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active', team: 'Content', city: 'Toronto', joined: 'Aug 2022', lastActive: '1 h ago', projects: 6, storage: 38, skills: ['Copywriting', 'SEO'] },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive', team: 'Finance', city: 'Dublin', joined: 'Jan 2020', lastActive: '3 weeks ago', projects: 2, storage: 12, skills: ['Forecasting', 'Excel'] },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active', team: 'Design', city: 'Austin', joined: 'Jun 2023', lastActive: 'Yesterday', projects: 9, storage: 91, skills: ['Figma', 'Motion', 'Prototyping'] },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active', team: 'Platform', city: 'Madrid', joined: 'Nov 2019', lastActive: 'Just now', projects: 21, storage: 55, skills: ['Rust', 'Databases', 'On-call'] },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive', team: 'Sales', city: 'Seoul', joined: 'Feb 2024', lastActive: '2 months ago', projects: 1, storage: 4, skills: ['Negotiation'] },
]
const toast = useToast()
const selected = ref([rows[1]!])
const clicked = ref('')

const many = Array.from({ length: 2000 }, (_, i) => ({ id: i + 1, name: `User ${i + 1}`, email: `user${i + 1}@example.com`, role: ['Admin', 'Editor', 'Viewer'][i % 3] }))

const treeColumns = [
  { key: 'name', label: 'Name' },
  { key: 'size', label: 'Size', align: 'right' as const },
  { key: 'modified', label: 'Modified' },
]
const tree = [
  { id: 'src', name: 'src', size: '—', modified: 'Today', children: [
    { id: 'c', name: 'components', size: '—', modified: 'Today', children: [
      { id: 'b', name: 'MButton.vue', size: '12 KB', modified: 'Today' },
      { id: 't', name: 'MTable.vue', size: '18 KB', modified: 'Yesterday' },
    ] },
    { id: 'i', name: 'index.ts', size: '9 KB', modified: 'Today' },
  ] },
  { id: 'p', name: 'package.json', size: '4 KB', modified: 'Last week' },
]
void props
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <MSegmentedButton v-model="variant" :options="variants" />
      <span v-if="clicked" class="text-body-medium text-on-surface-variant">Clicked: {{ clicked }}</span>
    </div>

    <MTable
      v-if="component === 'table'"
      v-model="selected"
      :variant="variant"
      :columns="columns"
      :rows="rows"
      selectable
      :per-page="5"
      @row-click="clicked = $event.name"
    />

    <MDataTable
      v-else-if="component === 'data'"
      v-model="selected"
      :variant="variant"
      :columns="columns"
      :rows="rows"
      selectable
      expandable
      striped
      :per-page="5"
      @row-click="clicked = $event.name"
    >
      <template #row-expand="{ row }">
        <div class="@container">
        <div class="grid gap-x-8 gap-y-5 py-1 @2xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] @lg:grid-cols-2">
          <!-- Who -->
          <div class="flex min-w-0 items-start gap-4">
            <MAvatar :name="row.name" :size="48" />
            <div class="min-w-0">
              <p class="truncate text-title-medium">{{ row.name }}</p>
              <p class="truncate text-body-medium opacity-80">{{ row.team }} team · {{ row.city }}</p>
              <div class="mt-2 flex flex-wrap gap-1.5">
                <MChip v-for="s in row.skills" :key="s" type="assist">{{ s }}</MChip>
              </div>
            </div>
          </div>
          <!-- Numbers -->
          <dl class="grid grid-cols-3 gap-3 self-start whitespace-nowrap">
            <div>
              <dt class="text-label-medium opacity-80">Projects</dt>
              <dd class="text-title-large tabular-nums">{{ row.projects }}</dd>
            </div>
            <div>
              <dt class="text-label-medium opacity-80">Joined</dt>
              <dd class="text-body-medium leading-8">{{ row.joined }}</dd>
            </div>
            <div>
              <dt class="text-label-medium opacity-80">Last seen</dt>
              <dd class="text-body-medium leading-8">{{ row.lastActive }}</dd>
            </div>
          </dl>
          <!-- Storage + actions -->
          <div class="flex flex-col gap-3">
            <div>
              <div class="mb-1.5 flex justify-between text-label-medium">
                <span class="opacity-80">Storage</span>
                <span class="tabular-nums">{{ row.storage }}% of 50 GB</span>
              </div>
              <MProgressBar :value="row.storage" :color="row.storage > 85 ? 'error' : 'primary'" label="Storage used" hide-label />
            </div>
            <div class="flex flex-wrap gap-2">
              <MButton variant="tonal" icon="mail" @click="toast.info(`Message to ${row.name}`)">Message</MButton>
              <MButton variant="text" icon="person" @click="toast.info(`${row.name}'s profile`)">Profile</MButton>
            </div>
          </div>
        </div>
        </div>
      </template>
    </MDataTable>

    <MVirtualTable
      v-else-if="component === 'virtual'"
      :variant="variant"
      :columns="columns.slice(0, 3)"
      :rows="many"
      :row-height="48"
      max-height="320px"
      @row-click="clicked = $event.name"
    />

    <MTreeTable
      v-else
      :variant="variant"
      :columns="treeColumns"
      :rows="tree"
      default-expanded
      @row-click="clicked = $event.name"
    />
  </div>
</template>
