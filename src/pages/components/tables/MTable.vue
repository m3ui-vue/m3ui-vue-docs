<script setup lang="ts">
import { ref } from 'vue'
import { MTable } from '@m3ui-vue/m3ui-vue'
import type { TableFetchParams } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'
import TableVariantDemo from '@/components/demos/TableVariantDemo.vue'
import TableMobileDemo from '@/components/demos/TableMobileDemo.vue'

const tableProps: PropDef[] = [
  { name: 'columns', type: 'TableColumn[]', description: 'Column definitions: { key, label, sortable?, width?, align?, priority? } (priority ranks the columns a compact mobileLayout keeps, lowest first)' },
  { name: 'rows', type: 'Record<string, any>[]', description: 'Table data rows' },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Show skeleton loading state' },
  { name: 'emptyText', type: 'string', description: 'Text when no rows (defaults to the locale string)' },
  { name: 'rowKey', type: 'string', default: "'id'", description: 'Unique key field in each row' },
  { name: 'selectable', type: 'boolean', default: 'false', description: 'Enable row selection with checkboxes (by default only the checkbox toggles a row; clicking the row itself still emits row-click)' },
  { name: 'checkboxes', type: "'always' | 'hover'", default: "'always'", description: "With selectable: 'hover' keeps the checkboxes out of the way when selection is a secondary action — a row's checkbox shows while the row is hovered or focused, and all of them once anything is selected. On touch screens, with no hover, they always show" },
  { name: 'selectOnRowClick', type: 'boolean', default: 'false', description: 'With selectable, clicking anywhere on a row toggles its selection instead of emitting row-click' },
  { name: 'modelValue', type: 'Record<string, any>[]', default: '[]', description: 'Selected rows (v-model)' },
  { name: 'perPage', type: 'number', default: '10', description: 'Rows per page' },
  { name: 'searchable', type: 'boolean', default: 'true', description: 'Show search input' },
  { name: 'serverSide', type: 'boolean', default: 'false', description: 'Emit fetch instead of filtering/sorting/paginating locally. Requires :total.' },
  { name: 'total', type: 'number', default: '0', description: 'Total rows (for server-side pagination)' },
  { name: 'page', type: 'number', default: '1', description: 'Current page (v-model via update:page)' },
  { name: 'searchPlaceholder', type: 'string', description: 'Placeholder for search input (defaults to the locale string)' },
  { name: 'selectedText', type: 'string', description: 'Text for the selected count badge: a template with {count} (plural blocks allowed, see formatMessage), or a bare word shown after the number (defaults to the locale string)' },
  { name: 'mobileLayout', type: "'table' | 'priority' | 'list'", default: "'table'", description: "How the table lays out once it's narrower than mobileBreakpoint (its own width): 'table' stays a table that scrolls sideways; 'priority' keeps the mobileColumns top-ranked columns and opens each row in place to show the rest and its actions (a tap on the row, or its chevron); 'list' turns the rows into an M3 list whose tap shows every field in a bottom sheet. With a rowClick listener a tap emits it instead, and only the chevron opens a row. A plus, not an M3 pattern" },
  { name: 'mobileBreakpoint', type: 'number', default: '600', description: "The table width (px) below which mobileLayout applies (M3's compact width class)" },
  { name: 'mobileColumns', type: 'number', default: '2', description: "How many of the ranked columns mobileLayout='priority' keeps in the table (the list always uses three)" },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look: 'standard' is the outlined table; 'expressive' draws the rows as segmented tiles (2dp apart, surface-container) whose corners morph on hover, press, focus and selection (4 → 8 → 16dp, large at the ends), with a tonal search field and a pill on the sorted column; 'expressive-contained' puts those tiles in a rounded surface-container frame. A plus: M3 has no data table spec, so this is built from the M3 Expressive list look" },
  { name: 'pagination', type: "boolean | 'auto'", default: 'true', description: "true pages the rows with a paginator in the footer; 'auto' hides the paginator while there's only one page; false shows every row, without paging or paginator. Once the table is narrower than mobileBreakpoint the paginator tightens up (no “Page 1 of 3” text)" },
]

const tableEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'Record<string, any>[]', description: 'Emitted when the selection changes — powers v-model' },
  { name: 'update:page', payload: 'number', description: 'Emitted when the page changes — powers v-model:page' },
  { name: 'row-click', payload: 'Record<string, any>', description: 'Emitted when a row is clicked (outside its checkbox and actions), unless selectOnRowClick is on' },
  { name: 'fetch', payload: 'TableFetchParams', description: 'Emitted instead of filtering locally when serverSide is true' },
]

const tableSlots: SlotDef[] = [
  { name: 'toolbar', description: 'Extra content in the toolbar next to the search input (filters, buttons, etc.)' },
  { name: 'empty', description: 'Custom empty-state content, replaces the default icon + text' },
  { name: 'cell-<key>', scope: '{ row, value, col }', description: 'Custom cell renderer for the column with that key' },
  { name: 'row-actions', scope: '{ row }', description: 'Per-row action buttons — rendering this slot adds a trailing actions column' },
]

const fetchParamsFields: PropDef[] = [
  { name: 'page', type: 'number', description: 'Current page number' },
  { name: 'perPage', type: 'number', description: 'Rows per page' },
  { name: 'search', type: 'string', description: 'Current search query (empty string if none)' },
  { name: 'sortKey', type: 'string', description: 'Column key being sorted (empty string if none)' },
  { name: 'sortDir', type: "'asc' | 'desc' | ''", description: 'Sort direction (empty string if no sort active)' },
]

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]

const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]

/* ── Server-side demo ──────────────────────────────────────────────── */
const allUsers = Array.from({ length: 53 }, (_, i) => ({
  id: i + 1,
  name: ['Alice', 'Bob', 'Carol', 'David', 'Eva', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack'][i % 10] + ' ' + ['Johnson', 'Smith', 'White', 'Brown', 'Martinez', 'Lee', 'Kim', 'Davis', 'Wilson', 'Moore'][i % 10],
  email: `user${i + 1}@example.com`,
  role: ['Admin', 'Editor', 'Viewer'][i % 3]!,
}))

const selectedRows = ref<Record<string, any>[]>([])
const hoverSelected = ref<Record<string, any>[]>([])
const rowSelectedRows = ref<Record<string, any>[]>([])
const lastClickedRow = ref('')

const serverRows = ref<Record<string, any>[]>([])
const serverTotal = ref(0)
const serverPage = ref(1)
const serverLoading = ref(false)

function onFetch(params: TableFetchParams) {
  serverLoading.value = true
  setTimeout(() => {
    let filtered = allUsers
    if (params.search) {
      const q = params.search.toLowerCase()
      filtered = filtered.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    }
    if (params.sortKey && params.sortDir) {
      const key = params.sortKey as keyof typeof allUsers[0]
      const dir = params.sortDir === 'asc' ? 1 : -1
      filtered = [...filtered].sort((a, b) => String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }) * dir)
    }
    serverTotal.value = filtered.length
    const start = (params.page - 1) * params.perPage
    serverRows.value = filtered.slice(start, start + params.perPage)
    serverPage.value = params.page
    serverLoading.value = false
  }, 500)
}

/* ── Row actions demo ────────────────────────────────────────────────── */
const actionLog = ref<string[]>([])
function logAction(action: string, row: Record<string, any>) {
  actionLog.value = [`${action}: ${row.name}`, ...actionLog.value].slice(0, 3)
}
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTable</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A simple, general-purpose data table — sortable columns, built-in search, pagination, and optional row
        selection, with an escape hatch to delegate all three to your backend via serverSide.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Basic Table"
      description="A simple table with sortable columns and sample data."
      :code="`<div class=&quot;w-full&quot;>
  <MTable :columns=&quot;columns&quot; :rows=&quot;rows&quot; :searchable=&quot;false&quot; />
</div>`"
      :script="`import { MTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]`"
    >
      <div class="w-full">
        <MTable :columns="columns" :rows="rows" :searchable="false" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot; draws the rows as segmented tiles whose corners morph on hover, press, focus and selection; variant=&quot;expressive-contained&quot; puts them in a tonal frame. Not an M3 spec look (M3 has no data table): built from the M3 Expressive list vocabulary. Switch between the three here."
      :code="`<MTable
  variant=&quot;expressive&quot;
  :columns=&quot;columns&quot;
  :rows=&quot;rows&quot;
  v-model=&quot;selected&quot;
  selectable
  @row-click=&quot;open&quot;
