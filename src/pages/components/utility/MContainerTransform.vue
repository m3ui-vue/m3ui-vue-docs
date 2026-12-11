<script setup lang="ts">
import { ref } from 'vue'
import { MContainerTransform, MCard, MIcon, MIconButton, MButton, MFab, MList, MListItem, MScheme, MTextField, MAnimatedNumber, MSparkline, MSegmentedButton, useContainerTransform, useToast } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// Primary actions confirm with a toast after closing
const toast = useToast()
function act(close: () => void, message: string) {
  close()
  toast.success(message)
}

// A grid of places, one detail view for all of them
interface Place { name: string; country: string; seed: string; icon: string; text: string }
const places: Place[] = [
  { name: 'Lisbon', country: 'Portugal', seed: '#d97b3f', icon: 'tram', text: 'Seven hills, yellow trams and custard tarts still warm from the oven.' },
  { name: 'Kyoto', country: 'Japan', seed: '#b8435b', icon: 'temple_buddhist', text: 'Temples, moss gardens and the quiet lanes of Gion at dusk.' },
  { name: 'Reykjavík', country: 'Iceland', seed: '#3f7fb5', icon: 'ac_unit', text: 'Hot springs, northern lights and a coastline shaped by volcanoes.' },
  { name: 'Oaxaca', country: 'Mexico', seed: '#3d8a5a', icon: 'local_florist', text: 'Mole, mezcal and markets full of color.' },
]
const place = useContainerTransform<Place>()

// Mail: a list item opening as a centered panel
const mails = [
  { from: 'Ana', subject: 'Trip photos', text: 'I uploaded everything from Saturday, the ones from the lighthouse came out great.' },
  { from: 'Leo', subject: 'Dinner on Friday?', text: 'There is a new place near the station, want to try it?' },
]
const mail = useContainerTransform<(typeof mails)[number]>()

// A concert card opening a booking panel
const tickets = ref<number>(2)
const ticketOptions = [1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))

// Weather tiles: each grows into its forecast
interface City { name: string; now: number; icon: string; sky: string; hours: number[]; tone: string }
const cities: City[] = [
  { name: 'Buenos Aires', now: 22, icon: 'partly_cloudy_day', sky: 'Partly cloudy', hours: [17, 18, 20, 22, 23, 24, 23, 21, 19], tone: 'bg-primary-container text-on-primary-container' },
  { name: 'Oslo', now: 4, icon: 'ac_unit', sky: 'Light snow', hours: [1, 1, 2, 4, 5, 4, 3, 2, 1], tone: 'bg-secondary-container text-on-secondary-container' },
  { name: 'Cairo', now: 31, icon: 'sunny', sky: 'Clear', hours: [24, 26, 29, 31, 33, 34, 33, 30, 27], tone: 'bg-tertiary-container text-on-tertiary-container' },
  { name: 'Lima', now: 18, icon: 'foggy', sky: 'Fog', hours: [16, 16, 17, 18, 19, 19, 18, 17, 17], tone: 'bg-surface-container-highest text-on-surface' },
]
const city = useContainerTransform<City>()

// Custom: files growing into a side sheet
const files = [
  { name: 'Q3 report.pdf', icon: 'picture_as_pdf', size: '2.4 MB', owner: 'Ana Díaz', edited: 'Yesterday' },
  { name: 'Launch plan.docx', icon: 'description', size: '380 KB', owner: 'Leo Park', edited: 'Mon' },
  { name: 'Moodboard.png', icon: 'image', size: '5.1 MB', owner: 'Mia Rossi', edited: 'Oct 12' },
]
const file = useContainerTransform<(typeof files)[number]>()

