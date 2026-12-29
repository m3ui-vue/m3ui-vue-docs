<script setup lang="ts">
/**
 * The list behind PropsTable, SlotsTable, EventsTable and TypesTable: one row per entry, the name in monospace with
 * its chips (default / required), the type and the description beside it. Two columns where the list is wide
 * enough (a container query, so it also works in a narrow column), stacked on phones: no sideways scrolling.
 * `code` in descriptions renders as inline code.
 */
import { tr } from '@/i18n'

export interface ApiRow {
  name: string
  /** Type, payload or scope, shown in monospace under the name column's partner */
  type?: string
  /** What `type` is (shown before it when it isn't a plain type: 'payload', 'scope') */
  typeLabel?: string
  default?: string
  required?: boolean
  description: string
}

defineProps<{ rows: ApiRow[] }>()

const hasValue = (v?: string) => !!v && v.trim() !== '' && v.trim() !== '—' && v.trim() !== '-'

/** 'Uses `foo` here' → [{ text: 'Uses ' }, { code: 'foo' }, { text: ' here' }] */
function segments(text: string): { text?: string; code?: string }[] {
  return text.split(/(`[^`]+`)/g).filter(Boolean).map((s) => (s.startsWith('`') && s.endsWith('`') && s.length > 2 ? { code: s.slice(1, -1) } : { text: s }))
}
</script>

<template>
  <div class="api-table @container mb-2 overflow-hidden rounded-[1.75rem] bg-surface-container-low">
    <ul role="list">
      <li
        v-for="(row, ri) in rows"
        :key="`${ri}-${row.name}`"
        class="api-row grid gap-x-8 gap-y-2 px-5 py-4 @2xl:grid-cols-[minmax(10rem,15rem)_minmax(0,1fr)] @2xl:px-6 @2xl:py-5"
      >
        <div class="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 self-start">
          <code class="api-name break-all text-title-small font-medium text-primary">{{ row.name }}</code>
          <span
            v-if="row.required"
            class="inline-flex h-6 items-center rounded-full bg-tertiary-container px-2.5 text-label-small font-medium text-on-tertiary-container"
          >{{ tr('required') }}</span>
        </div>

        <div class="min-w-0">
          <div v-if="hasValue(row.type) || hasValue(row.default)" class="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span v-if="hasValue(row.type)" class="inline-flex min-w-0 max-w-full items-baseline gap-1.5">
              <span v-if="row.typeLabel" class="text-label-small font-medium uppercase tracking-wider text-on-surface-variant">{{ tr(row.typeLabel) }}</span>
              <code class="api-type min-w-0 whitespace-pre-wrap break-words text-body-small text-tertiary">{{ row.type }}</code>
            </span>
            <span
              v-if="hasValue(row.default)"
              class="inline-flex min-h-6 max-w-full items-center gap-1 rounded-full bg-secondary-container px-2.5 py-0.5 text-label-small text-on-secondary-container"
            >
              <span class="font-medium">{{ tr('default') }}</span>
              <code class="api-default break-all">{{ row.default }}</code>
            </span>
          </div>
          <p class="text-body-medium text-on-surface-variant">
            <template v-for="(s, i) in segments(row.description)" :key="i">
              <code v-if="s.code" class="api-inline rounded-md bg-surface-container-high px-1 py-px text-[0.92em] text-on-surface">{{ s.code }}</code>
              <template v-else>{{ s.text }}</template>
            </template>
          </p>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.api-row + .api-row {
  border-block-start: 1px solid color-mix(in srgb, var(--color-outline-variant) 70%, transparent);
}
.api-name,
.api-type,
.api-default,
.api-inline {
  font-family: var(--font-mono);
}
.api-name {
  letter-spacing: 0;
}
</style>