/>`"
    >
      <TableVariantDemo component="table" />
    </ComponentDemo>

    <ComponentDemo
      title="Sortable Columns"
      description="Click column headers to sort ascending or descending."
      :code="`<div class=&quot;w-full&quot;>
  <MTable
    :columns=&quot;[
      { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
      { key: 'name', label: 'Name', sortable: true },
      { key: 'email', label: 'Email', sortable: true },
      { key: 'role', label: 'Role', sortable: true },
    ]&quot;
    :rows=&quot;rows&quot;
    :searchable=&quot;false&quot;
  />
</div>`"
      :script="`import { MTable } from '@m3ui-vue/m3ui-vue'

const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]`"
    >
      <div class="w-full">
        <MTable
          :columns="[
            { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
            { key: 'name', label: 'Name', sortable: true },
            { key: 'email', label: 'Email', sortable: true },
            { key: 'role', label: 'Role', sortable: true },
          ]"
          :rows="rows"
          :searchable="false"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With Search & Pagination"
      description="Built-in search filtering and paginated results."
      :code="`<div class=&quot;w-full&quot;>
  <MTable
    :columns=&quot;columns&quot;
    :rows=&quot;rows&quot;
    :searchable=&quot;true&quot;
    :per-page=&quot;5&quot;
  />
</div>`"
      :script="`import { MTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]`"
    >
      <div class="w-full">
        <MTable
          :columns="columns"
          :rows="rows"
          :searchable="true"
          :per-page="5"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Row Actions"
      description="Use the row-actions slot to render per-row buttons — this automatically adds a trailing actions column."
      :code="`<div class=&quot;w-full space-y-3&quot;>
  <MTable :columns=&quot;columns.slice(0, 4)&quot; :rows=&quot;rows.slice(0, 4)&quot; :searchable=&quot;false&quot;>
    <template #row-actions=&quot;{ row }&quot;>
      <div class=&quot;flex justify-end gap-1&quot;>
        <button
          type=&quot;button&quot;
          class=&quot;cursor-pointer rounded-full px-2 py-1 text-label-small text-primary transition-colors hover:bg-primary/8&quot;
          @click=&quot;logAction('Edited', row)&quot;
        >
          Edit
        </button>
        <button
          type=&quot;button&quot;
          class=&quot;cursor-pointer rounded-full px-2 py-1 text-label-small text-error transition-colors hover:bg-error/8&quot;
          @click=&quot;logAction('Deleted', row)&quot;
        >
          Delete
        </button>
      </div>
    </template>
  </MTable>
  <p v-if=&quot;actionLog.length&quot; class=&quot;text-body-small text-on-surface-variant&quot;>
    Last actions: {{ actionLog.join(' · ') }}
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]
const actionLog = ref<string[]>([])
function logAction(action: string, row: Record<string, any>) {
  actionLog.value = [\`\${action}: \${row.name}\`, ...actionLog.value].slice(0, 3)
}`"
    >
      <div class="w-full space-y-3">
        <MTable :columns="columns.slice(0, 4)" :rows="rows.slice(0, 4)" :searchable="false">
          <template #row-actions="{ row }">
            <div class="flex justify-end gap-1">
              <button
                type="button"
                class="cursor-pointer rounded-full px-2 py-1 text-label-small text-primary transition-colors hover:bg-primary/8"
                @click="logAction('Edited', row)"
              >
                Edit
              </button>
              <button
                type="button"
                class="cursor-pointer rounded-full px-2 py-1 text-label-small text-error transition-colors hover:bg-error/8"
                @click="logAction('Deleted', row)"
              >
                Delete
              </button>
            </div>
          </template>
        </MTable>
        <p v-if="actionLog.length" class="text-body-small text-on-surface-variant">
          Last actions: {{ actionLog.join(' · ') }}
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Row Selection"
      description="Enable selectable to add checkboxes and drive selection via v-model. Only the checkbox toggles a row; clicking the row itself still emits row-click."
      :code="`<div class=&quot;w-full space-y-3&quot;>
  <MTable
    v-model=&quot;selected&quot;
    :columns=&quot;columns.slice(0, 4)&quot;
    :rows=&quot;rows.slice(0, 5)&quot;
    :selectable=&quot;true&quot;
    :searchable=&quot;false&quot;
  />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    Selected: {{ selected.length }} row(s)
    <span v-if=&quot;selected.length > 0&quot;>— {{ selected.map(r => r.name).join(', ') }}</span>
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]
const selected = ref<Record<string, any>[]>([])`"
    >
      <div class="w-full space-y-3">
        <MTable
          v-model="selectedRows"
          :columns="columns.slice(0, 4)"
          :rows="rows.slice(0, 5)"
          :selectable="true"
          :searchable="false"
        />
        <p class="text-body-medium text-on-surface-variant">
          Selected: {{ selectedRows.length }} row(s)
          <span v-if="selectedRows.length > 0">— {{ selectedRows.map(r => r.name).join(', ') }}</span>
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Checkboxes on hover"
      description="When selecting is a secondary action, checkboxes=&quot;hover&quot; keeps them out of the way: hover a row (or tab to it) to see its checkbox. Once a row is checked, every checkbox shows. On a touch screen they always show."
      :code="`<MTable
  v-model=&quot;selected&quot;
  :columns=&quot;columns.slice(0, 4)&quot;
  :rows=&quot;rows.slice(0, 5)&quot;
  selectable
  checkboxes=&quot;hover&quot;
  :searchable=&quot;false&quot;
  class=&quot;w-full&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]
