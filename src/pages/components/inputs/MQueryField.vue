<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  MButton, MCard, MEmptyState, MFilterBuilder, MIconButton, MList, MListItem, MQueryField,
  filterBySearchQuery, filterRows, searchQueryToFilter, searchQueryToFilterFields,
} from '@m3ui-vue/m3ui-vue'
import type { FilterGroup, SearchQuery, SearchQueryField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const day = 86400000
const ago = (days: number) => new Date(Date.now() - days * day - 3600000)

// First demo: an issue list
const issueFields: SearchQueryField[] = [
  { key: 'status', label: 'Status', icon: 'adjust', type: 'enum', options: [{ value: 'open', label: 'Open', color: 'success' }, { value: 'closed', label: 'Closed', color: 'tertiary' }] },
  { key: 'author', label: 'Author', icon: 'person', aliases: ['from'], type: 'text', options: ['ana', 'bruno', 'carla'] },
  { key: 'label', label: 'Label', icon: 'label', options: ['bug', 'docs', 'design', 'performance'] },
  { key: 'comments', label: 'Comments', icon: 'chat_bubble', type: 'number' },
  { key: 'created', label: 'Created', icon: 'calendar_today', type: 'date' },
]
const issues = [
  { id: 128, title: 'Crash when saving an empty form', status: 'open', author: 'ana', label: ['bug'], comments: 12, created: ago(1) },
  { id: 127, title: 'Explain color roles with pictures', status: 'open', author: 'carla', label: ['docs', 'design'], comments: 3, created: ago(3) },
  { id: 121, title: 'Long tables scroll slowly', status: 'open', author: 'bruno', label: ['performance'], comments: 8, created: ago(12) },
  { id: 119, title: 'Focus ring cut off in dialogs', status: 'closed', author: 'ana', label: ['bug', 'design'], comments: 5, created: ago(25) },
  { id: 104, title: 'Typo on the setup page', status: 'closed', author: 'bruno', label: ['docs'], comments: 0, created: ago(70) },
]
const issueQuery = ref('status:open -label:docs')
const when = (d: Date) => d.toLocaleDateString('en', { month: 'short', day: 'numeric' })
const shownIssues = computed(() => filterBySearchQuery(issues, issueQuery.value, issueFields))

// Second demo: a mailbox with chips, recent and saved searches
const mailFields: SearchQueryField[] = [
  { key: 'from', label: 'From', icon: 'person', type: 'text', options: ['Ana López', 'Billing', 'Carla Ruiz'] },
  { key: 'has', label: 'Has', icon: 'attach_file', options: [{ value: 'attachment', label: 'An attachment', icon: 'attach_file' }, { value: 'link', label: 'A link', icon: 'link' }] },
  { key: 'unread', label: 'Unread', icon: 'mark_email_unread', type: 'boolean', negatable: false },
  { key: 'date', label: 'Date', icon: 'calendar_today', type: 'date' },
]
const mailQuery = ref('from:"Ana López" has:attachment')
const recent = ref(['from:Billing date:>=-30d', 'invoice'])
const saved = [{ label: 'Unread this week', query: 'unread:true date:>=-7d', icon: 'mark_email_unread' }]
const lastSearch = ref('')

// Third demo: values from a (pretend) server
const directory = ['ana.lopez', 'andres.gil', 'bruno.diaz', 'carla.ruiz', 'diego.pena', 'mariana.paz', 'martin.sosa']
const remoteFields: SearchQueryField[] = [
  {
    key: 'assignee',
    label: 'Assignee',
    description: 'Looked up in the directory',
    icon: 'badge',
    async loadOptions(search, signal) {
      await new Promise((r) => setTimeout(r, 500))
      if (signal.aborted) return []
      return directory.filter((p) => p.includes(search.toLowerCase())).map((p) => ({ value: p, icon: 'person' }))
    },
  },
]
const remoteQuery = ref('')

// Fourth demo: from text to conditions
const products = [
  { name: 'Desk lamp', category: 'home', price: 39, stock: true },
  { name: 'Running shoes', category: 'sports', price: 120, stock: true },
  { name: 'Yoga mat', category: 'sports', price: 25, stock: false },
  { name: 'Coffee grinder', category: 'kitchen', price: 64, stock: true },
]
const productFields: SearchQueryField[] = [
  { key: 'category', label: 'Category', icon: 'category', options: ['home', 'sports', 'kitchen'] },
  { key: 'price', label: 'Price', icon: 'sell', type: 'number' },
  { key: 'stock', label: 'In stock', icon: 'inventory_2', type: 'boolean' },
]
const productQuery = ref('category:home,sports price:<100')
const builderFields = searchQueryToFilterFields(productFields)
const filter = ref<FilterGroup>(searchQueryToFilter(productQuery.value, productFields))
const shownProducts = computed(() => filterRows(products, filter.value, builderFields))

// Fifth demo: what can't be read
const brokenQuery = ref('stauts:open comments:many created:2026-02-30 label:bug')
const parsed = ref<SearchQuery>()

const fieldProps: PropDef[] = [
  { name: 'modelValue', type: 'string', default: "''", description: 'The query\'s text (v-model).' },
  { name: 'fields', type: 'SearchQueryField[]', description: 'The fields that can be searched by: { key, label?, type?, options?, loadOptions?, operators?, multiple?, negatable?, aliases?, icon?, description?, validate?, accessor? }.' },
  { name: 'query', type: 'SearchQuery', description: 'What the text means (v-model:query): items in order, filters, terms, and valid. Written by the field, never read.' },
  { name: 'chips', type: 'boolean', default: 'false', description: 'Finished filters become chips in front of the text, that can be edited and removed. The field grows as they wrap.' },
  { name: 'suggest', type: 'boolean', default: 'true', description: 'Suggest fields, operators and values at the caret.' },
  { name: 'openOnFocus', type: 'boolean', default: 'true', description: 'Open the list as the field is focused, while it\'s empty.' },
  { name: 'suggestValues', type: 'boolean', default: 'true', description: 'Suggest whole filters for a free word: ope offers status:open.' },
  { name: 'maxSuggestions', type: 'number', default: '50', description: 'The most values listed at once.' },
  { name: 'debounce', type: 'number', default: '200', description: 'How long to wait (ms) after the last key before calling a field\'s loadOptions.' },
  { name: 'recent', type: 'string[]', description: 'The last searches run, newest first (v-model:recent). Leave it out for none; keep it in localStorage to remember them.' },
  { name: 'maxRecent', type: 'number', default: '5', description: 'How many recent searches are kept.' },
  { name: 'saved', type: 'SavedQuery[]', description: 'Searches the user kept, listed while the field is empty: { label, query, icon? }.' },
  { name: 'showProblems', type: 'boolean', default: 'true', description: 'Shows an icon at the end when part of the query can\'t be read: its tooltip says why, clicking it goes there.' },
  { name: 'placeholder', type: 'string', description: 'Placeholder. Defaults to the locale\'s search text.' },
  { name: 'label', type: 'string', description: 'Accessible name. Defaults to the placeholder.' },
  { name: 'icon', type: 'string', default: "'search'", description: 'Leading icon, a Material Symbol. Set to \'\' for none.' },
  { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'lg'", description: 'Height: 40, 48 or 56px.' },
  { name: 'clearable', type: 'boolean', default: 'true', description: 'Shows a clear button while there\'s text.' },
  { name: 'clearOnEscape', type: 'boolean', default: 'true', description: 'Escape empties the field, once the list is closed.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'The query can be read, selected and copied, but not changed.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field.' },
]
const fieldEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string', description: 'The text, on every change.' },
  { name: 'update:query', payload: 'SearchQuery', description: 'What the text means, when that changes and once mounted.' },
  { name: 'update:recent', payload: 'string[]', description: 'The recent searches, with the one just run on top.' },
  { name: 'search', payload: '(text: string, query: SearchQuery)', description: 'Enter was pressed, or a recent or saved search picked.' },
  { name: 'clear', description: 'The clear button (or Escape) emptied the field.' },
]
const fieldSlots: SlotDef[] = [
  { name: 'leading', description: 'Replaces the search icon.' },
  { name: 'trailing', description: 'Extra content after the clear button: a filter menu, a save button.' },
  { name: 'suggestion', scope: '{ suggestion, active }', description: 'One entry of the list, instead of its icon, label and description.' },
]
const helpers: PropDef[] = [
  { name: 'parseSearchQuery(text, fields?)', type: 'SearchQuery', description: 'Reads a query. Each filter has its field, operator, typed values, whether it\'s excluded, its place in the text, and an error when it can\'t be read.' },
  { name: 'filterBySearchQuery(items, query, fields, options?)', type: 'T[]', description: 'The items that match. options.text says where free words are looked for (every text property by default).' },
  { name: 'matchSearchQuery(item, query, fields, options?)', type: 'boolean', description: 'Whether one item matches.' },
  { name: 'stringifySearchQuery(items)', type: 'string', description: 'Writes a query from parsed items or plain objects, quoting what needs it: { field: \'author\', values: [\'Ana López\'] }.' },
  { name: 'searchQueryToFilter(query, fields, options?)', type: 'FilterGroup', description: 'The query as MFilterBuilder\'s model. options.textField is the field that free words search.' },
  { name: 'searchQueryToFilterFields(fields)', type: 'FilterField[]', description: 'The same fields for an MFilterBuilder.' },
]
const syntax = [
  ['crash save', 'Both words, anywhere'],
  ['"exact words"', 'The phrase as it is'],
  ['status:open', 'A field with a value'],
  ['label:bug,docs', 'Any of the values'],
  ['-label:docs   -draft', 'Not that filter, not that word'],
  ['author:"Ana López"', 'Quotes keep spaces together'],
  ['author:=ana', 'Exactly that text, not just containing it'],
  ['comments:>5   comments:5..10', 'Comparisons and ranges, of numbers and dates'],
  ['created:2026-03   created:>=-7d', 'A whole month or year, or days (d), weeks (w), months (m) and years (y) from today'],
  ['label:*', 'Has any value'],
]
const keys = [
  ['Down / Up', 'Open the list and move through it'],
  ['Enter', 'Pick the chosen suggestion, or run the search when none is'],
  ['Tab', 'Pick the chosen suggestion'],
  ['Ctrl + Space', 'Open the suggestions at the caret'],
  ['Escape', 'Close the list, then empty the field'],
  ['Backspace at the start', 'With chips: turn the last chip back into text'],
  ['Left at the start', 'With chips: go to the chips. There, Enter edits one and Delete removes it'],
]

const issuesCode = `<div class="flex w-full flex-col gap-3">
  <MQueryField v-model="issueQuery" :fields="issueFields" placeholder="Search issues" />
  <MCard variant="outlined">
    <MList v-if="shownIssues.length">
      <MListItem
        v-for="i in shownIssues"
        :key="i.id"
        :title="i.title"
        :icon="i.status === 'open' ? 'adjust' : 'check_circle'"
        :subtitle="\`#\${i.id} by \${i.author}, \${when(i.created)}\`"
        :description="\`\${i.label.join(', ')} · \${i.comments} comments\`"
      />
    </MList>
    <MEmptyState v-else icon="search_off" title="No issues match" />
  </MCard>
</div>`
const issuesScript = `import { computed, ref } from 'vue'
import { MCard, MEmptyState, MList, MListItem, MQueryField, filterBySearchQuery } from '@m3ui-vue/m3ui-vue'
import type { SearchQueryField } from '@m3ui-vue/m3ui-vue'

const issueFields: SearchQueryField[] = [
  { key: 'status', label: 'Status', icon: 'adjust', type: 'enum', options: [
    { value: 'open', label: 'Open', color: 'success' },
    { value: 'closed', label: 'Closed', color: 'tertiary' },
  ] },
  // Suggested values, but any other can be typed: it's a text field
  { key: 'author', label: 'Author', icon: 'person', aliases: ['from'], type: 'text', options: ['ana', 'bruno', 'carla'] },
  { key: 'label', label: 'Label', icon: 'label', options: ['bug', 'docs', 'design', 'performance'] },
  { key: 'comments', label: 'Comments', icon: 'chat_bubble', type: 'number' },
  { key: 'created', label: 'Created', icon: 'calendar_today', type: 'date' },
]
const issueQuery = ref('status:open -label:docs')
const when = (d: Date) => d.toLocaleDateString('en', { month: 'short', day: 'numeric' })
const shownIssues = computed(() => filterBySearchQuery(issues, issueQuery.value, issueFields))`

const mailCode = `<div class="flex w-full flex-col gap-3">
  <MQueryField
    v-model="mailQuery"
    v-model:recent="recent"
    :fields="mailFields"
    :saved="saved"
    chips
    placeholder="Search mail"
    @search="(text) => (lastSearch = text)"
  >
    <template #trailing>
      <MIconButton icon="tune" label="Search options" />
    </template>
  </MQueryField>
  <p class="text-body-medium text-on-surface-variant">Last search: {{ lastSearch || 'none yet' }}</p>
</div>`
const mailScript = `import { ref } from 'vue'
import { MIconButton, MQueryField } from '@m3ui-vue/m3ui-vue'
import type { SearchQueryField } from '@m3ui-vue/m3ui-vue'

const mailFields: SearchQueryField[] = [
  { key: 'from', label: 'From', icon: 'person', type: 'text', options: ['Ana López', 'Billing', 'Carla Ruiz'] },
  { key: 'has', label: 'Has', icon: 'attach_file', options: [
    { value: 'attachment', label: 'An attachment', icon: 'attach_file' },
    { value: 'link', label: 'A link', icon: 'link' },
  ] },
  { key: 'unread', label: 'Unread', icon: 'mark_email_unread', type: 'boolean', negatable: false },
  { key: 'date', label: 'Date', icon: 'calendar_today', type: 'date' },
]
const mailQuery = ref('from:"Ana López" has:attachment')
const recent = ref(['from:Billing date:>=-30d', 'invoice'])
const saved = [{ label: 'Unread this week', query: 'unread:true date:>=-7d', icon: 'mark_email_unread' }]
const lastSearch = ref('')`

const remoteCode = `<MQueryField v-model="remoteQuery" :fields="remoteFields" size="md" placeholder="Try assignee:mar" class="w-full max-w-md" />`
const remoteScript = `import { ref } from 'vue'
import { MQueryField } from '@m3ui-vue/m3ui-vue'
import type { SearchQueryField } from '@m3ui-vue/m3ui-vue'

const remoteFields: SearchQueryField[] = [
  {
    key: 'assignee',
    label: 'Assignee',
    description: 'Looked up in the directory',
    icon: 'badge',
    async loadOptions(search, signal) {
      const res = await fetch(\`/api/people?q=\${encodeURIComponent(search)}\`, { signal })
      return (await res.json()).map((p: { login: string }) => ({ value: p.login, icon: 'person' }))
    },
  },
]
const remoteQuery = ref('')`

const builderCode = `<div class="flex w-full flex-col gap-4">
  <div class="flex flex-wrap items-center gap-3">
    <MQueryField v-model="productQuery" :fields="productFields" size="md" placeholder="Filter products" class="min-w-0 flex-[1_1_16rem]" />
    <MButton variant="tonal" icon="south" @click="filter = searchQueryToFilter(productQuery, productFields)">To conditions</MButton>
  </div>
  <MFilterBuilder v-model="filter" :fields="builderFields" />
  <p class="text-body-medium text-on-surface-variant">
    Matching: {{ shownProducts.map((p) => p.name).join(', ') || 'nothing' }}
  </p>
</div>`
const builderScript = `import { computed, ref } from 'vue'
import { MButton, MFilterBuilder, MQueryField, filterRows, searchQueryToFilter, searchQueryToFilterFields } from '@m3ui-vue/m3ui-vue'
import type { FilterGroup, SearchQueryField } from '@m3ui-vue/m3ui-vue'

const productFields: SearchQueryField[] = [
  { key: 'category', label: 'Category', icon: 'category', options: ['home', 'sports', 'kitchen'] },
  { key: 'price', label: 'Price', icon: 'sell', type: 'number' },
  { key: 'stock', label: 'In stock', icon: 'inventory_2', type: 'boolean' },
]
const productQuery = ref('category:home,sports price:<100')
const builderFields = searchQueryToFilterFields(productFields)
const filter = ref<FilterGroup>(searchQueryToFilter(productQuery.value, productFields))
const shownProducts = computed(() => filterRows(products, filter.value, builderFields))`

const brokenCode = `<div class="flex w-full flex-col gap-3">
  <MQueryField v-model="brokenQuery" v-model:query="parsed" :fields="issueFields" />
  <ul class="flex flex-col gap-1 text-body-medium text-on-surface-variant">
    <li v-for="f in parsed?.filters" :key="f.start">
      <code class="font-mono">{{ brokenQuery.slice(f.start, f.end) }}</code>: {{ f.error ? \`error, \${f.error}\` : 'used' }}
    </li>
  </ul>
</div>`
const brokenScript = `import { ref } from 'vue'
import { MQueryField } from '@m3ui-vue/m3ui-vue'
import type { SearchQuery } from '@m3ui-vue/m3ui-vue'

const brokenQuery = ref('stauts:open comments:many created:2026-02-30 label:bug')
const parsed = ref<SearchQuery>()`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MQueryField</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A search field with a small query language, like a code host's or a mail app's: status:open author:ana -label:bug.
        You declare the fields; it completes their names, operators and values at the caret and colors the filters in
        place, while the text stays plain text to edit, select, copy and undo. Helpers parse the query, filter an array
        with it, or turn it into MFilterBuilder's conditions.
      </p>
    </PageHeader>

    <ComponentDemo
      title="An issue list"
      description="Click the field and pick a filter, or type one. The list below is filtered as you type with filterBySearchQuery; a filter that's half typed is left out until it means something."
      :code="issuesCode"
      :script="issuesScript"
    >
      <div class="flex w-full flex-col gap-3">
        <MQueryField v-model="issueQuery" :fields="issueFields" placeholder="Search issues" />
        <MCard variant="outlined">
          <MList v-if="shownIssues.length">
            <MListItem
              v-for="i in shownIssues"
              :key="i.id"
              :title="i.title"
              :icon="i.status === 'open' ? 'adjust' : 'check_circle'"
              :subtitle="`#${i.id} by ${i.author}, ${when(i.created)}`"
              :description="`${i.label.join(', ')} · ${i.comments} comments`"
            />
          </MList>
          <MEmptyState v-else icon="search_off" title="No issues match" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Chips, recent and saved searches"
      description="With chips, a filter becomes a chip as soon as it's finished: click one to change it, or press Backspace to take the last one back as text. Empty the field to see the saved search and the recent ones, which grow as you press Enter."
      :code="mailCode"
      :script="mailScript"
    >
      <div class="flex w-full flex-col gap-3">
        <MQueryField
          v-model="mailQuery"
          v-model:recent="recent"
          :fields="mailFields"
          :saved="saved"
          chips
          placeholder="Search mail"
          @search="(text: string) => (lastSearch = text)"
        >
          <template #trailing>
            <MIconButton icon="tune" label="Search options" />
          </template>
        </MQueryField>
        <p class="text-body-medium text-on-surface-variant">Last search: {{ lastSearch || 'none yet' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Values from a server"
      description="A field's loadOptions looks its values up as they're typed, after a pause, and gets a signal that aborts a replaced lookup. This one answers from a list after half a second."
      :code="remoteCode"
      :script="remoteScript"
    >
      <MQueryField v-model="remoteQuery" :fields="remoteFields" size="md" placeholder="Try assignee:mar" class="w-full max-w-md" />
    </ComponentDemo>

    <ComponentDemo
      title="From text to conditions"
      description="searchQueryToFilter turns the query into MFilterBuilder's model, to go on with nested groups that a line of text can't express."
      :code="builderCode"
      :script="builderScript"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="flex flex-wrap items-center gap-3">
          <MQueryField v-model="productQuery" :fields="productFields" size="md" placeholder="Filter products" class="min-w-0 flex-[1_1_16rem]" />
          <MButton variant="tonal" icon="south" @click="filter = searchQueryToFilter(productQuery, productFields)">To conditions</MButton>
        </div>
        <MFilterBuilder v-model="filter" :fields="builderFields" />
        <p class="text-body-medium text-on-surface-variant">
          Matching: {{ shownProducts.map((p) => p.name).join(', ') || 'nothing' }}
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="What can't be read"
      description="A misspelled field, a value that isn't one of the options or a date that doesn't exist is underlined, and the icon at the end says why. Nothing is blocked: the parsed query marks each one with its error."
      :code="brokenCode"
      :script="brokenScript"
    >
      <div class="flex w-full flex-col gap-3">
        <MQueryField v-model="brokenQuery" v-model:query="parsed" :fields="issueFields" />
        <ul class="flex flex-col gap-1 text-body-medium text-on-surface-variant">
          <li v-for="f in parsed?.filters" :key="f.start">
            <code class="font-mono">{{ brokenQuery.slice(f.start, f.end) }}</code>: {{ f.error ? `error, ${f.error}` : 'used' }}
          </li>
        </ul>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">The language</h3>
    <dl class="flex flex-col divide-y divide-outline-variant rounded-xl border border-outline-variant">
      <div v-for="[code, meaning] in syntax" :key="code" class="flex flex-wrap gap-x-6 gap-y-1 px-4 py-3">
        <dt class="min-w-0 flex-[1_1_16rem] font-mono text-body-medium whitespace-pre-wrap text-primary">{{ code }}</dt>
        <dd class="min-w-0 flex-[2_1_16rem] text-body-medium text-on-surface-variant">{{ meaning }}</dd>
      </div>
    </dl>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <dl class="flex flex-col divide-y divide-outline-variant rounded-xl border border-outline-variant">
      <div v-for="[key, action] in keys" :key="key" class="flex flex-wrap gap-x-6 gap-y-1 px-4 py-3">
        <dt class="min-w-0 flex-[1_1_16rem] text-body-medium font-medium">{{ key }}</dt>
        <dd class="min-w-0 flex-[2_1_16rem] text-body-medium text-on-surface-variant">{{ action }}</dd>
      </div>
    </dl>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="fieldProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="fieldEvents" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="fieldSlots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Your class goes on the field's box; other attributes (name, aria-*, listeners) go on its input. A template ref exposes
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">blur()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">insert(text)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">openSuggestions()</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">inputEl</code>.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <PropsTable :props="helpers" />

    <ComponentPager current="MQueryField" />
  </div>
</template>