const ctProps: PropDef[] = [
  { name: 'open (v-model)', type: 'boolean', default: 'false', description: 'Whether the expanded view is open. Opening it from here grows it from the default slot\'s element (or the controller\'s last one)' },
  { name: 'controller', type: 'ContainerTransformController', description: 'A useContainerTransform() controller, to open it from elements that live elsewhere: controller.open($event, item)' },
  { name: 'mode', type: "'fullscreen' | 'dialog' | 'custom'", default: "'fullscreen'", description: 'Where the expanded view opens: over the whole screen, as a centered panel (wider screens), or custom: the classes you give the component place, size and shape it, anywhere over the page' },
  { name: 'maxWidth', type: 'string', default: "'560px'", description: 'The centered panel\'s maximum width (dialog mode)' },
  { name: 'label', type: 'string', description: 'Accessible name of the expanded view' },
  { name: 'scrim', type: 'boolean', default: 'true', description: 'Dims the page behind it, which makes it modal (scroll lock, aria-modal). Without one the page stays usable and a click outside closes it' },
  { name: 'persistent', type: 'boolean', default: 'false', description: 'A click on the scrim (dialog and custom modes), or outside without one, doesn\'t close it' },
  { name: 'closeOnBack', type: 'boolean', default: 'true', description: 'Android\'s back (button or gesture) closes it, where the browser has the CloseWatcher API (Chrome, Edge). The history and your router are left alone' },
]
const ctSlots: SlotDef[] = [
  { name: '#default', description: 'The element that opens it, with { open, isOpen }: call open() from its click. Its root element is the one that grows' },
  { name: '#expanded', description: 'The expanded view, with { close, item } (item is what the controller\'s open was given). The classes and attributes you give the component go on the expanded surface, and win over its default background, shape and shadow' },
]
const ctEvents = [
  { name: 'update:open', payload: 'boolean', description: 'The expanded view opened or closed' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MContainerTransform</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Material's container transform: whatever you tap (a card, a list item, a FAB) grows into the view it opens,
        its bounds and corners morphing while its content fades into the new one, and shrinks back into it on close.
        The expanded view opens over the page, full screen or as a centered panel, with a scrim, Escape and scroll lock,
        and focus goes back to the element on close. A port of Android's MaterialContainerTransform (its 500ms open,
        400ms close on the emphasized curve), played on the compositor.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Card to Detail"
      description="Wrap the element and call open() from its click; the expanded slot is what it turns into."
      :code="`<MContainerTransform label=&quot;Lisbon&quot;>
  <template #default=&quot;{ open }&quot;>
    <MCard clickable variant=&quot;filled&quot; class=&quot;w-64 overflow-hidden rounded-xl p-0&quot; @click=&quot;open&quot;>
      <div class=&quot;flex h-32 items-center justify-center bg-tertiary-container text-on-tertiary-container&quot;>
        <MIcon name=&quot;tram&quot; :size=&quot;48&quot; />
      </div>
      <div class=&quot;p-4&quot;>
        <p class=&quot;text-title-medium&quot;>Lisbon</p>
        <p class=&quot;text-body-medium text-on-surface-variant&quot;>Portugal · 3 days</p>
      </div>
    </MCard>
  </template>
  <template #expanded=&quot;{ close }&quot;>
    <div class=&quot;flex items-center gap-2 p-2&quot;>
      <MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; @click=&quot;close&quot; />
      <span class=&quot;text-title-large&quot;>Lisbon</span>
    </div>
    <div class=&quot;mx-auto max-w-2xl px-4 pb-8&quot;>
      <div class=&quot;flex h-56 items-center justify-center rounded-3xl bg-tertiary-container text-on-tertiary-container&quot;>
        <MIcon name=&quot;tram&quot; :size=&quot;96&quot; />
      </div>
      <h2 class=&quot;mt-6 text-headline-medium&quot;>Three days in Lisbon</h2>
      <p class=&quot;mt-2 text-body-large text-on-surface-variant&quot;>
        Ride tram 28 up to Alfama early, before the crowds. Lunch in Cais do Sodré, the sunset from the
        Miradouro da Senhora do Monte, and pastéis de nata in Belém on the last morning.
      </p>
      <MButton class=&quot;mt-6&quot; icon=&quot;bookmark&quot; @click=&quot;act(close, 'Trip saved')&quot;>Save trip</MButton>
    </div>
  </template>
</MContainerTransform>`"
      :script="`import { MContainerTransform, MCard, MIcon, MIconButton, MButton, useToast } from '@m3ui-vue/m3ui-vue'

// Primary actions confirm with a toast after closing
const toast = useToast()
function act(close: () => void, message: string) {
  close()
  toast.success(message)
}`"
    >
      <MContainerTransform label="Lisbon">
        <template #default="{ open }">
          <MCard clickable variant="filled" class="w-64 overflow-hidden rounded-xl p-0" @click="open">
            <div class="flex h-32 items-center justify-center bg-tertiary-container text-on-tertiary-container">
              <MIcon name="tram" :size="48" />
            </div>
            <div class="p-4">
              <p class="text-title-medium">Lisbon</p>
              <p class="text-body-medium text-on-surface-variant">Portugal · 3 days</p>
            </div>
          </MCard>
        </template>
        <template #expanded="{ close }">
          <div class="flex items-center gap-2 p-2">
            <MIconButton icon="arrow_back" label="Back" @click="close" />
            <span class="text-title-large">Lisbon</span>
          </div>
          <div class="mx-auto max-w-2xl px-4 pb-8">
            <div class="flex h-56 items-center justify-center rounded-3xl bg-tertiary-container text-on-tertiary-container">
              <MIcon name="tram" :size="96" />
            </div>
            <h2 class="mt-6 text-headline-medium">Three days in Lisbon</h2>
            <p class="mt-2 text-body-large text-on-surface-variant">
              Ride tram 28 up to Alfama early, before the crowds. Lunch in Cais do Sodré, the sunset from the
              Miradouro da Senhora do Monte, and pastéis de nata in Belém on the last morning.
            </p>
            <MButton class="mt-6" icon="bookmark" @click="act(close, 'Trip saved')">Save trip</MButton>
          </div>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <ComponentDemo
      title="A Grid, One Detail"
      description="With useContainerTransform(), any number of elements open the same expanded view: open($event, item) grows the one clicked, and the expanded slot gets its item."
      :code="`<div class=&quot;grid w-full grid-cols-2 gap-3 sm:grid-cols-4&quot;>
  <MScheme v-for=&quot;p in places&quot; :key=&quot;p.name&quot; :seed=&quot;p.seed&quot; variant=&quot;content&quot;>
    <MCard clickable variant=&quot;filled&quot; class=&quot;overflow-hidden rounded-xl bg-primary-container p-0 text-on-primary-container&quot; @click=&quot;place.open($event, p)&quot;>
      <div class=&quot;flex h-24 items-center justify-center&quot;><MIcon :name=&quot;p.icon&quot; :size=&quot;40&quot; /></div>
      <p class=&quot;px-3 pb-3 text-title-small&quot;>{{ p.name }}</p>
    </MCard>
  </MScheme>
</div>
<MContainerTransform :controller=&quot;place&quot; :label=&quot;place.item.value?.name&quot;>
  <template #expanded=&quot;{ item, close }&quot;>
    <MScheme v-if=&quot;item&quot; :seed=&quot;item.seed&quot; variant=&quot;content&quot; class=&quot;min-h-full bg-surface&quot;>
      <div class=&quot;flex h-64 flex-col justify-between bg-primary-container p-2 text-on-primary-container&quot;>
        <MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; @click=&quot;close&quot; />
        <div class=&quot;flex items-end justify-between p-2&quot;>
          <div>
            <p class=&quot;text-display-small&quot;>{{ item.name }}</p>
            <p class=&quot;text-title-medium opacity-80&quot;>{{ item.country }}</p>
          </div>
          <MIcon :name=&quot;item.icon&quot; :size=&quot;64&quot; />
        </div>
      </div>
      <p class=&quot;mx-auto max-w-2xl p-6 text-body-large text-on-surface-variant&quot;>{{ item.text }}</p>
    </MScheme>
  </template>
</MContainerTransform>`"
      :script="`import { MContainerTransform, MCard, MIcon, MIconButton, MScheme, useContainerTransform } from '@m3ui-vue/m3ui-vue'

// A grid of places, one detail view for all of them
interface Place { name: string; country: string; seed: string; icon: string; text: string }
const places: Place[] = [
  { name: 'Lisbon', country: 'Portugal', seed: '#d97b3f', icon: 'tram', text: 'Seven hills, yellow trams and custard tarts still warm from the oven.' },
  { name: 'Kyoto', country: 'Japan', seed: '#b8435b', icon: 'temple_buddhist', text: 'Temples, moss gardens and the quiet lanes of Gion at dusk.' },
  { name: 'Reykjavík', country: 'Iceland', seed: '#3f7fb5', icon: 'ac_unit', text: 'Hot springs, northern lights and a coastline shaped by volcanoes.' },
  { name: 'Oaxaca', country: 'Mexico', seed: '#3d8a5a', icon: 'local_florist', text: 'Mole, mezcal and markets full of color.' },
]
const place = useContainerTransform<Place>()`"
    >
      <div class="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
        <MScheme v-for="p in places" :key="p.name" :seed="p.seed" variant="content">
          <MCard clickable variant="filled" class="overflow-hidden rounded-xl bg-primary-container p-0 text-on-primary-container" @click="place.open($event, p)">
            <div class="flex h-24 items-center justify-center"><MIcon :name="p.icon" :size="40" /></div>
            <p class="px-3 pb-3 text-title-small">{{ p.name }}</p>
          </MCard>
        </MScheme>
      </div>
      <MContainerTransform :controller="place" :label="place.item.value?.name">
        <template #expanded="{ item, close }">
          <MScheme v-if="item" :seed="item.seed" variant="content" class="min-h-full bg-surface">
            <div class="flex h-64 flex-col justify-between bg-primary-container p-2 text-on-primary-container">
              <MIconButton icon="arrow_back" label="Back" @click="close" />
              <div class="flex items-end justify-between p-2">
                <div>
                  <p class="text-display-small">{{ item.name }}</p>
                  <p class="text-title-medium opacity-80">{{ item.country }}</p>
                </div>
                <MIcon :name="item.icon" :size="64" />
              </div>
            </div>
            <p class="mx-auto max-w-2xl p-6 text-body-large text-on-surface-variant">{{ item.text }}</p>
          </MScheme>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <ComponentDemo
      title="Centered Panel"
      description="mode=&quot;dialog&quot; opens a centered panel instead of the whole screen, for wider screens; a scrim click closes it unless persistent."
      :code="`<MList class=&quot;w-full max-w-md rounded-xl bg-surface-container-low&quot;>
  <MListItem
    v-for=&quot;m in mails&quot;
    :key=&quot;m.from&quot;
    :title=&quot;m.from&quot;
    :subtitle=&quot;m.subject&quot;
    icon=&quot;mail&quot;
    @click=&quot;mail.open($event, m)&quot;
  />
</MList>
<MContainerTransform :controller=&quot;mail&quot; mode=&quot;dialog&quot; :label=&quot;mail.item.value?.subject&quot;>
  <template #expanded=&quot;{ item, close }&quot;>
    <div v-if=&quot;item&quot; class=&quot;p-6&quot;>
      <p class=&quot;text-label-large text-on-surface-variant&quot;>{{ item.from }}</p>
      <h2 class=&quot;mt-1 text-headline-small&quot;>{{ item.subject }}</h2>
      <p class=&quot;mt-4 text-body-large text-on-surface-variant&quot;>{{ item.text }}</p>
      <div class=&quot;mt-6 flex justify-end gap-2&quot;>
        <MButton variant=&quot;text&quot; @click=&quot;close&quot;>Close</MButton>
        <MButton icon=&quot;reply&quot; @click=&quot;act(close, 'Reply sent')&quot;>Reply</MButton>
      </div>
    </div>
  </template>
</MContainerTransform>`"
      :script="`import { MContainerTransform, MButton, MList, MListItem, useContainerTransform, useToast } from '@m3ui-vue/m3ui-vue'

// Primary actions confirm with a toast after closing
const toast = useToast()
function act(close: () => void, message: string) {
  close()
  toast.success(message)
}

// Mail: a list item opening as a centered panel
const mails = [
  { from: 'Ana', subject: 'Trip photos', text: 'I uploaded everything from Saturday, the ones from the lighthouse came out great.' },
  { from: 'Leo', subject: 'Dinner on Friday?', text: 'There is a new place near the station, want to try it?' },
]
const mail = useContainerTransform<(typeof mails)[number]>()`"
    >
      <MList class="w-full max-w-md rounded-xl bg-surface-container-low">
        <MListItem
          v-for="m in mails"
          :key="m.from"
          :title="m.from"
          :subtitle="m.subject"
          icon="mail"
          @click="mail.open($event, m)"
        />
      </MList>
      <MContainerTransform :controller="mail" mode="dialog" :label="mail.item.value?.subject">
        <template #expanded="{ item, close }">
          <div v-if="item" class="p-6">
            <p class="text-label-large text-on-surface-variant">{{ item.from }}</p>
            <h2 class="mt-1 text-headline-small">{{ item.subject }}</h2>
            <p class="mt-4 text-body-large text-on-surface-variant">{{ item.text }}</p>
            <div class="mt-6 flex justify-end gap-2">
              <MButton variant="text" @click="close">Close</MButton>
              <MButton icon="reply" @click="act(close, 'Reply sent')">Reply</MButton>
            </div>
          </div>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <ComponentDemo
      title="Card to a Panel"
      description="mode=&quot;dialog&quot; keeps the page around it: the card grows into a centered panel, here a booking sheet with live controls."
      :code="`<MContainerTransform mode=&quot;dialog&quot; max-width=&quot;420px&quot; label=&quot;Tickets for Aurora Live&quot;>
  <template #default=&quot;{ open }&quot;>
    <MCard clickable variant=&quot;outlined&quot; class=&quot;flex w-72 items-center gap-4 rounded-2xl p-4&quot; @click=&quot;open&quot;>
      <div class=&quot;flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-on-primary&quot;>
        <span class=&quot;text-label-small&quot;>NOV</span>
        <span class=&quot;text-title-large font-medium&quot;>14</span>
      </div>
      <div class=&quot;min-w-0&quot;>
        <p class=&quot;truncate text-title-medium&quot;>Aurora Live</p>
        <p class=&quot;text-body-medium text-on-surface-variant&quot;>Teatro Gran Rex · 21:00</p>
      </div>
    </MCard>
  </template>
  <template #expanded=&quot;{ close }&quot;>
    <div class=&quot;flex flex-col gap-5 p-6&quot;>
      <div class=&quot;flex items-center gap-4&quot;>
        <div class=&quot;flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-on-primary&quot;>
          <span class=&quot;text-label-small&quot;>NOV</span>
          <span class=&quot;text-title-large font-medium&quot;>14</span>
        </div>
        <div>
          <p class=&quot;text-title-large&quot;>Aurora Live</p>
          <p class=&quot;text-body-medium text-on-surface-variant&quot;>Teatro Gran Rex · 21:00</p>
        </div>
      </div>
      <div>
        <p class=&quot;mb-2 text-label-large text-on-surface-variant&quot;>Tickets</p>
        <MSegmentedButton v-model=&quot;tickets&quot; :options=&quot;ticketOptions&quot; />
      </div>
      <div class=&quot;flex items-baseline justify-between&quot;>
        <span class=&quot;text-body-large text-on-surface-variant&quot;>Total</span>
        <MAnimatedNumber :value=&quot;tickets * 48&quot; :format=&quot;{ style: 'currency', currency: 'USD' }&quot; locale=&quot;en-US&quot; class=&quot;text-headline-medium&quot; />
      </div>
      <div class=&quot;flex justify-end gap-2&quot;>
        <MButton variant=&quot;text&quot; @click=&quot;close&quot;>Cancel</MButton>
        <MButton icon=&quot;confirmation_number&quot; @click=&quot;act(close, 'Tickets purchased')&quot;>Buy</MButton>
      </div>
    </div>
  </template>
</MContainerTransform>`"
      :script="`import { ref } from 'vue'
import { MContainerTransform, MCard, MButton, MAnimatedNumber, MSegmentedButton, useToast } from '@m3ui-vue/m3ui-vue'

// Primary actions confirm with a toast after closing
const toast = useToast()
function act(close: () => void, message: string) {
  close()
  toast.success(message)
}

// A concert card opening a booking panel
const tickets = ref<number>(2)
const ticketOptions = [1, 2, 3, 4].map((n) => ({ value: n, label: String(n) }))`"
    >
      <MContainerTransform mode="dialog" max-width="420px" label="Tickets for Aurora Live">
        <template #default="{ open }">
          <MCard clickable variant="outlined" class="flex w-72 items-center gap-4 rounded-2xl p-4" @click="open">
            <div class="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-on-primary">
              <span class="text-label-small">NOV</span>
              <span class="text-title-large font-medium">14</span>
            </div>
            <div class="min-w-0">
              <p class="truncate text-title-medium">Aurora Live</p>
              <p class="text-body-medium text-on-surface-variant">Teatro Gran Rex · 21:00</p>
            </div>
          </MCard>
        </template>
        <template #expanded="{ close }">
          <div class="flex flex-col gap-5 p-6">
            <div class="flex items-center gap-4">
              <div class="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-on-primary">
                <span class="text-label-small">NOV</span>
                <span class="text-title-large font-medium">14</span>
              </div>
              <div>
                <p class="text-title-large">Aurora Live</p>
                <p class="text-body-medium text-on-surface-variant">Teatro Gran Rex · 21:00</p>
              </div>
            </div>
            <div>
              <p class="mb-2 text-label-large text-on-surface-variant">Tickets</p>
              <MSegmentedButton v-model="tickets" :options="ticketOptions" />
            </div>
            <div class="flex items-baseline justify-between">
              <span class="text-body-large text-on-surface-variant">Total</span>
              <MAnimatedNumber :value="tickets * 48" :format="{ style: 'currency', currency: 'USD' }" locale="en-US" class="text-headline-medium" />
            </div>
            <div class="flex justify-end gap-2">
              <MButton variant="text" @click="close">Cancel</MButton>
              <MButton icon="confirmation_number" @click="act(close, 'Tickets purchased')">Buy</MButton>
            </div>
          </div>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <ComponentDemo
      title="Weather Tiles"
      description="Small tiles growing into a forecast panel: the temperature rolls in and the day's curve draws itself, each tile in its own color."
      :code="`<div class=&quot;grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-4&quot;>
  <MCard v-for=&quot;c in cities&quot; :key=&quot;c.name&quot; clickable variant=&quot;filled&quot; class=&quot;flex aspect-square flex-col justify-between rounded-3xl p-4&quot; :class=&quot;c.tone&quot; @click=&quot;city.open($event, c)&quot;>
    <MIcon :name=&quot;c.icon&quot; :size=&quot;32&quot; />
    <div>
      <p class=&quot;text-headline-small&quot;>{{ c.now }}°</p>
      <p class=&quot;truncate text-label-medium opacity-80&quot;>{{ c.name }}</p>
    </div>
  </MCard>
</div>
<MContainerTransform :controller=&quot;city&quot; mode=&quot;dialog&quot; max-width=&quot;380px&quot; :label=&quot;city.item.value?.name&quot;>
  <template #expanded=&quot;{ item, close }&quot;>
    <div v-if=&quot;item&quot; class=&quot;flex flex-col gap-4 p-6&quot; :class=&quot;item.tone&quot;>
      <div class=&quot;flex items-start justify-between&quot;>
        <div>
          <p class=&quot;text-title-large&quot;>{{ item.name }}</p>
          <p class=&quot;text-body-medium opacity-80&quot;>{{ item.sky }}</p>
        </div>
        <MIconButton icon=&quot;close&quot; label=&quot;Close&quot; @click=&quot;close&quot; />
      </div>
      <div class=&quot;flex items-center gap-4&quot;>
        <MIcon :name=&quot;item.icon&quot; :size=&quot;64&quot; />
        <MAnimatedNumber :value=&quot;item.now&quot; :format=&quot;{ style: 'unit', unit: 'celsius' }&quot; locale=&quot;en&quot; class=&quot;text-display-medium&quot; />
      </div>
      <MSparkline :data=&quot;item.hours&quot; type=&quot;area&quot; color=&quot;currentColor&quot; class=&quot;h-20 w-full&quot; :label=&quot;\`\${item.name} today\`&quot; />
      <div class=&quot;flex justify-between text-label-medium opacity-80&quot;>
        <span v-for=&quot;(h, i) in item.hours&quot; :key=&quot;i&quot;>{{ h }}°</span>
      </div>
    </div>
  </template>
</MContainerTransform>`"
      :script="`import { MContainerTransform, MCard, MIcon, MIconButton, MAnimatedNumber, MSparkline, useContainerTransform } from '@m3ui-vue/m3ui-vue'

// Weather tiles: each grows into its forecast
interface City { name: string; now: number; icon: string; sky: string; hours: number[]; tone: string }
const cities: City[] = [
  { name: 'Buenos Aires', now: 22, icon: 'partly_cloudy_day', sky: 'Partly cloudy', hours: [17, 18, 20, 22, 23, 24, 23, 21, 19], tone: 'bg-primary-container text-on-primary-container' },
  { name: 'Oslo', now: 4, icon: 'ac_unit', sky: 'Light snow', hours: [1, 1, 2, 4, 5, 4, 3, 2, 1], tone: 'bg-secondary-container text-on-secondary-container' },
  { name: 'Cairo', now: 31, icon: 'sunny', sky: 'Clear', hours: [24, 26, 29, 31, 33, 34, 33, 30, 27], tone: 'bg-tertiary-container text-on-tertiary-container' },
  { name: 'Lima', now: 18, icon: 'foggy', sky: 'Fog', hours: [16, 16, 17, 18, 19, 19, 18, 17, 17], tone: 'bg-surface-container-highest text-on-surface' },
]
const city = useContainerTransform<City>()`"
    >
      <div class="grid w-full max-w-xl grid-cols-2 gap-3 sm:grid-cols-4">
        <MCard v-for="c in cities" :key="c.name" clickable variant="filled" class="flex aspect-square flex-col justify-between rounded-3xl p-4" :class="c.tone" @click="city.open($event, c)">
          <MIcon :name="c.icon" :size="32" />
          <div>
            <p class="text-headline-small">{{ c.now }}°</p>
            <p class="truncate text-label-medium opacity-80">{{ c.name }}</p>
          </div>
        </MCard>
      </div>
      <MContainerTransform :controller="city" mode="dialog" max-width="380px" :label="city.item.value?.name">
        <template #expanded="{ item, close }">
          <div v-if="item" class="flex flex-col gap-4 p-6" :class="item.tone">
            <div class="flex items-start justify-between">
              <div>
                <p class="text-title-large">{{ item.name }}</p>
                <p class="text-body-medium opacity-80">{{ item.sky }}</p>
              </div>
              <MIconButton icon="close" label="Close" @click="close" />
            </div>
            <div class="flex items-center gap-4">
              <MIcon :name="item.icon" :size="64" />
              <MAnimatedNumber :value="item.now" :format="{ style: 'unit', unit: 'celsius' }" locale="en" class="text-display-medium" />
            </div>
            <MSparkline :data="item.hours" type="area" color="currentColor" class="h-20 w-full" :label="`${item.name} today`" />
            <div class="flex justify-between text-label-medium opacity-80">
              <span v-for="(h, i) in item.hours" :key="i">{{ h }}°</span>
            </div>
          </div>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <ComponentDemo
      title="FAB to a Screen"
      description="The classic one: the compose FAB grows into the new message screen."
      :code="`<MContainerTransform label=&quot;New message&quot;>
  <template #default=&quot;{ open }&quot;>
    <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; @click=&quot;open&quot; />
  </template>
  <template #expanded=&quot;{ close }&quot;>
    <div class=&quot;flex items-center gap-2 p-2&quot;>
      <MIconButton icon=&quot;close&quot; label=&quot;Discard&quot; @click=&quot;close&quot; />
      <span class=&quot;flex-1 text-title-large&quot;>New message</span>
      <MIconButton icon=&quot;send&quot; label=&quot;Send&quot; variant=&quot;filled&quot; @click=&quot;act(close, 'Message sent')&quot; />
    </div>
    <div class=&quot;mx-auto flex max-w-2xl flex-col gap-4 p-4&quot;>
      <MTextField label=&quot;To&quot; />
      <MTextField label=&quot;Subject&quot; />
      <MTextField label=&quot;Message&quot; multiline :rows=&quot;6&quot; />
    </div>
  </template>
</MContainerTransform>`"
      :script="`import { MContainerTransform, MIconButton, MFab, MTextField, useToast } from '@m3ui-vue/m3ui-vue'

// Primary actions confirm with a toast after closing
const toast = useToast()
function act(close: () => void, message: string) {
  close()
  toast.success(message)
}`"
    >
      <MContainerTransform label="New message">
        <template #default="{ open }">
          <MFab icon="edit" label="Compose" @click="open" />
        </template>
        <template #expanded="{ close }">
          <div class="flex items-center gap-2 p-2">
            <MIconButton icon="close" label="Discard" @click="close" />
            <span class="flex-1 text-title-large">New message</span>
            <MIconButton icon="send" label="Send" variant="filled" @click="act(close, 'Message sent')" />
          </div>
          <div class="mx-auto flex max-w-2xl flex-col gap-4 p-4">
            <MTextField label="To" />
            <MTextField label="Subject" />
            <MTextField label="Message" multiline :rows="6" />
          </div>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <ComponentDemo
      title="Custom: a Corner Chat"
      description="mode=&quot;custom&quot; leaves the destination to your classes. Here the support FAB grows into a chat window in the corner, without a scrim: the page stays usable and a click outside closes it."
      :code="`<MContainerTransform
  mode=&quot;custom&quot;
  :scrim=&quot;false&quot;
  label=&quot;Support chat&quot;
  class=&quot;bottom-6 end-6 flex h-[min(480px,calc(100%-48px))] w-[min(360px,calc(100%-48px))] flex-col rounded-3xl bg-surface-container shadow-elevation-3&quot;
>
  <template #default=&quot;{ open }&quot;>
    <MFab icon=&quot;support_agent&quot; label=&quot;Help&quot; @click=&quot;open&quot; />
  </template>
  <template #expanded=&quot;{ close }&quot;>
    <div class=&quot;flex items-center gap-3 bg-primary-container p-3 ps-4 text-on-primary-container&quot;>
      <MIcon name=&quot;support_agent&quot; />
      <div class=&quot;flex-1&quot;>
        <p class=&quot;text-title-medium&quot;>Support</p>
        <p class=&quot;text-body-small opacity-80&quot;>Usually replies in a few minutes</p>
      </div>
      <MIconButton icon=&quot;close&quot; label=&quot;Close&quot; @click=&quot;close&quot; />
    </div>
    <div class=&quot;flex flex-1 flex-col gap-2 p-4&quot;>
      <p class=&quot;max-w-[80%] self-start rounded-2xl rounded-ss-sm bg-surface-container-highest px-4 py-2 text-body-medium&quot;>Hi! How can we help you today?</p>
      <p class=&quot;max-w-[80%] self-end rounded-2xl rounded-se-sm bg-primary px-4 py-2 text-body-medium text-on-primary&quot;>My order hasn't arrived yet</p>
      <p class=&quot;max-w-[80%] self-start rounded-2xl rounded-ss-sm bg-surface-container-highest px-4 py-2 text-body-medium&quot;>Sorry about that! Could you share the order number?</p>
    </div>
    <div class=&quot;p-3&quot;><MTextField label=&quot;Message&quot; /></div>
  </template>
</MContainerTransform>`"
      :script="`import { MContainerTransform, MIcon, MIconButton, MFab, MTextField } from '@m3ui-vue/m3ui-vue'`"
    >
      <MContainerTransform
        mode="custom"
        :scrim="false"
        label="Support chat"
        class="bottom-6 end-6 flex h-[min(480px,calc(100%-48px))] w-[min(360px,calc(100%-48px))] flex-col rounded-3xl bg-surface-container shadow-elevation-3"
      >
        <template #default="{ open }">
          <MFab icon="support_agent" label="Help" @click="open" />
        </template>
        <template #expanded="{ close }">
          <div class="flex items-center gap-3 bg-primary-container p-3 ps-4 text-on-primary-container">
            <MIcon name="support_agent" />
            <div class="flex-1">
              <p class="text-title-medium">Support</p>
              <p class="text-body-small opacity-80">Usually replies in a few minutes</p>
            </div>
            <MIconButton icon="close" label="Close" @click="close" />
          </div>
          <div class="flex flex-1 flex-col gap-2 p-4">
            <p class="max-w-[80%] self-start rounded-2xl rounded-ss-sm bg-surface-container-highest px-4 py-2 text-body-medium">Hi! How can we help you today?</p>
            <p class="max-w-[80%] self-end rounded-2xl rounded-se-sm bg-primary px-4 py-2 text-body-medium text-on-primary">My order hasn't arrived yet</p>
            <p class="max-w-[80%] self-start rounded-2xl rounded-ss-sm bg-surface-container-highest px-4 py-2 text-body-medium">Sorry about that! Could you share the order number?</p>
          </div>
          <div class="p-3"><MTextField label="Message" /></div>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <ComponentDemo
      title="Custom: a Side Sheet"
      description="The same with a scrim: each file grows into a details sheet docked to the right edge."
      :code="`<MList class=&quot;w-full max-w-md rounded-xl bg-surface-container-low&quot;>
  <MListItem v-for=&quot;f in files&quot; :key=&quot;f.name&quot; :icon=&quot;f.icon&quot; :title=&quot;f.name&quot; :subtitle=&quot;\`\${f.size} · \${f.edited}\`&quot; @click=&quot;file.open($event, f)&quot; />
</MList>
<MContainerTransform
  :controller=&quot;file&quot;
  mode=&quot;custom&quot;
  :label=&quot;file.item.value?.name&quot;
  class=&quot;inset-y-0 end-0 w-[min(400px,100%)] rounded-s-3xl bg-surface-container-low&quot;
>
  <template #expanded=&quot;{ item, close }&quot;>
    <div v-if=&quot;item&quot; class=&quot;flex flex-col gap-4 p-4&quot;>
      <div class=&quot;flex items-center gap-2&quot;>
        <MIconButton icon=&quot;close&quot; label=&quot;Close&quot; @click=&quot;close&quot; />
        <span class=&quot;text-title-large&quot;>Details</span>
      </div>
      <div class=&quot;flex h-40 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-container&quot;>
        <MIcon :name=&quot;item.icon&quot; :size=&quot;64&quot; />
      </div>
      <p class=&quot;text-headline-small&quot;>{{ item.name }}</p>
      <MList>
        <MListItem icon=&quot;person&quot; :title=&quot;item.owner&quot; subtitle=&quot;Owner&quot; />
        <MListItem icon=&quot;schedule&quot; :title=&quot;item.edited&quot; subtitle=&quot;Last edited&quot; />
        <MListItem icon=&quot;storage&quot; :title=&quot;item.size&quot; subtitle=&quot;Size&quot; />
      </MList>
      <div class=&quot;flex gap-2&quot;>
        <MButton variant=&quot;tonal&quot; icon=&quot;share&quot; @click=&quot;act(close, 'Link copied')&quot;>Share</MButton>
        <MButton icon=&quot;download&quot; @click=&quot;act(close, 'Download started')&quot;>Download</MButton>
      </div>
    </div>
  </template>
</MContainerTransform>`"
      :script="`import { MContainerTransform, MIcon, MIconButton, MButton, MList, MListItem, useContainerTransform, useToast } from '@m3ui-vue/m3ui-vue'

// Primary actions confirm with a toast after closing
const toast = useToast()
function act(close: () => void, message: string) {
  close()
  toast.success(message)
}

// Custom: files growing into a side sheet
const files = [
  { name: 'Q3 report.pdf', icon: 'picture_as_pdf', size: '2.4 MB', owner: 'Ana Díaz', edited: 'Yesterday' },
  { name: 'Launch plan.docx', icon: 'description', size: '380 KB', owner: 'Leo Park', edited: 'Mon' },
  { name: 'Moodboard.png', icon: 'image', size: '5.1 MB', owner: 'Mia Rossi', edited: 'Oct 12' },
]
const file = useContainerTransform<(typeof files)[number]>()`"
    >
      <MList class="w-full max-w-md rounded-xl bg-surface-container-low">
        <MListItem v-for="f in files" :key="f.name" :icon="f.icon" :title="f.name" :subtitle="`${f.size} · ${f.edited}`" @click="file.open($event, f)" />
      </MList>
      <MContainerTransform
        :controller="file"
        mode="custom"
        :label="file.item.value?.name"
        class="inset-y-0 end-0 w-[min(400px,100%)] rounded-s-3xl bg-surface-container-low"
      >
        <template #expanded="{ item, close }">
          <div v-if="item" class="flex flex-col gap-4 p-4">
            <div class="flex items-center gap-2">
              <MIconButton icon="close" label="Close" @click="close" />
              <span class="text-title-large">Details</span>
            </div>
            <div class="flex h-40 items-center justify-center rounded-2xl bg-secondary-container text-on-secondary-container">
              <MIcon :name="item.icon" :size="64" />
            </div>
            <p class="text-headline-small">{{ item.name }}</p>
            <MList>
              <MListItem icon="person" :title="item.owner" subtitle="Owner" />
              <MListItem icon="schedule" :title="item.edited" subtitle="Last edited" />
              <MListItem icon="storage" :title="item.size" subtitle="Size" />
            </MList>
            <div class="flex gap-2">
              <MButton variant="tonal" icon="share" @click="act(close, 'Link copied')">Share</MButton>
              <MButton icon="download" @click="act(close, 'Download started')">Download</MButton>
            </div>
          </div>
        </template>
      </MContainerTransform>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="ctProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="ctSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="ctEvents" />

    <ComponentPager current="MContainerTransform" />
  </div>
</template>