const selected = ref<Record<string, any>[]>([])`"
    >
      <MTable
        v-model="hoverSelected"
        :columns="columns.slice(0, 4)"
        :rows="rows.slice(0, 5)"
        selectable
        checkboxes="hover"
        :searchable="false"
        class="w-full"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Select on Row Click"
      description="With select-on-row-click, clicking anywhere on a row toggles its selection, not just the checkbox. row-click is not emitted in this mode."
      :code="`<div class=&quot;w-full space-y-3&quot;>
  <MTable
    v-model=&quot;selected&quot;
    :columns=&quot;columns.slice(0, 4)&quot;
    :rows=&quot;rows.slice(0, 5)&quot;
    :selectable=&quot;true&quot;
    :select-on-row-click=&quot;true&quot;
    :searchable=&quot;false&quot;
  />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    Selected: {{ selected.length }} row(s)
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]
const selected = ref<Record<string, any>[]>([])`"
    >
      <div class="w-full space-y-3">
        <MTable
          v-model="rowSelectedRows"
          :columns="columns.slice(0, 4)"
          :rows="rows.slice(0, 5)"
          :selectable="true"
          :select-on-row-click="true"
          :searchable="false"
        />
        <p class="text-body-medium text-on-surface-variant">
          Selected: {{ rowSelectedRows.length }} row(s)
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Row Click"
      description="Clicking a row emits row-click with that row, also when selectable is on (selection then only happens through the checkbox, unless selectOnRowClick is set)."
      :code="`<div class=&quot;w-full space-y-3&quot;>
  <MTable :columns=&quot;columns.slice(0, 4)&quot; :rows=&quot;rows.slice(0, 5)&quot; :searchable=&quot;false&quot; @row-click=&quot;lastClickedRow = $event.name&quot; />
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    Last clicked: <strong v-if=&quot;lastClickedRow&quot; class=&quot;text-on-surface&quot;>{{ lastClickedRow }}</strong>
    <span v-else class=&quot;text-outline&quot;>none yet</span>
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MTable } from '@m3ui-vue/m3ui-vue'

const columns = [
  { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'role', label: 'Role', sortable: true },
  { key: 'status', label: 'Status' },
]
const rows = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Carol White', email: 'carol@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Editor', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Admin', status: 'Active' },
  { id: 6, name: 'Frank Lee', email: 'frank@example.com', role: 'Viewer', status: 'Inactive' },
  { id: 7, name: 'Grace Kim', email: 'grace@example.com', role: 'Editor', status: 'Active' },
  { id: 8, name: 'Henry Davis', email: 'henry@example.com', role: 'Viewer', status: 'Active' },
]
const lastClickedRow = ref('')`"
    >
      <div class="w-full space-y-3">
        <MTable :columns="columns.slice(0, 4)" :rows="rows.slice(0, 5)" :searchable="false" @row-click="lastClickedRow = $event.name" />
        <p class="text-body-medium text-on-surface-variant">
          Last clicked: <strong v-if="lastClickedRow" class="text-on-surface">{{ lastClickedRow }}</strong>
          <span v-else class="text-outline">none yet</span>
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Server-Side (Remote Data)"
      description="Set serverSide to delegate search, sort, and pagination to your backend. The table emits a fetch event with the current params — you handle the API call."
      :code="`<div class=&quot;w-full&quot;>
  <MTable
    :columns=&quot;[
      { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
      { key: 'name', label: 'Name', sortable: true },
      { key: 'email', label: 'Email', sortable: true },
      { key: 'role', label: 'Role', sortable: true },
    ]&quot;
    :rows=&quot;rows&quot;
    :loading=&quot;loading&quot;
    :server-side=&quot;true&quot;
    :total=&quot;total&quot;
    :page=&quot;page&quot;
    :per-page=&quot;5&quot;
    @fetch=&quot;onFetch&quot;
    @update:page=&quot;page = $event&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MTable, type TableFetchParams } from '@m3ui-vue/m3ui-vue'

const allUsers = Array.from({ length: 53 }, (_, i) => ({
  id: i + 1,
  name: ['Alice', 'Bob', 'Carol', 'David', 'Eva', 'Frank', 'Grace', 'Henry', 'Ivy', 'Jack'][i % 10] + ' ' + ['Johnson', 'Smith', 'White', 'Brown', 'Martinez', 'Lee', 'Kim', 'Davis', 'Wilson', 'Moore'][i % 10],
  email: \`user\${i + 1}@example.com\`,
  role: ['Admin', 'Editor', 'Viewer'][i % 3]!,
}))
const rows = ref<Record<string, any>[]>([])
const total = ref(0)
const page = ref(1)
const loading = ref(false)
function onFetch(params: TableFetchParams) {
  loading.value = true
  setTimeout(() => {
    let filtered = allUsers
    if (params.search) {
      const q = params.search.toLowerCase()
      filtered = filtered.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
    }
    if (params.sortKey &amp;&amp; params.sortDir) {
      const key = params.sortKey as keyof typeof allUsers[0]
      const dir = params.sortDir === 'asc' ? 1 : -1
      filtered = [...filtered].sort((a, b) => String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true }) * dir)
    }
    total.value = filtered.length
    const start = (params.page - 1) * params.perPage
    rows.value = filtered.slice(start, start + params.perPage)
    page.value = params.page
    loading.value = false
  }, 500)
}`"
    >
      <div class="w-full">
        <MTable
          :columns="[
            { key: 'id', label: 'ID', sortable: true, width: 'w-16' },
            { key: 'name', label: 'Name', sortable: true },
            { key: 'email', label: 'Email', sortable: true },
            { key: 'role', label: 'Role', sortable: true },
          ]"
          :rows="serverRows"
          :loading="serverLoading"
          :server-side="true"
          :total="serverTotal"
          :page="serverPage"
          :per-page="5"
          @fetch="onFetch"
          @update:page="serverPage = $event"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="On phones (mobileLayout)"
      description="Once the table is narrower than 600px (its own width, so a narrow column counts too), mobileLayout changes its layout. priority keeps the columns ranked with priority and a tap opens each row in place with the rest of its fields and its actions; list turns the rows into an M3 list (the top three columns as headline, supporting and trailing text) whose tap shows every field in a bottom sheet. Drag the frame's corner or pick a preset to see it switch. Not an M3 pattern: a plus built from M3 lists and sheets."
      :code="`<MTable
  :columns=&quot;columns&quot;
  :rows=&quot;rows&quot;
  mobile-layout=&quot;priority&quot;
  selectable
>
  <template #row-actions>
    <MIconButton icon=&quot;edit&quot; label=&quot;Edit&quot; />
    <MIconButton icon=&quot;delete&quot; label=&quot;Delete&quot; />
  </template>
</MTable>`"
      :script="`import { MTable, MIconButton } from '@m3ui-vue/m3ui-vue'

// priority ranks the columns a compact layout keeps (lowest first)
const columns = [
  { key: 'name', label: 'Name', sortable: true, priority: 1 },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role', priority: 2 },
  { key: 'status', label: 'Status', priority: 3 },
  { key: 'city', label: 'City' },
]`"
    >
      <TableMobileDemo component="table" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="tableProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="tableEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="tableSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">TableFetchParams</h3>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      Object emitted by the <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">@fetch</code> event when <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">serverSide</code> is enabled.
    </p>
    <PropsTable :props="fetchParamsFields" />

    <ComponentPager current="MTable" />
  </div>
</template>
